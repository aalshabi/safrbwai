"use client";

import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils";

export function Logo({ className, showText = true, reverse = false }: { className?: string; showText?: boolean; reverse?: boolean }) {
  const { t } = useLanguage();
  return (
    <Link href="/" className={cn("flex min-h-11 items-center gap-2.5", className)} aria-label={t.brand.name}>
      <Image src={showText ? (reverse ? "/brand/20261222/assets/Logo/logo-reverse.svg" : "/brand/20261222/assets/Logo/logo.svg") : "/brand/20261222/assets/Logo/mark.svg"} alt="" width={showText?178:40} height={40} unoptimized />
      <span className="sr-only">{t.brand.name}</span>
    </Link>
  );
}
