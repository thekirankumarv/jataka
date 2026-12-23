"""Builds the birthplace index from GeoNames (CC BY 4.0) dumps placed in one folder:
cities15000.txt, IN.txt, admin1CodesASCII.txt, admin2Codes.txt.
Usage: python3 scripts/build-places.py <folder>

public/data/places.json   world cities, plus every Indian town with a population, rank or alternate name
public/data/in/<abc>.json remaining Indian villages, split by the first three letters"""
import collections, json, os, re, shutil, sys, unicodedata

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "data")
read = lambda f: [l.rstrip("\n").split("\t") for l in open(os.path.join(src, f), encoding="utf-8")]

def fold(s):
    s = re.sub("[\u0300-\u036f]", "", unicodedata.normalize("NFD", s)).lower()
    return "".join(c for c in s if unicodedata.category(c)[0] in "LMN")

LATIN = re.compile(r"^[A-Za-z\u00c0-\u024f\u1e00-\u1eff' .-]+$")
INDIC = re.compile("^[\u0900-\u0d7f\u200c\u200d ]+$")
def aliases(r, indic):
    seen, keep = {fold(r[1]), fold(r[2])}, []
    for a in r[3].split(","):
        f = fold(a)
        if len(f) < 3 or f in seen or (len(a) == 3 and a.isupper()): continue
        if LATIN.match(a) or (indic and INDIC.match(a)):
            seen.add(f); keep.append(a)
    return "|".join(keep)

state = {r[0]: r[2] for r in read("admin1CodesASCII.txt")}
district = {r[0]: r[2] for r in read("admin2Codes.txt")}
regions, rindex = [], {}
def region(r):
    s, d = state.get(f"IN.{r[10]}", ""), district.get(f"IN.{r[10]}.{r[11]}", "")
    text = ", ".join(x for x in ([d] if d and fold(d) != fold(r[2]) else []) + [s] if x)
    if text not in rindex: rindex[text] = len(regions); regions.append(text)
    return rindex[text]

SKIP = {"PPLH", "PPLQ", "PPLW", "PPLCH"}
india = [r for r in read("IN.txt") if r[6] == "P" and r[7] not in SKIP]
is_town = lambda r: int(r[14]) > 0 or r[7].startswith(("PPLA", "PPLC")) or bool(r[3])
world = [r for r in read("cities15000.txt") if r[8] != "IN"]
zones = sorted({r[17] for r in world} | {"Asia/Kolkata"})
z = {n: i for i, n in enumerate(zones)}
pos = lambda r: [round(float(r[4]), 3), round(float(r[5]), 3)]
main = [[r[1], r[2] if r[2] != r[1] else "", r[8], -1, *pos(r), z[r[17]], int(r[14])] for r in world]
main += [[r[2] or r[1], aliases(r, True), "IN", region(r), *pos(r), z["Asia/Kolkata"], int(r[14])] for r in india if is_town(r)]
main.sort(key=lambda p: -p[7])

shards, seen = collections.defaultdict(list), set()
for r in india:
    if is_town(r): continue
    name = r[2] or r[1]
    key = fold(name)[:3]
    same = (fold(name), r[10], r[11], round(float(r[4]), 1), round(float(r[5]), 1))
    if not re.fullmatch("[a-z]{3}", key) or same in seen: continue
    seen.add(same)
    shards[key].append([name, region(r), *pos(r)])

dump = lambda o, *p: json.dump(o, open(os.path.join(out, *p), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
dump({"zones": zones, "regions": regions, "places": main}, "places.json")
shutil.rmtree(os.path.join(out, "in"), ignore_errors=True)
os.makedirs(os.path.join(out, "in"))
for k, v in shards.items(): dump(sorted(v, key=lambda p: p[0]), "in", f"{k}.json")
dump(sorted(shards), "in", "index.json")
print(len(main), "in the main list,", sum(p[2] == "IN" for p in main), "of them Indian;", sum(map(len, shards.values())), "villages in", len(shards), "files")
