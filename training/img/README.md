# Photos du site

Déposez ici les photos (format **JPG**, **4:3 ou 16:9**, environ **1200 px** de large, moins de 200 Ko si possible).
Si une photo manque, la carte s'affiche simplement sans image : rien ne casse.

Utilisez des photos libres de droits (Unsplash, Pexels, Pixabay) ou les vôtres. Évitez les images choquantes : montrez
l'aliment, le geste ou le décor, jamais une blessure. Gardez la liste des crédits si la licence l'exige.

## Nommage
| Où | Fichier |
|---|---|
| Carte d'un thème dans Corps | `body-<theme>.jpg` : `body-warmup`, `body-strength`, `body-nutrition`, `body-heat`, `body-injury` |
| Image d'une étape (blocs d'un thème) | `body-<theme>-<n>.jpg`, n à partir de 0 (ex. `body-nutrition-0` = « Avant ») |
| Cartes à faire défiler | `<id>.jpg` : voir `media.js` (riz, pates, pain, flocons, banane, eau, fruitsecs, yaourt, oeufs, lentilles, chevilles, fentes-marchees, montees-genoux, lignes-droites, mollets-marche, squat, fente, pont-fessier, planche, planche-laterale, step-up, tot-matin, boire, casquette, creme-solaire) |
| Blessures fréquentes (cartes) | `body-injury-card-0` à `body-injury-card-4` : périostite, genou du coureur, tendon d'Achille, fasciite plantaire, ampoules (photos neutres : coureur de dos, chaussures sur la route, sentier…) |
| Équipement | `prep-chaussures`, `prep-meteo`, `prep-tenue` |
| Pièces de la tenue | `gear-<id>.jpg` : socks, tee, short, legging, bra, jacket, cap, watch (voir `content.js`) |

## État actuel
Le dossier est vide : toutes les cartes s'affichent sans image. Ajoutez les photos une par une avec les noms ci-dessus, elles apparaissent automatiquement.
Si une licence exige un crédit, ajoutez `[titre, auteur, licence, lien]` dans `credits.js` : une section « Crédits photos » apparaît alors dans les Mentions légales.
Liste complète des fichiers attendus pour les cartes de la tenue : `gear-socks`, `gear-tee`, `gear-short`, `gear-legging`, `gear-bra`, `gear-jacket`, `gear-cap`, `gear-watch`, `gear-safety`, `gear-hydra`. Étapes : `body-<theme>-<n>` (nutrition 0-2, warmup 0-2, strength 0-1, heat 0-3, injury 1-2).
