import { readFileSync, readdirSync } from "node:fs";
import * as life from "../lib/book/life";
import moon from "../lib/book/moon.json";
import signs from "../lib/book/signs.json";
import { TRANSITS } from "../lib/book/transits";
import { GRAHAS, NAKSHATRAS, RASHIS } from "../lib/jyotish";
import { KARANAS, TITHIS, YOGAS } from "../lib/panchang";
import { FAMILY_QUOTE, QUESTIONS } from "../lib/questions";
import { PRINTINGS, SAMHITA, SOURCE } from "../lib/readings";
import { DIGNITY_NOTE } from "../lib/strength";

/** Every string inside a value, at any depth. */
const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? files(`${dir}/${f.name}`) : /\.tsx?$/.test(f.name) ? [`${dir}/${f.name}`] : [],
  );

/** Text passed to t() as a literal. */
const written = ["lib", "components"]
  .flatMap(files)
  .flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\bt\(\s*("(?:[^"\\]|\\.)*")/g)].map((m) => JSON.parse(m[1]) as string));

/** Text passed to t() from a table. */
const tabled = [
  ...[GRAHAS, RASHIS, NAKSHATRAS, TITHIS, YOGAS, KARANAS, TRANSITS, DIGNITY_NOTE, moon, signs],
  ...[life.HOUSES, life.JUPITER_HOUSES, life.JUPITER_LIST, life.SATURN_RISING, life.RISING, life.PERIODS],
  ...[life.WEALTH_FROM, life.WEALTH_PERSON, life.AVOCATION, life.AVOCATION_PLAIN],
  ...[PRINTINGS, FAMILY_QUOTE],
  ...QUESTIONS.flatMap((q) => [q.title, q.ask]),
  ...[SOURCE, SAMHITA].flatMap((s) => [s.title, s.edition]),
  ...["Purnima", "Amavasya", "Shukla Paksha", "Krishna Paksha", "Sunapha", "Anapha", "Durudhura", "Kemadruma", "lagna"],
  ...["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"],
  ...["Today", "Life", "Timing", "Kundli", "Birth sky", "Lagna", "Chandra", "Navamsa"],
  ...["First phase, 12th from your Moon", "Middle phase, on your Moon sign", "Last phase, 2nd from your Moon"],
].flatMap(strings);

export const TEXT = [...new Set([...written, ...tabled])];
