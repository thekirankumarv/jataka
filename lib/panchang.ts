import { Body, Observer, SearchRiseSet } from "astronomy-engine";
import { DAY } from "./dates";
import { NAKSHATRA_ARC, longitude, norm } from "./jyotish";
import { localToUtc } from "./time";

export const TITHIS = [
  "Pratipada",
  "Dvitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dvadashi",
  "Trayodashi",
  "Chaturdashi",
];
export const YOGAS = [
  "Vishkambha",
  "Priti",
  "Ayushman",
  "Saubhagya",
  "Shobhana",
  "Atiganda",
  "Sukarma",
  "Dhriti",
  "Shula",
  "Ganda",
  "Vriddhi",
  "Dhruva",
  "Vyaghata",
  "Harshana",
  "Vajra",
  "Siddhi",
  "Vyatipata",
  "Variyana",
  "Parigha",
  "Shiva",
  "Siddha",
  "Sadhya",
  "Shubha",
  "Shukla",
  "Brahma",
  "Indra",
  "Vaidhriti",
];
const MOVING_KARANAS = ["Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti"];
const FIXED_KARANAS = ["Shakuni", "Chatushpada", "Naga", "Kimstughna"];
export const KARANAS = [...MOVING_KARANAS, ...FIXED_KARANAS];

export const tithiName = (i: number) => (i === 14 ? "Purnima" : i === 29 ? "Amavasya" : TITHIS[i % 15]);
export const paksha = (i: number) => (i < 15 ? "Shukla Paksha" : "Krishna Paksha");
/** Kimstughna opens the lunar month, seven karanas then repeat eight times, and three fixed ones close it. */
export const karanaName = (i: number) => (i === 0 ? "Kimstughna" : i > 56 ? FIXED_KARANAS[i - 57] : MOVING_KARANAS[(i - 1) % 7]);

export type Span = { index: number; until: Date };
export type Slot = { from: Date; to: Date };
export type Panchang = {
  sunrise: Date;
  sunset: Date;
  tithi: Span[];
  nakshatra: Span[];
  yoga: Span[];
  karana: Span[];
  rahu: Slot;
  yamaganda: Slot;
  gulika: Slot;
};

const elongation = (d: Date) => norm(longitude("Moon", d) - longitude("Sun", d));
const MEASURES = {
  tithi: { angle: elongation, width: 12 },
  karana: { angle: elongation, width: 6 },
  nakshatra: { angle: (d: Date) => longitude("Moon", d), width: NAKSHATRA_ARC },
  yoga: { angle: (d: Date) => norm(longitude("Moon", d) + longitude("Sun", d)), width: NAKSHATRA_ARC },
};
type Limb = keyof typeof MEASURES;

export const limbAt = (limb: Limb, at: Date) => Math.floor(MEASURES[limb].angle(at) / MEASURES[limb].width);

/** When a steadily growing angle next crosses into a new division, to the second. */
function endOf(limb: Limb, from: Date): Date {
  const { angle, width } = MEASURES[limb];
  const start = angle(from);
  const left = width - (start % width);
  const crossed = (ms: number) => norm(angle(new Date(ms)) - start) >= left;
  let lo = +from,
    hi = lo + DAY / 4;
  while (!crossed(hi)) hi += DAY / 4;
  while (hi - lo > 1000) {
    const mid = (lo + hi) / 2;
    if (crossed(mid)) hi = mid;
    else lo = mid;
  }
  return new Date(hi);
}

function spans(limb: Limb, from: Date, to: Date): Span[] {
  const out: Span[] = [];
  for (let at = from; at < to; at = out[out.length - 1].until) out.push({ index: limbAt(limb, at), until: endOf(limb, at) });
  return out;
}

/** Which eighth of the daylight each period takes, Sunday first. */
const EIGHTHS = {
  rahu: [8, 2, 7, 5, 6, 4, 3],
  yamaganda: [5, 4, 3, 2, 1, 7, 6],
  gulika: [7, 6, 5, 4, 3, 2, 1],
};

/** The panchang of a "YYYY-MM-DD" date, from its sunrise to the next. Null where the Sun does not rise or set. */
export function panchang(date: string, place: { lat: number; lon: number; zone: string }): Panchang | null {
  const observer = new Observer(place.lat, place.lon, 0);
  const sun = (direction: 1 | -1, after: Date) => SearchRiseSet(Body.Sun, observer, direction, after, 1)?.date;
  const sunrise = sun(1, localToUtc(date, "00:00", place.zone).utc);
  const sunset = sunrise && sun(-1, sunrise);
  const next = sunset && sun(1, sunset);
  if (!next) return null;
  const eighth = (+sunset - +sunrise) / 8;
  const weekday = new Date(`${date}T00:00Z`).getUTCDay();
  const slot = (n: number) => ({ from: new Date(+sunrise + (n - 1) * eighth), to: new Date(+sunrise + n * eighth) });
  return {
    sunrise,
    sunset,
    tithi: spans("tithi", sunrise, next),
    nakshatra: spans("nakshatra", sunrise, next),
    yoga: spans("yoga", sunrise, next),
    karana: spans("karana", sunrise, next),
    rahu: slot(EIGHTHS.rahu[weekday]),
    yamaganda: slot(EIGHTHS.yamaganda[weekday]),
    gulika: slot(EIGHTHS.gulika[weekday]),
  };
}
