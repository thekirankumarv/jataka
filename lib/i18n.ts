export const LANGS = { en: "English", hi: "हिन्दी", kn: "ಕನ್ನಡ" } as const;
export type Lang = keyof typeof LANGS;

let current: Lang = "en";
let dictionary: Record<string, string> = {};

const load: Record<Exclude<Lang, "en">, () => Promise<{ default: Record<string, string> }>> = {
  hi: () => import("./i18n/hi.json"),
  kn: () => import("./i18n/kn.json"),
};

export async function setLang(lang: Lang) {
  dictionary = lang === "en" ? {} : (await load[lang]()).default;
  current = lang;
}

export const lang = () => current;
export const locale = () => ({ en: "en-GB", hi: "hi-IN", kn: "kn-IN" })[current];

/** Translates an English string and fills its {named} gaps. A missing translation shows the English. */
export function t(text: string, gaps: Record<string, string | number> = {}): string {
  return (dictionary[text] ?? text).replace(/\{(\w+)\}/g, (whole, key) => String(gaps[key] ?? whole));
}

/** A planet's name inside a sentence: English says "the Moon". */
export const the = (graha: string) => (current === "en" && (graha === "Sun" || graha === "Moon") ? `the ${graha}` : t(graha));

const ORDINAL = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];
export const nth = (n: number) => t(ORDINAL[n - 1]);
