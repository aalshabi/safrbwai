import issueContent from "./issue-2027-01.json";

export const MAGAZINE_ISSUE = {
  slug: "2027-01",
  number: "01",
  title: "وين نسافر في 2027؟",
  summary: "خريطة قرار على مدار السنة، ومقارنات عملية للوجهات والإقامة وما يجب التأكد منه قبل الدفع.",
  plannedDate: "2027-01-01",
  status: "published" as "draft" | "published",
  publishedAt: "2027-01-02" as string | null,
  updatedAt: null as string | null,
  cover: "/magazine/2027-01/cover.webp",
  archive: { html: "2027-01.html", pdf: "2027-01.pdf" },
  articles: issueContent.articles,
  sources: issueContent.sources,
};

export type MagazineArticle = (typeof MAGAZINE_ISSUE.articles)[number];
export type MagazineIssue = typeof MAGAZINE_ISSUE;

/** Register each future issue here after it passes editorial review. */
export const MAGAZINE_ISSUES: MagazineIssue[] = [MAGAZINE_ISSUE];

export function getMagazineIssue(slug: string): MagazineIssue | undefined {
  return MAGAZINE_ISSUES.find((issue) => issue.slug === slug);
}

/** Drafts are reviewable on local and Vercel preview builds, never on production. */
export function canReadMagazineIssue(issue: MagazineIssue, env: { nodeEnv?: string; vercelEnv?: string } = {
  nodeEnv: process.env.NODE_ENV,
  vercelEnv: process.env.VERCEL_ENV,
}) {
  return (issue.status === "published" && Boolean(issue.publishedAt)) || env.nodeEnv === "development" || env.vercelEnv === "preview";
}

export function publishedMagazineIssues() {
  return MAGAZINE_ISSUES.filter((issue) => issue.status === "published" && Boolean(issue.publishedAt));
}

export function getMagazineArticle(issue: MagazineIssue, slug: string): MagazineArticle | undefined {
  return issue.articles.find((article) => article.slug === slug);
}

export function magazineArticlePath(issue: MagazineIssue, slug: string) {
  return `/magazine/${issue.slug}/${slug}`;
}
