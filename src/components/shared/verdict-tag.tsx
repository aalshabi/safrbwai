import type { ReactNode } from "react";

export type Verdict = "ok" | "missing" | "conflict" | "ask";

const ICON_PATH: Record<Verdict, string> = {
  ok: "M2.5 8.5l3.5 4L13.5 4",
  missing: "M3 8h2M7.5 8h1M11 8h2",
  conflict: "M3 6h10M3 10.5h10M11 2.5L5 14",
  ask: "M5 5.5C5 3.5 6.3 2.5 8 2.5s3 1 3 2.7C11 7.5 8 7.3 8 9.8M8 13v.2",
};

export function VerdictIcon({ verdict }: { verdict: Verdict }) {
  return (
    <svg className={`verdict-icon verdict-icon--${verdict}`} viewBox="0 0 16 16" aria-hidden>
      <path d={ICON_PATH[verdict]} />
    </svg>
  );
}

/** A verdict about the offer text. The word always goes with the icon, so colour is never the only signal. */
export function VerdictTag({ verdict, children }: { verdict: Verdict; children: ReactNode }) {
  return (
    <span className={`verdict verdict--${verdict}`}>
      <VerdictIcon verdict={verdict} />
      {children}
    </span>
  );
}
