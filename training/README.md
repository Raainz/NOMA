# NOMA Training

Petit site statique (HTML/CSS/JS, sans build) qui explique aux coureurs les termes techniques,
les types de séances et propose des calculateurs. Suit les tokens de `app/theme/tokens.ts`
et le guide de marque NOMA.

Ouvrir `index.html` dans un navigateur, ou : `cd training && python3 -m http.server 8080`.

- `data.js` : tout le contenu (termes, séances, semaines types, idées). Le badge « Dans NOMA » ne s'applique qu'aux métriques réellement calculées dans `app/analytics`.
- `app.js` : rendu et calculateurs (allure/vitesse, Riegel, zones FC, VMA).
- Contenu éducatif, pas un avis médical.
