import { Body, Ecliptic, EclipticGeoMoon, GeoVector, MakeTime, SiderealTime, SunPosition, e_tilt } from "astronomy-engine";

export const GRAHAS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"] as const;
export type Graha = (typeof GRAHAS)[number];

export const RASHIS = [
  "Mesha",
  "Vrishabha",
  "Mithuna",
  "Karka",
  "Simha",
  "Kanya",
  "Tula",
  "Vrishchika",
  "Dhanu",
  "Makara",
  "Kumbha",
  "Meena",
];
export const NAKSHATRAS = [
  "Ashvini",
  "Bharani",
  "Krittika",
  "Rohini",
  "Mrigashira",
  "Ardra",
  "Punarvasu",
  "Pushya",
  "Ashlesha",
  "Magha",
  "Purva Phalguni",
  "Uttara Phalguni",
  "Hasta",
  "Chitra",
  "Svati",
  "Vishakha",
  "Anuradha",
  "Jyeshtha",
  "Mula",
  "Purva Ashadha",
  "Uttara Ashadha",
  "Shravana",
  "Dhanishta",
  "Shatabhisha",
  "Purva Bhadrapada",
  "Uttara Bhadrapada",
  "Revati",
];

const DASHA: [Graha, number][] = [
  ["Ketu", 7],
  ["Venus", 20],
  ["Sun", 6],
  ["Moon", 10],
  ["Mars", 7],
  ["Rahu", 18],
  ["Jupiter", 16],
  ["Saturn", 19],
  ["Mercury", 17],
];
export const DASHA_YEAR_DAYS = 365.25;
const DAY = 86_400_000;
const RAD = Math.PI / 180;
export const NAKSHATRA_ARC = 360 / 27;

export const norm = (d: number) => ((d % 360) + 360) % 360;
export const signOf = (lon: number) => Math.floor(norm(lon) / 30);

const centuries = (tt: number) => tt / 36525;
/** General precession in longitude since J2000, IAU 2006, degrees. */
const precession = (T: number) => (5028.796195 * T + 1.1054348 * T * T) / 3600;

/** Mean Lahiri ayanamsa, anchored to its 21 March 1956 definition with nutation removed. */
export function ayanamsa(date: Date): number {
  const T0 = (2435553.5 - 2451545) / 36525;
  return 23.245524743 + precession(centuries(MakeTime(date).tt)) - precession(T0);
}

export function longitude(graha: Graha, date: Date): number {
  const time = MakeTime(date);
  const T = centuries(time.tt);
  const ay = ayanamsa(date);
  if (graha === "Rahu" || graha === "Ketu") {
    const node = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T;
    return norm(node - ay + (graha === "Ketu" ? 180 : 0));
  }
  const tropical =
    graha === "Sun"
      ? SunPosition(time).elon
      : graha === "Moon"
        ? EclipticGeoMoon(time).lon
        : Ecliptic(GeoVector(Body[graha], time, true)).elon;
  return norm(tropical - e_tilt(time).dpsi / 3600 - ay);
}

export function lagna(date: Date, lat: number, lon: number): number {
  const time = MakeTime(date);
  const tilt = e_tilt(time);
  const ramc = (SiderealTime(time) * 15 + lon) * RAD;
  const eps = tilt.tobl * RAD;
  const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(lat * RAD) * Math.sin(eps))) / RAD;
  return norm(asc - tilt.dpsi / 3600 - ayanamsa(date));
}

export type Position = {
  graha: Graha;
  lon: number;
  sign: number;
  nakshatra: number;
  pada: number;
  navamsa: number;
  retrograde: boolean;
};

export function position(graha: Graha, date: Date): Position {
  const lon = longitude(graha, date);
  const next = longitude(graha, new Date(+date + 3_600_000));
  return {
    graha,
    lon,
    sign: signOf(lon),
    nakshatra: Math.floor(lon / NAKSHATRA_ARC),
    pada: (Math.floor(lon / (NAKSHATRA_ARC / 4)) % 4) + 1,
    navamsa: Math.floor(lon / (30 / 9)) % 12,
    retrograde: norm(next - lon + 180) < 180,
  };
}

export type Period = { lord: Graha; start: Date; end: Date };

/** Vimshottari mahadashas. The first period starts before birth, by the part of the nakshatra already crossed. */
export function mahadashas(birth: Date, moonLon: number): Period[] {
  const at = norm(moonLon) / NAKSHATRA_ARC;
  const first = Math.floor(at) % 9;
  let start = +birth - (at % 1) * DASHA[first][1] * DASHA_YEAR_DAYS * DAY;
  return DASHA.map((_, i) => {
    const [lord, years] = DASHA[(first + i) % 9];
    const end = start + years * DASHA_YEAR_DAYS * DAY;
    const period = { lord, start: new Date(start), end: new Date(end) };
    start = end;
    return period;
  });
}

export function antardashas(maha: Period): Period[] {
  const first = DASHA.findIndex(([g]) => g === maha.lord);
  let start = +maha.start;
  return DASHA.map((_, i) => {
    const [lord, years] = DASHA[(first + i) % 9];
    const end = start + (+maha.end - +maha.start) * (years / 120);
    const period = { lord, start: new Date(start), end: new Date(end) };
    start = end;
    return period;
  });
}

export type Chart = {
  birth: Date;
  positions: Record<Graha, Position>;
  /** Null when the birth time is unknown. */
  lagna: { lon: number; sign: number; changesWithinMinutes: number | null } | null;
  dashas: Period[];
};

export function castChart(birth: Date, lat: number, lon: number, timeKnown = true): Chart {
  const positions = Object.fromEntries(GRAHAS.map((g) => [g, position(g, birth)])) as Record<Graha, Position>;
  let asc: Chart["lagna"] = null;
  if (timeKnown) {
    const deg = lagna(birth, lat, lon);
    const sign = signOf(deg);
    let near: number | null = null;
    for (let m = 1; m <= 15 && near === null; m++)
      if ([m, -m].some((d) => signOf(lagna(new Date(+birth + d * 60_000), lat, lon)) !== sign)) near = m;
    asc = { lon: deg, sign, changesWithinMinutes: near };
  }
  return { birth, positions, lagna: asc, dashas: mahadashas(birth, positions.Moon.lon) };
}
