import { ASHTAKAVARGA, FAVOURABLE, TRANSITS, type Transiting } from "./book/transits";
import { DAY, YEAR_DAYS } from "./dates";
import { longitude, signOf, type Chart } from "./jyotish";

export const TRANSITING: Transiting[] = ["Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"];
/** Step in days, short enough to catch a planet that enters a sign and soon backs out of it. */
const STEP: Record<Transiting, number> = { Moon: 0.5, Sun: 5, Mercury: 2, Venus: 3, Mars: 5, Jupiter: 5, Saturn: 5 };

export const houseFrom = (sign: number, origin: number) => ((sign - origin + 12) % 12) + 1;

/** The moment a planet next leaves the sign it is in, by stepping and then halving to the second. */
export function signChange(graha: Transiting, from: Date): Date {
  const sign = signOf(longitude(graha, from));
  let lo = +from,
    hi = lo;
  do {
    lo = hi;
    hi += STEP[graha] * DAY;
  } while (signOf(longitude(graha, new Date(hi))) === sign);
  while (hi - lo > 1000) {
    const mid = (lo + hi) / 2;
    if (signOf(longitude(graha, new Date(mid))) === sign) lo = mid;
    else hi = mid;
  }
  return new Date(hi);
}

/** Good points out of 8 for a planet crossing each sign. Null without a birth time, because one of the eight positions is the lagna. */
export function points(graha: Transiting, chart: Chart): number[] | null {
  if (!chart.lagna) return null;
  const out = Array<number>(12).fill(0);
  for (const [from, houses] of Object.entries(ASHTAKAVARGA[graha])) {
    const origin = from === "Lagna" ? chart.lagna.sign : chart.positions[from as Transiting].sign;
    houses.forEach((h) => out[(origin + h - 1) % 12]++);
  }
  return out;
}

export type Transit = {
  graha: Transiting;
  sign: number;
  house: number;
  favourable: boolean;
  summary: string;
  quote: string;
  stanza: number;
  until: Date;
  points: number | null;
};

export function transit(graha: Transiting, chart: Chart, at: Date): Transit {
  const sign = signOf(longitude(graha, at));
  const house = houseFrom(sign, chart.positions.Moon.sign);
  const [stanza, quote, summary] = TRANSITS[graha][house - 1];
  return {
    graha,
    sign,
    house,
    favourable: FAVOURABLE[graha].includes(house),
    summary,
    quote,
    stanza,
    until: signChange(graha, at),
    points: points(graha, chart)?.[sign] ?? null,
  };
}

/** The Moon's signs through one local day. */
export function moonDay(chart: Chart, start: Date, end: Date): { from: Date; to: Date; moon: Transit }[] {
  const out = [];
  let at = start;
  while (at < end) {
    const moon = transit("Moon", chart, at);
    const to = moon.until < end ? moon.until : end;
    out.push({ from: at, to, moon });
    at = to;
  }
  return out;
}

export function upcoming(chart: Chart, from: Date, grahas: Transiting[], until: Date): { at: Date; transit: Transit }[] {
  return grahas
    .flatMap((g) => {
      const out = [];
      for (let at = signChange(g, from); at < until; at = signChange(g, at)) out.push({ at, transit: transit(g, chart, at) });
      return out;
    })
    .sort((a, b) => +a.at - +b.at);
}

export type SadeSati = { from: Date; until: Date; parts: { house: number; from: Date; until: Date }[] };

/** Saturn's passages through the 12th, 1st and 2nd signs from the birth Moon, over a hundred years. */
export function sadeSati(chart: Chart): SadeSati[] {
  const end = +chart.birth + 100 * YEAR_DAYS * DAY;
  const out: SadeSati[] = [];
  for (let from = chart.birth; ;) {
    const until = signChange("Saturn", from);
    const house = houseFrom(signOf(longitude("Saturn", from)), chart.positions.Moon.sign);
    if (+from > end && ![12, 1, 2].includes(house)) return out;
    if ([12, 1, 2].includes(house)) {
      const last = out[out.length - 1];
      // Saturn can step out and back while retrograde; the next true passage is over twenty years away.
      if (last && +from - +last.until < 3 * YEAR_DAYS * DAY) {
        last.parts.push({ house, from, until });
        last.until = until;
      } else out.push({ from, until, parts: [{ house, from, until }] });
    }
    from = until;
  }
}
