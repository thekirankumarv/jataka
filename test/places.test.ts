import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fold, readMain, readVillages, searchPlaces } from "../lib/places";

const load = (f: string) => JSON.parse(readFileSync(`public/data/${f}`, "utf8"));
const file = load("places.json");
const places = readMain(file);
function find(q: string) {
  const shard = `in/${fold(q).slice(0, 3)}.json`;
  return searchPlaces(q, places, existsSync(`public/data/${shard}`) ? readVillages(load(shard), file.regions) : []);
}

describe("Indian places", () => {
  it.each([
    ["Bangalore", "Bengaluru"],
    ["bengaluru", "Bengaluru"],
    ["bangal", "Bengaluru"],
    ["Bombay", "Mumbai"],
    ["Madras", "Chennai"],
    ["Calcutta", "Kolkata"],
    ["Mysore", "Mysuru"],
    ["Poona", "Pune"],
    ["Trivandrum", "Thiruvananthapuram"],
    ["Allahabad", "Prayagraj"],
    ["Gurgaon", "Gurugram"],
    ["Banaras", "Varanasi"],
  ])("finds %s first", (q, name) => expect(find(q)[0]?.name).toBe(name));

  it.each([
    ["banaglore", "Bengaluru"],
    ["bangalroe", "Bengaluru"],
    ["hydrabad", "Hyderabad"],
    ["chenai", "Chennai"],
    ["ahemdabad", "Ahmedabad"],
    ["luknow", "Lucknow"],
  ])("understands the misspelling %s", (q, name) =>
    expect(
      find(q)
        .slice(0, 3)
        .map((p) => p.name),
    ).toContain(name),
  );

  it.each([
    "Cochin",
    "Pondicherry",
    "Baroda",
    "Mangalore",
    "Belgaum",
    "Hubli",
    "Tumkur",
    "Shimoga",
    "Bellary",
    "Gulbarga",
    "Vizag",
    "Calicut",
    "Hassan",
    "Udupi",
    "Sringeri",
    "Kollegal",
    "Channapatna",
    "Tirupati",
    "Hosur",
  ])("lists %s", (q) => expect(find(q).length).toBeGreaterThan(0));

  it("accepts local script", () => expect(find("मुंबई")[0]?.name).toBe("Mumbai"));
  it("narrows by state", () => {
    const r = find("Rampur, Karnataka");
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((p) => p.detail.includes("Karnataka"))).toBe(true);
  });
  it("still finds cities abroad", () => expect(find("london")[0]).toMatchObject({ name: "London", zone: "Europe/London" }));
});
