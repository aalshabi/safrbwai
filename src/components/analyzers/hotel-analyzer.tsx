"use client";

import * as React from "react";
import Image from "next/image";
import {
  AlertCircle,
  Building2,
  ExternalLink,
  LoaderCircle,
  MapPin,
  Search,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";

type BusinessStatus =
  | "OPERATIONAL"
  | "CLOSED_TEMPORARILY"
  | "CLOSED_PERMANENTLY";

type SafeHotel = Readonly<{
  placeId: string;
  requestedLocaleName: string;
  formattedAddress?: string;
  latitude?: number;
  longitude?: number;
  primaryType: string;
  businessStatus?: BusinessStatus;
  googleMapsUri?: string;
  source: "google_places";
}>;

type SafeLocalizedName = Readonly<{
  text: string;
  languageCode: "ar" | "en";
}>;

type SearchState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "results"; hotels: readonly SafeHotel[] }
  | { kind: "empty" }
  | { kind: "error"; error: "invalid" | "rateLimited" | "unavailable"; retryAfterSeconds?: number };

const HOTEL_TYPES = new Set([
  "bed_and_breakfast",
  "budget_japanese_inn",
  "extended_stay_hotel",
  "guest_house",
  "hostel",
  "hotel",
  "inn",
  "japanese_inn",
  "lodging",
  "motel",
  "resort_hotel",
]);
const BUSINESS_STATUSES = new Set<BusinessStatus>([
  "OPERATIONAL",
  "CLOSED_TEMPORARILY",
  "CLOSED_PERMANENTLY",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeString(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const normalized = value.normalize("NFKC").trim();
  if (
    !normalized ||
    normalized.length > max ||
    /[\u0000-\u001F\u007F-\u009F]/u.test(normalized)
  ) {
    return undefined;
  }
  return normalized;
}

function safeMapsUri(value: unknown): string | undefined {
  const raw = safeString(value, 2_048);
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    const allowedHost =
      url.hostname === "maps.google.com" ||
      (url.hostname === "www.google.com" && url.pathname.startsWith("/maps"));
    return url.protocol === "https:" && allowedHost ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function parseHotel(value: unknown): SafeHotel | null {
  if (!isRecord(value) || value.source !== "google_places") return null;
  const placeId = safeString(value.placeId, 256);
  const requestedLocaleName = safeString(value.requestedLocaleName, 300);
  const primaryType = safeString(value.primaryType, 100);
  if (
    !placeId ||
    !/^[A-Za-z0-9_-]+$/.test(placeId) ||
    !requestedLocaleName ||
    !primaryType ||
    !HOTEL_TYPES.has(primaryType)
  ) {
    return null;
  }

  const formattedAddress = safeString(value.formattedAddress, 500);
  const businessStatus = BUSINESS_STATUSES.has(value.businessStatus as BusinessStatus)
    ? (value.businessStatus as BusinessStatus)
    : undefined;
  const googleMapsUri = safeMapsUri(value.googleMapsUri);

  let latitude: number | undefined;
  let longitude: number | undefined;
  if (value.latitude !== undefined || value.longitude !== undefined) {
    if (
      typeof value.latitude !== "number" ||
      typeof value.longitude !== "number" ||
      !Number.isFinite(value.latitude) ||
      !Number.isFinite(value.longitude) ||
      value.latitude < -90 ||
      value.latitude > 90 ||
      value.longitude < -180 ||
      value.longitude > 180
    ) {
      return null;
    }
    latitude = value.latitude;
    longitude = value.longitude;
  }

  return {
    placeId,
    requestedLocaleName,
    primaryType,
    source: "google_places",
    ...(formattedAddress ? { formattedAddress } : {}),
    ...(latitude !== undefined && longitude !== undefined
      ? { latitude, longitude }
      : {}),
    ...(businessStatus ? { businessStatus } : {}),
    ...(googleMapsUri ? { googleMapsUri } : {}),
  };
}

function parseSearchResponse(value: unknown): readonly SafeHotel[] | null {
  if (
    !isRecord(value) ||
    value.ok !== true ||
    value.schemaVersion !== "hotel-search.v1" ||
    !isRecord(value.data) ||
    value.data.source !== "google_places" ||
    !Array.isArray(value.data.results) ||
    value.data.results.length > 5
  ) {
    return null;
  }
  const hotels = value.data.results.map(parseHotel);
  return hotels.every((hotel): hotel is SafeHotel => hotel !== null) ? hotels : null;
}

function parseLocalizedName(
  value: unknown,
  expectedPlaceId: string,
  expectedLocale: "ar" | "en"
): SafeLocalizedName | null | undefined {
  if (
    !isRecord(value) ||
    value.ok !== true ||
    value.schemaVersion !== "hotel-name.v1" ||
    !isRecord(value.data) ||
    value.data.source !== "google_places" ||
    value.data.placeId !== expectedPlaceId
  ) {
    return undefined;
  }
  if (value.data.localizedName === null) return null;
  if (!isRecord(value.data.localizedName)) return undefined;
  const text = safeString(value.data.localizedName.text, 300);
  const languageCode = value.data.localizedName.languageCode;
  if (!text || (languageCode !== "ar" && languageCode !== "en")) return undefined;
  return languageCode === expectedLocale ? { text, languageCode } : null;
}

function statusFromResponse(status: number): "invalid" | "rateLimited" | "unavailable" {
  if (status === 400 || status === 413) return "invalid";
  if (status === 429) return "rateLimited";
  return "unavailable";
}

function distinctName(
  alternate: SafeLocalizedName | null,
  primary: string
): SafeLocalizedName | null {
  if (!alternate) return null;
  return alternate.text.normalize("NFKC").toLocaleLowerCase() ===
    primary.normalize("NFKC").toLocaleLowerCase()
    ? null
    : alternate;
}

// Official, unmodified Google Maps logo (Google_Maps_Attribution_Assets.zip):
// non-outlined variants for plain backgrounds, 18px high (policy: 16–19dp),
// with the required 10dp clear space on the sides and top and 5dp below.
function GoogleMapsAttribution({ label }: { label: string }) {
  return (
    <span className="inline-flex px-[10px] pb-[5px] pt-[10px] align-middle" translate="no">
      <Image src="/attribution/GoogleMaps_Logo_Gray.svg" alt={label} width={98} height={18} unoptimized className="h-[18px] w-auto dark:hidden" />
      <Image src="/attribution/GoogleMaps_Logo_White.svg" alt={label} width={98} height={18} unoptimized className="hidden h-[18px] w-auto dark:block" />
    </span>
  );
}

export function HotelAnalyzer({ enabled = false }: { enabled?: boolean }) {
  const { locale, t } = useLanguage();
  const th = t.analyzeHotel;
  const identity = th.identity;
  const [name, setName] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState<SearchState>({ kind: "idle" });
  const [selected, setSelected] = React.useState<SafeHotel | null>(null);
  const [alternateName, setAlternateName] = React.useState<SafeLocalizedName | null>(null);
  const [alternateError, setAlternateError] = React.useState(false);
  const resultRef = React.useRef<HTMLDivElement>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!enabled) return;
    const query = name.normalize("NFKC").trim();
    const normalizedCity = city.normalize("NFKC").trim();
    if (query.length < 2 || query.length > 120 || normalizedCity.length > 80) {
      setState({ kind: "error", error: "invalid" });
      return;
    }

    setSelected(null);
    setAlternateName(null);
    setAlternateError(false);
    setState({ kind: "loading" });
    try {
      const response = await fetch("/api/hotels/search", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          query,
          ...(normalizedCity ? { city: normalizedCity } : {}),
          locale,
        }),
      });
      if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        const error = statusFromResponse(response.status);
        const retryAfter = Number(response.headers.get("retry-after"));
        setState({
          kind: "error",
          error,
          ...(error === "rateLimited" && Number.isFinite(retryAfter) && retryAfter > 0
            ? { retryAfterSeconds: Math.ceil(retryAfter) }
            : {}),
        });
        return;
      }
      const hotels = parseSearchResponse(await response.json());
      if (!hotels) {
        setState({ kind: "error", error: "unavailable" });
      } else if (hotels.length === 0) {
        setState({ kind: "empty" });
      } else {
        setState({ kind: "results", hotels });
      }
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch {
      setState({ kind: "error", error: "unavailable" });
    }
  }

  async function selectHotel(hotel: SafeHotel) {
    setSelected(hotel);
    setAlternateName(null);
    setAlternateError(false);
    try {
      const alternateLocale = locale === "ar" ? "en" : "ar";
      const response = await fetch("/api/hotels/name", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ placeId: hotel.placeId, locale: alternateLocale }),
      });
      if (!response.ok) {
        await response.body?.cancel().catch(() => undefined);
        setAlternateError(true);
        return;
      }
      const localizedName = parseLocalizedName(
        await response.json(),
        hotel.placeId,
        alternateLocale
      );
      if (localizedName === undefined) {
        setAlternateError(true);
        return;
      }
      setAlternateName(distinctName(localizedName, hotel.requestedLocaleName));
    } catch {
      setAlternateError(true);
    }
  }

  const statusLabel = (status: BusinessStatus) => {
    if (status === "OPERATIONAL") return identity.statuses.operational;
    if (status === "CLOSED_TEMPORARILY") return identity.statuses.temporarilyClosed;
    return identity.statuses.permanentlyClosed;
  };

  // Known source place types get a localized label; any other value is shown as
  // the source sent it rather than guessed.
  const placeTypeLabel = (type: string) => {
    const labels: Readonly<Record<string, string>> = identity.placeTypes;
    return Object.hasOwn(labels, type) ? labels[type] : type.replaceAll("_", " ");
  };

  return (
    <>
      <PageHeader icon={Building2} title={th.title} subtitle={th.subtitle} />
      <div className="container mt-4 pb-20 sm:-mt-8">
        <Card className="mx-auto max-w-2xl shadow-xl">
          <CardContent className="p-6 md:p-8">
            {!enabled && (
              <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950" role="status">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                  <div>
                    <h2 className="font-bold">{identity.disabledTitle}</h2>
                    <p className="mt-1 text-sm leading-6">{identity.disabledBody}</p>
                  </div>
                </div>
              </div>
            )}
            <p className="mb-5 text-sm leading-6 text-muted-foreground">{identity.dataNotice}</p>
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="hotel-name">{th.inputLabel}</Label>
                <Input id="hotel-name" value={name} onChange={(event) => setName(event.target.value)} placeholder={th.inputPlaceholder} disabled={!enabled || state.kind === "loading"} minLength={2} maxLength={120} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hotel-city">{th.cityLabel}</Label>
                <Input id="hotel-city" value={city} onChange={(event) => setCity(event.target.value)} placeholder={th.cityPlaceholder} disabled={!enabled || state.kind === "loading"} maxLength={80} />
              </div>
              <Button type="submit" size="lg" className="w-full" disabled={!enabled || state.kind === "loading"}>
                {state.kind === "loading" ? (
                  <><LoaderCircle className="animate-spin" aria-hidden="true" />{identity.searching}</>
                ) : (
                  <><Search aria-hidden="true" />{identity.searchAction}</>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div ref={resultRef} tabIndex={-1} className="mx-auto mt-8 max-w-4xl scroll-mt-24 outline-none" aria-live="polite" aria-busy={state.kind === "loading"}>
          {state.kind === "error" && <Card><CardContent className="p-6 text-sm text-destructive">{identity.errors[state.error]}{state.error === "rateLimited" && state.retryAfterSeconds ? ` ${locale === "ar" ? `أعد المحاولة بعد ${state.retryAfterSeconds} ثانية.` : `Retry after ${state.retryAfterSeconds} seconds.`}` : null}</CardContent></Card>}
          {state.kind === "empty" && (
            <Card><CardContent className="p-6"><h2 className="font-display text-xl font-bold">{identity.emptyTitle}</h2><p className="mt-2 text-sm text-muted-foreground">{identity.emptyBody}</p></CardContent></Card>
          )}
          {state.kind === "results" && !selected && (
            <section aria-labelledby="hotel-results-title">
              <h2 id="hotel-results-title" className="font-display text-2xl font-bold">{identity.resultsTitle}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{locale === "ar"
                ? state.hotels.length === 1
                  ? "نتيجة واحدة مطابقة محتملة"
                  : state.hotels.length === 2
                    ? "نتيجتان مطابقتان محتملتان"
                    : state.hotels.length <= 10
                      ? `${state.hotels.length} نتائج مطابقة محتملة`
                      : `${state.hotels.length} نتيجة مطابقة محتملة`
                : `${state.hotels.length} ${identity.resultCount}`}</p>
              {state.hotels.length > 1 && <p className="mt-3 rounded-lg bg-muted p-3 text-sm">{identity.ambiguousBody}</p>}
              <div className="mt-4 grid gap-4">
                {state.hotels.map((hotel) => (
                  <Card key={hotel.placeId}>
                    <CardContent className="p-5">
                      <h3 className="font-display text-lg font-bold">{hotel.requestedLocaleName}</h3>
                      {hotel.formattedAddress && <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{hotel.formattedAddress}</p>}
                      <Button className="mt-4 w-full sm:w-auto" onClick={() => void selectHotel(hotel)}>{identity.selectAction}</Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <p className="mt-4 flex items-center text-sm text-muted-foreground">
                <span className="font-semibold">{identity.source}:</span>
                <GoogleMapsAttribution label={identity.attribution} />
              </p>
            </section>
          )}
          {selected && (
            <section aria-labelledby="selected-hotel-title">
              <Card><CardContent className="p-6 md:p-8">
                <p className="text-sm font-semibold text-teal">{identity.selectedTitle}</p>
                <h2 id="selected-hotel-title" className="mt-1 font-display text-2xl font-bold">{selected.requestedLocaleName}</h2>
                {alternateName && <p className="mt-2 text-sm"><span className="font-semibold">{identity.alternateName}: </span><span lang={alternateName.languageCode}>{alternateName.text}</span></p>}
                {alternateError && <p className="mt-3 text-sm text-muted-foreground">{identity.errors.alternateUnavailable}</p>}
                <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
                  {selected.formattedAddress && <div><dt className="font-semibold">{identity.address}</dt><dd className="mt-1 text-muted-foreground">{selected.formattedAddress}</dd></div>}
                  {selected.latitude !== undefined && selected.longitude !== undefined && <div><dt className="font-semibold">{identity.location}</dt><dd className="mt-1 text-muted-foreground" dir="ltr">{selected.latitude.toFixed(6)}, {selected.longitude.toFixed(6)}</dd></div>}
                  <div><dt className="font-semibold">{identity.placeType}</dt><dd className="mt-1 text-muted-foreground">{placeTypeLabel(selected.primaryType)}</dd></div>
                  {selected.businessStatus && <div><dt className="font-semibold">{identity.businessStatus}</dt><dd className="mt-1 text-muted-foreground">{statusLabel(selected.businessStatus)}</dd></div>}
                </dl>
                <div className="mt-6 flex flex-wrap items-center border-t border-border pt-4 text-sm">
                  <span className="font-semibold">{identity.source}:</span><GoogleMapsAttribution label={identity.attribution} />
                  {selected.googleMapsUri && <a href={selected.googleMapsUri} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal underline-offset-4 hover:underline">{identity.openSource}<ExternalLink className="size-3.5" aria-hidden="true" /></a>}
                </div>
              </CardContent></Card>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
