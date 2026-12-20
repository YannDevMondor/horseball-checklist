#!/usr/bin/env python3
"""Récupère classements, matchs et buteurs des circuits fermés Pro sur horse-ball.org -> data/cf.json"""
import re, html, json, subprocess, tempfile, urllib.request, datetime, sys, os
SAISON = os.environ.get("SAISON", "50")
CATS = {"PE": ("132", "Pro Elite"), "PEF": ("133", "Pro Elite Féminine"), "P": ("134", "Pro"), "PF": ("135", "Pro Féminine")}
BASE = "https://www.horse-ball.org/media/hb/"
UA = {"User-Agent": "Mozilla/5.0 (checklist-hb)"}

def get(url, ref=None):
    h = dict(UA)
    if ref: h["Referer"] = ref
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=60) as r:
        return r.read()

def cells(s):
    t = re.sub(r"<script.*?</script>|<style.*?</style>|<!--|-->", " ", s, flags=re.S)
    t = re.sub(r"<[^>]+>", "\x00", t)
    return [x for x in (html.unescape(re.sub(r"\s+", " ", c)).strip() for c in t.split("\x00")) if x and x != "\xa0"]

def num(x):
    try: return int(x)
    except ValueError: return None

def parse(rub):
    s = get(f"{BASE}matchs.php?rub={rub}&saison={SAISON}").decode("utf-8", "replace")
    c = cells(s)
    maj = ""
    for i, x in enumerate(c):
        m = re.match(r"au (\d\d)-(\d\d)-(\d{4})", x)
        if m: maj = f"{m[3]}-{m[2]}-{m[1]}"; break
    i = c.index("Clts"); i = c.index("Bc", i) + 1
    rank = []
    while i + 12 < len(c) and num(c[i]) is not None and num(c[i + 2]) is not None:
        r = c[i:i + 13]
        rank.append({"pos": int(r[0]), "eq": r[1], "pts": int(r[2]), "ga": int(r[3]), "j": int(r[4]), "g": int(r[7]), "n": int(r[8]), "p": int(r[9]), "bp": int(r[11]), "bc": int(r[12])})
        i += 13
    teams = {r["eq"] for r in rank}
    # matchs : après "Toutes les journées"
    k = c.index("Toutes les journées")
    days = []
    while k < len(c) and re.match(r".+ - JOURNEE \d+$", c[k + 1] if k + 1 < len(c) else ""):
        k += 1; days.append(c[k])
    matches, cur, date = [], None, ""
    j = k + 1
    while j < len(c):
        x = c[j]
        if re.match(r"^\d\d-\d\d-\d{4}$", x):
            date = f"{x[6:]}-{x[3:5]}-{x[:2]}"; j += 1; continue
        if re.match(r".+ - JOURNEE \d+$", x): cur = x; j += 1; continue
        if x in teams and cur:
            a = x; seq = []; jj = j + 1
            while jj < len(c) and len(seq) < 3 and c[jj] not in teams:
                if num(c[jj]) is not None: seq.append(int(c[jj]))
                elif c[jj] == "Joueurs": break
                jj += 1
            if jj < len(c) and c[jj] in teams:
                b = c[jj]
                m = {"j": cur, "d": date, "a": a, "b": b}
                if len(seq) >= 2 and maj and date <= maj: m["sa"], m["sb"] = seq[0], seq[1]
                if "Prol" in " ".join(c[j:jj + 3]): m["prol"] = 1
                matches.append(m); j = jj + 1; continue
        j += 1
    return maj, rank, matches, days

def scorers(rub):
    ref = f"{BASE}buteurs.php?rub={rub}&saison={SAISON}"
    s = get(ref).decode("utf-8", "replace")
    m = re.search(r"doc\.php\?id=(\d+)", s)
    if not m: return []
    pdf = get(f"{BASE}doc.php?id={m[1]}", ref)
    with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
        f.write(pdf); f.flush()
        txt = subprocess.run(["pdftotext", "-layout", f.name, "-"], capture_output=True, text=True).stdout
    out = []
    for ln in txt.splitlines():
        m = re.match(r"^\s*(\d+)\s+(.+?)\s*(\d+)\s+(\d+)\s+(\d+,\d+)\s+(.+?)\s*$", ln)
        if m: out.append([int(m[1]), re.sub(r"\s+", " ", m[2]).strip(), int(m[3]), int(m[4]), m[6].strip()])
    return out

def main(path):
    data = {"maj": "", "src": "horse-ball.org", "cats": {}}
    for code, (rub, nom) in CATS.items():
        maj, rank, matches, days = parse(rub)
        data["cats"][code] = {"nom": nom, "maj": maj, "rank": rank, "matches": matches, "buteurs": scorers(rub)}
        data["maj"] = max(data["maj"], maj)
    data["lu"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
    old = None
    try: old = json.load(open(path))
    except Exception: pass
    if old and {k: v for k, v in old.items() if k != "lu"} == {k: v for k, v in data.items() if k != "lu"}:
        print("inchangé"); return
    json.dump(data, open(path, "w"), ensure_ascii=False, separators=(",", ":"))
    print("mis à jour", data["maj"])

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "data/cf.json")
