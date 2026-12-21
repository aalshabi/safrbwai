import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import GuidesPage from "./page";
import { getReviewedGuides } from "@/lib/guides";
import { SITE_URL } from "@/lib/site-url";

vi.mock("@/lib/i18n/provider", () => ({ useLanguage: () => ({ locale: "ar" }) }));

describe("guide listing structured data", () => {
  it("links to the editor profile without claiming article review", () => {
    const document = new DOMParser().parseFromString(renderToStaticMarkup(<GuidesPage />), "text/html");
    const link = document.querySelector('a[href="/authors/abdullah-alshabi"]');
    expect(link?.textContent).toBe("عن محرر سافر بوعي");
  });
  it("lists exactly the visible reviewed guides with canonical absolute URLs", () => {
    const document = new DOMParser().parseFromString(renderToStaticMarkup(<GuidesPage />), "text/html");
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts).toHaveLength(1);
    const data = JSON.parse(scripts[0].textContent!);
    expect(data["@type"]).toBe("ItemList");
    expect(data["@context"]).toBe("https://schema.org");
    const visibleLinks = [...document.querySelectorAll<HTMLAnchorElement>('h3 a[href^="/guides/"]')];
    expect(data.itemListElement).toEqual(visibleLinks.map((link, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: link.textContent,
      url: `${SITE_URL}${link.getAttribute("href")}`,
    })));
    expect(data.itemListElement).toHaveLength(getReviewedGuides().length);
  });
});

