"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({
  icon: Icon,
  title,
  subtitle,
  compact = false,
}: {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  /** Tool pages: a shorter header on phones so the tool starts in the first screen. */
  compact?: boolean;
}) {
  return (
    <div className="relative mx-auto w-[91%] overflow-hidden border-b-4 border-[#008E98] bg-navy md:w-[93%] max-w-[1330px]">

      <div className={cn("container relative", compact ? "py-7 md:py-10" : "py-9 md:py-12")}>
        <div className="mx-auto max-w-2xl text-center">
          <div className={cn("mx-auto mb-5 size-14 place-items-center rounded-full bg-white/10", compact ? "hidden sm:grid" : "grid")}>
            <Icon className="size-7 text-[#2ED7D1]" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white md:text-5xl">{title}</h1>
          <p className="mt-4 text-base text-white/70 md:text-lg">{subtitle}</p>
        </div>
      </div>
    </div>
  );
}
