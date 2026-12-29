"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/provider";
import { Logo } from "@/components/shared/logo";
import { getNavigableCapabilities } from "@/lib/product/capabilities";
import { MagazineSubscribeForm } from "@/components/magazine/subscribe-form";

/** `subscribeEnabled` is decided on the server (layout.tsx) and defaults to false,
 *  so no dead form is rendered and tests can mount the footer with no props. */
export function Footer({ subscribeEnabled = false }: { subscribeEnabled?: boolean }) {
  const { locale, t } = useLanguage();
  const year = 2026;
  const productLinks = getNavigableCapabilities().map((capability) => ({
    href: capability.route,
    label: capability.title[locale],
  }));

  const columns = [
    {
      title: t.footer.product,
      links: productLinks,
    },
    {
      title: t.footer.company,
      links: [
        { href: "/#about", label: t.footer.about },
        { href: "/insights", label: locale === "ar" ? "مرصد السفر" : "Travel monitor" },
      ],
    },
    {
      title: t.footer.legal,
      links: [
        { href: "/privacy", label: t.footer.privacy },
        { href: "/terms", label: t.footer.terms },
      ],
    },
  ];

  return (
    <footer className="edition-foot">
      <div className="container grid grid-cols-2 gap-7 py-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="col-span-2 space-y-4 md:col-span-1">
          <Logo reverse />
          <p className="max-w-xs text-sm text-muted-foreground">{t.footer.tagline}</p>
          {subscribeEnabled ? <MagazineSubscribeForm source="footer" compact /> : null}
        </div>
        {columns.map((col) => (
          <div key={col.title} className="space-y-3">
            <h3 className="font-display text-sm font-bold text-foreground">{col.title}</h3>
            <ul className="space-y-0.5">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-teal"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="container flex flex-col items-center justify-between gap-2 py-6 text-sm text-muted-foreground md:flex-row">
          <p>
            © {year} {t.brand.name} · {t.footer.rights}
          </p>
          <p>{t.footer.builtBy}</p>
        </div>
      </div>
    </footer>
  );
}
