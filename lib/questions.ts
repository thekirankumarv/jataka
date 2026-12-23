import { TRANSITS, type Transiting } from "./book/transits";
import { DAY, YEAR_DAYS } from "./dates";
import { nth, t } from "./i18n";
import { norm, type Chart } from "./jyotish";
import type { Reading } from "./readings";
import { LORD } from "./strength";
import { TRANSITING, houseFrom, transit, upcoming, type Transit } from "./transits";

export type Question = {
  id: string;
  title: string;
  ask: string;
  /** Words that make a printed transit result an answer to this question. */
  words: RegExp;
  /** Life area holding the matching birth readings. */
  area?: string;
};

export const FAMILY_QUOTE =
  "If at the time of birth of a person the 5th and 7th houses from the Ascendant or from the Moon be either occupied or aspected by benefic planets or by their lords, such person will have respectively sons and a wife […]";

export const QUESTIONS: Question[] = [
  {
    id: "marriage",
    title: "Marriage and love",
    ask: "When is a good time for marriage and love?",
    words: /wife|women/,
    area: "love",
  },
  {
    id: "job",
    title: "Job and promotion",
    ask: "When will my work go well?",
    words: /work|influential|orders will be|great success|rule over/,
    area: "work",
  },
  { id: "money", title: "Money", ask: "When will money come?", words: /wealth|\brich\b|prosper|much gain/, area: "money" },
  { id: "house", title: "House and property", ask: "When is a good time for a house?", words: /houses/, area: "home" },
  {
    id: "children",
    title: "Children and family",
    ask: "When is a good time for children and family?",
    words: /\bsons\b|children|family/,
  },
  { id: "studies", title: "Studies", ask: "When will studies go well?", words: /learning|(?<!good )intelligence/, area: "mind" },
  {
    id: "moving",
    title: "Moving or going abroad",
    ask: "When might I move or travel far?",
    words: /foreign|quit his place|return to his|return journey|travel/,
  },
  {
    id: "rivals",
    title: "Rivals and disputes",
    ask: "When will I get past rivals and disputes?",
    words: /enem|quarrel/,
    area: "tests",
  },
];

export type Spell = { from: Date | null; transit: Transit };

export const SLOW: Transiting[] = ["Jupiter", "Saturn"];
const QUICK: Transiting[] = ["Sun", "Mercury", "Venus", "Mars"];

/** Every transit from now on: five years of Jupiter and Saturn, one year of the quicker planets. The Moon is left to the daily view. */
export function spells(chart: Chart, now: Date): Spell[] {
  const ahead = (grahas: Transiting[], years: number) => upcoming(chart, now, grahas, new Date(+now + years * YEAR_DAYS * DAY));
  return [
    ...[...SLOW, ...QUICK].map((g) => ({ from: null, transit: transit(g, chart, now) })),
    ...[...ahead(SLOW, 5), ...ahead(QUICK, 1)].sort((a, b) => +a.at - +b.at).map((u) => ({ from: u.at, transit: u.transit })),
  ];
}

export const about = (q: Question, all: Spell[]) =>
  all.filter(({ transit: t }) => q.words.test(TRANSITS[t.graha][t.house - 1][1]));

/** Every long stretch, with only the first few of the short ones. */
export function shortlist(list: Spell[], quick = 3): Spell[] {
  let left = quick;
  return list.filter((s) => SLOW.includes(s.transit.graha) || left-- > 0);
}

/** Brihat Jataka 2.13, signs a planet sees with full sight. */
const FULL_SIGHT: Partial<Record<Transiting, number[]>> = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] };

/** Brihat Jataka 2.5: the waxing Moon counts as benefic, and Mercury does unless it sits with a malefic. */
function benefics(chart: Chart): Transiting[] {
  const { Sun, Moon, Mars, Mercury, Saturn } = chart.positions;
  const waxing = norm(Moon.lon - Sun.lon) < 180;
  const spoiled = [Sun, Mars, Saturn, ...(waxing ? [] : [Moon])].some((p) => p.sign === Mercury.sign);
  return ["Jupiter", "Venus", ...(waxing ? (["Moon"] as const) : []), ...(spoiled ? [] : (["Mercury"] as const))];
}

/** Planets that satisfy Brihat Jataka 23.1 for a house, counted from the lagna and from the Moon. */
export function support(chart: Chart, house: 5 | 7): { from: "lagna" | "Moon"; graha: Transiting }[] {
  const good = benefics(chart);
  const origins = [...(chart.lagna ? [["lagna", chart.lagna.sign] as const] : []), ["Moon", chart.positions.Moon.sign] as const];
  return origins.flatMap(([from, origin]) => {
    const sign = (origin + house - 1) % 12;
    return TRANSITING.filter((g) => {
      const distance = houseFrom(sign, chart.positions[g].sign);
      return (good.includes(g) || LORD[sign] === g) && (distance === 1 || (FULL_SIGHT[g] ?? [7]).includes(distance));
    }).map((graha) => ({ from, graha }));
  });
}

export function birthRule(q: Question, chart: Chart): Reading | null {
  if (q.id !== "marriage" && q.id !== "children") return null;
  const house = q.id === "marriage" ? 7 : 5;
  const met = support(chart, house);
  if (!met.length) return null;
  const list = (["lagna", "Moon"] as const)
    .map((from) => ({ from, who: met.filter((m) => m.from === from).map((m) => m.graha) }))
    .filter((x) => x.who.length)
    .map((x) =>
      t("{planets} for the {nth} from your {origin}", {
        planets: x.who.map((g) => t(g)).join(", "),
        nth: nth(house),
        origin: t(x.from),
      }),
    );
  return {
    id: `${q.id}-rule`,
    title: t("In your birth chart"),
    because:
      q.id === "marriage"
        ? t("Your chart meets this rule in favour of marriage: {list}.", { list: list.join("; ") })
        : t("Your chart meets this rule in favour of children: {list}.", { list: list.join("; ") }),
    quote: FAMILY_QUOTE,
    chapter: 23,
    stanza: 1,
    notes: [],
  };
}
