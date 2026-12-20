#!/usr/bin/env python3
"""Méditerranean League : résultats depuis les PDF publics de Sportity (canal ML2627).

Lit la page publique https://webapp.sportity.com/channel/ML2627, prend les PDF
« Final Results » (classements, résultats, feuilles de match, buteurs) et
« Program » (horaires, visites vétérinaires), et met à jour data/ml.json.
Les équipes et joueurs déjà présents dans ml.json sont conservés.
"""
import json, re, subprocess, sys, tempfile, unicodedata, urllib.parse, urllib.request
from datetime import datetime
from pathlib import Path

CHANNEL = "https://webapp.sportity.com/channel/ML2627"
OUT = Path(__file__).resolve().parent.parent / "data" / "ml.json"
CATS = {"UNDER16": "U16", "LADIES": "LAD", "PRO ELITE": "PRE", "UNDER21 LADIES": "U21", "UNDER14": "U14"}
PROG = {"Under16": "U16", "U16": "U16", "Ladies": "LAD", "Pro Elite": "PRE", "Under21 Ladies": "U21", "U21L": "U21", "U14": "U14"}
MONTHS = {m: i + 1 for i, m in enumerate("jan feb mar apr may jun jul aug sep oct nov dec".split())}
UA = {"User-Agent": "Mozilla/5.0 (horseball-checklist)"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def pdftext(url):
    with tempfile.NamedTemporaryFile(suffix=".pdf") as f:
        f.write(get(url)); f.flush()
        return subprocess.run(["pdftotext", "-layout", f.name, "-"], capture_output=True, text=True, check=True).stdout


def norm(s):
    s = unicodedata.normalize("NFD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"\s*\((?:ESP|FRA|ITA|POR|AND|BEL|GBR)\)\s*$", "", s.strip())
    s = re.sub(r"^U1[46]\s+", "", s.upper())
    return re.sub(r"\s+", " ", s).strip()


def season_year(day, mon):
    return 2026 if MONTHS[mon] >= 8 else 2027  # saison 2026-2027


def pdf_links():
    html = get(CHANNEL).decode("utf-8", "replace")
    links = sorted(set(re.findall(r'https://app-cdn\.sportity\.com/[^"\s<>]+?\.pdf', html)))
    name = lambda u: urllib.parse.unquote(u.rsplit("/", 1)[-1])
    res = [u for u in links if re.search(r"final results", name(u), re.I)]
    prog = [u for u in links if re.search(r"program", name(u), re.I) and not re.search(r"avance|referee", name(u), re.I)]
    return res, prog


def nice(team):
    t = re.sub(r"\s*\(\w{3}\)\s*$", "", team.strip())
    return " ".join(w if len(w) <= 4 and "/" not in w else w.title() for w in t.split()) if t.isupper() else t


class Data:
    def __init__(self, d):
        self.d = d

    def cat(self, c):
        return self.d["cats"].setdefault(c, {"nom": c, "teams": {}, "matches": [], "vet": {}})

    def code(self, c, team):
        """Code de l'équipe dans la catégorie c (crée l'équipe si besoin)."""
        C = self.cat(c); n = norm(team)
        for k, t in C["teams"].items():
            if norm(t["nom"]) == n or norm(t.get("full", "")) == n:
                return k
        base = re.sub(r"[^A-Z]", "", n)[:3] or "EQ"
        k, i = base, 2
        while k in C["teams"]:
            k, i = f"{base}{i}", i + 1
        C["teams"][k] = {"nom": nice(team), "full": n, "j": []}
        return k


def parse_results(txt, D):
    """Classements + calendrier/résultats de chaque catégorie."""
    out = {}
    for sec in re.split(r"\n(?=\s*RESULTS & CLASSIFICATION - )", txt)[1:]:
        m = re.match(r"\s*RESULTS & CLASSIFICATION - ([A-Z0-9 ]+?)\s*\n", sec)
        c = CATS.get(m.group(1).strip()) if m else None
        if not c:
            continue
        sec = sec.lstrip("\f\n ").split("\f")[0]
        rows, games = [], []
        for line in sec.splitlines():
            r = re.match(r"\s*(\d+)\*?\s+(.+?\(\w{3}\))\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(-?\d+)\s+(\d+)", line)
            if r:
                rows.append([D.code(c, r.group(2)), *map(int, r.group(3, 4, 5, 6, 9, 10))])
            g = re.search(r"(\d{1,2})(?:st|nd|rd|th)\s+([A-Z][a-z]{2})\s+([A-Z0-9]+\.\d+)\s+(.+?)\s{2,}(?:(\d+)\s*-\s*(\d+)\s+)?(\S.*?)\s*$", line)
            if g:
                day, mon = int(g.group(1)), g.group(2).lower()
                games.append({"date": f"{season_year(day, mon)}-{MONTHS[mon]:02d}-{day:02d}", "code": g.group(3),
                              "a": D.code(c, g.group(4)), "b": D.code(c, g.group(7)),
                              "sa": int(g.group(5)) if g.group(5) else None, "sb": int(g.group(6)) if g.group(6) else None})
        out[c] = (rows, games)
    return out


def parse_sheets(txt, D):
    """Feuilles de match : numéros et buts de chaque joueur."""
    sheets = {}
    for sec in re.split(r"\n(?=[^\n]*MATCH SHEET\s+[A-Z0-9]+\.\d+\s*\n)", txt)[1:]:
        m = re.search(r"MATCH SHEET\s+([A-Z0-9]+)\.(\d+)", sec)
        c = {"U16": "U16", "LAD": "LAD", "PRE": "PRE", "U21L": "U21", "U14": "U14"}.get(m.group(1))
        if not c:
            continue
        lines = sec.lstrip("\f\n ").split("\f")[0].splitlines()
        hdr = next((i for i, l in enumerate(lines) if re.search(r"\bN\s+PLAYER\b.*\bN\s+PLAYER\b", l)), None)
        if hdr is None:
            continue
        split = [x.start() for x in re.finditer(r"\bN\s+PLAYER", lines[hdr])][1] - 2
        tl = next(l for l in lines[:hdr][::-1] if re.search(r"\(\w{3}\)", l))
        tn = re.findall(r"(\S.*?\(\w{3}\))", tl)
        if len(tn) != 2:
            continue
        teams = [D.code(c, t) for t in tn]
        goals, roster = {}, ({}, {})
        for l in lines[hdr + 1:]:
            if re.search(r"game shirt colours", l):
                break
            for side, part in enumerate((l[:split], l[split:])):
                p = re.match(r"\s*(\d+)C?\s+(.+?)(?:\s{2,}(.*))?$", part.rstrip())
                if not p:
                    continue
                num, name = p.group(1), p.group(2).strip()
                if not re.search(r"[A-Za-z]", name):
                    continue
                roster[side][num] = name
                n = sum(int(x) for x in re.findall(r"\b\d+\b", p.group(3) or ""))
                if n:
                    goals[f"{teams[side]}#{num}"] = n
        sheets[(c, f"{m.group(1)}.{m.group(2)}")] = (teams, goals, roster)
    return sheets


def parse_program(txt, D):
    """Horaires des matchs et des visites vétérinaires."""
    times, vets = {}, {}
    day = None
    for l in txt.splitlines():
        h = re.search(r"(Saturday|Sunday|Friday|Monday|Thursday)\s+(\d{1,2})(?:st|nd|rd|th)", l)
        v = re.search(r"Veterinary Inspection Schedule - (\d{1,2})(?:st|nd|rd|th) (\w+) (\d{4})", l)
        if v:
            mon = MONTHS[v.group(2)[:3].lower()]
            day = f"{v.group(3)}-{mon:02d}-{int(v.group(1)):02d}"; vday = True
            continue
        for t, cat, team in re.findall(r"(\d\d:\d\d)\s+(U16|U21L|Ladies|Pro Elite|U14):\s+(.+?)(?=\s{2,}\d\d:\d\d|\s*$)", l):
            if day and "vs" not in team:
                c = PROG[cat]; k = D.code(c, team)
                vets.setdefault(c, {}).setdefault(k, set()).add(f"{day}T{t}")
        g = re.search(r"(\d\d:\d\d)\s+(Under16|Ladies|Pro Elite|Under21 Ladies|U14):\s+(.+?)\s+vs\s+(.+?)\s*$", l)
        if g:
            c = PROG[g.group(2)]
            times[(c, norm(g.group(3)), norm(g.group(4)))] = g.group(1)
    return times, vets


def main():
    d = json.loads(OUT.read_text())
    D = Data(d)
    res, prog = pdf_links()
    if not res and not prog:
        print("aucun PDF"); return
    times, vets = {}, {}
    for u in prog:
        try:
            t, v = parse_program(pdftext(u), D)
            times.update(t)
            for c in v:
                for k, s in v[c].items():
                    vets.setdefault(c, {}).setdefault(k, set()).update(s)
        except Exception as e:
            print("programme illisible", u, e, file=sys.stderr)
    for c, per in vets.items():
        C = D.cat(c); C.setdefault("vet", {})
        for k, s in per.items():
            C["vet"][k] = sorted(set(C["vet"].get(k, [])) | s)
    results, sheets = {}, {}
    for u in res:
        txt = pdftext(u)
        results.update(parse_results(txt, D))
        sheets.update(parse_sheets(txt, D))
    last = None
    for c, (rows, games) in results.items():
        C = D.cat(c)
        old = {tuple(sorted((m["a"], m["b"]))) + (m["d"][:10],): m for m in C["matches"]}
        new = []
        for g in games:
            o = old.get(tuple(sorted((g["a"], g["b"]))) + (g["date"],), {})
            nm = lambda k: norm(C["teams"][k].get("full") or C["teams"][k]["nom"])
            t = times.get((c, nm(g["a"]), nm(g["b"]))) or times.get((c, nm(g["b"]), nm(g["a"])))
            hm = t or (o.get("d", "")[11:16] if o else "") or "00:00"
            m = {"d": f'{g["date"]}T{hm}', "a": g["a"], "b": g["b"], "code": g["code"]}
            if g["sa"] is not None:
                m.update(sa=g["sa"], sb=g["sb"], st="fin")
                sh = sheets.get((c, g["code"]))
                if sh:
                    teams, goals, roster = sh
                    m["g"] = goals
                    for side, k in enumerate(teams):
                        J = {p[0]: p for p in C["teams"][k]["j"]}
                        for num, name in roster[side].items():
                            if num not in J:
                                C["teams"][k]["j"].append([num, name])
                        C["teams"][k]["j"].sort(key=lambda p: int(re.sub(r"\D", "", p[0]) or 0))
                elif o.get("g"):
                    m["g"] = o["g"]
                last = max(last or m["d"], m["d"])
            else:
                m["st"] = ""
            new.append(m)
        if new:
            C["matches"] = sorted(new, key=lambda m: m["d"])
        if rows:
            C["off"] = {"maj": max((m["d"] for m in new if m.get("st") == "fin"), default=d["maj"]), "rows": rows}
    if last:
        d["maj"] = max(d.get("maj", ""), last)
    d["src"] = "résultats officiels FIHB (Sportity)"
    OUT.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    print("ok", d["maj"], {c: len(r[1]) for c, r in results.items()})


if __name__ == "__main__":
    main()
