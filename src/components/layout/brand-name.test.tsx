import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/provider";
import { SAFRBWAI_URL } from "@/lib/result-actions/format-questions";
import { Navbar } from "./navbar";
import { Footer } from "./footer";

vi.mock("next/navigation", () => ({
  usePathname: () => "/analyze-offer",
}));

const ARABIC_BRAND_NAME = "سافر بوعي";
const ENGLISH_BRAND_NAME = "SafrBwai";
const UNAPPROVED_ENGLISH_NAME = ["Safer", "Bewae"].join(" ");

const HEADER_LINKS = ["/", "/insights", "/guides", "/#destinations", "/#tools"];

const FOOTER_LINKS = [
  "/",
  "/analyze-offer",
  "/guides",
  "/analyze-hotel",
  "/#about",
  "/insights",
  "/privacy",
  "/terms",
];

function renderLayout() {
  return render(
    <LanguageProvider>
      <Navbar />
      <Footer />
    </LanguageProvider>
  );
}

function hrefs(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll("a")).map((link) => link.getAttribute("href") ?? "");
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("visible brand name", () => {
  it("uses the approved Arabic brand name in the header and footer", () => {
    const { container } = renderLayout();
    const header = container.querySelector("header");
    const footer = container.querySelector("footer");

    expect(header).not.toBeNull();
    expect(footer).not.toBeNull();
    expect(within(header!).getByRole("link", { name: ARABIC_BRAND_NAME })).toBeTruthy();
    expect(within(footer!).getByRole("link", { name: ARABIC_BRAND_NAME })).toBeTruthy();
    expect(within(footer!).getAllByText(new RegExp(ARABIC_BRAND_NAME))).toHaveLength(2);
  });

  it("uses SafrBwai in the English header and footer", async () => {
    window.localStorage.setItem("safer-bewae-locale", "en");
    const { container } = renderLayout();
    const header = container.querySelector("header");
    const footer = container.querySelector("footer");

    expect(header).not.toBeNull();
    expect(footer).not.toBeNull();
    expect(await within(header!).findByRole("link", { name: ENGLISH_BRAND_NAME })).toBeTruthy();
    expect(within(footer!).getByRole("link", { name: ENGLISH_BRAND_NAME })).toBeTruthy();
    expect(within(footer!).getAllByText(new RegExp(ENGLISH_BRAND_NAME))).toHaveLength(2);
    expect(header!.textContent).not.toContain(UNAPPROVED_ENGLISH_NAME);
    expect(footer!.textContent).not.toContain(UNAPPROVED_ENGLISH_NAME);
  });

  it("derives navigation from visible capabilities and removes disabled entry points", () => {
    const { container } = renderLayout();
    const header = container.querySelector("header");
    const footer = container.querySelector("footer");
    const headerHrefs = hrefs(header!);

    expect(Array.from(new Set(headerHrefs))).toEqual(HEADER_LINKS);
    expect(headerHrefs).not.toContain("/auth");
    expect(headerHrefs).not.toContain("/auth?mode=signup");
    expect(headerHrefs).not.toContain("/dashboard");
    expect(headerHrefs).not.toContain("/admin");
    expect(hrefs(footer!)).toEqual(FOOTER_LINKS);
  });

  it("searches enabled tools, reviewed guides and published articles", () => {
    const show = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open", ""); };
    try {
      const { getByRole } = renderLayout();
      fireEvent.click(getByRole("button", { name: "ابحث في الموقع" }));
      const dialog = getByRole("dialog");
      const input = within(dialog).getByRole("searchbox");
      expect(document.activeElement).toBe(input);
      fireEvent.click(within(dialog).getByRole("button", { name: "الأدوات" }));
      expect(hrefs(dialog)).toEqual(["/analyze-offer", "/analyze-hotel", "/guides/before-travel-checklist"]);
      fireEvent.change(input, { target: { value: "المَالديف" } });
      expect(hrefs(dialog)).toEqual([]);
      fireEvent.click(within(dialog).getByRole("button", { name: "وجهات" }));
      expect(hrefs(dialog)).toContain("/guides/maldives-trip-planning");
      fireEvent.change(input, { target: { value: "" } });
      fireEvent.click(within(dialog).getByRole("button", { name: "مرصد السفر" }));
      expect(hrefs(dialog)).toContain("/insights/verify-hotel-booking-site");
      expect(hrefs(dialog).every((href) => href.startsWith("/insights/"))).toBe(true);
    } finally {
      HTMLDialogElement.prototype.showModal = show;
    }
  });
  it("keeps the canonical SafrBwai website URL unchanged", () => {
    expect(SAFRBWAI_URL).toBe("https://www.safrbwai.com");
  });
});
