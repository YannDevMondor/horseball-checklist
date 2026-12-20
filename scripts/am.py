#!/usr/bin/env python3
"""Classement national club/amateur (PDF horse-ball.org) -> data/am.json"""
import re, json, subprocess, tempfile, urllib.request, datetime, sys
BASE = "https://www.horse-ball.org/media/hb/"
UA = {"User-Agent": "Mozilla/5.0 (checklist-hb)"}
def get(url, ref=None):
    h = dict(UA)
    if ref: h["Referer"] = ref
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=60) as r: return r.read()
fl = lambda x: float(x.replace(",", "."))
ROW = re.compile(r"^\s*(\d+)\s+(\d+)\s+(\d+)\s+(.*?)\s{2,}(\S.*?)\s+([MF])\s+(\S.*?)\s+(-?\d+(?:,\d+)?)\s+(\d+(?:,\d+)?)\s+Active\s*$")
def main(path):
    ref = f"{BASE}documentations.php?rub=27"
    s = get(ref).decode("utf-8", "replace")
    m = re.search(r"CLASSEMENT NATIONAL[^<]*?(\d\d)/(\d\d)/(\d{4})[^<]*</td>\s*<td[^>]*><a href=.doc\.php\?id=(\d+)", s)
    if not m: sys.exit("doc introuvable")
    maj = f"{m[3]}-{m[2]}-{m[1]}"
    pdf = get(f"{BASE}doc.php?id={m[4]}", ref)
    with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
        f.write(pdf); f.flush()
        txt = subprocess.run(["pdftotext", "-layout", f.name, "-"], capture_output=True, text=True).stdout
    rows = []
    for ln in txt.splitlines():
        r = ROW.match(ln)
        if r:
            eq = re.sub(r"\s+", " ", r[4]).strip() or re.sub(r"\s+", " ", r[5]).strip()
            rows.append([int(r[1]), int(r[2]), fl(r[3]), eq, re.sub(r"\s+", " ", r[5]).strip(), r[6], re.sub(r"^[MF] ", "", re.sub(r"\s+", " ", r[7]).strip()), fl(r[8]), fl(r[9])])
    if len(rows) < 100: sys.exit(f"trop peu de lignes: {len(rows)}")
    data = {"maj": maj, "src": "horse-ball.org", "cols": ["clt", "code", "debut", "equipe", "club", "genre", "region", "evol", "fin"], "rows": rows}
    try:
        if json.load(open(path)) == data: print("inchangé"); return
    except Exception: pass
    json.dump(data, open(path, "w"), ensure_ascii=False, separators=(",", ":")); print("mis à jour", maj, len(rows))
if __name__ == "__main__": main(sys.argv[1] if len(sys.argv) > 1 else "data/am.json")
