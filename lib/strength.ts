import type { Transiting } from "./book/transits";
import { signOf } from "./jyotish";

/** Brihat Jataka 1.6. */
export const LORD: Transiting[] = [
  "Mars",
  "Venus",
  "Mercury",
  "Moon",
  "Sun",
  "Mercury",
  "Venus",
  "Mars",
  "Jupiter",
  "Saturn",
  "Saturn",
  "Jupiter",
];
/** Brihat Jataka 1.13 and 1.14. */
const EXALTED: Record<Transiting, number> = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
const MOOLATRIKONA: Record<Transiting, number> = { Sun: 4, Moon: 1, Mars: 0, Mercury: 5, Jupiter: 8, Venus: 6, Saturn: 10 };
/** Brihat Jataka 2.16 and 2.17, natural friends and enemies. */
const FRIENDS: Record<Transiting, Transiting[]> = {
  Sun: ["Moon", "Mars", "Jupiter"],
  Moon: ["Sun", "Mercury"],
  Mars: ["Sun", "Moon", "Jupiter"],
  Mercury: ["Sun", "Venus"],
  Jupiter: ["Sun", "Moon", "Mars"],
  Venus: ["Mercury", "Saturn"],
  Saturn: ["Venus", "Mercury"],
};
const ENEMIES: Record<Transiting, Transiting[]> = {
  Sun: ["Saturn", "Venus"],
  Moon: [],
  Mars: ["Mercury"],
  Mercury: ["Moon"],
  Jupiter: ["Mercury", "Venus"],
  Venus: ["Sun", "Moon"],
  Saturn: ["Sun", "Moon", "Mars"],
};

export type Dignity = "exalted" | "moolatrikona" | "own" | "friendly" | "neutral" | "inimical" | "depressed";

export function dignity(graha: Transiting, lon: number): Dignity {
  const sign = signOf(lon),
    lord = LORD[sign];
  if (sign === EXALTED[graha]) return "exalted";
  if (sign === (EXALTED[graha] + 6) % 12) return "depressed";
  if (sign === MOOLATRIKONA[graha]) return "moolatrikona";
  if (lord === graha) return "own";
  if (FRIENDS[graha].includes(lord)) return "friendly";
  return ENEMIES[graha].includes(lord) ? "inimical" : "neutral";
}

/** Brihat Jataka 20.11 and its notes: how much of a house result comes to pass. */
export const DIGNITY_NOTE: Record<Dignity, string> = {
  exalted: "Your {graha} is exalted, so stanza 11 says good results here come fully and bad ones fail.",
  moolatrikona:
    "Your {graha} is in its moolatrikona sign, so stanza 11 says three-quarters of a good result comes to pass and less than a quarter of a bad one.",
  own: "Your {graha} is in its own sign, so stanza 11 says half of a good result comes to pass and a quarter of a bad one.",
  friendly:
    "Your {graha} is in a friendly sign, so stanza 11 says a quarter of a good result comes to pass and half of a bad one.",
  neutral: "Your {graha} is in a neutral sign, for which stanza 11 gives no proportion.",
  inimical:
    "Your {graha} is in an unfriendly sign, so stanza 11 says less than a quarter of a good result comes to pass and three-quarters of a bad one.",
  depressed: "Your {graha} is in its sign of depression, so stanza 11 says good results here fail and bad ones come fully.",
};
