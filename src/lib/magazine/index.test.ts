import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { canReadMagazineIssue, getMagazineArticle, MAGAZINE_ISSUE } from "./index";

describe("magazine publishing gate", () => {
  it("does not expose a draft on production", () => {
    const draft = { ...MAGAZINE_ISSUE, status: "draft" as const, publishedAt: null };
    expect(canReadMagazineIssue(draft, { nodeEnv: "production", vercelEnv: "production" })).toBe(false);
    expect(canReadMagazineIssue(draft, { nodeEnv: "production" })).toBe(false);
    expect(canReadMagazineIssue(draft, { nodeEnv: "production", vercelEnv: "preview" })).toBe(true);
  });

  it("keeps every article and source reachable within the imported issue", () => {
    expect(MAGAZINE_ISSUE.articles).toHaveLength(11);
    expect(MAGAZINE_ISSUE.sources).toHaveLength(21);
    expect(new Set(MAGAZINE_ISSUE.articles.map((article) => article.slug)).size).toBe(11);
    expect(getMagazineArticle(MAGAZINE_ISSUE, "compare-total-cost")?.pages).toEqual([14]);
    for (const article of MAGAZINE_ISSUE.articles) {
      expect(article.sections.every((section) => section.heading && section.intro && section.html)).toBe(true);
      for (const match of article.sections.flatMap((section) => [...section.html.matchAll(/#source(\d+)/g)])) {
        expect(MAGAZINE_ISSUE.sources.some((source) => source.id === `source${match[1]}`)).toBe(true);
      }
    }
  });

  it("keeps all eighteen January pages and web articles free of Sky references", () => {
    const source = readFileSync(path.join(process.cwd(), "content/magazine/2027-01.html"), "utf8");
    const document = new DOMParser().parseFromString(source, "text/html");
    const pages = [...document.querySelectorAll("section.page")];
    expect(pages).toHaveLength(18);
    for (const page of pages) {
      expect(page.textContent).not.toMatch(/سكاي|\bSky(?:\s+Global)?\b/i);
      for (const element of page.querySelectorAll("[href], [alt], [title]")) {
        expect([element.getAttribute("href"), element.getAttribute("alt"), element.getAttribute("title")].join(" ")).not.toMatch(/سكاي|\bSky(?:\s+Global)?\b/i);
      }
    }
    expect(MAGAZINE_ISSUE.articles.flatMap((article) => article.sections.map((section) => section.html)).join(" ")).not.toMatch(/سكاي|\bSky(?:\s+Global)?\b/i);
    expect(pages.map((page) => page.textContent).join(" ")).not.toMatch(/للمراجعة|نسخة مراجعة/);
  });
});
