"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import "./identity.css";

const TOOL_ROUTES = ["/analyze-offer", "/analyze-hotel", "/analyze-destination", "/compare-hotels", "/flight-cancellation", "/auth", "/dashboard", "/admin"];

/** Approved identity applies to the homepage and all existing routes. */
export function IdentitySurface({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const kind = TOOL_ROUTES.some(route => pathname === route || pathname.startsWith(`${route}/`)) ? "tool" : "editorial";
  return <div className="sbw-identity flex min-h-dvh flex-col" data-brand-surface={kind}>{children}</div>;
}
