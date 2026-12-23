/** Wall-clock offset of an IANA zone at a UTC instant, in ms. Uses the runtime's historical tz data. */
function offsetAt(utc: number, zone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hourCycle: "h23",
    era: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(utc);
  const n = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second")) - utc;
}

export type LocalInstant = { utc: Date; offsetMinutes: number; status: "exact" | "ambiguous" | "skipped" };

/** Converts "YYYY-MM-DD" and "HH:MM" in a zone to UTC. Ambiguous times resolve to the earlier instant. */
export function localToUtc(date: string, time: string, zone: string): LocalInstant {
  const wall = Date.parse(`${date}T${time}:00Z`);
  // Date.parse is lenient about malformed strings and rolls 31 Feb into March, so require a round trip.
  if (Number.isNaN(wall) || new Date(wall).toISOString().slice(0, 16) !== `${date}T${time}`)
    throw new RangeError("Enter a valid birth date and time");
  const day = 86_400_000;
  const offsets = [...new Set([offsetAt(wall - day, zone), offsetAt(wall + day, zone)])];
  const matches = offsets
    .map((o) => wall - o)
    .filter((u) => offsetAt(u, zone) === wall - u)
    .sort((a, b) => a - b);
  const utc = matches[0] ?? wall - offsets[0];
  return {
    utc: new Date(utc),
    offsetMinutes: offsetAt(utc, zone) / 60_000,
    status: matches.length === 0 ? "skipped" : matches.length > 1 ? "ambiguous" : "exact",
  };
}
