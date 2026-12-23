import book from "./book/moon.json";
import { nth, t } from "./i18n";
import { NAKSHATRAS, RASHIS, position, signOf, type Chart, type Graha } from "./jyotish";

export const SOURCE = {
  title: "Brihat Jataka of Varahamihira",
  edition: "N. Chidambaram Iyer translation, Madras, 1905",
  url: "https://archive.org/details/brihatjataka00varaiala",
};

export type Reading = {
  id: string;
  title: string;
  /** What in this chart triggered the rule. */
  because: string;
  quote: string;
  chapter: number;
  stanza: number;
  notes: string[];
};

export const PRINTINGS = "The 1885 and 1905 printings of this translation differ in places. This is the 1905 wording.";

const deg = (lon: number) => {
  const m = Math.floor((lon % 30) * 60);
  return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, "0")}′`;
};
const YOGA_GRAHAS: Graha[] = ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
const list = (g: Graha[]) => g.map((x) => t(x)).join(t(" and "));
const fromMoon = (g: Graha[], house: number) =>
  t("{planets} in the {nth} sign from your Moon", { planets: list(g), nth: nth(house) });

export function moonYoga(chart: Pick<Chart, "positions">) {
  const moon = chart.positions.Moon.sign;
  const inHouse = (h: number) => YOGA_GRAHAS.filter((g) => (chart.positions[g].sign - moon + 12) % 12 === h - 1);
  const second = inHouse(2),
    twelfth = inHouse(12);
  const name =
    second.length && twelfth.length ? "Durudhura" : second.length ? "Sunapha" : twelfth.length ? "Anapha" : "Kemadruma";
  return { name, second, twelfth, together: inHouse(1) } as const;
}

export function readings(chart: Chart, timeKnown: boolean): Reading[] {
  const moon = chart.positions.Moon;
  const unsure: string[] = [];
  if (!timeKnown) {
    // Noon is assumed, so the true birth lies within 12 hours either side.
    const [a, b] = [-12, 12].map((h) => position("Moon", new Date(+chart.birth + h * 3_600_000)));
    if (a.nakshatra !== b.nakshatra)
      unsure.push(
        t("Without a birth time the nakshatra could be anything from {first} to {last}.", {
          first: t(NAKSHATRAS[a.nakshatra]),
          last: t(NAKSHATRAS[b.nakshatra]),
        }),
      );
    if (a.sign !== b.sign)
      unsure.push(
        t("Without a birth time the Moon could be in {first} or {last}.", { first: t(RASHIS[a.sign]), last: t(RASHIS[b.sign]) }),
      );
  }
  const strength = t("The translator adds that this comes fully to pass only if the Moon is powerful.");
  const printings = t(PRINTINGS);
  const nak = book.nakshatra[moon.nakshatra];
  const sign = book.moonSign[moon.sign];
  const spot = { degrees: deg(moon.lon), sign: t(RASHIS[moon.sign]) };
  const at = timeKnown
    ? t("Your Moon is at {degrees} {sign}.", spot)
    : t("At noon that day the Moon was at {degrees} {sign}.", spot);
  const nakshatra = t(NAKSHATRAS[moon.nakshatra]);
  const out: Reading[] = [
    {
      id: "nakshatra",
      title: t("{graha} in {place}", { graha: t("Moon"), place: nakshatra }),
      because: `${at} ${t("That is pada {pada} of {nakshatra}.", { pada: moon.pada, nakshatra })}`,
      quote: nak.text,
      chapter: nak.ch,
      stanza: nak.st,
      notes: [printings, strength, ...unsure],
    },
    {
      id: "moon-sign",
      title: t("{graha} in {place}", { graha: t("Moon"), place: spot.sign }),
      because: at,
      quote: sign.text,
      chapter: sign.ch,
      stanza: sign.st,
      notes: [
        printings,
        t("Stanza 13 says this holds fully only when the Moon, its sign and the sign’s lord are all powerful."),
        ...unsure,
      ],
    },
  ];

  const y = moonYoga(chart);
  const q = book.yoga[y.name];
  const because = {
    Sunapha: `${fromMoon(y.second, 2)}${t(".")} ${t("None of the five planets is in the {nth}.", { nth: nth(12) })}`,
    Anapha: `${fromMoon(y.twelfth, 12)}${t(".")} ${t("None of the five planets is in the {nth}.", { nth: nth(2) })}`,
    Durudhura: `${fromMoon(y.second, 2)}${t(".")} ${fromMoon(y.twelfth, 12)}${t(".")}`,
    Kemadruma: t("None of Mars, Mercury, Jupiter, Venus or Saturn is in the 2nd or 12th sign from your Moon."),
  }[y.name];
  const notes = [t("Stanza 3 excludes the Sun. Rahu and Ketu are not counted here.")];
  if (y.name === "Kemadruma") {
    const angular = chart.lagna && (moon.sign - chart.lagna.sign + 12) % 3 === 0;
    if (angular || y.together.length)
      notes.unshift(
        t(
          "The authorities disagree here. The translator’s notes credit Garga and Parashara with cancelling this yoga in a chart like yours: {reason}. Stanza 3 mentions the view but does not treat it as authoritative.",
          { reason: angular ? t("the Moon is in a kendra from the lagna") : t("another planet sits with the Moon") },
        ),
      );
  }
  out.push({
    id: "yoga",
    title: t("{name} yoga", { name: t(y.name) }),
    because,
    quote: q.text,
    chapter: q.ch,
    stanza: q.st,
    notes: [...notes, ...unsure],
  });

  const benefics: Graha[] = ["Mercury", "Jupiter", "Venus"];
  if (benefics.every((g) => [5, 6, 7].includes((chart.positions[g].sign - moon.sign + 12) % 12)))
    out.push({
      id: "adhi",
      title: t("{name} yoga", { name: t("Adhi") }),
      because: t("Mercury, Jupiter and Venus are all in the 6th, 7th or 8th sign from your Moon."),
      quote: book.adhi.text,
      chapter: book.adhi.ch,
      stanza: book.adhi.st,
      notes: [t("The benefics need not fill all three signs, following Srutakeerti in the translator’s notes."), ...unsure],
    });
  return out;
}

export const SAMHITA = {
  title: "Brihat Samhita of Varahamihira",
  edition: "N. Chidambaram Iyer translation, 1884",
  url: "https://archive.org/details/b29353130",
};

export const houseOf = (sign: number, lagnaSign: number) => ((sign - lagnaSign + 12) % 12) + 1;
export { signOf, deg };
