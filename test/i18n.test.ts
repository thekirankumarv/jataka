import { afterAll, describe, expect, it } from "vitest";
import { castChart } from "../lib/jyotish";
import { lifeAreas } from "../lib/life";
import { QUESTIONS, birthRule } from "../lib/questions";
import { setLang, t } from "../lib/i18n";
import hi from "../lib/i18n/hi.json";
import kn from "../lib/i18n/kn.json";
import { TEXT } from "./strings";

const gaps = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
const SCRIPT = { hi: /[\u0900-\u097F]/, kn: /[\u0C80-\u0CFF]/ };

describe.each([["hi", hi as Record<string, string>] as const, ["kn", kn as Record<string, string>] as const])(
  "%s",
  (lang, book) => {
    it("translates every string and nothing else", () => {
      expect(TEXT.filter((s) => !book[s])).toEqual([]);
      expect(Object.keys(book).filter((s) => !TEXT.includes(s))).toEqual([]);
    });
    it("keeps every gap and every cut mark", () => {
      for (const [from, to] of Object.entries(book)) {
        expect(gaps(to), from).toEqual(gaps(from));
        expect(to.split("[…]").length, from).toBe(from.split("[…]").length);
      }
    });
    it("is written in its own script", () => {
      for (const [from, to] of Object.entries(book))
        if (/[a-z]{2}/i.test(from.replace(/\{\w+\}/g, ""))) expect(to, from).toMatch(SCRIPT[lang]);
    });
  },
);

describe("switching", () => {
  afterAll(() => setLang("en"));
  it("fills gaps in any language", async () => {
    expect(t("{sign} rising", { sign: "Mesha" })).toBe("Mesha rising");
    await setLang("hi");
    expect(t("Mars")).toBe("मंगल");
  });
});

describe.each(["hi", "kn"] as const)("400 charts in %s", (lang) => {
  afterAll(() => setLang("en"));
  it("show no English", async () => {
    await setLang(lang);
    const leaks = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const chart = castChart(new Date(Date.UTC(1940, 0, 1) + i * 71.37 * 86_400_000), 12.97, 77.59, i % 5 > 0);
      const rules = QUESTIONS.map((q) => birthRule(q, chart)).filter((r) => r !== null);
      for (const area of lifeAreas(chart, i % 5 > 0))
        for (const r of [...area.readings, ...rules])
          for (const text of [area.title, ...area.empty, r.title, r.because, t(r.quote), ...r.notes])
            if (/[a-z]{2}/i.test(text)) leaks.add(text);
    }
    expect([...leaks]).toEqual([]);
  });
});
