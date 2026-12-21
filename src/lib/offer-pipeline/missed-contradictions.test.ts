/**
 * Contradictions the 2026-12-21 check found missed, and the ordinary offers
 * that must stay clean: a contradiction the offer does not have is worse than
 * one that is missed.
 */

import { describe, expect, it } from "vitest";
import { runOfferPipeline } from "./pipeline";

async function run(text: string) {
  const result = await runOfferPipeline({ type: "text", text });
  if (result.status !== "ok") throw new Error(`pipeline ${result.status}`);
  return { facts: result.extraction.facts, analysis: result.analysis };
}
const codes = async (text: string) => (await run(text)).analysis.contradictions.map(({ code }) => code);

describe("per-person price written as «سعر الشخص»", () => {
  it.each([
    "سعر الشخص 5000 ريال لشخصين، الإجمالي 8500 ريال، فندق في دبي 5 ليال",
    "فندق في دبي 5 ليال لشخصين، سعر الشخص 5,000 ريال، السعر الإجمالي 8,500 ريال",
    "فندق في دبي لشخصين، سعر الفرد: ٥٠٠٠ ريال، السعر الإجمالي ٨٥٠٠ ريال",
    "فندق في دبي لشخصين، سعر الشخص الواحد 5,000 ريال، السعر الإجمالي 8,500 ريال",
    "Hotel in Dubai, 2 adults, per person price SAR 5,000, total price SAR 8,500",
  ])("flags a total that does not match: %s", async (text) => {
    expect(await codes(text)).toEqual(["price_total_mismatch"]);
  });

  it.each([
    ["matching total", "فندق في دبي لشخصين، سعر الشخص 5,000 ريال، السعر الإجمالي 10,000 ريال"],
    ["price for two people", "فندق في دبي، سعر الشخصين 8,500 ريال، السعر الإجمالي 8,500 ريال"],
    ["child fare", "سعر الشخص 5,000 ريال، 2 بالغين وطفل، سعر الطفل 2,500 ريال، الإجمالي 12,500 ريال"],
    ["child at half price", "السعر للشخص 5,000 ريال، 2 بالغين و1 طفل، سعر الطفل 50%، الإجمالي 12,500 ريال"],
    ["free child", "سعر الشخص 5,000 ريال، 2 بالغين وطفل، الأطفال مجانًا، الإجمالي 10,000 ريال"],
    ["discount", "السعر للشخص 5,000 ريال، لشخصين، خصم 1,000 ريال، السعر الإجمالي 9,000 ريال"],
    ["visa fee", "السعر للشخص 5,000 ريال، لشخصين، رسوم التأشيرة 500 ريال، السعر الإجمالي 10,500 ريال"],
    ["tax on top", "السعر للشخص 5,000 ريال، لشخصين، غير شامل الضريبة 15%، السعر الإجمالي 11,500 ريال"],
    ["rate per person per night", "فندق في دبي 5 ليالٍ لشخصين، سعر الشخص 500 ريال لليلة، السعر الإجمالي 5,000 ريال"],
  ])("stays clean: %s", async (_name, text) => {
    expect(await codes(text)).not.toContain("price_total_mismatch");
  });

  it("a discount does not excuse a total above the rate", async () => {
    expect(await codes("السعر للشخص 5,000 ريال، لشخصين، خصم 1,000 ريال، السعر الإجمالي 12,000 ريال")).toContain(
      "price_total_mismatch"
    );
  });

  it("an extra charge does not excuse a total below the rate", async () => {
    expect(
      await codes("السعر للشخص 5,000 ريال، لشخصين، رسوم التأشيرة 500 ريال، السعر الإجمالي 8,500 ريال")
    ).toContain("price_total_mismatch");
  });
});

describe("more nights than the trip dates hold", () => {
  it.each([
    "فندق في دبي لمدة 5 ليالٍ من 10 فبراير 2027 إلى 13 فبراير 2027، لشخصين، السعر الإجمالي 8,500 ريال",
    "فندق في دبي، 5 ليالٍ، من 10/02/2027 إلى 13/02/2027، لشخصين، السعر الإجمالي 8,500 ريال",
    "فندق في دبي من ١٠ إلى ١٣ فبراير لمدة ٥ ليالٍ",
    "تواريخ السفر: 10-13 فبراير 2027\nالمدة: 5 ليالٍ\nفندق في دبي",
    "فندق في دبي، تاريخ السفر 10 فبراير 2027، العودة 13 فبراير 2027، 5 ليالٍ",
    "Hotel in Dubai for 5 nights, 10 February 2027 to 13 February 2027, 2 adults",
    "Hotel in Dubai, 5 nights (February 10 - 13, 2027)",
    "عرض باريس 6 ليالٍ من 30 ديسمبر إلى 2 يناير",
  ])("flags %s", async (text) => {
    const { facts, analysis } = await run(text);
    expect(analysis.contradictions.map(({ code }) => code)).toEqual(["nights_dates_mismatch"]);
    expect(facts.travelDates).toBeDefined();
    expect(analysis.checklist.find(({ key }) => key === "nights")?.status).toBe("conflicting");
  });

  it("states both numbers", async () => {
    const { analysis } = await run("فندق في دبي لمدة 5 ليالٍ من 10 إلى 13 فبراير 2027");
    expect(analysis.contradictions[0].message.ar).toBe(
      "عدد الليالي المذكور (5) أكبر من عدد الليالي بين تاريخي الرحلة (3)."
    );
    expect(analysis.contradictions[0].evidence).toEqual(["5 ليالٍ", "من 10 إلى 13 فبراير 2027"]);
  });

  it.each([
    ["same length", "فندق في دبي لمدة 5 ليالٍ من 10 إلى 15 فبراير 2027"],
    ["across a month", "5 ليالٍ في دبي\nتواريخ السفر: 28 أكتوبر - 2 نوفمبر 2026"],
    ["across a year", "عرض باريس 5 ليالٍ من 29 ديسمبر 2026 إلى 3 يناير 2027"],
    ["28 February with no year", "فندق في دبي 2 ليالٍ من 28 فبراير إلى 1 مارس"],
    ["overnight flight", "تواريخ السفر: 10 - 16 فبراير\nفندق في لندن 5 ليالٍ"],
    ["travel window", "3 ليالٍ في دبي، السفر خلال الفترة من 1 إلى 3 فبراير"],
    ["repeating departures", "تركيا 6 ليالٍ، السفر كل خميس من 1 إلى 5 مايو"],
    ["booking window", "فندق في دبي 5 ليالٍ، العرض ساري من 10 إلى 13 فبراير"],
    ["reservation window", "فندق في دبي 5 ليالٍ، احجز من 10 إلى 13 فبراير"],
    ["promotion dates", "عرض خاص 10-13 فبراير، 5 ليالٍ في دبي"],
    ["free cancellation", "5 nights in Dubai. Free cancellation from 1 to 3 February"],
    ["split trip", "7 ليالٍ: دبي من 10 إلى 14 فبراير، أبوظبي من 14 إلى 17 فبراير"],
    ["split trip on a travel line", "الرحلة 7 ليالٍ، 10-14 فبراير دبي، 14-17 فبراير أبوظبي"],
    ["several stays", "4 ليالٍ في دبي من 10 إلى 14 فبراير، ثم 3 ليالٍ في أبوظبي"],
    ["free night", "Stay 5 nights, pay 4 nights, 10 to 14 February"],
  ])("stays clean: %s", async (_name, text) => {
    expect(await codes(text)).not.toContain("nights_dates_mismatch");
  });
});

describe("breakfast both included and not included", () => {
  it.each([
    "فندق في دبي 5 ليالٍ شامل الإفطار، والسعر الإجمالي 8,500 ريال. الإفطار غير مشمول.",
    "الإفطار غير مشمول في السعر\nفندق في دبي 5 ليالٍ\nشامل الإفطار والضرائب",
    "Hotel in Dubai for 5 nights, breakfast included, total price 8,500 SAR, breakfast not included",
    "فندق في دبي 5 ليالٍ شامل الإفطار\nالسعر لا يشمل: التأمين، الإفطار، التأشيرة",
    "فندق في دبي 5 ليالٍ شامل الإفطار\nالسعر لا يشمل الإفطار",
    "فندق في دبي 5 ليالٍ شامل الإفطار\nغير مشمول:\n- التأشيرة\n- الإفطار",
    "Hotel in Dubai for 5 nights, breakfast included\nNot included: visa, breakfast",
  ])("flags %s", async (text) => {
    const { analysis } = await run(text);
    expect(analysis.contradictions.map(({ code }) => code)).toEqual(["conflicting_board"]);
    expect(analysis.contradictions[0].evidence).toHaveLength(2);
    expect(analysis.checklist.find(({ key }) => key === "board")?.status).toBe("conflicting");
  });

  it.each([
    ["included only", "فندق في دبي 5 ليالٍ شامل الإفطار"],
    ["excluded only", "فندق في دبي 5 ليالٍ، الإفطار غير مشمول"],
    ["children", "فندق في دبي شامل الإفطار، الإفطار غير مشمول للأطفال"],
    ["departure day", "فندق في دبي شامل الإفطار، الإفطار غير مشمول يوم المغادرة"],
    ["on the flight", "فندق في دبي شامل الإفطار، الإفطار غير مشمول في الرحلة الجوية"],
    ["two hotels", "فندق مارينا شامل الإفطار، فندق النخيل الإفطار غير مشمول"],
    ["two rooms", "الغرفة القياسية: الإفطار غير مشمول\nالغرفة الديلوكس: شامل الإفطار"],
    ["options", "الخيار الأول شامل الإفطار بسعر 600 ريال، الثاني الإفطار غير مشمول بسعر 500 ريال"],
    ["two rates", "مع الإفطار 600 ريال، بدون الإفطار 500 ريال"],
    ["exclusion heading on the next line", "فندق في دبي 5 ليالٍ\nشامل الإفطار\nغير مشمول:\n- التأشيرة\n- التأمين"],
    ["exclusion heading without a colon", "شامل الإفطار\nغير مشمول\n- التأشيرة"],
    ["exclusion heading on the same line", "شامل الإفطار غير مشمول: التأشيرة"],
    ["unpunctuated line", "شامل الإفطار غير مشمول التأشيرة"],
    ["English heading on the next line", "With breakfast\nNot included: visa, insurance"],
    ["tax excluded, breakfast in its own clause", "السعر غير شامل الضريبة، شامل الإفطار"],
    ["other meals listed as excluded", "يشمل: الإفطار، النقل\nلا يشمل: الغداء، العشاء"],
    ["breakfast listed under inclusions", "غير مشمول:\n- التأشيرة\nيشمل:\n- الإفطار\nشامل الإفطار"],
    ["breakfast on arrival day excluded", "شامل الإفطار\nلا يشمل: إفطار يوم الوصول"],
    ["excluded list then an inclusion", "لا يشمل: التأشيرة، التأمين، ويشمل الإفطار"],
    ["another meal", "شامل الإفطار، العشاء غير مشمول"],
  ])("stays clean: %s", async (_name, text) => {
    expect(await codes(text)).not.toContain("conflicting_board");
  });
});

describe("nights listed city by city", () => {
  it.each([
    ["lines", "عرض تركيا 8 ليالٍ\nإسطنبول 4 ليالٍ\nطرابزون 4 ليالٍ", 8],
    ["one line", "8 ليالٍ: إسطنبول 4 ليالٍ، طرابزون 4 ليالٍ", 8],
    ["joined by «و»", "باقة تركيا 8 ليالٍ، إسطنبول 5 ليالٍ وطرابزون 3 ليالٍ", 8],
    ["bullets", "باقة جورجيا 7 ليالٍ\n- تبليسي: 4 ليالٍ\n- باتومي: 3 ليالٍ", 7],
    ["brackets", "باقة جورجيا 7 ليالٍ (تبليسي 4 ليالٍ + باتومي 3 ليالٍ)", 7],
    ["count before the city", "باقة تركيا 8 ليالٍ: ٤ ليالٍ إسطنبول، ٤ ليالٍ طرابزون", 8],
    ["three cities", "باقة أوروبا 10 ليالٍ: باريس 4 ليالٍ، أمستردام 3 ليالٍ، بروكسل 3 ليالٍ", 10],
    ["total last", "إسطنبول 4 ليالٍ\nطرابزون 4 ليالٍ\nالإجمالي 8 ليالٍ", 8],
    ["country as the total's label", "تركيا 8 ليالٍ: إسطنبول 5 ليالٍ، طرابزون 3 ليالٍ", 8],
    ["package named after one city", "باقة إسطنبول 8 ليالٍ: إسطنبول 5 ليالٍ، طرابزون 3 ليالٍ", 8],
    ["a city visited twice", "إسطنبول 3 ليالٍ، بورصة 2 ليالٍ، إسطنبول 1 ليلة، المجموع 6 ليالٍ", 6],
    ["trip title before the list", "رحلة أوروبا: باريس (4 ليالٍ)، روما (3 ليالٍ)، المدة 7 ليالٍ", 7],
    ["areas missing from the dictionary", "عرض بالي 7 ليالٍ: أوبود 3 ليالٍ، سيمينياك 4 ليالٍ", 7],
    ["one known and one unknown place", "عرض تركيا: إسطنبول 4 ليالٍ، قرية جبلية 4 ليالٍ، المدة 8 ليالٍ", 8],
    ["options", "عرض جورجيا 6 ليالٍ\nالخيار الأول: تبليسي 3 ليالٍ، باتومي 3 ليالٍ\nالخيار الثاني: تبليسي 4 ليالٍ، باتومي 2 ليالٍ", 6],
    ["English", "Turkey package 8 nights\nIstanbul - 5 nights\nTrabzon - 3 nights", 8],
    ["no punctuation", "8 ليالٍ إسطنبول 5 ليالٍ طرابزون 3 ليالٍ", 8],
  ])("reads the cities as parts of the trip: %s", async (_name, text, nights) => {
    const { facts, analysis } = await run(text);
    expect(analysis.contradictions).toEqual([]);
    expect(facts.nights?.value).toBe(nights);
  });

  it("does not confirm one city's nights as the trip's", async () => {
    for (const text of ["إسطنبول 4 ليالٍ\nطرابزون 4 ليالٍ", "إسطنبول 5 ليالٍ، طرابزون 3 ليالٍ"]) {
      const { facts, analysis } = await run(text);
      expect(analysis.contradictions).toEqual([]);
      expect(facts.nights).toBeUndefined();
    }
  });

  it.each([
    ["cities that do not add up", "8 ليالٍ: إسطنبول 4 ليالٍ، طرابزون 3 ليالٍ"],
    ["unknown places that do not add up", "عرض بالي 7 ليالٍ: أوبود 3 ليالٍ، سيمينياك 3 ليالٍ"],
    ["alternative tiers", "الذهبية 7 ليالٍ\nالفضية 4 ليالٍ\nالبرونزية 3 ليالٍ"],
    ["one city with two values", "عرض دبي 5 ليالٍ، السعر 3000 ريال، دبي 6 ليالٍ"],
    ["no city named", "عرض إلى مسقط يتضمن 4 ليالٍ، ويذكر لاحقًا 6 ليالٍ"],
  ])("still flags %s", async (_name, text) => {
    expect(await codes(text)).toContain("conflicting_nights");
  });

  it("never reads one city's dates against the whole trip", async () => {
    expect(
      await codes("باقة تركيا 8 ليالٍ\nإسطنبول 4 ليالٍ من 1 إلى 5 مايو\nطرابزون 4 ليالٍ من 5 إلى 9 مايو")
    ).toEqual([]);
  });
});
