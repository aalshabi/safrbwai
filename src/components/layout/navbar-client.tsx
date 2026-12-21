"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import checks from "./checks.json";
import { Search, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/provider";
import { LanguageToggle } from "@/components/shared/language-toggle";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import type { GuideStage } from "@/lib/guides";
import type { LocalizedText } from "@/lib/product/capabilities";
import styles from "./navbar.module.css";

export type SearchItem = {
  route: string;
  title: LocalizedText;
  description: LocalizedText;
  category?: LocalizedText;
  group: GuideStage | "articles" | "tools";
  checklist?: boolean;
};

const links = [
  { href: "/", ar: "الرئيسية", en: "Home" },
  { href: "/insights", ar: "مرصد السفر", en: "Monitor" },
  { href: "/guides", ar: "أدلة السفر", en: "Guides" },
  { href: "/#destinations", ar: "وجهات", en: "Destinations" },
  { href: "/#tools", ar: "أدوات المسافر", en: "Tools" },
];

const filters = [
  { id: "all", ar: "الكل", en: "All" },
  { id: "booking", ar: "قبل الحجز", en: "Booking" },
  { id: "travel", ar: "قبل السفر", en: "Travel" },
  { id: "destination", ar: "وجهات", en: "Destinations" },
  { id: "articles", ar: "مرصد السفر", en: "Articles" },
  { id: "tools", ar: "الأدوات", en: "Tools" },
] as const;

function normalize(value: string) {
  return value.toLowerCase().replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").trim();
}

function SiteSearch({ entries, onClose }: { entries: SearchItem[]; onClose: () => void }) {
  const { locale } = useLanguage();
  const ar = locale === "ar";
  const dialog = React.useRef<HTMLDialogElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const [filter, setFilter] = React.useState<typeof filters[number]["id"]>("all");
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    dialog.current?.showModal();
    input.current?.focus();
  }, []);

  const words = normalize(query).split(/\s+/);
  const results = entries.filter((entry) => {
    if (filter !== "all" && filter !== entry.group && !(filter === "tools" && entry.checklist)) return false;
    const idx = ["/analyze-offer","/analyze-hotel","/guides/before-travel-checklist"].indexOf(entry.route);
    const keywords: Record<string,string> = {
      "/analyze-offer": "مراجعة العرض review an offer",
      "/analyze-hotel": "هوية الفندق hotel identity",
      "/guides/before-travel-checklist": "قائمة قبل السفر before departure",
      "/guides/total-price-and-inclusions": "أي عرض سفر أوفر قارن السعر وما يشمله مقارنة العروض براغ Prague which offer costs less compare prices and inclusions",
      "/guides/transit-and-baggage": "اسأل عن المحطة الأخيرة لحقيبتك رحلات الربط",
    };
    const text = normalize([keywords[entry.route], ...(checks[ar ? 0 : 1][idx] ?? []), entry.title[locale], entry.description[locale], entry.category?.[locale]].join(" "));
    return words.every((word) => text.includes(word));
  });

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="site-search-title"
      onClose={onClose} onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
      <div className={styles.panel}>
        <div className={styles.bar}>
          <LanguageToggle />
          <ThemeToggle />
          <button className={styles.close} aria-label={ar ? "إغلاق" : "Close"}
            onClick={() => dialog.current?.close()}><X aria-hidden /></button>
        </div>
        <h2 id="site-search-title">{ar ? "ابحث في سافر بوعي" : "Search SafrBwai"}</h2>
        <input type="search" ref={input} autoComplete="off" aria-label={ar ? "ابحث في المواد" : "Search content"}
          placeholder={ar ? "جرّب المالديف أو الأمتعة" : "Try Maldives or baggage"}
          value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className={styles.filters} role="group" aria-label={ar ? "تصفية النتائج" : "Filter results"}>
          {filters.map(({ id, ...name }) => (
            <button key={id} aria-pressed={id === filter} onClick={() => setFilter(id)}>{name[locale]}</button>
          ))}
        </div>
        <div className={styles.results} aria-live="polite">
          {results.map(({ route, title }) => (
            <Link key={route} href={route} prefetch={false} onClick={() => dialog.current?.close()}>
              {title[locale]}
            </Link>
          ))}
          {!results.length && <p>{ar ? "ما لقينا نتيجة. جرّب كلمة ثانية أو اختر الكل." : "No results. Try another word or choose All."}</p>}
        </div>
      </div>
    </dialog>
  );
}

export function Masthead({ entries }: { entries: SearchItem[] }) {
  const { locale, t } = useLanguage();
  const ar = locale === "ar";
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const current = entries.find((entry) => entry.route === pathname);
  const active = current?.group === "tools" ? "/#tools"
    : current?.group === "destination" ? "/#destinations"
    : pathname.startsWith("/guides/") ? "/guides"
    : pathname.startsWith("/insights/") ? "/insights" : pathname;

  return (
    <header className={styles.header}>
      <div className={styles.shell}>
        <div className={styles.mast}>
          <div className={styles.kicker}>
            <b>{ar ? "مرصد السفر" : "Travel monitor"}</b>
            {ar
              ? <><span className="signal-mark">قبل لا تدفع</span>… افهم قرار سفرك.</>
              : <>Know your trip <span className="signal-mark">before you pay</span></>}
          </div>
          <Link href="/" aria-label={t.brand.name} className={styles.brand} />
          <button className={styles.search} aria-haspopup="dialog" onClick={() => setOpen(true)}>
            <Search size={21} strokeWidth={1.7} aria-hidden />
            <span>{ar ? "ابحث في الموقع" : "Search site"}</span>
          </button>
        </div>
        <nav className={styles.nav} aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
          {links.map(({ href, ...name }) => (
            <Link href={href} key={href} aria-current={active === href ? (href === pathname ? "page" : "location") : undefined}>
              {name[locale]}
            </Link>
          ))}
        </nav>
      </div>
      {open && <SiteSearch entries={entries} onClose={() => setOpen(false)} />}
    </header>
  );
}
