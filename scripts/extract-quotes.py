"""Extracts stanzas from the 1905 Brihat Jataka scan text into lib/book/moon.json and lib/book/signs.json.
Source: https://archive.org/details/brihatjataka00varaiala (N. Chidambaram Iyer, Madras 1905, out of copyright)
Usage: python3 scripts/extract-quotes.py <brihatjataka00varaiala_djvu.txt>"""
import json, os, re, sys

lines = open(sys.argv[1], encoding="utf-8").read().split("\n")
def block(a, b):
    keep = [l for l in lines[a:b] if not re.search(r"\[C[HnN]|^\s*[\[(]?C[HNn]\. *X|[Jt]i?r?i?h?at +J.?t.?k", l)]
    t = re.sub(r"\s+", " ", " ".join(keep))
    return re.sub(r"(\w)- (?=[a-z])", r"\1", t)

# Scanning errors, corrected with the 1885 printing (archive.org/details/b2488442x) as a guide where it has the same words.
FIX = {"very rich>": "very rich,", "agreeable wife>": "agreeable wife,", "Mopn": "Moon", "aod of widespread": "and of widespread",
       "independent w.ays": "independent ways", "brotvn": "brown", "longtime": "long time", "wii be": "will be", "viituoijs tt and": "virtuous and",
       "Jiappy": "happy", "^arms": "arms", "caste j will": "caste ; will", ".the house": "the house", "Kemadrunia": "Kemadruma",
       "able speaker will": "able speaker, will", "grandchildren will conquer": "grand-children, will conquer", "resent ble a king": "resemble a king",
       "engaged in important works,": "engaged in important works.", "be virtuous, ": "be virtuous. ", "and will be rich, NOTES": "and will be rich. NOTES",
       "all men will be of patient": "all men ; will be of patient", "wife and clothes will": "wife and clothes ; will", "red-eyes": "red eyes", "fickleminded": "fickle-minded", "bookmaking": "book-making",
       "music painting": "music, painting", "intelligent (a) will never": "intelligent, will never", "fine-appearance": "fine appearance"}
def clean(t):
    for a, b in FIX.items(): t = t.replace(a, b)
    t = re.sub(r" ?\((?:a|b|#)\)?,?(?= )", "", t)
    t = re.sub(r"\s+([;,.])", r"\1", t)
    return t.strip()
def upto(t): return clean(re.split(r" NOTES| \(a\)\. And| J?\d+\.(?: |$)", t)[0])

def finish(t):
    t = upto(t)
    return t if t.endswith(".") else t + "."

def people(t): return [finish("A person born" + p) for p in t.split("A person born")[1:]]

nak = people(clean(block(10336, 10499)))[:27]
moon = people(clean(block(10502, 10650)))[:12]
yoga = people(clean(block(9495, 9522)))[:4]
start = next(i for i, l in enumerate(lines) if i > 9293 and re.search(r"If\s+the\s+benefic\s+planets", l))  # chapter 13 starts at 9293
adhi = re.split(r" NOTES", block(start, start + 12))[0]
adhi = re.sub(r"\s*\((?:a|&|c)\)", "", adhi).replace("Adh* yoga", "Adhiyoga")
adhi = clean(adhi[adhi.index("If the"):])
STANZA = [1,1,2,2,3,3,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,14,14]
# Two sexual or caste-based clauses are cut and marked; the linked scan has the full wording.
# Clauses on disability, injury and having few or no children are cut and marked everywhere.
HARSH = re.compile(r"(?:(?:, |; | and )?(?:will )?(?:be deaf|be of thin and defective limbs|have (?:a )?(?:very )?few (?:sons|children|wives and children)))"
                   r"|(?: and very few sons)|(?: and a wounded head)|(?:, will have a body marked with wounds)")
def soften(t): return re.sub(r"\s+", " ", HARSH.sub(" […]", t)).replace("[…] .", "[…].")
CUT = ["will join in sexual union with hermaphrodities", "and will be attached to old women of low caste"]
def cut(t):
    for c in CUT: t = t.replace(c, "[…]")
    return soften(t)
out = {"nakshatra": [{"ch": 16, "st": s, "text": cut(t)} for s, t in zip(STANZA, nak)],
       "moonSign": [{"ch": 17, "st": i + 1, "text": cut(t)} for i, t in enumerate(moon)],
       "yoga": dict(zip(["Sunapha", "Anapha", "Durudhura", "Kemadruma"], [{"ch": 13, "st": s, "text": t} for s, t in zip([5, 5, 6, 6], yoga)])),
       "adhi": {"ch": 13, "st": 2, "text": adhi}}
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib", "book", "moon.json"), "w"), ensure_ascii=False, indent=1)
for k in ("nakshatra", "moonSign"):
    for q in out[k]: print(q["ch"], q["st"], q["text"])
print("Adhi", adhi)
for k, q in out["yoga"].items(): print(k, q["text"])

# Chapter 18: the Sun, Mars, Mercury, Jupiter, Venus and Saturn in the signs.
SIGNS = "Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittari Capricorn Aquarius Pisces".split()
FIX18 = {"exaltation degree (a^will": "exaltation degree will", "abil- ty of": "ability, of", "ability of wandering": "ability, of wandering", "will be. an": "will be an", "in* dependent": "independent",
         "suffer fiolit": "suffer from", "foot -journey": "foot-journey", "poison (<?)": "poison", "no property*": "no property.", "will- adorn": "will adorn", "will bs": "will be",
         "intelligent}": "intelligent,", "sign L,eo": "sign Leo", "and wicked, ": "and wicked. ", "inany": "many", "resemble a king*": "resemble a king.", "preceptor (a)": "preceptor",
         "water (<?)": "water", "many virtues will": "many virtues, will", "Pis- ces": "Pisces", "Jupi- ter": "Jupiter", "Aqua- rius": "Aquarius", "be;possessed": "be possessed", "Very rich": "very rich"}
CUT18 = [", will hate women", " and will be fond of the wives of other men", ", will be fond of the wives of other men", "be fond of the wives of other men, will", " and will have no sons and no property",
         ", will be of defective limbs", ", will be separated from his mother, and will have no sons", " will die an excellent death,", ", will have no sons", ", will have neither comfort nor sons", "be fond of women of low caste, will", " and will be fond of mean women", "be with the wives and property of other men, will",
         " and will be learned in the handicraft of men of low castes — such as shoe-making and the like"]
raw = " ".join(l for l in lines[10676:10979] if not re.search(r"XVI|J.?t.?k.? ?\.? *(\[|\d)|^\s*\d+ *$", l))
raw = re.sub(r"\s+", " ", raw)
for a, b in FIX18.items(): raw = raw.replace(a, b)
raw = re.sub(r"(\w)- (?=[a-z])", r"\1", raw)
signs, stanza, before = {}, 1, ""
for part in re.split(r"(?=A person born with )", raw):
    lead = re.search(r"(?:^|\s)(\d+)\. *$", before)
    if lead: stanza = int(lead[1])
    before = part
    m = re.match(r"(?:(\d+)\. +)?A person born with (?:the )?(\w+) in (?:sign )?(\w+)(?: or (?:sign )?(\w+))?", part)
    if not m or m[2] not in ("Sun", "Mars", "Mercury", "Jupiter", "Venus", "Saturn") or m[3] not in SIGNS or "exaltation degree will" in part[:75] and "but not" not in part: continue
    t = re.split(r" (?:NOTE?K?S|NOTES)|(?<=\.) \d+\.? *$| \(a[}\)] ", part)[0]
    t = re.sub(r"^\d+\. +", "", t)
    t = re.sub(r"\s+([;,.])", r"\1", t).strip().rstrip(",*")
    t = re.sub(r"\s*\d+\.?$", "", t).strip()
    t = re.sub(r"(The person will also possess a mole).*", "", t).strip()
    for c in CUT18: t = t.replace(c, " […]")
    t = re.sub(r"  +", " ", t)
    t = soften(t)
    if not t.endswith("."): t += "."
    for s2 in (m[3], m[4]):
        if s2 in SIGNS: signs.setdefault(m[2], {})[SIGNS.index(s2)] = [stanza, t]
json.dump(signs, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib", "book", "signs.json"), "w"), ensure_ascii=False, indent=1, sort_keys=True)
for g, v in signs.items():
    print("##", g, len(v), "missing", [SIGNS[i] for i in range(12) if i not in v])
    for i in sorted(v): print(" ", SIGNS[i], v[i][0], v[i][1])
