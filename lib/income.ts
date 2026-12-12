import { money, type Case, type Event, type Text } from "./domain";

// Plain arithmetic, kept apart from the language model: find rupee amounts in
// free text, work out the period each one covers and compare with the declaration.
type Period = "month" | "year" | "day" | "unstated";
type Amount = { value: number; period: Period };

const TOLERANCE = 0.05;
const NUKTA = "़";
const number = new RegExp(
  `(?<!\\d[./-]?)(\\d+(?:\\.\\d+)?)\\s*(लाख|lakhs?|lacs?|हज${NUKTA}?ार|hazaa?r|thousand|k\\b)?(?![./-]?\\d)`,
  "g",
);
const monthCount = /(?<!\d)(\d{1,2})\s*(?:महीन\S*|माह|months?|mahin\S*)/g;
const periods: [Period, RegExp][] = [
  ["month", /मासिक|महीन|माह|month|\bpm\b|maasik|masik|mahin/g],
  [
    "year",
    /वार्षिक|सालाना|साल|वर्ष|annual|annum|year|\bpa\b|vaa?rshik|saa?lana/g,
  ],
  [
    "day",
    new RegExp(`प्रति\\s?दिन|दैनिक|रोज${NUKTA}?ाना|per day|a day|/day`, "g"),
  ],
];
const dailyWork = new RegExp(`दिहाड${NUKTA}?ी|daily|dihaa?di`);
const incomeWord = /आय|आमदनी|income|\baay\b|aamdani/;
const clauseBreak = /,|\band\b|\bbut\b|\baur\b|\sऔर\s|\sव\s|लेकिन|जबकि/;

const normalize = (s: string) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966))
    .replace(/(\d),(?=\d)/g, "$1");

function scale(unit?: string) {
  if (!unit) return 1;
  return /^(लाख|la)/.test(unit) ? 100000 : 1000;
}

function nearestPeriod(clause: string, start: number, end: number) {
  let best: Period | undefined,
    distance = Infinity;
  for (const [period, pattern] of periods)
    for (const m of clause.matchAll(pattern)) {
      const gap =
        m.index >= end ? m.index - end : start - (m.index + m[0].length);
      if (gap < distance) [best, distance] = [period, gap];
    }
  return best;
}

export function findAmounts(text: string): Amount[] {
  const found: Amount[] = [];
  // "6 months" is a duration. Remove it so it is not read as "per month".
  const clean = normalize(text).replace(monthCount, " ");
  for (const sentence of clean.split(/[।;!?\n]+|\.(?!\d)/)) {
    const mentioned = periods.filter(([, p]) => sentence.match(p));
    for (const clause of sentence.split(clauseBreak))
      for (const m of clause.matchAll(number)) {
        const value = Math.round(Number(m[1]) * scale(m[2]));
        const looksLikeYear = !m[2] && value >= 2015 && value <= 2035;
        if (value < 500 || value > 99999999 || looksLikeYear) continue;
        const period =
          nearestPeriod(clause, m.index, m.index + m[0].length) ??
          (dailyWork.test(clause) ? "day" : undefined) ??
          (mentioned.length === 1 ? mentioned[0][0] : "unstated");
        if (period === "unstated" && !incomeWord.test(sentence)) continue;
        found.push({ value, period });
      }
  }
  return found;
}

function unexplained(text: string, declared: number, allowUnstated: boolean) {
  const matches = (n: number) => Math.abs(n - declared) <= declared * TOLERANCE;
  const months = [12];
  for (const m of normalize(text).matchAll(monthCount))
    if (Number(m[1]) >= 1 && Number(m[1]) <= 12) months.push(Number(m[1]));
  const yearly = (a: Amount, n: number) =>
    a.period === "month" ? a.value * n : a.value;
  const rest = findAmounts(text).filter(
    (a) =>
      // Days worked are unknown, so a daily rate cannot be converted to a year.
      a.period !== "day" &&
      (allowUnstated || a.period !== "unstated") &&
      !months.some((n) => matches(yearly(a, n))) &&
      !(a.period === "unstated" && matches(a.value * 12)),
  );
  // Several sources may add up to the declared total.
  const addsUp = months.some((n) =>
    matches(rest.reduce((sum, a) => sum + yearly(a, n), 0)),
  );
  return addsUp ? [] : rest;
}

function describe(a: Amount): Text {
  if (a.period === "month")
    return {
      hi: `${money(a.value)} मासिक (12 महीने में ${money(a.value * 12)})`,
      en: `${money(a.value, "en")} a month (${money(a.value * 12, "en")} over 12 months)`,
    };
  if (a.period === "year")
    return {
      hi: `${money(a.value)} वार्षिक`,
      en: `${money(a.value, "en")} a year`,
    };
  return {
    hi: `${money(a.value)} (अवधि स्पष्ट नहीं)`,
    en: `${money(a.value, "en")} (period not stated)`,
  };
}

export function incomeFlags(c: Case, history: Event[]): Text[] {
  const report =
    c.stage === "decision"
      ? history.filter((e) => e.stage === "decision").at(-1)
      : undefined;
  const sources = [
    {
      name: { hi: "संलग्नक विवरण", en: "supporting documents" },
      amounts: unexplained(c.evidence, c.income, false),
    },
    {
      name: { hi: "जाँच रिपोर्ट", en: "field report" },
      amounts: report ? unexplained(report.note, c.income, true) : [],
    },
  ];
  return sources
    .filter((s) => s.amounts.length)
    .map(({ name, amounts }) => {
      const parts = amounts.map(describe);
      return {
        hi: `${name.hi} में ${parts.map((p) => p.hi).join(", ")} दर्ज है, जबकि घोषित वार्षिक आय ${money(c.income)} है। अंतर का कारण जाँचें।`,
        en: `Amounts in the ${name.en}: ${parts.map((p) => p.en).join(", ")}. The declared annual income is ${money(c.income, "en")}. Check the reason for the difference.`,
      };
    });
}
