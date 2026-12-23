import { describe, expect, it } from "vitest";
import book from "../lib/book/moon.json";
import { GRAHAS, castChart, type Graha, type Position } from "../lib/jyotish";
import { moonYoga, readings } from "../lib/readings";

const place = (signs: Partial<Record<Graha, number>>) => ({
  positions: Object.fromEntries(GRAHAS.map((g) => [g, { sign: signs[g] ?? 6 } as Position])) as Record<Graha, Position>,
});

describe("lunar yogas", () => {
  it.each([
    ["Sunapha", { Moon: 0, Mars: 1 }],
    ["Anapha", { Moon: 0, Saturn: 11 }],
    ["Durudhura", { Moon: 0, Mars: 1, Venus: 11 }],
    ["Kemadruma", { Moon: 0 }],
    ["Kemadruma", { Moon: 0, Sun: 1, Rahu: 11 }],
  ] as const)("finds %s", (name, signs) => expect(moonYoga(place(signs)).name).toBe(name));
});

describe("quotations", () => {
  const all = [...book.nakshatra, ...book.moonSign, ...Object.values(book.yoga)];
  it("covers every nakshatra and sign", () =>
    expect([book.nakshatra.length, book.moonSign.length, all.length]).toEqual([27, 12, 43]));
  it.each(all.map((q) => [`${q.ch}.${q.st}`, q.text]))("%s is one clean stanza", (_, text) => {
    expect(text).toMatch(/^A person born .+\.$/);
    expect(text).not.toMatch(/NOTES|CH\.|[<>^#{}*]|\d/);
  });
  it("quotes the Adhi yoga stanza", () => {
    expect(book.adhi.text).toMatch(/^If the benefic planets .+ free from diseases and fear\.$/);
    expect(book.adhi.text).not.toMatch(/[<>^#{}*&()]|\d(?!th)/);
  });
  it.each(book.nakshatra.map((q, i) => [i, q.text]))("nakshatra %i names one asterism", (_, t) =>
    expect(t.match(/asterism/g)).toHaveLength(1),
  );
});

it("warns when an unknown time leaves the nakshatra open", () => {
  const r = readings(castChart(new Date("1990-08-15T06:30:00Z"), 28.6, 77.2, false), false);
  expect(r[0].notes.join(" ")).toContain("Without a birth time");
});
