import { getReviewedGuides } from "@/lib/guides";
import { getPublishedInsights } from "@/lib/travel-insights";
import { getNavigableCapabilities } from "@/lib/product/capabilities";
import { Masthead, type SearchItem } from "./navbar-client";

export function Navbar() {
  // Keep full articles and unpublished entries out of the navigation payload.
  const entries: SearchItem[] = [
    ...getNavigableCapabilities()
      .filter(({ key }) => key !== "travelGuides")
      .map(({ route, title, reason }) => ({
        route, title, description: reason, group: "tools" as const,
      })),
    ...getReviewedGuides().map(({ slug, stage, title, description }) => ({
      route: `/guides/${slug}`, title, description, group: stage,
      checklist: slug === "before-travel-checklist",
    })),
    ...getPublishedInsights().map(({ slug, title, description, category }) => ({
      route: `/insights/${slug}`, title, description, category, group: "articles" as const,
    })),
  ];
  return <Masthead entries={entries} />;
}
