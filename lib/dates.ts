import { locale } from "./i18n";

export const DAY = 86_400_000;
export const YEAR_DAYS = 365.25;

const show = (d: Date, options: Intl.DateTimeFormatOptions) => d.toLocaleString(locale(), options);

export const longDate = (d: Date) => show(d, { day: "numeric", month: "short", year: "numeric" });
export const shortDate = (d: Date, timeZone?: string) => show(d, { day: "numeric", month: "short", timeZone });
export const clockTime = (d: Date, timeZone?: string) => show(d, { hour: "numeric", minute: "2-digit", hour12: true, timeZone });
export const weekday = (d: Date, width: "long" | "narrow" = "long") => show(d, { weekday: width });
export const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const plusDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** The calendar date as "YYYY-MM-DD". */
export const isoDate = (d: Date) =>
  [String(d.getFullYear()).padStart(4, "0"), ...[d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0"))].join("-");
