# NOMA Training

Site statique de pré-lancement (HTML/CSS/JS, sans build) pour tester l'intérêt des coureurs pour du contenu
pédagogique : glossaire, séances, plans 5 km / 10 km / semi, outils de calcul, préparation du corps,
guide d'équipement et quiz. Suit les tokens de `app/theme/tokens.ts` et le guide de marque.

Ouvrir `index.html`, ou : `cd training && python3 -m http.server 8080`.

## Fichiers
- `data.js` : termes, séances, semaines types.
- `content.js` : parcours, plans, guides corps, équipement, quiz.
- `app.js` : rendu, calculateurs, quiz, guide chaussures.

## Mesurer l'intérêt
Rien n'est envoyé par défaut. Pour activer des événements anonymes (sans identifiant ni donnée personnelle),
définir avant `app.js` dans `index.html` :

    <script>window.NOMA_TRAINING_ENDPOINT = 'https://votre-endpoint/collect';</script>

Événements : `section_view`, `term_open`, `session_filter`, `plan_view`, `body_view`, `path_step`,
`shoe_result`, `quiz_done` (envoyés par `navigator.sendBeacon`, JSON `{e, d, t}`).

Contenu éducatif : ne remplace pas un avis médical ni un accompagnement professionnel.
