import { describe, expect, it } from "vitest";
import { TRANSITS } from "../lib/book/transits";
import { castChart, type Chart } from "../lib/jyotish";
import { QUESTIONS, SLOW, about, birthRule, shortlist, spells, support } from "../lib/questions";
import { TRANSITING } from "../lib/transits";

const chart = castChart(new Date("1990-08-14T22:40:00Z"), 12.97, 77.59);
const now = new Date("2026-12-23T06:00:00Z");
const place = (lagna: number, signs: Partial<Record<string, number>>) =>
  ({
    lagna: { sign: lagna },
    positions: Object.fromEntries(TRANSITING.map((g) => [g, { sign: signs[g] ?? 0, lon: (signs[g] ?? 0) * 30 }])),
  }) as unknown as Chart;

describe("most asked questions", () => {
  it.each(QUESTIONS)("$title is named somewhere in the book", (q) => {
    const cells = TRANSITING.flatMap((g) => TRANSITS[g].filter((row) => q.words.test(row[1])));
    expect(cells.length).toBeGreaterThan(2);
  });
  it.each(QUESTIONS)("$title quotes only passages on that subject", (q) => {
    const found = about(q, spells(chart, now));
    expect(found.length).toBeGreaterThan(0);
    for (const s of found) {
      expect(s.transit.quote).toMatch(q.words);
      expect(+s.transit.until).toBeGreaterThan(+(s.from ?? now));
    }
  });
});

it("never drops a Jupiter or Saturn stretch from the shortlist", () => {
  const slow = (list: ReturnType<typeof spells>) => list.filter((s) => SLOW.includes(s.transit.graha));
  const all = spells(chart, now);
  expect(slow(shortlist(all))).toEqual(slow(all));
  expect(shortlist(all)).toHaveLength(slow(all).length + 3);
});

describe("Brihat Jataka 23.1", () => {
  it("counts Jupiter's full sight on the 5th, 7th and 9th", () => {
    const seen = (jupiter: number) =>
      support(place(0, { Jupiter: jupiter, Moon: 1, Sun: 0, Mars: 0, Saturn: 0, Mercury: 0, Venus: 1 }), 7).some(
        (s) => s.from === "lagna" && s.graha === "Jupiter",
      );
    // The 7th from Mesha is Tula (6).
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter(seen)).toEqual([0, 2, 6, 10]);
  });
  it("counts a malefic only when it rules the house", () => {
    const saturn = (lagna: number, sign: number) =>
      support(place(lagna, { Saturn: sign }), 7).some((s) => s.graha === "Saturn" && s.from === "lagna");
    expect(saturn(3, 9)).toBe(true);
    expect(saturn(0, 6)).toBe(false);
  });
  it("stays silent when the rule is not met", () => {
    const bare = place(0, { Sun: 2, Moon: 1, Mars: 2, Mercury: 2, Jupiter: 1, Venus: 3, Saturn: 2 });
    expect(support(bare, 7).filter((s) => s.from === "lagna")).toEqual([]);
    expect(birthRule(QUESTIONS[2], chart)).toBeNull();
  });
});
