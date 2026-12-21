/**
 * TravelDatesRule — extracts the trip's dates EXACTLY as stated, only when the
 * offer gives a range ("من 8 إلى 15 نوفمبر 2026", "8–15/11/2026", "from 8 to
 * 15 November"). A single date is not enough: it may be an offer deadline
 * ("العرض حتى 30 نوفمبر") rather than when the traveller goes. A range on a
 * line about one stay ("الإقامة الأولى: 8–12 نوفمبر", "Hotel 1 check-in") is
 * that hotel's dates, not the trip's, and a booking-validity range ("العرض
 * ساري من 8 إلى 15 نوفمبر") is not a trip at all; both are skipped. Any other
 * range must show it is the trip's: its line names travel or dates ("تواريخ
 * السفر", "📅", "Travel dates") or holds nothing but the range under a
 * heading that is not about a stay, validity or cancellation, so a
 * cancellation window or other period is never taken for the trip.
 *
 * When the offer states one range and one night count side by side («5 ليالٍ من
 * 10 إلى 13 فبراير»), or a labelled departure and return, those are the trip's
 * dates even on a line that also names the hotel. The nights between the dates
 * are then reported, so a night count that cannot fit them is visible.
 */

import type { ExtractionRule, RuleResult } from "../rule";
import { exact, toWesternDigits } from "../utils";
import { extractNightObservations, hasSeveralStays } from "./nights-rule";

const MONTH =
  "(?:يناير|فبراير|مارس|أبريل|ابريل|إبريل|مايو|يونيو|يونيه|يوليو|يوليه|أغسطس|اغسطس|سبتمبر|أكتوبر|اكتوبر|نوفمبر|ديسمبر|" +
  "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
/** A day of the month, never part of a longer number ("2026" holds "26"). */
const DAY = "(?<!\\d)(?:[12]\\d|3[01]|0?[1-9])(?!\\d)";
const YEAR = "(?:20\\d{2})";
const TO = "\\s*(?:-|–|—|إلى|الى|حتى|لغاية|to|until|till)\\s*";
const NUMERIC_DATE = `${DAY}[/.-](?:1[0-2]|0?[1-9])(?:[/.-]${YEAR})?(?!\\d)`;

const RANGE = new RegExp(
  [
    // "من 8 إلى 15 نوفمبر 2026", "8 - 15 November", "28 October 2026 - 3 November 2026"
    `(?:(?:من|from)\\s+)?${DAY}(?:\\s+${MONTH}(?:,?\\s+${YEAR})?)?${TO}${DAY}\\s+${MONTH}(?:,?\\s+${YEAR})?`,
    // "November 8 - 15, 2026", "October 28, 2026 - November 3, 2026"
    `${MONTH}\\s+${DAY}(?:,?\\s+${YEAR})?${TO}(?:${MONTH}\\s+)?${DAY}(?:,?\\s+${YEAR})?`,
    // "من 8/11/2026 إلى 15/11/2026"
    `(?:(?:من|from)\\s+)?${NUMERIC_DATE}${TO}${NUMERIC_DATE}`,
    // "8–15/11/2026": the second endpoint carries the month and year
    `(?:(?:من|from)\\s+)?${DAY}${TO}${NUMERIC_DATE}`,
  ].join("|"),
  "giu"
);

const STAY_LINE =
  /(?:إقامة|الإقامة|فندق|الفندق|منتجع|المنتجع|الدخول|الخروج|\bstay\b|\bhotel\b|\bresort\b|check[-\s]?(?:in|out))/iu;

/** When the offer can be booked or cancelled, not when the traveller goes. */
const VALIDITY_LINE =
  /(?:ساري|سارية|صالح|صالحة|صلاحية|العرض\s+(?:من|حتى|لغاية)|الحجز|احجز|إلغاء|الإلغاء|استرداد|\bvalid\b|\bvalidity\b|\bbook(?:ing)?\b|\boffer\s+(?:ends|expires|runs)\b|\bexpires?\b|\bcancel(?:l?ation)?\b|\brefund)/iu;

const TRAVEL_LINE =
  /(?:السفر|الرحلة|تاريخ|تواريخ|المغادرة|الذهاب|العودة|📅|🗓|\btravel\b|\btrip\b|\bdates?\b|\bdepart(?:ure|ing)?\b|\breturn\b)/iu;

/** A line that is only the range, perhaps with an emoji, bullet or «من». */
function onlyRange(line: string, range: string): boolean {
  return line.replace(range, "").replace(/[^\p{L}\p{N}]/gu, "").replace(/^(?:من|from)$/iu, "") === "";
}

function lineAround(text: string, index: number): string {
  const start = text.lastIndexOf("\n", index) + 1;
  const end = text.indexOf("\n", index);
  return text.slice(start, end < 0 ? undefined : end);
}

/** The nearest non-blank line above the one holding `index` (its heading). */
function lineAbove(text: string, index: number): string {
  let end = text.lastIndexOf("\n", index);
  while (end > 0) {
    const start = text.lastIndexOf("\n", end - 1) + 1;
    const line = text.slice(start, end);
    if (line.trim() !== "") return line;
    end = start - 1;
  }
  return "";
}

/** The clause around a span: no comma, semicolon, full stop or line break inside. */
function clauseOf(text: string, start: number, end: number): string {
  const before = text.slice(0, start).search(/[^.،,;؛\n]*$/);
  const after = text.slice(end).search(/[.،,;؛\n]/);
  return text.slice(before, after === -1 ? text.length : end + after);
}

/** A period the trip may start in, or a choice of dates, rather than the trip's own dates. */
const WINDOW_CLAUSE =
  /(?:خلال|(?<![\p{L}])كل(?![\p{L}])|يومي|أسبوعي|مواعيد|\bevery\b|\bdaily\b|\bweekly\b|الفترة|فترة|بين|انطلاق|الانطلاق|متاح|اختر|عروض|\bbetween\b|\bduring\b|\bany\b|\bdepartures\b|\bavailable\b|\bwindow\b)/iu;
const NIGHTS_WORD = "(?:ليال(?:ٍ|ي)?|ليلة|ليلتان|ليلتين|nights?)";
/** A night count right before the range: «5 ليالٍ من …», "5 nights (10–13 February)". */
const COUNT_BEFORE = new RegExp(`${NIGHTS_WORD}\\s*[،,:(–—-]?\\s*$`, "iu");
/** A night count right after the range: «… لمدة 5 ليالٍ», "10–13 February (5 nights)". */
const COUNT_AFTER = new RegExp(
  `^\\s*[،,:(–—-]?\\s*(?:ل?مدة\\s+|for\\s+)?(?:\\d{1,3}[\\s-]*)?${NIGHTS_WORD}`,
  "iu"
);
const PROMOTION = /(?:عرض|عروض|\boffers?\b|\bpromo)/iu;

const FULL_DATE = `(?:${DAY}\\s+${MONTH}(?:,?\\s+${YEAR})?|${MONTH}\\s+${DAY}(?:,?\\s+${YEAR})?|${NUMERIC_DATE})`;
/** «السفر 10 فبراير 2027، العودة 13 فبراير 2027», "Departure: 10 February, return: 13 February". */
const DEPART_RETURN = new RegExp(
  `(?:السفر|الذهاب|المغادرة|\\bdepart(?:ure|ing)?\\b)\\s*(?:يوم|on)?\\s*[:：]?\\s*(${FULL_DATE})\\s*[،,;؛|\\n–-]?\\s*(?:و\\s*)?(?:and\\s+)?(?:تاريخ\\s+)?(?:و?العودة|\\breturn(?:ing)?\\b)\\s*(?:date)?\\s*(?:يوم|on)?\\s*[:：]?\\s*(${FULL_DATE})`,
  "iu"
);

const MONTH_NUMBERS: readonly RegExp[] = [
  /^(?:يناير|jan)/i, /^(?:فبراير|feb)/i, /^(?:مارس|mar)/i, /^(?:[أاإ]بريل|apr)/i,
  /^(?:مايو|may)/i, /^(?:يوني|jun)/i, /^(?:يولي|jul)/i, /^(?:[أا]غسطس|aug)/i,
  /^(?:سبتمبر|sep)/i, /^(?:[أا]كتوبر|oct)/i, /^(?:نوفمبر|nov)/i, /^(?:ديسمبر|dec)/i,
];
interface PartialDate {
  day: number;
  month?: number;
  year?: number;
}

function readDate(part: string): PartialDate | null {
  const year = /20\d{2}/.exec(part)?.[0];
  const rest = year ? part.replace(year, " ") : part;
  const numbers = (rest.match(/\d{1,2}/g) ?? []).map(Number);
  if (numbers.length === 0) return null;
  const name = new RegExp(MONTH, "iu").exec(rest)?.[0];
  const named = name ? MONTH_NUMBERS.findIndex((re) => re.test(name)) + 1 : 0;
  return { day: numbers[0], month: named || numbers[1], year: year ? Number(year) : undefined };
}

/** Days since the epoch, or null for a date that does not exist (31 February). */
function dayNumber(year: number, month: number, day: number): number | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date.getTime() / 86_400_000 : null;
}

/**
 * The nights between two stated dates. A part one date leaves out comes from
 * the other ("8 – 15 November 2026"); with no year at all a leap year is
 * used, so the count is never too small. Null when the dates do not parse or
 * do not run forward.
 */
function nightsBetween(startText: string, endText: string): number | null {
  const start = readDate(startText);
  const end = readDate(endText);
  if (!start || !end) return null;
  const startMonth = start.month ?? end.month;
  const endMonth = end.month ?? start.month;
  if (!startMonth || !endMonth) return null;
  const wraps = endMonth < startMonth ? 1 : 0;
  const startYear = start.year ?? (end.year !== undefined ? end.year - wraps : 2028 - wraps);
  const endYear = end.year ?? startYear + wraps;
  const from = dayNumber(startYear, startMonth, start.day);
  const to = dayNumber(endYear, endMonth, end.day);
  return from === null || to === null || to <= from ? null : to - from;
}

function rangeNights(range: string): number | null {
  // Split at the range separator, not at the dashes inside "8-11-2026".
  const parts = range.split(/\s*(?:–|—|إلى|الى|حتى|لغاية|\bto\b|\buntil\b|\btill\b)\s*|\s+-\s+/iu);
  const [start, end] = parts.length === 2 ? parts : range.split("-");
  return parts.length === 2 || range.split("-").length === 2 ? nightsBetween(start, end) : null;
}

/** The one range that sits beside the offer's one night count, whatever else its line names. */
function rangeBesideNights(text: string, ranges: RegExpMatchArray[]): RegExpMatchArray | undefined {
  if (ranges.length !== 1 || hasSeveralStays(text) || extractNightObservations(text).length !== 1) return undefined;
  const [range] = ranges;
  const start = range.index ?? 0;
  const end = start + range[0].length;
  if (COUNT_BEFORE.test(text.slice(0, start))) return range;
  // «عرض خاص 10–13 فبراير، 5 ليالٍ»: the range may be when the promotion runs.
  return COUNT_AFTER.test(text.slice(end)) && !PROMOTION.test(clauseOf(text, start, end)) ? range : undefined;
}

export const travelDatesRule: ExtractionRule = {
  key: "travelDates",
  apply(text: string): RuleResult {
    const normalized = toWesternDigits(text);
    const all = [...normalized.matchAll(RANGE)];
    // Ranges that may be the trip's: a booking or cancellation period never is.
    const candidates = all.filter((match) => {
      const start = match.index ?? 0;
      return !VALIDITY_LINE.test(clauseOf(normalized, start, start + match[0].length));
    });
    const m =
      all.find((match) => {
        const line = lineAround(normalized, match.index ?? 0);
        if (STAY_LINE.test(line) || VALIDITY_LINE.test(line)) return false;
        if (TRAVEL_LINE.test(line)) return true;
        // A bare range takes its meaning from the heading above it
        // ("Hotel 1:", "Free cancellation:").
        if (!onlyRange(line, match[0])) return false;
        const heading = lineAbove(normalized, match.index ?? 0);
        return !STAY_LINE.test(heading) && !VALIDITY_LINE.test(heading);
      }) ?? rangeBesideNights(normalized, candidates);
    if (!m || m.index === undefined) {
      const pair = all.length === 0 ? DEPART_RETURN.exec(normalized) : null;
      if (!pair) return { facts: {}, warnings: [] };
      const evidence = text.slice(pair.index, pair.index + pair[0].length).trim();
      const nights = nightsBetween(pair[1], pair[2]);
      return {
        facts: { travelDates: exact(evidence, evidence) },
        warnings: [],
        ...(nights !== null ? { observations: { dateSpans: [{ nights, evidence }] } } : {}),
      };
    }
    const evidence = text.slice(m.index, m.index + m[0].length).trim();
    // Several different ranges may each cover one part of the trip, and a
    // window the trip may start in says nothing about its length.
    const single = new Set(candidates.map((match) => match[0].replace(/\s+/g, " ").trim())).size === 1;
    const window = WINDOW_CLAUSE.test(clauseOf(normalized, m.index, m.index + m[0].length));
    const nights = single && !window && !hasSeveralStays(normalized) ? rangeNights(m[0]) : null;
    return {
      facts: { travelDates: exact(evidence, evidence) },
      warnings: [],
      ...(nights !== null ? { observations: { dateSpans: [{ nights, evidence }] } } : {}),
    };
  },
};
