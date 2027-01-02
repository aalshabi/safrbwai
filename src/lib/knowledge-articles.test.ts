import { describe, expect, it } from "vitest";
import { knowledgeBase } from "@/lib/knowledge";
import {
  articleSlugs,
  getArticleByEntryId,
  getArticleBySlug,
  knowledgeArticles,
} from "@/lib/knowledge-articles";

describe("knowledge articles", () => {
  it("has a unique slug per article", () => {
    expect(new Set(articleSlugs).size).toBe(knowledgeArticles.length);
  });

  it("points every article at a real knowledge entry", () => {
    const ids = new Set(knowledgeBase.map((entry) => entry.id));
    for (const article of knowledgeArticles) {
      expect(ids.has(article.entryId), `${article.slug} -> ${article.entryId}`).toBe(true);
    }
  });

  it("claims at most one article per entry", () => {
    const entryIds = knowledgeArticles.map((article) => article.entryId);
    expect(new Set(entryIds).size).toBe(entryIds.length);
  });

  it("carries both languages in every text field", () => {
    for (const article of knowledgeArticles) {
      for (const field of ["title", "summary", "answer"] as const) {
        expect(article[field].ar.length, `${article.slug}.${field}.ar`).toBeGreaterThan(0);
        expect(article[field].en.length, `${article.slug}.${field}.en`).toBeGreaterThan(0);
      }
      expect(article.sections.ar.length, `${article.slug}.sections.ar`).toBeGreaterThan(0);
      expect(article.sections.en.length).toBe(article.sections.ar.length);
    }
  });

  it("gives every section a heading and some body", () => {
    for (const article of knowledgeArticles) {
      for (const locale of ["ar", "en"] as const) {
        for (const section of article.sections[locale]) {
          expect(section.h.length, `${article.slug}.${locale}`).toBeGreaterThan(0);
          expect(Boolean(section.p) || Boolean(section.list?.length)).toBe(true);
        }
      }
    }
  });

  it("dates every article as reviewed", () => {
    for (const article of knowledgeArticles) {
      expect(article.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("shows primary sources for each preview article", () => {
    for (const article of knowledgeArticles) {
      expect(article.sources.length, article.slug).toBeGreaterThan(0);
      for (const source of article.sources) {
        expect(source.href, article.slug).toMatch(/^https:\/\//);
        expect(source.label.ar.length).toBeGreaterThan(0);
        expect(source.label.en.length).toBeGreaterThan(0);
      }
    }
  });

  it("looks an article up by slug and by entry id", () => {
    const first = knowledgeArticles[0];
    expect(getArticleBySlug(first.slug)).toBe(first);
    expect(getArticleByEntryId(first.entryId)).toBe(first);
    expect(getArticleBySlug("no-such-article")).toBeUndefined();
  });
});
