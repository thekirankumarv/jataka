"""Builds public/data/stars.json from the HYG star catalogue.
Usage: python3 scripts/build-stars.py <hygdata_v41.csv>"""
import csv, json, sys, os

stars = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "data")

flat = []
for s in csv.DictReader(open(stars, encoding="utf-8")):
    m = float(s["mag"])
    if s["proper"] != "Sol" and m <= 5.8:
        flat += [round(float(s["ra"]) * 15, 2), round(float(s["dec"]), 2), round(m, 1), round(float(s["ci"] or 0.6), 1)]
json.dump(flat, open(os.path.join(out, "stars.json"), "w"), separators=(",", ":"))
print(len(flat) // 4, "stars")
