# NOMA Training

Site statique de pré-lancement (HTML/CSS/JS, sans build) pour tester l'intérêt des coureurs pour du contenu
pédagogique. Application à écrans (routage par hash `#section--sous-section--element`), 5 destinations :
Accueil, Comprendre (glossaire, outils), S'entraîner (effort, séances, plans, semaine), Se préparer (corps,
équipement), Quiz. Plus « Mon parcours » (2 questions), « Votre trace » (progression locale) et le mot du jour. Suit les tokens de `app/theme/tokens.ts` et le guide de marque.

Ouvrir `index.html`, ou : `cd training && python3 -m http.server 8080`.

## Fichiers
- `data.js` : termes, séances, semaines types.
- `content.js` : parcours, plans, guides corps, équipement, quiz.
- `app.js` : routeur, écrans, calculateurs, curseurs effort/météo, guide chaussures, quiz.

## Mesurer l'intérêt
Rien n'est envoyé par défaut. Pour activer des événements anonymes (sans identifiant ni donnée personnelle),
définir avant `app.js` dans `index.html` :

    <script>window.NOMA_TRAINING_ENDPOINT = 'https://votre-endpoint/collect';</script>

Événements : `term_open`, `session_filter`, `plan_view`, `body_view`,
`shoe_result`, `quiz_done`, `screen`, `path_created`, `tool_open`, `session_open`, `weather_open` (envoyés par `navigator.sendBeacon`, JSON `{e, d, t}`).

Contenu éducatif : ne remplace pas un avis médical ni un accompagnement professionnel.
