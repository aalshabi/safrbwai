/**
 * BoardRule — extracts the meal/board plan as a canonical code
 * (RO/BB/HB/FB/AI). Only explicit board signals are accepted. If two different
 * board plans are signalled, the result is ambiguous → no fact + a warning.
 */

import type { ExtractionRule, RuleResult } from "../rule";
import { inExcludedSection, pricedSeparately, sectionHeading } from "../signals";
import { exact } from "../utils";
import { hasSeveralStays } from "./nights-rule";

interface BoardSignal {
  code: string;
  re: RegExp;
}

// Order does not imply priority; every signal is tested and conflicts are flagged.
const BOARD_SIGNALS: BoardSignal[] = [
  { code: "AI", re: /all[-\s]?inclusive|(?:شامل|الكل)\s*(?:كلي|شامل)|الكل\s*شامل/i },
  { code: "FB", re: /full[-\s]?board|إقامة\s*كاملة|جميع\s*الوجبات|ثلاث\s*وجبات|\bFB\b/i },
  { code: "HB", re: /half[-\s]?board|نصف\s*إقامة|إفطار\s*و?عشاء|\bHB\b/i },
  {
    code: "BB",
    re: /bed\s*(?:and|&|\+)?\s*breakfast|breakfast\s+(?:is\s+)?included|(?:ال)?إفطار\s*(?:مشمول|شامل|مجاني)(?![\u0600-\u06FF])|(?:ال)?إفطار\s*(?:ال)?(?:بوفيه|يومي)|(?:شامل[ةه]?|يشمل|تشمل)\s*(?:الضرائب(?:\s+والرسوم)?|الرسوم)?\s*(?:،?\s*و)?\s*(?:ال)?إفطار|includ(?:es?|ing)\s+(?:(?:all\s+)?(?:taxes(?:\s+and\s+fees)?|fees)\s*(?:,\s*|\s+(?:and|&)\s+))?breakfast|with\s+breakfast|مع\s*(?:ال)?إفطار|(?:ال)?إفطار\s*فقط|\bBB\b/i,
  },
  // «بدون الإفطار للأطفال» excludes it for some guests only (see QUALIFIED_EXCLUSION).
  { code: "RO", re: /room\s*only|بدون\s*وجبات|بدون\s*(?:ال)?إفطار(?!\s*(?:لل|في\s+يوم|يوم|عدا|ما\s+عدا|إلا))|\bRO\b/i },
];

/** «الإفطار غير شامل» / "breakfast not included": no breakfast, but not yet proof of room only. */
const BREAKFAST_EXCLUDED =
  /(?:ال)?إفطار\s*غير\s*(?:مشمول|شامل)[ةه]?|breakfast\s+(?:is\s+)?not\s+included|\b(?:no|excluding|without)\s+breakfast/iu;
/** Any other meal the offer mentions; with one, a breakfast exclusion says nothing about the board. */
const SCOPED_PLAN =
  /^\s*(?:for\s+(?:(?:(?:\d+|one|two|three|four|five)\s+)?(?:child(?:ren)?|kids?|infants?|bab(?:y|ies)|toddlers?|teens?|teenagers?|seniors?|elderly)\b|the\s+first|one\s+(?:day|night))|on\s+(?:the\s+)?(?:first|last|arrival|departure)|(?:for|on|during)\s+[^.,;\n]{0,30}\bonly\b|(?:for|on|during)\s+[^.,;\n]{0,40}\b(?:except|excluding|but\s+not)\b|[^.,;،\n]{0,40}(?:عدا|باستثناء)|للأطفال|للطفل|للبالغين|للكبار|للرضع|للرضّع|لكبار\s+السن|للمسنين|للمراهقين|في\s+(?:اليوم|أول|آخر)|يوم(?![\p{L}])|عدا|ما\s+عدا|إلا|[^.,;،\n]{0,30}فقط\s+لل)/iu;
/** An exclusion limited to some guests or days ("for children", «يوم المغادرة») says nothing about the whole stay. */
// "For all guests", "for the entire stay", «للجميع» cover the whole booking and are not a scope,
// unless an exception follows ("for all guests except children").
const QUALIFIED_EXCLUSION =
  /^\s*(?:(?:for|on|during)\s+(?!(?:all(?!\s+(?:the\s+)?adults?\b)|every(?:one|body)?|the\s+(?:entire|whole|full)|(?:the\s+)?(?:whole|entire)\s+stay)\b(?![^.,;\n]*\b(?:except|excluding|but\s+not)\b))|except|unless|لل(?!(?:جميع|كل)(?![^.,;،\n]*(?:عدا|باستثناء|إلا)))|للأطفال|في\s+يوم|يوم|عدا|ما\s+عدا|إلا)/iu;
/** Meals the offer itself excludes ("lunch and dinner not included", «بدون غداء أو عشاء») name no other plan. */
const MEAL_WORD = "(?:lunch|dinner|meals?|(?:ال)?غداء|(?:ال)?عشاء|(?:ال)?وجبات)";
const MEAL_LIST = `${MEAL_WORD}(?:\\s*(?:,|،|and|or|&|أو|و)\\s*${MEAL_WORD})*`;
const NEGATED_MEALS = new RegExp(
  `(?:\\b(?:no|without)\\s+|(?:بدون|لا\\s+(?:يشمل|تشمل))\\s*)${MEAL_LIST}|${MEAL_LIST}\\s*(?:(?:are|is)\\s+)?(?:not\\s+included|excluded|غير\\s+(?:مشمول|مشمولة|متضمن|متضمنة))`,
  "giu"
);
const OTHER_MEAL = /غداء|عشاء|الوجبات|وجبات|نصف\s*إقامة|إقامة\s*كاملة|lunch|dinner|meals?\b|half[-\s]?board|full[-\s]?board|all[-\s]?inclusive/i;

const PLAN_COMPONENT_GAP = /^\s*(?:[:(]|تشمل|يشمل|شامل[ةه]?|مع|includ\w*|with)?\s*$/iu;

const UPGRADE_FROM = /(?:ترقية|upgrade)[^\n.]{0,40}?(?:من|from)\s*([^\n.]{1,40}?)\s*(?:إلى|الى|to)\s/giu;

/** An exclusion opening the clause a signal sits in ("غير مشمول: إفطار بوفيه"). */
const EXCLUDED_PREFIX =
  /(?:غير\s*(?:مشمول|مشمولة|شامل|شاملة)|لا\s*(?:يشمل|تشمل)|not\s+included|excluding|excludes?)[^.،,;؛\n]*$|(?:^|\s)(?:غير|لا|not)\s+$/i;

/** An exclusion closing the clause right after a signal ("إفطار بوفيه غير مشمول"). */
const EXCLUDED_SUFFIX = /^[^.،,;؛\n]{0,25}?(?:غير\s*(?:مشمول|مشمولة|شامل|شاملة)|not\s+included|excluded)/i;

/** Wording that sells a meal plan as an optional or paid extra. */
const OPTIONAL_WORD =
  "اختياري|رسوم\\s*إضافية|بتكلفة\\s*إضافية|مقابل\\s*(?:رسوم|مبلغ)|عند\\s*الطلب|optional|additional\\s*(?:charge|cost|fee)|extra\\s*(?:charge|cost|fee)|on\\s*request";
/** After the signal in its clause ("إفطار بوفيه اختياري مقابل رسوم إضافية"). */
const OPTIONAL_EXTRA = new RegExp(`^[^.،,;؛\\n]{0,40}?(?:${OPTIONAL_WORD})`, "i");
/** Before the signal in its clause ("Optional bed and breakfast", "اختياري: إفطار بوفيه"). */
const OPTIONAL_PREFIX = new RegExp(`(?:${OPTIONAL_WORD})[^.،,;؛\\n]*$`, "i");

/** The first match of `re` that the offer does not state as excluded. */
/** A guest or day scope earlier in the same sentence: "For children only, breakfast is included". */
const SCOPE_BEFORE =
  /(?:^|[^\p{L}])(?:for\s+(?:(?:(?:\d+|one|two|three|four|five)\s+)?(?:child(?:ren)?|kids?|infants?|bab(?:y|ies)|toddlers?|teens?|teenagers?|seniors?|elderly)\b)|(?:on|for|during)\s+(?:the\s+)?(?:first|last|arrival|departure)(?:\s+(?:\d+|two|three))?\s+(?:days?|nights?)|للأطفال|للطفل|للبالغين|للكبار|للرضع|لكبار\s+السن|للمسنين|للمراهقين|(?:في\s+)?يوم\s+(?:الوصول|المغادرة))/iu;

const MEAL_MENTION = /breakfast|lunch|dinner|meals?|إفطار|فطور|غداء|عشاء|وجبات/iu;

/** A contrast or another service between a scope and the meal ends the scope ("For children only, transfer is included, but …"). */
const SCOPE_END =
  /\b(?:but|however|whereas|while|transfers?|tours?|wi-?fi|parking|flights?|visas?|insurance)\b|لكن|بينما|أما|نقل|توصيل|جولة|جولات|تأشيرة|تأمين|طيران|واي\s*فاي/iu;

/** "for all guests", «لجميع النزلاء»: the meal is stated for the whole booking. */
const WHOLE_BOOKING =
  /^[^.!?؟;؛\n]*?(?:\bfor\s+(?:all|every)\s+(?:guests?|travell?ers?|passengers?|occupants?|members?)\b|\bfor\s+everyone\b|لجميع\s+(?:النزلاء|الضيوف|المسافرين|الأفراد)|للجميع)/iu;

/**
 * Whether a guest/day scope earlier in the sentence belongs to this meal
 * statement: it does unless another meal is named between them ("For
 * children only, lunch is included, but breakfast is included for all").
 */
function scopedBefore(text: string, index: number): boolean {
  const before = text.slice(0, index);
  const sentence = before.slice(before.search(/[^.!?؟;؛\n]*$/));
  const scopes = [
    ...sentence.matchAll(new RegExp(SCOPE_BEFORE.source, "giu")),
    // "For one adult, …" scopes the meal only when the party is larger or has children.
    ...[...sentence.matchAll(PREFIX_ADULTS)].filter((m) => partOfParty(text, m[1])),
  ].sort((a, b) => a.index - b.index);
  const last = scopes.at(-1);
  if (!last) return false;
  // "for all guests" counts only in the meal's own clause, not for a later service.
  const after = text.slice(index);
  const ownClause = after.slice(0, after.search(SCOPE_END) === -1 ? after.length : after.search(SCOPE_END));
  if (WHOLE_BOOKING.test(ownClause)) return false;
  const between = sentence.slice(last.index + last[0].length);
  return !MEAL_MENTION.test(between) && !SCOPE_END.test(between);
}

const COUNT_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
const toCount = (word: string) => COUNT_WORDS[word.toLowerCase()] ?? Number(word);
const COUNTED_ADULTS = /^\s*for\s+(?:(\d+|one|two|three|four|five|six|all|both|the)\s+)?adults?\b/iu;
const PARTY_ADULTS = /\b(\d+|one|two|three|four|five|six)\s+adults?\b/giu;
const CHILD_IN_PARTY = /\b(?:child(?:ren)?|kids?|infants?|bab(?:y|ies)|toddlers?)\b|أطفال|طفل|رضيع/iu;
/**
 * "for one adult" when the party is larger or has children covers part of it only;
 * "breakfast for 2 adults" for a party of 2 adults is the whole booking.
 */
function fewerAdults(text: string, rest: string): boolean {
  const counted = rest.match(COUNTED_ADULTS);
  return counted !== null && partOfParty(text, counted[1]);
}

const PREFIX_ADULTS = /(?:^|[^\p{L}])for\s+(?:(\d+|one|two|three|four|five|six|all|both|the)\s+)?adults?\b/giu;
/**
 * Whether "for (N/all) adults" covers only part of the party: the offer books children,
 * or more adults than N. "For adults" with no party stated stays a scope.
 */
function partOfParty(text: string, count: string | undefined): boolean {
  if (CHILD_IN_PARTY.test(text)) return true;
  const parties = [...text.matchAll(PARTY_ADULTS)];
  const n = count === undefined ? NaN : toCount(count);
  if (Number.isNaN(n)) return parties.length === 0;
  return parties.some((party) => toCount(party[1]) > n);
}

function firstIncluded(text: string, scanned: string, re: RegExp): RegExpExecArray | null {
  const all = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  for (const m of scanned.matchAll(all)) {
    const lineStart = text.lastIndexOf("\n", m.index - 1) + 1;
    if (EXCLUDED_PREFIX.test(text.slice(lineStart, m.index))) continue;
    if (EXCLUDED_SUFFIX.test(text.slice(m.index + m[0].length))) continue;
    if (OPTIONAL_EXTRA.test(text.slice(m.index + m[0].length))) continue;
    // A meal at its own price ("إفطار بوفيه بسعر ٥٠ ريال") is sold, not included.
    const rest = text.slice(m.index + m[0].length);
    if (pricedSeparately(rest.slice(0, rest.search(/[.،,;؛\n]|$/)))) continue;
    if (OPTIONAL_PREFIX.test(text.slice(lineStart, m.index))) continue;
    if (inExcludedSection(text, m.index)) continue;
    // A plan for some guests or days only ("with breakfast for children only",
    // «شامل الإفطار للأطفال», "on the first day") is not the booking's board;
    // a later unscoped mention still is.
    if (SCOPED_PLAN.test(rest) || scopedBefore(text, m.index) || fewerAdults(text, rest)) continue;
    return m as RegExpExecArray;
  }
  return null;
}

/**
 * What keeps "included" and "not included" from being about the same thing:
 * another room, hotel, option or outing between them, or several of them.
 */
const OTHER_SUBJECT =
  /(?:غرفة|غرف|جناح|فيلا|فندق|منتجع|الخيار|خيار|بديل|ديلوكس|قياسية|عادية|اقتصادية|رحلة|جولة|طيران|الأولى|الثاني|\b(?:rooms?|suites?|villas?|hotels?|resorts?|options?|alternatives?|deluxe|standard|superior|tours?|flights?|cruises?|packages?)\b)/iu;
const OPTION_WORD = /(?:^|[^\p{L}])(?:الخيار|خيار|خيارات|باقتان|option)/iu;
/** The exclusion is about one place, time or case, not the offer ("في الرحلة", "if you book …"). */
const LIMITED_EXCLUSION =
  /^\s*(?:(?:في|ضمن)\s+(?!(?:هذا\s+)?(?:السعر|العرض|الباقة))|خلال|على|مع\s|عند|إذا|اذا|لو\s|(?:in|at|on|during|with|if|when)\b(?!\s+(?:the\s+|this\s+)?(?:price|offer|package)))/iu;
/**
 * The exclusion as a statement about breakfast, not the name of a rate
 * ("without breakfast"). It stays on one line and is not a heading: in «شامل
 * الإفطار\nغير مشمول:» the second line opens the list of other things excluded.
 */
const BREAKFAST_NOT_INCLUDED =
  /(?:ال)?إفطار[ \t]*غير[ \t]*(?:مشمول|شامل)[ةه]?(?![ \t]*[:：])|breakfast[ \t]+(?:is[ \t]+)?not[ \t]+included(?![ \t]*[:：])/giu;

/**
 * An outright "breakfast is not included" in an offer that also includes it.
 * Reported only when both statements can be about nothing but the one offer:
 * no options, no second room, hotel or place between them, no guest, day or
 * case the exclusion is limited to.
 */
/** «لا يشمل: التأمين، الإفطار», "Not included: visa, breakfast", «السعر لا يشمل الإفطار»: breakfast as its own list item. */
const EXCLUSION_LIST =
  /(?:لا[ \t]*(?:يشمل|تشمل)|غير[ \t]*(?:مشمول|شامل)[ةه]?|not[ \t]+included|does[ \t]+not[ \t]+include|excludes?|excluding)(?:[ \t]*[:：][ \t]*(?:(?![^.\n:؛;،,]*(?:شامل|مشمول|يشمل|includ))[^.\n:؛;،,]{1,40}[،,][ \t]*)*|[ \t]+)و?(?:(?:ال)?إفطار|breakfast)(?=[ \t]*(?:[،,.؛;\n]|$)|[ \t]+(?:و|and\b))/giu;
const LIST_BREAKFAST = /^[ \t]*(?:[-–•·▪*✗✘❌][ \t]*|\d{1,2}[.)-][ \t]+)(?:ال)?(?:إفطار|breakfast)[ \t]*[.،,]?[ \t]*$/gimu;

interface Exclusion {
  start: number;
  end: number;
  evidence: string;
}

const asExclusion = (m: RegExpMatchArray & { index: number }, evidence = m[0]): Exclusion => ({
  start: m.index,
  end: m.index + m[0].length,
  evidence,
});

/** Breakfast listed among what the offer excludes, inline or as an item under an exclusion heading. */
function listedExclusions(text: string): Exclusion[] {
  const inline = [...text.matchAll(EXCLUSION_LIST)].map((m) => asExclusion(m));
  const items = [...text.matchAll(LIST_BREAKFAST)]
    .filter((m) => inExcludedSection(text, m.index + 1))
    // The item alone ("- الإفطار") would not show why it is an exclusion.
    .map((m) => asExclusion(m, `${sectionHeading(text, m.index + 1)?.trim() ?? ""}\n${m[0].trim()}`.trim()));
  return [...inline, ...items];
}

function contradictingExclusion(text: string, included: { index: number; evidence: string }): string | null {
  if (OPTION_WORD.test(text) || hasSeveralStays(text)) return null;
  const stated = [...text.matchAll(BREAKFAST_NOT_INCLUDED)].map((m) => asExclusion(m));
  for (const m of [...stated, ...listedExclusions(text)]) {
    // The same word cannot be both statements («شامل الإفطار غير مشمول التأشيرة»).
    if (m.start < included.index + included.evidence.length && included.index < m.end) continue;
    const after = text.slice(m.end);
    if (QUALIFIED_EXCLUSION.test(after) || SCOPED_PLAN.test(after) || LIMITED_EXCLUSION.test(after)) continue;
    if (scopedBefore(text, m.start)) continue;
    const between =
      m.start > included.index
        ? text.slice(included.index + included.evidence.length, m.start)
        : text.slice(m.end, included.index);
    // One hotel named once is the offer's own; a second subject may have its own terms.
    const subjects = text.match(new RegExp(OTHER_SUBJECT.source, "giu"))?.length ?? 0;
    if (subjects > 1 && OTHER_SUBJECT.test(between)) continue;
    return m.evidence;
  }
  return null;
}

export const boardRule: ExtractionRule = {
  key: "board",
  apply(text: string): RuleResult {
    const found: { code: string; evidence: string; index: number }[] = [];
    // An upgrade names the plan the traveller no longer gets: in «ترقية مجانية
    // من نصف إقامة HB إلى إقامة كاملة FB» only FB is the offer's board.
    const scanned = text.replace(UPGRADE_FROM, (match, from: string) =>
      match.replace(from, " ".repeat(from.length))
    );
    for (const { code, re } of BOARD_SIGNALS) {
      const m = firstIncluded(text, scanned, re);
      if (m) found.push({ code, evidence: text.slice(m.index, m.index + m[0].length), index: m.index });
    }

    if (found.length === 0) {
      // An offer whose only meal statement excludes breakfast sells the room only.
      // The first exclusion for the whole stay; one for some guests or days ("for children") is skipped.
      const excluded = [...text.matchAll(new RegExp(BREAKFAST_EXCLUDED.source, "giu"))].find(
        (m) =>
          !QUALIFIED_EXCLUSION.test(text.slice(m.index + m[0].length)) &&
          !scopedBefore(text, m.index)
      );
      // A meal excluded for everyone says nothing more; one excluded only for some guests still may be served.
      const withoutExcludedMeals = text.replace(NEGATED_MEALS, (meal: string, ...rest: unknown[]) => {
        const offset = rest[rest.length - 2] as number;
        return QUALIFIED_EXCLUSION.test(text.slice(offset + meal.length)) || scopedBefore(text, offset) ? meal : " ";
      });
      if (excluded && !OTHER_MEAL.test(withoutExcludedMeals)) return { facts: { board: exact("RO", excluded[0]) }, warnings: [] };
      return { facts: {}, warnings: [] };
    }

    // A buffet or daily breakfast listed inside a stated FB/HB/AI plan («إقامة
    // كاملة تشمل إفطار بوفيه وغداء وعشاء») is one of its meals, not a rival plan.
    const plan = found.find((f) => f.code === "FB" || f.code === "HB" || f.code === "AI");
    const breakfast = found.findIndex((f) => f.code === "BB");
    if (plan && breakfast >= 0) {
      const gap = text.slice(plan.index + plan.evidence.length, found[breakfast].index);
      // Only inclusion wording ties the breakfast to the plan; "Full Board or bed and breakfast" offers two.
      if (found[breakfast].index > plan.index && PLAN_COMPONENT_GAP.test(gap)) found.splice(breakfast, 1);
    }
    const codes = new Set(found.map((f) => f.code));
    if (codes.size > 1) {
      return {
        facts: {},
        warnings: [
          {
            ar: "ذُكر أكثر من نوع إقامة، فلم يُستخرج نوع مؤكد.",
            en: "More than one board type was signalled; none extracted with confidence.",
          },
        ],
      };
    }

    const first = found.sort((a, b) => a.index - b.index)[0];
    const excluded = first.code === "BB" ? contradictingExclusion(text, first) : null;
    return {
      facts: { board: exact(first.code, first.evidence) },
      warnings: [],
      ...(excluded
        ? {
            observations: {
              boards: [
                { value: first.code, evidence: first.evidence },
                { value: "RO", evidence: excluded },
              ],
            },
          }
        : {}),
    };
  },
};
