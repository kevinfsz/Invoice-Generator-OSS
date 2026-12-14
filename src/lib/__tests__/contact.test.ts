import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { toast } from "sonner";
import Contact from "@/pages/Contact";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

let handler: typeof import("../../../api/contact").default;

const valid = { name: "Ada", email: "ada@example.com", subject: "Help", message: "Question" };
const request = {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  socket: { remoteAddress: "192.0.2.1" },
};
const fetchMock = vi.fn<typeof fetch>();

async function submit(overrides: {
  method?: string;
  socket?: { remoteAddress?: string };
  body?: unknown;
  headers?: Record<string, string>;
} = {}) {
  const res = {
    setHeader: vi.fn(),
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };
  await handler({
    method: overrides.method ?? request.method,
    headers: overrides.headers ?? request.headers,
    socket: overrides.socket ?? request.socket,
    get body() { return "body" in overrides ? overrides.body : valid; },
  }, res);
  return {
    status: res.status.mock.calls[0][0],
    body: res.json.mock.calls[0][0],
    setHeader: res.setHeader,
  };
}

beforeEach(async () => {
  vi.stubEnv("RESEND_API_KEY", "test-only");
  vi.stubEnv("RESEND_FROM", "from@example.com");
  vi.stubEnv("RESEND_TO", "to@example.com");
  vi.stubEnv("VERCEL", "");
  vi.stubGlobal("fetch", fetchMock.mockReset().mockImplementation(async () => Response.json({ id: "test-id" })));
  vi.resetModules();
  handler = (await import("../../../api/contact")).default;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/contact", () => {
  it("rejects oversized requests before parsing the body", async () => {
    const read = vi.fn(() => valid);
    const result = await submit({
      headers: { ...request.headers, "content-length": "32769" },
      get body() { return read(); },
    });
    expect(result.status).toBe(413);
    expect(read).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns a safe 400 when the platform cannot parse JSON", async () => {
    const result = await submit({
      get body() { throw new SyntaxError("private"); },
    });
    expect(result.status).toBe(400);
    expect(JSON.stringify(result.body)).not.toContain("private");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not expose configuration details", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("RESEND_API_KEY", "");
    const result = await submit();
    expect(result.status).toBe(500);
    expect(result.body).toEqual({ error: "Unable to send message" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["provider rejection", () => Response.json({ message: "private" }, { status: 403 }), 502],
    ["malformed JSON", () => new Response("<private>"), 502],
    ["missing confirmation", () => Response.json({ error: "private" }), 502],
    ["network failure", () => { throw new Error("private"); }, 502],
    ["timeout", () => { throw new DOMException("private", "TimeoutError"); }, 504],
  ] as const)("handles %s without leaking details", async (_, respond, status) => {
    const logger = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockImplementationOnce(async () => respond());
    const result = await submit();
    expect(result.status).toBe(status);
    expect(result.body).toEqual({ error: "Unable to send message" });
    expect(JSON.stringify(logger.mock.calls)).not.toMatch(/private|test-only|example\.com/);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("bounds the outgoing request and returns only a success flag", async () => {
    expect((await submit()).body).toEqual({ ok: true });
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      signal: expect.any(AbortSignal),
      redirect: "error",
    });
  });

  it("limits concurrent sends per peer, ignores spoofed headers and resets after a minute", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const attempts = Array.from({ length: 6 }, (_, i) => submit({
      headers: {
        ...request.headers,
        "x-forwarded-for": "192.0.2." + i,
        "x-vercel-forwarded-for": "192.0.2." + i,
      },
    }));
    const results = await Promise.all(attempts);
    expect(results.map(r => r.status)).toEqual([200, 200, 200, 200, 200, 429]);
    expect(results[5].setHeader).toHaveBeenCalledWith("Retry-After", "60");
    expect(fetchMock).toHaveBeenCalledTimes(5);
    vi.advanceTimersByTime(59_500);
    const blocked = await submit();
    expect(blocked.status).toBe(429);
    expect(blocked.setHeader).toHaveBeenCalledWith("Retry-After", "1");
    expect((await submit({ socket: { remoteAddress: "192.0.2.2" } })).status).toBe(200);
    vi.advanceTimersByTime(500);
    expect((await submit()).status).toBe(200);
  });

  it("separates Vercel clients sharing the same socket", async () => {
    vi.stubEnv("VERCEL", "1");
    const send = (ip: string) => submit({ headers: { ...request.headers, "x-vercel-forwarded-for": ip } });
    for (let i = 0; i < 5; i++) expect((await send("2001:db8::1")).status).toBe(200);
    expect((await send("2001:db8::1")).status).toBe(429);
    expect((await send("2001:db8::2")).status).toBe(200);
  });

  it("only accepts JSON POST requests", async () => {
    const get = await submit({ method: "GET" });
    expect(get.status).toBe(405);
    expect(get.setHeader).toHaveBeenCalledWith("Allow", "POST");
    for (const headers of [{}, { "content-type": "text/plain" }, { "content-type": "application/jsonp" }]) {
      expect((await submit({ headers })).status).toBe(415);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    null, [], "invalid JSON", {}, { ...valid, name: [] }, { ...valid, message: 123 },
    { ...valid, name: " " }, { ...valid, subject: "\t" }, { ...valid, message: " \n " },
    { ...valid, name: "a".repeat(101) }, { ...valid, subject: "a".repeat(121) },
    { ...valid, message: "a".repeat(5001) }, { ...valid, email: "a".repeat(245) + "@example.com" },
    { ...valid, email: "ada@local" }, { ...valid, email: "a@b.com,b@c.com" },
    { ...valid, email: "a@example.com\r\n" }, { ...valid, subject: "Hi\r\nBcc: x@example.com" },
    { ...valid, name: "A\0B" }, { ...valid, message: "A\0B" }, { ...valid, hp: true },
    { ...valid, to: "other@example.com" },
  ])("rejects invalid payload #%# before delivery", async (body) => {
    expect((await submit({ body })).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("normalizes input, escapes HTML and sends only to the configured address", async () => {
    const body = { name: " <Ada> ", email: " ada@example.com ", subject: " A & B ", message: " 'hi'\n\"<img>\" ", hp: "" };
    const result = await submit({ body });
    expect(result.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init?.method).toBe("POST");
    const mail = JSON.parse(String(init?.body));
    expect(mail).toMatchObject({
      from: "from@example.com", to: ["to@example.com"], subject: "[Contact] A & B", reply_to: valid.email,
    });
    expect(mail.html).toContain("&lt;Ada&gt;");
    expect(mail.html).toContain("A &amp; B");
    expect(mail.html).toContain("&#039;hi&#039;\n&quot;&lt;img&gt;&quot;");
  });

  it("acknowledges honeypot submissions without sending mail", async () => {
    const result = await submit({ body: { ...valid, hp: "filled" } });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toMatchObject({ status: 200, body: { ok: true } });
  });
});

describe("Contact form", () => {
  let root: ReturnType<typeof createRoot>;
  let container: HTMLDivElement;

  beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.clearAllMocks();
    container = document.body.appendChild(document.createElement("div"));
    root = createRoot(container);
    act(() => root.render(createElement(Contact)));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  function fillForm(fields: Partial<typeof valid> & { hp?: string } = {}) {
    const form = document.querySelector("form")!;
    for (const [key, value] of Object.entries({ ...valid, ...fields })) {
      const input = form.elements.namedItem(key) as HTMLInputElement;
      input.value = value;
    }
    return form;
  }

  function send(form: HTMLFormElement) {
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  }

  it("submits once through the API and resets only after confirmation", async () => {
    const form = fillForm({ name: "  Ada " });
    fetchMock.mockImplementationOnce(async (_, init) => {
      const result = await submit({
        method: init?.method,
        headers: Object.fromEntries(new Headers(init?.headers)),
        body: JSON.parse(String(init?.body)),
      });
      return Response.json(result.body, { status: result.status });
    });
    await act(async () => {
      send(form);
      send(form);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/contact");
    expect(fetchMock.mock.calls[0][1]?.method).toBe("POST");
    expect(fetchMock.mock.calls[1][0]).toBe("https://api.resend.com/emails");
    expect(toast.success).toHaveBeenCalledTimes(1);
    expect(new FormData(form).get("name")).toBe("");
  });

  it.each([
    { email: "x".repeat(245) + "@example.com" }, { subject: " " }, { name: " " },
    { message: "a\0b" }, { message: " " }, { email: "a..b@example.com" },
  ])("blocks invalid fields locally #%#", async fields => {
    const form = fillForm(fields);
    await act(async () => send(form));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledOnce();
  });

  it("aborts a stalled request, retains input and allows retry", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce((_, init) => new Promise((_, reject) => {
      init?.signal?.addEventListener("abort", () => reject(new Error("private")), { once: true });
    }));
    const form = fillForm();
    await act(async () => send(form));
    expect(form.querySelector("button")?.disabled).toBe(true);
    await act(async () => { await vi.advanceTimersByTimeAsync(15000); });
    expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(/try again/i));
    expect(new FormData(form).get("name")).toBe(valid.name);
    expect(form.querySelector("button")?.disabled).toBe(false);
    fetchMock.mockResolvedValueOnce(Response.json({ ok: true }));
    await act(async () => send(form));
    expect(toast.success).toHaveBeenCalledOnce();
  });

  it("does not submit a filled honeypot", async () => {
    const form = fillForm({ hp: "bot" });
    await act(async () => send(form));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledOnce();
  });

  it.each([
    [429, /too many/i], [400, /check/i], [502, /try again/i], [200, /try again/i],
  ] as const)("retains input and shows a safe error on %s without confirmation", async (status, hint) => {
    fetchMock.mockResolvedValueOnce(Response.json({ error: "private" }, { status }));
    const form = fillForm();
    await act(async () => send(form));
    expect(toast.error).toHaveBeenCalledWith(expect.stringMatching(hint));
    expect(toast.success).not.toHaveBeenCalled();
    expect(new FormData(form).get("name")).toBe(valid.name);
    expect(form.querySelector("button")?.disabled).toBe(false);
  });
});
