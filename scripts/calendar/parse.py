"""Extraction de dates et de distances depuis du texte libre français."""
import html
import re
from datetime import date

MONTHS = {
    "janvier": 1, "fevrier": 2, "février": 2, "mars": 3, "avril": 4, "mai": 5, "juin": 6,
    "juillet": 7, "aout": 8, "août": 8, "septembre": 9, "octobre": 10, "novembre": 11,
    "decembre": 12, "décembre": 12,
}
_M = "|".join(sorted(MONTHS, key=len, reverse=True))
DATE_RE = re.compile(r"\b(\d{1,2})(?:er)?\s+(" + _M + r")\s+(20\d{2})\b", re.I)
DATE_NO_YEAR_RE = re.compile(r"\b(\d{1,2})(?:er)?\s+(" + _M + r")\b(?!\s+20\d{2})", re.I)
DIST_RE = re.compile(r"(\d+(?:[.,]\d+)?)\s*km\b", re.I)


def strip_html(s):
    s = re.sub(r"<[^>]+>", " ", s or "")
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def find_dates(text):
    """Dates complètes (jour mois année) trouvées dans le texte, triées, sans doublon."""
    out = set()
    for d, m, y in DATE_RE.findall(text):
        try:
            out.add(date(int(y), MONTHS[m.lower()], int(d)))
        except ValueError:
            pass
    return sorted(out)


def find_distances(text):
    """Distances en km (entiers ou décimales), triées, sans doublon, bornées à 1-400."""
    vals = set()
    for v in DIST_RE.findall(text):
        x = float(v.replace(",", "."))
        if 0.5 <= x <= 400:
            vals.add(int(x) if x == int(x) else x)
    return sorted(vals)


def goal_for(km):
    """Plus grande distance de l'événement → objectif NOMA (5k, 10k, 21k, 42k, trail, ultra)."""
    if km >= 50:
        return "ultra"
    if km >= 40:
        return "42k"
    if km >= 20:
        return "21k"
    if km >= 9:
        return "10k"
    if km >= 4:
        return "5k"
    return None
