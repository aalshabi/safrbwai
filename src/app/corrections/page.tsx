import type { Metadata } from "next";
import { PUBLISHED_CORRECTIONS } from "@/lib/corrections";
import { pageMetadata } from "@/lib/page-metadata";
import { CorrectionsContent } from "./corrections-content";

export const metadata: Metadata = pageMetadata({
  title: "سجل التصحيحات — Corrections",
  description: "سجل التصحيحات المنشورة في سافر بوعي.",
  path: "/corrections",
  image: "site",
});

export default function CorrectionsPage() {
  return <CorrectionsContent items={PUBLISHED_CORRECTIONS} />;
}
