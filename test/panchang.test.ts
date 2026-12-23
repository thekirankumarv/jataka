import { describe, expect, it } from "vitest";
import { NAKSHATRAS, castChart } from "../lib/jyotish";
import { YOGAS, karanaName, paksha, panchang, tithiName } from "../lib/panchang";
import { houseFrom, sadeSati } from "../lib/transits";
import reference from "./panchang.json";
import saturn from "./saturn.json";

const MINUTE = 60_000;
const apart = (a: Date, b: string) => Math.abs(+a - Date.parse(b)) / MINUTE;

describe.each(reference)("panchang for $name on $date, against Swiss Ephemeris", (r) => {
  const p = panchang(r.date, r)!;
  it("agrees on sunrise and sunset", () => {
    expect(apart(p.sunrise, r.sunrise)).toBeLessThan(1);
    expect(apart(p.sunset, r.sunset)).toBeLessThan(1);
  });
  it.each(["tithi", "nakshatra", "yoga", "karana"] as const)("agrees on every %s", (limb) => {
    expect(p[limb].map((s) => s.index)).toEqual(r[limb].map((s) => s.index));
    p[limb].forEach((s, i) => expect(apart(s.until, r[limb][i].until)).toBeLessThan(3));
  });
});

it("matches the panchang published by drikpanchang.com for Bengaluru, 23 December 2026", () => {
  const p = panchang("2026-12-23", { lat: 12.97194, lon: 77.59369, zone: "Asia/Kolkata" })!;
  const close = (d: Date, ist: string) => expect(apart(d, `${ist}:00+05:30`)).toBeLessThan(2);
  close(p.sunrise, "2026-12-23T06:38");
  close(p.sunset, "2026-12-23T18:00");
  expect([paksha(p.tithi[0].index), tithiName(p.tithi[0].index), tithiName(p.tithi[1].index)]).toEqual([
    "Shukla Paksha",
    "Chaturdashi",
    "Purnima",
  ]);
  close(p.tithi[0].until, "2026-12-23T10:47");
  expect(p.nakshatra.slice(0, 2).map((s) => NAKSHATRAS[s.index])).toEqual(["Rohini", "Mrigashira"]);
  close(p.nakshatra[0].until, "2026-12-23T07:56");
  close(p.nakshatra[1].until, "2026-12-24T04:53");
  expect(YOGAS[p.yoga[0].index]).toBe("Shubha");
  close(p.yoga[0].until, "2026-12-23T17:15");
  expect(p.karana.slice(0, 2).map((s) => karanaName(s.index))).toEqual(["Vanija", "Vishti"]);
  close(p.karana[1].until, "2026-12-23T20:53");
  close(p.rahu.from, "2026-12-23T12:19");
  close(p.rahu.to, "2026-12-23T13:44");
  close(p.yamaganda.from, "2026-12-23T08:03");
  close(p.gulika.from, "2026-12-23T10:53");
});

it("has no panchang where the Sun does not set", () => {
  expect(panchang("2026-06-21", { lat: 78.22, lon: 15.65, zone: "Arctic/Longyearbyen" })).toBeNull();
});

it("finds the same Sade Sati passages as a day-by-day Swiss Ephemeris scan", () => {
  const chart = castChart(new Date("1990-08-14T22:40:00Z"), 12.97, 77.59);
  const mine = sadeSati(chart).flatMap((c) => c.parts);
  const theirs = saturn
    .map(([at, sign]) => ({ at: at as string, house: houseFrom(sign as number, chart.positions.Moon.sign) }))
    .filter((s) => [12, 1, 2].includes(s.house));
  mine.length = Math.min(mine.length, theirs.length);
  expect(mine.map((p) => p.house)).toEqual(theirs.map((s) => s.house));
  mine.forEach((p, i) => expect(apart(p.from, theirs[i].at)).toBeLessThan(2 * 24 * 60));
  expect(sadeSati(chart)).toHaveLength(4);
});
