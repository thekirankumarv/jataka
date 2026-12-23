import { describe, expect, it } from "vitest";
import reference from "./charts.json";
import { antardashas, castChart, norm, type Graha } from "../lib/jyotish";
import { localToUtc } from "../lib/time";

const ARCMIN = 1 / 60;
const gap = (a: number, b: number) => Math.abs(norm(a - b + 180) - 180);

describe.each(reference.charts)("$name against Swiss Ephemeris", (ref) => {
  const [date, time] = ref.local.split("T");
  const { utc } = localToUtc(date, time, ref.zone);
  const chart = castChart(utc, ref.lat, ref.lon);

  it("converts local time to UTC", () => expect(utc.toISOString()).toBe(ref.utc.replace("Z", ".000Z")));
  it("places the lagna", () => expect(gap(chart.lagna!.lon, ref.lagna)).toBeLessThan(ARCMIN));
  it.each(Object.entries(ref.planets))("places %s", (g, lon) => {
    expect(gap(chart.positions[g as Graha].lon, lon)).toBeLessThan(1.5 * ARCMIN);
    expect(chart.positions[g as Graha].retrograde).toBe(ref.retrograde[g as keyof typeof ref.retrograde]);
  });
  it("ends the first dasha with the reference Moon", () => {
    expect(chart.dashas[0].lord).toBe(ref.firstDasha.lord);
    // One arcminute of Moon is up to nine days of dasha.
    expect(Math.abs(+chart.dashas[0].end - Date.parse(ref.firstDasha.end)) / 86_400_000).toBeLessThan(9);
  });
  it("runs dashas for 120 years without gaps", () => {
    const d = chart.dashas;
    expect((+d[8].end - +d[0].start) / 86_400_000).toBeCloseTo(120 * 365.25, 3);
    expect(+d[0].start).toBeLessThanOrEqual(+utc);
    expect(+d[0].end).toBeGreaterThan(+utc);
    expect(+antardashas(d[0])[8].end).toBeCloseTo(+d[0].end, -1);
  });
});

describe("local time edge cases", () => {
  it("flags a time skipped by DST", () => expect(localToUtc("2024-03-10", "02:30", "America/New_York").status).toBe("skipped"));
  it("flags a time repeated by DST", () =>
    expect(localToUtc("2024-11-03", "01:30", "America/New_York").status).toBe("ambiguous"));
  it.each([
    ["", ""],
    ["2023-02-31", "10:00"],
    ["2023-02-01", "25:00"],
  ])("rejects %s %s", (d, t) => expect(() => localToUtc(d, t, "UTC")).toThrow());
});
