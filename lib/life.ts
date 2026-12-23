import moonBook from "./book/moon.json";
import signsBook from "./book/signs.json";
import {
  AVOCATION,
  AVOCATION_PLAIN,
  HOUSES,
  JUPITER_HOUSES,
  JUPITER_LIST,
  RISING,
  SAME_AS,
  SATURN_RISING,
  WEALTH_FROM,
  WEALTH_PERSON,
} from "./book/life";
import type { Transiting } from "./book/transits";
import { nth, t, the } from "./i18n";
import { RASHIS, type Chart } from "./jyotish";
import { readings as moonReadings, type Reading } from "./readings";
import { DIGNITY_NOTE, LORD, dignity } from "./strength";
import { TRANSITING, houseFrom } from "./transits";

/** A quotation with nothing left to say once the harsh clauses are cut. */
const isBare = (r: Reading) => r.quote.endsWith("will […]");

export type Area = { id: string; title: string; readings: Reading[]; empty: string[] };

const signs = signsBook as unknown as Record<string, Record<string, [number, string]>>;

function inSign(g: Transiting, chart: Chart): Reading {
  const { sign } = chart.positions[g];
  const [stanza, quote] = signs[g][sign];
  const notes: string[] = [];
  if (g === "Jupiter" && sign === 4)
    notes.push(t("For Jupiter in Karka the book says: “{quote}”", { quote: t(signs.Jupiter[3][1]) }));
  if (g === "Jupiter" && sign === 10)
    notes.push(t("For the Moon in Karka the book says: “{quote}”", { quote: t(moonBook.moonSign[3].text) }));
  const names = { graha: t(g), place: t(RASHIS[sign]) };
  return {
    id: `${g}-sign`,
    title: t("{graha} in {place}", names),
    because: t("{graha} was in {place} when you were born.", names),
    quote,
    chapter: 18,
    stanza,
    notes,
  };
}

function inHouse(g: Transiting, chart: Chart): Reading {
  const p = chart.positions[g],
    house = houseFrom(p.sign, chart.lagna!.sign);
  const names = { graha: t(g), nth: nth(house) };
  const because = [t("{graha} is in the {nth} sign from your lagna.", names)];
  let text = HOUSES[g][house];
  let from: Transiting = g;
  if (!text && g === "Saturn" && house === 1)
    text = SATURN_RISING.strongSigns.includes(p.sign) ? SATURN_RISING.strong : SATURN_RISING.poor;
  if (!text && SAME_AS[g]) {
    from = SAME_AS[g]!.as;
    because.push(
      t("Stanza {stanza} says {graha} here gives the same result as {other}.", {
        stanza: SAME_AS[g]!.stanza,
        graha: t(g),
        other: the(from),
      }),
    );
    text = HOUSES[from][house];
  }
  if (!text && from === "Jupiter") {
    text = JUPITER_HOUSES;
    because.push(t("The {nth} item in this list is “{item}”.", { nth: nth(house), item: t(JUPITER_LIST[house - 1]) }));
  }
  const notes = [t(DIGNITY_NOTE[dignity(g, p.lon)], { graha: t(g) })];
  if (g === "Moon" && house === 1 && ![0, 1, 3].includes(p.sign))
    notes.unshift(t("Your sign is not one of these three, and the line for it is left out."));
  return {
    id: `${g}-house`,
    title: t("{graha} in the {nth} house", names),
    because: because.join(" "),
    quote: text![1],
    chapter: 20,
    stanza: text![0],
    notes,
  };
}

function career(chart: Chart): Reading[] {
  const origins: [string, number][] = [
    ...(chart.lagna ? [["lagna", chart.lagna.sign] as [string, number]] : []),
    ["Moon", chart.positions.Moon.sign],
    ["Sun", chart.positions.Sun.sign],
  ];
  const by = new Map<Transiting, string[]>();
  for (const [name, sign] of origins) {
    const tenth = (sign + 9) % 12,
      lord = LORD[tenth],
      navamsa = chart.positions[lord].navamsa,
      ruler = LORD[navamsa];
    by.set(ruler, [
      ...(by.get(ruler) ?? []),
      t("The 10th sign from your {origin} is {sign}. Its lord {lord} is in the {navamsa} navamsa, ruled by {ruler}.", {
        origin: t(name),
        sign: t(RASHIS[tenth]),
        lord: t(lord),
        navamsa: t(RASHIS[navamsa]),
        ruler: the(ruler),
      }),
    ]);
  }
  const out: Reading[] = [...by].map(([ruler, why]) => ({
    id: `work-${ruler}`,
    title: t("Work under {graha}", { graha: t(ruler) }),
    because: `${why.join(" ")} ${t("In today’s terms: {work}.", { work: t(AVOCATION_PLAIN[ruler]) })}`,
    quote: AVOCATION[ruler][1],
    chapter: 10,
    stanza: AVOCATION[ruler][0],
    notes: [
      t("Stanza 1 judges livelihood from the lagna, the Moon and the Sun, so more than one kind of work can apply."),
      ...(chart.lagna ? [] : [t("Without a birth time the lagna is left out.")]),
    ],
  }));
  const tenth = TRANSITING.filter((g) =>
    [chart.lagna?.sign, chart.positions.Moon.sign].some((s) => s !== undefined && houseFrom(chart.positions[g].sign, s) === 10),
  );
  if (tenth.length)
    out.push({
      id: "wealth-from",
      title: t("Who helps you earn"),
      because: t("In the 10th sign from your {origin}: {planets}. In this list that is: {people}.", {
        origin: chart.lagna ? t("lagna or Moon") : t("Moon"),
        planets: tenth.map((g) => t(g)).join(", "),
        people: tenth.map((g) => t(WEALTH_PERSON[g])).join(", "),
      }),
      quote: WEALTH_FROM[1],
      chapter: 10,
      stanza: WEALTH_FROM[0],
      notes: [],
    });
  return out;
}

export function lifeAreas(chart: Chart, timeKnown: boolean): Area[] {
  const moon = Object.fromEntries(moonReadings(chart, timeKnown).map((r) => [r.id, r]));
  const houses = (...list: number[]) =>
    chart.lagna
      ? TRANSITING.filter((g) => list.includes(houseFrom(chart.positions[g].sign, chart.lagna!.sign))).map((g) =>
          inHouse(g, chart),
        )
      : [];
  const area = (id: string, title: string, own: (Reading | undefined)[], list: number[]): Area => {
    const quiet = chart.lagna
      ? list.filter((h) => !TRANSITING.some((g) => houseFrom(chart.positions[g].sign, chart.lagna!.sign) === h))
      : [];
    const empty = quiet.length
      ? [
          t("None of the seven planets is in your {houses} house, so the book’s house chapter is silent there.", {
            houses: quiet.map(nth).join(t(" or ")),
          }),
        ]
      : [];
    if (!chart.lagna && list.length) empty.push(t("House readings need a birth time, so they are left out."));
    const housed = houses(...list);
    housed.filter(isBare).forEach((r) => empty.push(t("The book’s line for {title} is left out.", { title: r.title })));
    return { id, title, readings: [...own.filter((r): r is Reading => !!r), ...housed.filter((r) => !isBare(r))], empty };
  };
  const rising: Reading | undefined = chart.lagna
    ? {
        id: "rising",
        title: t("{sign} rising", { sign: t(RASHIS[chart.lagna.sign]) }),
        because: t("{sign} was rising in the east when you were born.", { sign: t(RASHIS[chart.lagna.sign]) }),
        quote: RISING[chart.lagna.sign],
        chapter: 18,
        stanza: 20,
        notes: [
          t("This passage is by Satyacharya. The translator quotes it after stanza 20, so it is not Varahamihira’s own text."),
          ...(chart.lagna.changesWithinMinutes
            ? [
                t("Your lagna changes sign within {minutes} min of this birth time.", {
                  minutes: chart.lagna.changesWithinMinutes,
                }),
              ]
            : []),
        ],
      }
    : undefined;
  return [
    area("nature", t("You"), [moon.nakshatra, moon["moon-sign"], rising, inSign("Sun", chart)], [1]),
    area("work", t("Career"), career(chart), [10]),
    area("money", t("Money"), [moon.yoga, inSign("Jupiter", chart)], [2, 11]),
    area("love", t("Love"), [inSign("Venus", chart)], [7]),
    area("home", t("Home"), [], [3, 4]),
    area("mind", t("Mind"), [inSign("Mercury", chart)], [5]),
    area("fortune", t("Fortune"), [moon.adhi], [9]),
    area("tests", t("Tests"), [inSign("Mars", chart), inSign("Saturn", chart)], [6, 8, 12]),
  ];
}
