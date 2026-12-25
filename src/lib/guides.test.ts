import { describe, expect, it } from "vitest";
import { getReviewedGuides } from "./guides";

describe("reviewed travel guides", () => {
  it("publishes the reviewed guides with visible review dates and official sources", () => {
    const guides = getReviewedGuides();
    expect(guides).toHaveLength(10);
    expect(new Set(guides.map((guide) => guide.stage))).toEqual(new Set(["destination", "booking", "travel"]));
    for (const guide of guides) {
      expect(guide.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(guide.sources.length).toBeGreaterThan(0);
      expect(guide.sources.every((source) => source.href.startsWith("https://"))).toBe(true);
      expect(guide.sections.length).toBeGreaterThan(0);
    }
  });

  it("includes the public Furaveri guide with all 13 villa categories and official sources", () => {
    const guide = getReviewedGuides().find((item) => item.slug === "furaveri-maldives-guide");
    expect(guide?.sections.find((section) => section.heading.en === "Villas and residences: 13 categories")?.checks).toHaveLength(13);
    expect(guide?.sources.some((source) => source.href.includes("padi.com/dive-center/"))).toBe(true);
    expect(guide?.sources.filter((source) => source.href.includes("/villas/") && source.href !== "https://furaveri.com/villas/")).toHaveLength(13);
  });

  it("uses only the reviewed guides as public content candidates", () => {
    expect(getReviewedGuides().every((guide) => guide.status === "reviewed")).toBe(true);
  });
});
