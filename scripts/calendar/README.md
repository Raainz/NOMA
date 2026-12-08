# Calendrier des courses

Pipeline de collecte : `python3 scripts/calendar/scrape.py` → `training/data/races.json`.
Bibliothèque standard uniquement. Tests : `cd scripts/calendar && python3 -m unittest`.

| Source | Méthode | Données |
|---|---|---|
| sportsense.tn | API WooCommerce Store (JSON public) | titre, distances, prix ; date lue dans le texte (peu fiable) |
| myevents.tn | liste `liste_evenement.php?y=AAAA` + fiche de chaque course à venir | date ISO, lieu, sport, distances, prix |

| finisher.tn/events | pages publiques `/events?page=N` (HTML), `/api/` et `.json` non utilisés (interdits par robots.txt) | titre, lieu, date complète, image, type ; **pas de distances** |

Règles : `robots.txt` respecté, 1 requête toutes les 2 s, User-Agent identifiable, aucune donnée personnelle, fiches de courses passées non rechargées.
Une même course vue par deux sources est fusionnée (la date de la liste prime). `needs_review: true` = date ou distance manquante : à relire avant publication.
Une source qui échoue n'empêche pas les autres ; si rien n'est collecté, le fichier existant est conservé.
Pour ajouter une source : une entrée dans `sources.json` et une fonction adaptateur dans `scrape.py`.
Les données sont des faits (nom, date, lieu, distances) avec lien vers la source ; photos et textes ne sont pas republiés.

## Corrections admin et images
- `training/data/overrides.json` : `{ "<id de course>": { "distances_km": [..], "hidden": false } }`. Appliqué par le scraper (donc aussi dans `app/data/races.json`) et par le site à l'affichage.
- Espace admin : `https://<site>/#admin`. Enregistrement via `training/api/race-override.js` (fonction Vercel) qui commite `overrides.json` sur `main`.
  Variables Vercel à définir : `ADMIN_TOKEN` (code que vous choisissez, long et aléatoire), `GITHUB_TOKEN` (jeton fin « Contents : read & write » limité au dépôt), optionnel `GITHUB_REPO`, `GITHUB_BRANCH`.
  Sans ces variables, l'admin affiche le JSON à copier à la main.
- Images : on conserve l'URL de l'image de l'organisateur (non copiée) ; la fiche la charge à l'affichage et la masque si elle échoue. Droits : ce sont des visuels d'organisateurs, à utiliser avec lien vers la source.
