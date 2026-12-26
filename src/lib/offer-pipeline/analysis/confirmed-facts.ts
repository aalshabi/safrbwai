/**
 * Build the list of confirmed facts — only facts that are actually present and
 * carry evidence are included. A fact without evidence is never surfaced.
 */

import type { ExtractedOfferFacts, Fact } from "@/lib/offer-pipeline/types";
import type { Bi } from "@/lib/offer-pipeline/types";
import type { ConfirmedFact, OfferObservations } from "./types";
import { FIELDS } from "./required-fields";

function labelFor(key: string): Bi {
  return FIELDS.find((f) => f.key === key)?.label ?? { ar: key, en: key };
}

export function buildConfirmedFacts(
  facts: ExtractedOfferFacts,
  observations?: OfferObservations
): ConfirmedFact[] {
  const out: ConfirmedFact[] = [];

  /**
   * `label` is passed only for a fact with no entry in the field registry —
   * flight is extracted and shown, but is neither required nor recommended of
   * every offer, so it deliberately stays out of the checklist and the
   * missing-fields list.
   */
  const add = (key: string, fact: Fact<unknown> | undefined, label?: Bi) => {
    if (!fact || !fact.evidence) return; // never surface a fact without evidence
    out.push({
      key,
      label: label ?? labelFor(key),
      value: fact.value,
      evidence: fact.evidence,
      confidenceType: "exact",
    });
  };

  const priceLabels: Record<string, Bi> = {
    totalPrice: { ar: "إجمالي الرحلة", en: "Trip total" },
    perPersonPrice: { ar: "السعر للشخص", en: "Price per person" },
    perNightPrice: { ar: "السعر لليلة", en: "Price per night" },
    statedPrice: { ar: "السعر المذكور (دون أساس محدد)", en: "Stated price (basis unspecified)" },
  };
  const basisFacts = [
    ["totalPrice", facts.totalPrice],
    ["perPersonPrice", facts.perPersonPrice],
    ["perNightPrice", facts.perNightPrice],
    ["statedPrice", facts.statedPrice],
  ] as const;
  for (const [key, fact] of basisFacts) {
    if (!fact) continue;
    out.push({
      key,
      label: priceLabels[key],
      value: fact.value,
      evidence: fact.evidence,
      confidenceType: "exact",
    });
  }
  add("currency", facts.currency);
  if (new Set(observations?.nights?.map(({ value }) => value) ?? []).size <= 1) {
    add("nights", facts.nights);
  }
  add("travelDates", facts.travelDates);
  add("destination", facts.destination);
  add("travellers", facts.travelers);
  add("accommodation", facts.accommodation);
  add("roomType", facts.roomType, { ar: "نوع الغرفة", en: "Room type" });
  add("board", facts.board);
  add("baggage", facts.baggage);
  add("flight", facts.flight, { ar: "الطيران", en: "Flight" });
  add("transfers", facts.transfer);
  add("taxes", facts.taxes);
  add("cancellationPolicy", facts.cancellationPolicy);
  add("insurance", facts.insurance);
  add("visa", facts.visa);
  add("transitDuration", facts.transitDuration, { ar: "مدة الترانزيت", en: "Transit duration" });
  add("stopCount", facts.stopCount, { ar: "عدد التوقفات", en: "Number of stops" });
  add("airportChange", facts.airportChange, { ar: "تغيير المطار", en: "Airport change" });

  return out;
}
