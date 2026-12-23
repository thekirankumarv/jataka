export type Place = {
  name: string;
  detail: string;
  lat: number;
  lon: number;
  zone: string;
  population: number;
  /** Folded names to match against, the official one first. */
  keys: string[];
  names: string[];
  /** The alternate name that matched, when it was not the official one. */
  as?: string;
};
type MainFile = {
  zones: string[];
  regions: string[];
  places: [string, string, string, number, number, number, number, number][];
};
type Village = [name: string, region: number, lat: number, lon: number];

/** Must match fold() in scripts/build-places.py. */
export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]/gu, "");

export function readMain(d: MainFile): Place[] {
  const countries = new Intl.DisplayNames(["en"], { type: "region" });
  return d.places.map(([name, alt, cc, region, lat, lon, zone, population]) => {
    const names = [name, ...alt.split("|").filter(Boolean)];
    const detail = region >= 0 ? d.regions[region] || "India" : (countries.of(cc) ?? cc);
    return { name, detail, lat, lon, zone: d.zones[zone], population, names, keys: names.map(fold) };
  });
}
export const readVillages = (d: Village[], regions: string[]): Place[] =>
  d.map(([name, region, lat, lon]) => ({
    name,
    detail: regions[region] || "India",
    lat,
    lon,
    zone: "Asia/Kolkata",
    population: 0,
    names: [name],
    keys: [fold(name)],
  }));

async function get<T>(path: string): Promise<T> {
  const r = await fetch(`/data/${path}`);
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}
function once<T>(load: () => Promise<T>) {
  let p: Promise<T> | null = null;
  return () =>
    (p ??= load().catch((e) => {
      p = null;
      throw e;
    }));
}
const main = once(async () => {
  const d = await get<MainFile>("places.json");
  return { regions: d.regions, places: readMain(d) };
});
const index = once(async () => new Set(await get<string[]>("in/index.json")));
const shards = new Map<string, () => Promise<Place[]>>();

export const loadPlaces = async () => (await main()).places;

/** Indian villages sharing the first three letters of the query. */
export async function loadVillages(query: string): Promise<Place[]> {
  const key = fold(query).slice(0, 3);
  if (key.length < 3 || !(await index()).has(key)) return [];
  if (!shards.has(key))
    shards.set(
      key,
      once(async () => readVillages(await get<Village[]>(`in/${key}.json`), (await main()).regions)),
    );
  return shards.get(key)!();
}

/** Edits needed to turn a into b or any prefix of b, counting a swap of neighbours as one. Stops above max. */
function typos(a: string, b: string, max: number): number {
  if (b.length < a.length - max) return max + 1;
  const cols = Math.min(b.length, a.length + max);
  let before: number[] = [],
    prev = Array.from({ length: cols + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= cols; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    if (Math.min(...row) > max) return max + 1;
    before = prev;
    prev = row;
  }
  return Math.min(...prev);
}

const LIMIT = 8;

export function searchPlaces(query: string, places: Place[], villages: Place[]): Place[] {
  // "Kolar, Karnataka" narrows Kolar by district, state or country.
  const [head, ...rest] = query.split(",");
  const q = fold(head),
    area = fold(rest.join(""));
  if (q.length < 2) return [];
  const inArea = (p: Place) => !area || fold(p.detail).includes(area);
  const show = (p: Place, i: number): Place => (i > 0 ? { ...p, as: p.names[i] } : p);

  const hits: { p: Place; rank: number }[] = [];
  const scan = (list: Place[], village: number) => {
    for (const p of list) {
      let i = p.keys.indexOf(q),
        rank = 0;
      if (i < 0) {
        i = p.keys.findIndex((k) => k.startsWith(q));
        rank = 2;
      }
      if (i >= 0 && inArea(p)) hits.push({ p: show(p, i), rank: rank + village });
    }
  };
  scan(places, 0);
  const towns = hits.length;
  scan(villages, 1);
  // Towns with no known population still rank below real cities that only match by prefix.
  hits.sort(
    (a, b) =>
      Number(b.p.population >= 100_000) - Number(a.p.population >= 100_000) ||
      a.rank - b.rank ||
      b.p.population - a.p.population ||
      a.p.name.length - b.p.name.length,
  );
  if (towns || q.length < 5) return hits.slice(0, LIMIT).map((h) => h.p);

  const max = q.length >= 7 ? 2 : 1;
  const near: { p: Place; off: number }[] = [];
  for (const p of places) {
    let off = max + 1,
      at = 0;
    p.keys.forEach((k, i) => {
      const t = typos(q, k, max);
      if (t < off) {
        off = t;
        at = i;
      }
    });
    if (off <= max && inArea(p)) near.push({ p: show(p, at), off });
  }
  near.sort((a, b) => a.off - b.off || b.p.population - a.p.population);
  // An exact village comes first; otherwise a misspelt town is the likelier meaning.
  const exact = hits.filter((h) => h.rank === 1),
    partial = hits.filter((h) => h.rank !== 1);
  return [...exact.slice(0, 4).map((h) => h.p), ...near.slice(0, 4).map((n) => n.p), ...partial.map((h) => h.p)].slice(0, LIMIT);
}
