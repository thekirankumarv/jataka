"""Checks every hand-typed quotation against the scanned books, ignoring punctuation and small scanning errors.
Usage: python3 scripts/check-quotes.py <brihatjataka00varaiala_djvu.txt> <b29353130_djvu.txt>"""
import collections, difflib, os, re, sys

here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib", "book")
norm = lambda t: re.findall(r"[a-z0-9]+", re.sub(r"(\w)-\s+(?=\w)", r"\1", t.lower()).replace("’", "").replace("'", ""))

def scan(path):
    words = norm(open(path, encoding="utf-8").read())
    at = collections.defaultdict(list)
    for i, w in enumerate(words): at[w].append(i)
    return words, at

def best(fragment, book):
    words, at = book
    q = norm(fragment)
    votes = collections.Counter(p - i for i, w in enumerate(q) if len(at[w]) < 1500 for p in at[w])
    near = collections.Counter()
    for o, n in votes.items():
        for d in range(-3, 4): near[o + d] += n
    top = 0
    for o, _ in near.most_common(12):
        top = max(top, difflib.SequenceMatcher(None, " ".join(q), " ".join(words[max(0, o):o + len(q)])).ratio())
    return top

books = {"life.ts": scan(sys.argv[1]), "transits.ts": scan(sys.argv[2])}
# Matched by hand: too short to score, or split across a page break.
SEEN = ("a person’s kinsmen and family will increase", "there will be", "A person born when the rising sign is Gemini will")
bad = total = 0
for name, book in books.items():
    src = open(os.path.join(here, name), encoding="utf-8").read()
    if name == "transits.ts": quotes = re.findall(r'\[\s*\d+,\s*"((?:[^"\\]|\\.)*)"', src)
    else: quotes = [q for q in re.findall(r'"((?:[^"\\]|\\.)*)"', src) if re.search(r"\b(will|wealth from)\b", q) and len(q) > 24]
    for quote in quotes:
        for part in quote.split("[…]"):
            if len(norm(part)) < 3: continue
            total += 1
            r = best(part, book)
            if r < 0.8 and not part.strip().startswith(SEEN): bad += 1; print(f"{r:.2f} {name}: {part.strip()}")
if total < 180: sys.exit(f"only {total} passages found; the file layout has changed")
print(total, "passages checked,", bad, "need a look")
sys.exit(bool(bad))
