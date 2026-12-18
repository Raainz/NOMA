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
Le dossier contient les **74 photos** attendues (décembre 2026). Elles ont été **créées par intelligence artificielle** (Higgsfield, modèle Nano Banana 3), en 1152 × 864 px (4:3), puis converties en JPG (environ 150 Ko en moyenne). Elles ne représentent pas de personnes réelles ; les Mentions légales le signalent (section « Photos »).

Accueil : `hero-wide.jpg` (1344 × 756, écrans de 720 px et plus) et `hero-tall.jpg` (756 × 1344, mobile) forment le fond de la page d’accueil : ciel en haut pour le texte, promenade en bord de mer en bas (course sur route, pas de trail). Si vous les remplacez, gardez le haut de l’image clair et dégagé.

Liste complète : les 7 cartes de thème (`body-first-steps`, `body-restart`, `body-warmup`, `body-strength`, `body-nutrition`, `body-heat`, `body-injury`), les étapes (`body-first-steps-0` à `-4`, `body-restart-0` à `-4`, `body-warmup-0` à `-2`, `body-strength-0` et `-1`, `body-nutrition-0` à `-2`, `body-heat-0` à `-3`, `body-injury-1` et `-2`), les 5 cartes blessures, les 25 cartes de `media.js`, `prep-chaussures`, `prep-meteo`, `prep-tenue` et les 10 pièces `gear-*`.

### Cartes « blessures »
`body-injury-card-0` à `-4` restent des photos neutres (jambe, genou, talon, voûte du pied, talon). Le zoom sur la zone et le point rouge sont ajoutés **en code** (`INJ_FOCUS` dans `app.js` : position x/y en % de l’image et zoom, une ligne par carte). Si vous remplacez une photo, ajustez ces valeurs ; le point suit la photo à toutes les tailles d’écran. Un clic sur la carte ouvre une fiche (description, signes, conseils) dont le texte se trouve dans `sheets` (`content.js` et `content.en.js`, même ordre que les cartes).

### Style à garder si vous ajoutez ou remplacez une photo
- Photo documentaire de sport, lumière chaude méditerranéenne (lever ou fin de journée), palette sable, ocre et bleu ciel doux, beaucoup d’espace libre.
- Aliments et équipement : nature morte sur un lin couleur sable, lumière latérale douce.
- Aucun texte, aucun logo, aucune marque. Jamais de blessure : coureur de dos, pieds, chaussures, sentier.
- Exercices : vérifiez la posture avant de publier (dos, genoux dans l’axe, alignement des planches et du pont fessier). Les images ratées ont été refaites.

Si une licence exige un crédit (photo non générée), ajoutez `[titre, auteur, licence, lien]` dans `credits.js` : une section « Crédits photos » apparaît alors dans les Mentions légales.
