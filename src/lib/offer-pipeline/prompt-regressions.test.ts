import { describe, expect, it } from "vitest";
import { runOfferPipeline } from "./pipeline";
import { extractNightObservations } from "./extractors/text/rules/nights-rule";

async function analyze(text: string) {
  const outcome = await runOfferPipeline({ type: "text", text });
  if (outcome.status !== "ok") throw new Error(outcome.status);
  return outcome;
}

describe("synthetic owner regression cases", () => {
  it("reads the stated English party, flight, and airport transfer", async () => {
    const result = await analyze("Maldives package for two people, 4 nights water villa, round-trip economy flights, airport transfers included. Free cancellation until 1 January.");
    expect(result.extraction.facts.travelers?.value.adults).toBe(2);
    expect(result.extraction.facts.flight?.value.included).toBe(true);
    expect(result.extraction.facts.transfer?.value.included).toBe(true);
    expect(result.extraction.facts.cancellationPolicy?.evidence).toContain("Free cancellation until 1 January");
  });

  it("keeps excluded seaplane transfers and the stated villa", async () => {
    const result = await analyze("Maldives package, 4 nights water villa, half board, total USD 3,400 for two, seaplane transfer not included.");
    expect(result.extraction.facts.travelers?.value.adults).toBe(2);
    expect(result.extraction.facts.accommodation?.value).toBe("water villa");
    expect(result.extraction.facts.transfer?.value.included).toBe(false);
  });

  it("shows both Istanbul conflicts and the stated hotel", async () => {
    const input = "باقة إسطنبول 7 ليالٍ بسعر 6,200 ريال للشخصين. البرنامج 6 ليالٍ في فندق تقسيم. السعر 5,900 ريال شامل الضريبة.";
    const result = await analyze(input);
    expect(extractNightObservations(input).map(({ value }) => value)).toEqual([7, 6]);
    expect(result.extraction.facts.accommodation?.value).toBe("فندق تقسيم");
    expect(result.analysis.contradictions.map(({ code }) => code)).toEqual(expect.arrayContaining(["multiple_prices", "conflicting_nights"]));
    expect(result.analysis.confirmedFacts.some(({ key }) => key === "nights")).toBe(false);
  });
});
