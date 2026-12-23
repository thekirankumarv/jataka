import { describe, expect, it } from "vitest";
import moon from "../lib/book/moon.json";
import signs from "../lib/book/signs.json";
import { HOUSES, PERIODS, RISING, SATURN_RISING } from "../lib/book/life";
import { ASHTAKAVARGA, FAVOURABLE, TRANSITS, type Transiting } from "../lib/book/transits";
import { GRAHAS, castChart, type Chart, type Position } from "../lib/jyotish";
import { lifeAreas } from "../lib/life";
import { dignity } from "../lib/strength";
import { TRANSITING, moonDay, points, signChange, transit } from "../lib/transits";
import ingresses from "./ingresses.json";

const chart = castChart(new Date("1990-08-14T22:40:00Z"), 12.97, 77.59);

describe("sign changes against Swiss Ephemeris", () => {
  // The two ephemerides may differ by an arcminute, which is minutes for the Moon and up to days for a slow planet.
  it.each(ingresses)("$graha after $from", (i) => {
    const days = Math.abs(+signChange(i.graha as Transiting, new Date(i.from)) - Date.parse(i.at)) / 86_400_000;
    expect(days * i.speed * 60).toBeLessThan(1.5);
  });
});

describe("Ashtakavarga", () => {
  it.each(Object.entries({ Sun: 48, Moon: 49, Mars: 39, Mercury: 54, Jupiter: 56, Venus: 52, Saturn: 39 }))(
    "%s totals %i",
    (g, n) => expect(Object.values(ASHTAKAVARGA[g as Transiting]).flat()).toHaveLength(n),
  );
  it("scores a transiting planet by hand count", () => {
    const at = (sign: number) => ({ sign }) as Position;
    const flat = { lagna: { sign: 0 }, positions: Object.fromEntries(GRAHAS.map((g) => [g, at(0)])) } as unknown as Chart;
    // Hand count of the lists in Brihat Jataka 9.7 that name each house, 1st to 12th.
    expect(points("Saturn", flat)).toEqual([2, 1, 4, 2, 3, 7, 1, 2, 1, 4, 8, 4]);
  });
  it("needs a birth time", () => expect(points("Moon", castChart(chart.birth, 12.97, 77.59, false))).toBeNull());
});

describe("transit readings", () => {
  it.each(TRANSITING)("%s covers twelve signs in stanza order", (g) => {
    expect(TRANSITS[g]).toHaveLength(12);
    const st = TRANSITS[g].map((r) => r[0]);
    expect(st).toEqual([...st].sort((a, b) => a - b));
    expect(FAVOURABLE[g]).toContain(11);
  });
  it("counts signs from the birth Moon", () => {
    const t = transit("Moon", chart, chart.birth);
    expect(t).toMatchObject({ house: 1, favourable: true, stanza: 8 });
  });
  it("splits a day where the Moon changes sign", () => {
    const change = signChange("Moon", new Date("2026-12-23T00:00:00Z"));
    const parts = moonDay(chart, new Date(+change - 3_600_000), new Date(+change + 3_600_000));
    expect(parts.map((p) => p.moon.house - parts[0].moon.house)).toHaveLength(2);
    expect((parts[1].moon.sign - parts[0].moon.sign + 12) % 12).toBe(1);
  });
});

describe("life areas", () => {
  it("has every planet in every sign, with a stanza", () => {
    for (const g of ["Sun", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"] as const)
      for (let s = 0; s < 12; s++) {
        const [st, text] = (signs as unknown as Record<string, Record<string, [number, string]>>)[g][s];
        expect(st).toBeGreaterThan(0);
        expect(text).not.toMatch(/[<>^#{}*()]|\d|NOTES/);
      }
    expect(RISING).toHaveLength(12);
  });
  it("reads any house for any planet", () => {
    for (let lagna = 0; lagna < 12; lagna++) {
      const c = { ...chart, lagna: { lon: lagna * 30, sign: lagna, changesWithinMinutes: null } };
      const areas = lifeAreas(c, true);
      const all = areas.flatMap((a) => a.readings);
      const leftOut = areas.flatMap((a) => a.empty).filter((e) => e.endsWith("is left out."));
      expect(all.filter((r) => r.id.endsWith("-house")).length + leftOut.length).toBe(7);
      expect(all.some((r) => r.quote.endsWith("will […]"))).toBe(false);
      expect(all.every((r) => r.quote.length > 10 && r.stanza > 0)).toBe(true);
    }
  });
  it("holds no text on death, disability or childlessness", () => {
    const shown = JSON.stringify([moon, signs, HOUSES, RISING, SATURN_RISING, PERIODS, TRANSITS]);
    expect(shown).not.toMatch(
      /\b(die|dies|death|killed|widow|blind|deaf|dumb|lame|leprosy|consumption|idiot|barren|wounded|wounds)\b|defective limbs|(no|few) (sons|children)|few wives and children/,
    );
  });
  it("leaves out houses without a birth time", () => {
    const c = castChart(chart.birth, 12.97, 77.59, false);
    expect(
      lifeAreas(c, false)
        .flatMap((a) => a.readings)
        .some((r) => r.id.endsWith("-house") || r.id === "rising"),
    ).toBe(false);
  });
  it.each([
    ["Sun", 0, "exalted"],
    ["Sun", 190, "depressed"],
    ["Sun", 125, "moolatrikona"],
    ["Mars", 215, "own"],
    ["Jupiter", 5, "friendly"],
    ["Saturn", 125, "inimical"],
    ["Moon", 5, "neutral"],
  ] as [Transiting, number, string][])("%s at %i is %s", (g, lon, d) => expect(dignity(g, lon)).toBe(d));
});
