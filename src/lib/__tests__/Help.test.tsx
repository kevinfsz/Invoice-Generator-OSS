import { describe, it, expect } from "vitest";
import React from "react";
import ReactDOM from "react-dom/client";
import { act } from "react";
import Help from "@/pages/Help";
import { MemoryRouter } from "react-router-dom";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";

describe("Help page", () => {
  it("renders key sections and anchor ids", () => {
    Object.assign(globalThis, {IS_REACT_ACT_ENVIRONMENT: true});
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = ReactDOM.createRoot(container);
    act(() => {
      root.render(
        <ThemeProvider>
          <I18nProvider>
            <MemoryRouter>
              <Help />
            </MemoryRouter>
          </I18nProvider>
        </ThemeProvider>
      );
    });

    const ids = [
      "overview",
      "why",
      "why-points",
      "how",
      "making",
      "sending",
      "payments",
      "downloading",
      "saving",
      "customizing",
      "requirements",
      "store-send",
      "store-download",
      "whats-new",
      "api",
    ];

    for (const id of ids) {
      const el = container.querySelector(`#${id}`);
      expect(el, `expected element #${id} to exist`).not.toBeNull();
    }

    // Search trigger button
    const searchBtn = container.querySelector("button");
    expect(searchBtn?.textContent).toContain("Search Help");
    expect(container.querySelector("#saving + p")?.textContent).toContain("JSON");
    expect(container.textContent).not.toContain("Invoice-Generator.com");
    act(() => root.unmount());
    container.remove();
  });
});
