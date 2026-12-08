# Calendrier des courses

Pipeline de collecte : `python3 scripts/calendar/scrape.py` → `training/data/races.json`.
Bibliothèque standard uniquement. Tests : `cd scripts/calendar && python3 -m unittest`.

| Source | Méthode | Données |
|---|---|---|
| sportsense.tn | API WooCommerce Store (JSON public) | titre, distances, prix ; date lue dans le texte (peu fiable) |
| myevents.tn | liste `liste_evenement.php?y=AAAA` + fiche de chaque course à venir | date ISO, lieu, sport, distances, prix |

Règles : `robots.txt` respecté, 1 requête toutes les 2 s, User-Agent identifiable, aucune donnée personnelle, fiches de courses passées non rechargées.
Une même course vue par deux sources est fusionnée (la date de la liste prime). `needs_review: true` = date ou distance manquante : à relire avant publication.
Une source qui échoue n'empêche pas les autres ; si rien n'est collecté, le fichier existant est conservé.
Pour ajouter une source : une entrée dans `sources.json` et une fonction adaptateur dans `scrape.py`.
Les données sont des faits (nom, date, lieu, distances) avec lien vers la source ; photos et textes ne sont pas republiés.
