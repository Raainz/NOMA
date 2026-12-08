#!/usr/bin/env python3
"""Collecte le calendrier des courses depuis les sources de sources.json.

Sortie : training/data/races.json (versionné, relu en PR). Bibliothèque standard uniquement.
Usage : python3 scripts/calendar/scrape.py [--out chemin] [--fixture dossier]
"""
import argparse
import json
import re
import unicodedata
import sys
import time
import urllib.error
import urllib.request
import urllib.robotparser
from datetime import date, datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from parse import find_dates, find_distances, goal_for, strip_html  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
CFG = json.loads((Path(__file__).parent / "sources.json").read_text(encoding="utf-8"))
UA = CFG["user_agent"]


def get(url, retries=3):
    for i in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read().decode("utf-8")
        except (urllib.error.URLError, TimeoutError) as e:
            if i == retries - 1:
                raise
            time.sleep(2 ** (i + 1))
    return ""


def allowed(base, path):
    rp = urllib.robotparser.RobotFileParser()
    try:
        rp.parse(get(base + "/robots.txt").splitlines())
    except Exception:
        return True  # pas de robots.txt lisible : on reste poli (débit limité)
    return rp.can_fetch(UA, base + path)


def woocommerce(src, fixture=None):
    """Événements = produits WooCommerce, lus via l'API Store publique."""
    items, page = [], 1
    while True:
        path = src["api"].format(page=page)
        if fixture:
            raw = (Path(fixture) / f"{src['id']}-{page}.json").read_text(encoding="utf-8")
        else:
            if not allowed(src["base_url"], path.split("?")[0]):
                raise SystemExit(f"robots.txt interdit {path}")
            raw = get(src["base_url"] + path)
            time.sleep(CFG["delay_seconds"])
        batch = json.loads(raw)
        items += batch
        if len(batch) < 100:
            break
        page += 1
    for p in items:
        text = strip_html(p.get("short_description", "")) + " " + strip_html(p.get("description", ""))
        attrs = " ".join(t["name"] for a in p.get("attributes", []) for t in a.get("terms", []))
        dists = find_distances(text + " " + attrs)
        dates = find_dates(text + " " + strip_html(p.get("name", "")))
        cats = [c["name"] for c in p.get("categories", [])]
        kind = next((v for k, v in src["category_map"].items() if any(k in c.lower() for c in cats)), "other")
        price = p.get("prices", {}).get("price")
        yield {
            "id": f"{src['id']}-{p['id']}",
            "source": src["id"],
            "title": strip_html(p["name"]),
            "url": p["permalink"],
            "date": dates[0].isoformat() if dates else None,
            "date_confidence": "text" if len(dates) == 1 else ("ambiguous" if dates else "missing"),
            "dates_found": [d.isoformat() for d in dates],
            "kind": kind,
            "distances_km": dists,
            "goal": goal_for(max(dists)) if dists else None,
            "price_from_tnd": round(int(price) / 1000, 1) if price and price.isdigit() else None,
            "image": (p.get("images") or [{}])[0].get("src"),
            "summary": text[:280],
            "needs_review": len(dates) != 1 or not dists,
        }


CARD_RE = re.compile(r'<div class="[^"]*event-card-wrapper"\s+data-sport="(\d+)"\s+data-title="[^"]*"\s+data-status="([^"]*)">(.*?)(?=<div class="[^"]*event-card-wrapper"|</section|\Z)', re.S)


def myevents(src, fixture=None):
    """Liste d'événements (date ISO, lieu, sport) puis fiche détail des courses à venir (distances, prix)."""
    today = date.today()
    seen = set()
    for year in range(today.year, today.year + 1 + src.get("years_ahead", 0)):
        path = src["list_path"].format(year=year)
        if fixture:
            raw = (Path(fixture) / f"{src['id']}-{year}.html").read_text(encoding="utf-8")
        else:
            if not allowed(src["base_url"], path.split("?")[0]):
                raise SystemExit(f"robots.txt interdit {path}")
            raw = get(src["base_url"] + path)
            time.sleep(CFG["delay_seconds"])
        for sport, status, block in CARD_RE.findall(raw):
            if sport not in src["sports"]:
                continue
            m = re.search(r"event_detail\.php\?page=info&(?:amp;)?id=(\d+)", block)
            cid = re.search(r'id="countdown_(\d+)"', block)
            href = re.search(r'<a href="([^"]+)"', block)
            external = bool(href and href.group(1).startswith("http"))
            title = re.search(r'<h6[^>]*>(.*?)</h6>', block, re.S)
            when = re.search(r"fa-calendar-alt[^>]*></i>\s*(\d{4}-\d{2}-\d{2})", block)
            where = re.search(r"fa-map-marker-alt[^>]*></i>\s*([^<]*)<", block)
            img = re.search(r'<img src="([^"]+)"', block)
            rid = (m or cid).group(1) if (m or cid) else None
            if not (rid and title and when) or rid in seen:
                continue
            seen.add(rid)
            race = {
                "id": f"{src['id']}-{rid}",
                "source": src["id"],
                "title": strip_html(title.group(1)),
                "url": href.group(1).replace("&amp;", "&") if external else f"{src['base_url']}{src['detail_path'].format(id=rid)}",
                "date": when.group(1),
                "date_confidence": "listing",
                "place": strip_html(where.group(1)) if where else None,
                "kind": src["sports"][sport],
                "distances_km": [],
                "goal": None,
                "price_from_tnd": None,
                "image": (src["base_url"] + img.group(1).lstrip(".")) if img and img.group(1).startswith(".") else (img.group(1) if img else None),
                "summary": "",
            }
            if status != "passe" and not external:  # fiche détail : à venir et hébergée sur le site
                if fixture:
                    dp = Path(fixture) / f"{src['id']}-detail-{rid}.html"
                    detail = dp.read_text(encoding="utf-8") if dp.exists() else ""
                else:
                    try:
                        detail = get(race["url"])
                    except Exception:
                        detail = ""
                    time.sleep(CFG["delay_seconds"])
                text = strip_html(re.sub(r"<script.*?</script>|<style.*?</style>", "", detail, flags=re.S))
                race["distances_km"] = find_distances(" ".join(re.findall(r"Kilom[^:]*:\s*\d+(?:[.,]\d+)?\s*km", text, re.I)) or text)
                prices = [int(p) for p in re.findall(r"(\d+)\s*TND", text)]
                race["price_from_tnd"] = float(min(prices)) if prices else None
                mm = re.search(r"À Propos De L'événement \+\s*(.{40,280})", text)
                race["summary"] = mm.group(1) if mm else ""
                if race["distances_km"]:
                    race["goal"] = goal_for(max(race["distances_km"]))
            race["needs_review"] = status != "passe" and not race["distances_km"]
            race["external_link"] = external
            yield race


EN_MONTHS = {m: i + 1 for i, m in enumerate("january february march april may june july august september october november december".split())}


def finisher(src, fixture=None):
    """Cartes de la liste publique /events?page=N (HTML rendu côté serveur) : pas de fiche détail à charger."""
    seen = set()
    for page in range(1, src.get("max_pages", 25) + 1):
        path = src["list_path"].format(page=page)
        if fixture:
            fp = Path(fixture) / f"{src['id']}-{page}.html"
            if not fp.exists():
                break
            raw = fp.read_text(encoding="utf-8")
        else:
            if not allowed(src["base_url"], path.split("?")[0]):
                raise SystemExit(f"robots.txt interdit {path}")
            raw = get(src["base_url"] + path)
            time.sleep(CFG["delay_seconds"])
        cards = raw.split('<div class="group relative flex flex-col h-full')[1:]
        if not cards:
            break
        for block in cards:
            m = re.search(r'href="https://finisher\.tn/events/(\d+)"', block)
            title = re.search(r"<h3[^>]*>\s*<a[^>]*>(.*?)</a>", block, re.S)
            dm = re.search(r"(\d{1,2})\s+([A-Za-z]+)\s+(20\d{2})", strip_html(block[block.find("fa-calendar-days"):][:400]))
            if not (m and title and dm) or m.group(1) in seen or dm.group(2).lower() not in EN_MONTHS:
                continue
            seen.add(m.group(1))
            img = re.search(r'<img\s+src="([^"]+)"', block)
            place = re.search(r"fa-location-dot[^>]*></i>([^<]*)<", block)
            bm = re.search(r'uppercase tracking-wider bg-\w+-\d+ text-white shadow-md">\s*<i class="[^"]*"></i>\s*([^<]+?)\s*</span>', block)
            badge = bm.group(1).lower() if bm else ""
            t = strip_html(title.group(1))
            dists = find_distances(t)
            yield {
                "id": f"{src['id']}-{m.group(1)}",
                "source": src["id"],
                "title": t,
                "url": f"{src['base_url']}/events/{m.group(1)}",
                "date": date(int(dm.group(3)), EN_MONTHS[dm.group(2).lower()], int(dm.group(1))).isoformat(),
                "date_confidence": "listing",
                "place": strip_html(place.group(1)) if place else None,
                "kind": "trail" if "trail" in badge else ("road" if "course" in badge else "other"),
                "distances_km": dists,
                "goal": goal_for(max(dists)) if dists else None,
                "price_from_tnd": None,
                "image": img.group(1) if img and "default-event" not in img.group(1) else None,
                "summary": "",
                "needs_review": not dists,
            }


ADAPTERS = {"woocommerce": woocommerce, "myevents": myevents, "finisher": finisher}


GENERIC = set("semi marathon trail run running course challenge ultra edition eme ere e de du des la le les by par tunisie tunis la et and the".split())


def tokens(title):
    t = unicodedata.normalize("NFKD", title.lower()).encode("ascii", "ignore").decode()
    return {w for w in re.findall(r"[a-z]{4,}", t) if w not in GENERIC}


def same_event(a, b):
    """Au moins un mot distinctif commun, et dates compatibles (l'une absente ou identiques)."""
    da = set(a.get("dates_found") or ([a["date"]] if a["date"] else []))
    db = set(b.get("dates_found") or ([b["date"]] if b["date"] else []))
    if da and db and not (da & db):
        return False
    if a["source"] == b["source"]:
        return False  # on ne fusionne que des sources différentes
    if not (da and db) and any(d < date.today().isoformat() for d in da | db):
        return False  # date inconnue d'un côté : seule une édition à venir peut correspondre
    return bool(tokens(a["title"]) & tokens(b["title"]))


def goal_of(r):
    if not r["distances_km"]:
        return r.get("goal")
    g = goal_for(max(r["distances_km"]))
    return "trail" if r["kind"] == "trail" and g in ("10k", "21k", "5k", None) and max(r["distances_km"]) >= 9 else g


def merge(races):
    """Même événement vu par deux sources : une seule fiche ; la date « listing » prime sur une date lue dans un texte."""
    order = []
    for r in races:
        r["sources"] = [r["source"]]
        r["urls"] = {r["source"]: r["url"]}
        r["ids"] = [r["id"]]
        cands = [x for x in order if same_event(x, r)]
        today = date.today().isoformat()
        a = next((x for x in cands if x["date"] and x["date"] >= today), cands[0] if cands else None)
        if not a:
            order.append(r)
            continue
        if r.get("date_confidence") == "listing" or not a["date"]:
            a["date"], a["date_confidence"] = r["date"], r.get("date_confidence")
        if a["kind"] == "other":
            a["kind"] = r["kind"]
        for f in ("place", "price_from_tnd", "image"):
            a[f] = a.get(f) or r.get(f)
        a["distances_km"] = sorted(set(a["distances_km"]) | set(r["distances_km"]))
        a["urls"].update(r["urls"])
        a["ids"] += r["ids"]
        if not a.get("summary"):
            a["summary"] = r.get("summary", "")
        a["sources"] += r["sources"]
        a["needs_review"] = a["needs_review"] and r["needs_review"] if a["distances_km"] else True
    for a in order:
        a.pop("dates_found", None)
        a["goal"] = goal_of(a)
        upcoming = not a["date"] or a["date"] >= date.today().isoformat()
        a["needs_review"] = upcoming and (not a["date"] or not a["distances_km"] or a.get("date_confidence") in ("ambiguous", "missing"))
    return order


OVERRIDES = ROOT / "training" / "data" / "overrides.json"


def apply_overrides(races):
    """Corrections saisies dans l'espace admin : {id: {distances_km, hidden}}. Elles priment sur la collecte."""
    ov = json.loads(OVERRIDES.read_text(encoding="utf-8")) if OVERRIDES.exists() else {}
    for r in races:
        o = next((ov[i] for i in r["ids"] if i in ov), None)
        if not o:
            continue
        if "distances_km" in o:
            r["distances_km"] = sorted(set(o["distances_km"]))
            r["goal"] = goal_of(r)
            r["needs_review"] = False
        r["hidden"] = bool(o.get("hidden"))
        r["edited"] = True
    return races


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", action="append", help="chemin de sortie (répétable)")
    ap.add_argument("--fixture")
    args = ap.parse_args()
    races, report = [], {}
    for src in CFG["sources"]:
        if not src.get("enabled"):
            continue
        try:
            got = list(ADAPTERS[src["adapter"]](src, args.fixture))
        except Exception as e:  # une source en panne ne bloque pas les autres
            report[src["id"]] = f"ERREUR {e}"
            continue
        report[src["id"]] = len(got)
        races += got
    if not races:
        sys.exit("Aucune course collectée : fichier existant conservé. " + json.dumps(report))
    today = date.today().isoformat()
    uniq = apply_overrides(merge(races))
    uniq.sort(key=lambda r: (r["date"] is None, r["date"] or "", r["title"]))
    for r in uniq:
        r["upcoming"] = bool(r["date"] and r["date"] >= today)
    out = {"generated": datetime.now(timezone.utc).strftime("%Y-%m-%d"), "sources": report, "races": uniq}
    # même fichier pour le site (training/) et pour l'app (app/)
    for dest in args.out or [str(ROOT / "training" / "data" / "races.json"), str(ROOT / "app" / "data" / "races.json")]:
        Path(dest).parent.mkdir(parents=True, exist_ok=True)
        Path(dest).write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report), f"{len(uniq)} courses,", sum(r["needs_review"] for r in uniq), "à relire")


if __name__ == "__main__":
    main()
