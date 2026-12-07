# NOMA Training

Site statique de pré-lancement (HTML/CSS/JS, sans build) pour tester l'intérêt des coureurs pour du contenu
pédagogique. Application à écrans (routage par hash `#section--sous-section--element`), 5 destinations :
Accueil, Comprendre (glossaire, outils), S'entraîner (effort, séances, plans, semaine), Se préparer (corps,
équipement), Quiz. Plus « Mon parcours » (2 questions), et le mot du jour (aucun suivi de lecture). Suit les tokens de `app/theme/tokens.ts` et le guide de marque.

Ouvrir `index.html`, ou : `cd training && python3 -m http.server 8080`.

## Fichiers
- `data.js` : termes, séances, semaines types.
- `content.js` : parcours, plans, guides corps, équipement, quiz.
- `app.js` : routeur, écrans, calculateurs, curseurs effort/météo, guide chaussures, quiz.

## Générateur de plan (« Mon plan »)
Moteur à règles (pas d'IA) : `app/plan/planGenerator.ts`, pur, sans dépendance, testé (`__tests__/planGenerator.test.ts`).
Le site utilise sa version compilée `training/planGenerator.js` : après toute modification du `.ts`, lancer
`./scripts/build-plan-generator.sh`. Les plans sont toujours marqués « indicatifs » ; le moteur refuse en cas de
douleur, de mineur, d'échéance trop courte ou d'objectif trop éloigné du niveau. `toPlannedRuns()` convertit un plan
en sorties prévues pour l'écran Plan de l'app.

## Mesurer l'intérêt
Rien n'est envoyé par défaut. Pour activer des événements anonymes (sans identifiant ni donnée personnelle),
définir avant `app.js` dans `index.html` :

    <script>window.NOMA_TRAINING_ENDPOINT = 'https://votre-endpoint/collect';</script>

Événements : `term_open`, `session_filter`, `plan_view`, `body_view`,
`shoe_result`, `quiz_done`, `plan_generated`, `plan_refused`, `plan_copied`, `screen`, `path_created`, `tool_open`, `session_open`, `weather_open` (envoyés par `navigator.sendBeacon`, JSON `{e, d, t}`).

Contenu éducatif : ne remplace pas un avis médical ni un accompagnement professionnel.


## Langues (FR / EN)

Bouton FR | EN dans l’en-tête (choix mémorisé dans `localStorage`, clé `noma-training-lang`, puis rechargement). Le français est la langue source ; l’anglais s’ajoute par-dessus :

- `data.en.js`, `content.en.js` : textes anglais, fusionnés par `id` sur les objets français (`applyLocale` dans `app.js`).
- `i18n.en.js` : textes d’interface, clé = chaîne française de `app.js` (`{0}` = valeur insérée par `F()`).
- Générateur de plan : option `lang: 'en'` dans `PlanInput` (textes anglais générés par `app/plan/planGenerator.ts`).

Pour ajouter un texte : l’écrire en français dans `app.js`, puis ajouter sa traduction dans `i18n.en.js`.

## Déploiement sur Vercel

Site statique, sans build. Dans Vercel : **Add New → Project → importer le dépôt**, puis :

- **Root Directory** : `training`
- **Framework Preset** : Other ; **Build Command** et **Output Directory** : laisser vides
- **Production Branch** : la branche à publier (par exemple `main` après fusion, ou `claude/nifty-mendel-ajxp0g`)

`vercel.json` ajoute les en-têtes de sécurité de base. Ensuite, un domaine personnalisé se branche dans *Settings → Domains*.
Avant de communiquer : renseigner `window.NOMA_TRAINING_ENDPOINT` ou une solution de statistiques, ajouter une page de mentions légales, et faire relire les contenus santé.

## Envoi du plan par e-mail (Vercel + Resend)

Le plan généré peut être envoyé par e-mail via la fonction `api/send-plan.js` (le plan est recalculé côté serveur à partir des réponses validées, jamais de texte libre).

1. Créer un compte sur resend.com, vérifier un domaine d'envoi.
2. Dans Vercel → Settings → Environment Variables : `RESEND_API_KEY`, `RESEND_FROM` (ex. `WikiRun <plan@votredomaine.fr>`), et optionnel `NOTIFY_EMAIL` (reçoit une notification quand quelqu'un coche « Prévenez-moi »).
3. Redéployer. Sans ces variables, le formulaire affiche « L'envoi par e-mail n'est pas encore activé ».

Limitation : le rate limit (5 envois / 10 min / IP) est en mémoire, donc basique. L'impression directe et l'export .ics ont été retirés.

Mentions légales : compléter les champs « [À COMPLÉTER…] » dans `app.js` (constante `LEGAL`) et faire relire par un professionnel.
