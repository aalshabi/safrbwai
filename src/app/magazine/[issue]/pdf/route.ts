import { readFile } from "node:fs/promises";
import path from "node:path";
import { canReadMagazineIssue, getMagazineIssue } from "@/lib/magazine";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ issue: string }> }) {
  const issue = getMagazineIssue((await params).issue);
  if (!issue || !canReadMagazineIssue(issue)) return new Response("Not Found", { status: 404 });
  const bytes = await readFile(path.join(process.cwd(), "content/magazine", issue.archive.pdf));
  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="Safr_Bwai_Magazine_${issue.slug}.pdf"`,
      "Cache-Control": issue.status === "published" ? "public, max-age=3600" : "private, no-store",
      "X-Robots-Tag": issue.status === "published" ? "index" : "noindex, nofollow",
    },
  });
}
