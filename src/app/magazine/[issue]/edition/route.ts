import { readFile } from "node:fs/promises";
import path from "node:path";
import { canReadMagazineIssue, getMagazineIssue } from "@/lib/magazine";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ issue: string }> }) {
  const issue = getMagazineIssue((await params).issue);
  if (!issue || !canReadMagazineIssue(issue)) return new Response("Not Found", { status: 404 });
  const html = await readFile(path.join(process.cwd(), "content/magazine", issue.archive.html), "utf8");
  const publishedHtml = issue.status === "published" && issue.publishedAt
    ? html.replace(/<meta\s+name="robots"\s+content="noindex,nofollow"\s*\/?>/i, `<meta name="robots" content="index,follow"><link rel="canonical" href="https://www.safrbwai.com/magazine/${issue.slug}">`)
    : html;
  return new Response(publishedHtml, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": 'inline; filename="Safr_Bwai_Magazine_2027-01.html"',
      "Cache-Control": issue.status === "published" ? "public, max-age=3600" : "private, no-store",
      "X-Robots-Tag": issue.status === "published" ? "index" : "noindex, nofollow",
    },
  });
}
