// Vercel Serverless Function: Contact form email sender via Resend REST API
// Note: Configure environment variables in Vercel project settings (Serverless only):
// - RESEND_API_KEY: Resend API key (secret)
// - RESEND_FROM: Verified sender, e.g., "Contact <no-reply@yourdomain.com>"
// - RESEND_TO: Recipient mailbox, e.g., "support@yourdomain.com"

import { isIP } from "node:net";
import { z } from "zod";

interface ContactRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
  body: unknown;
}

interface ContactResponse {
  setHeader(name: string, value: string): void;
  status(code: number): { json(data: { ok: true } | { error: string }): void };
}

const MAX_BODY_BYTES = 32 * 1024;
const DELIVERY_TIMEOUT_MS = 8000;
const deliveryConfirmation = z.object({ id: z.string().trim().min(1) });
const singleLine = (max: number) => z.string().max(max)
  .refine(value => !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value))
  .pipe(z.string().trim().min(1));

const contactSchema = z.object({
  name: singleLine(100),
  email: singleLine(254).pipe(z.string().email()),
  subject: singleLine(120),
  message: z.string().max(5000).trim().min(1)
    .refine(value => !/\p{Cc}/u.test(value.replace(/[\r\n\t]/g, ""))),
  hp: z.string().optional(),
}).strict();

// Best effort per warm function instance. Fixed windows expire in insertion order.
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 5;
const MAX_CLIENTS = 4096;
const windows = new Map<string, { readonly attempts: number; readonly expires: number }>();

function retryAfterSeconds(req: ContactRequest): number {
  const forwarded = req.headers["x-vercel-forwarded-for"];
  const ip = process.env.VERCEL === "1" && typeof forwarded === "string" && isIP(forwarded)
    ? forwarded
    : req.socket?.remoteAddress ?? "unknown";
  const now = Date.now();
  for (const [key, entry] of windows) {
    if (entry.expires > now) break;
    windows.delete(key);
  }

  const current = windows.get(ip);
  if (!current && windows.size >= MAX_CLIENTS) return WINDOW_MS / 1000;
  if (current && current.attempts >= MAX_ATTEMPTS) {
    return Math.ceil((current.expires - now) / 1000);
  }
  windows.set(ip, {
    attempts: (current?.attempts ?? 0) + 1,
    expires: current?.expires ?? now + WINDOW_MS,
  });
  return 0;
}

function readContact(req: ContactRequest) {
  // Serverless runtimes may parse JSON lazily when the body is first accessed.
  try {
    return contactSchema.safeParse(req.body);
  } catch {
    return { success: false } as const;
  }
}

export default async function handler(req: ContactRequest, res: ContactResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const contentType = req.headers["content-type"];
  if (typeof contentType !== "string" || contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
    return res.status(415).json({ error: "Expected JSON" });
  }
  if (Number(req.headers["content-length"]) > MAX_BODY_BYTES) {
    return res.status(413).json({ error: "Request too large" });
  }
  const parsed = readContact(req);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid contact details" });
  }
  if (parsed.data.hp) {
    return res.status(200).json({ ok: true });
  }

  const retryAfter = retryAfterSeconds(req);
  if (retryAfter) {
    res.setHeader("Retry-After", String(retryAfter));
    return res.status(429).json({ error: "Too many requests" });
  }
  return deliver(parsed.data, res);
}

async function deliver(contact: z.infer<typeof contactSchema>, res: ContactResponse) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM?.trim();
  const to = process.env.RESEND_TO?.trim();

  if (!apiKey || !from || !to) {
    console.error("Contact delivery is not configured");
    return res.status(500).json({ error: "Unable to send message" });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(DELIVERY_TIMEOUT_MS),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], ...formatEmail(contact) }),
    });
    if (!response.ok || !deliveryConfirmation.safeParse(await response.json()).success) {
      console.error("Contact delivery unconfirmed", response.status);
      return res.status(502).json({ error: "Unable to send message" });
    }
  } catch (error) {
    const timeout = error instanceof DOMException && error.name === "TimeoutError";
    console.error(timeout ? "Contact delivery timed out" : "Contact delivery failed");
    return res.status(timeout ? 504 : 502).json({ error: "Unable to send message" });
  }
  return res.status(200).json({ ok: true });
}

function formatEmail({ name, email, subject, message }: z.infer<typeof contactSchema>) {
  const html = `
    <div style="font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; line-height:1.6;">
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      <p><strong>Message:</strong></p>
      <div style="white-space:pre-wrap">${escapeHtml(message)}</div>
    </div>
  `;

  return { subject: `[Contact] ${subject}`, html, reply_to: email };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
