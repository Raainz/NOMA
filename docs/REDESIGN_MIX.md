# Refonte « Mix » de l'application NOMA (v1.1)

Date : 18 décembre 2026
Base avant refonte : commit `8ba20c0` (« Promo recorder: follow the new glossary and gear markup »).

Ce document explique pourquoi l'interface a changé, ce qui a été modifié fichier par fichier,
comment cela a été vérifié et comment revenir en arrière.

## 1. Pourquoi

Le style de la marque Wise Ultra Running (wiseultrarunning.com) a été analysé : grands titres en capitales
très serrés, petits libellés techniques, cartes blanches simples, une seule couleur vive réservée à l'action.
Deux pistes ont été dessinées sur une planche de maquettes : une version proche de ce style et une version
« Mix » qui le mélange avec l'identité NOMA (Sable, Carbone, Corail, univers méditerranéen et topographique).
La version Mix a été retenue, puis appliquée à toute l'application.

La refonte rapproche aussi l'application du guide de marque (`guide_de_marque_design_ui_ux.txt`) :
le vert lime ajouté par l'ancienne version du code ne figurait pas dans le guide, qui déconseille
les néons. Il est retiré.

Aucune fonctionnalité n'a été ajoutée ou retirée, à deux exceptions près, signalées en section 4 :
la carte « Prochaine sortie » de l'accueil et la traduction des textes de records.

## 2. Le langage visuel en bref

| Élément | Règle |
| --- | --- |
| Grands titres et chiffres | Plus Jakarta Sans ExtraBold (800), en capitales ; approche serrée sur les grands titres (-0,03 em à partir de 30 px, -0,015 em de 24 à 29 px), légèrement ouverte en dessous (+0,01 em) pour que les mots restent séparés |
| Titres secondaires | Plus Jakarta Sans Bold (700) |
| Texte courant | Inter 400, 500, 600 |
| Micro-libellés (dates, unités, libellés de chiffres, onglets, filtres) | JetBrains Mono 500, capitales, +0,06 em |
| Cartes | Blanches sur fond Sable, rayon 22 px, bordure fine `#E5E0D6`, aucune ombre |
| Élément sélectionné ou mis en avant | Contour Corail de 3 px (la marge intérieure est compensée, le contenu ne bouge pas) |
| Carte sombre | Fond Carbone : prochaine sortie, nouveaux records |
| Bouton principal | Corail, texte Carbone en capitales, flèche à droite pour les actions qui avancent, rayon 18 px |
| Barre d'onglets | Carbone, flottante (rayon 24 px) au-dessus du Sable ; onglet actif en Corail |
| En-tête de marque | Dégradé bleu ciel pâle vers Sable avec cinq courbes de niveau (accueil, connexion, présentation) |
| Écran de course | Reste sombre (`#101715`) pour la lisibilité en extérieur |

### Rôles des couleurs

| Couleur | Valeur | Rôle |
| --- | --- | --- |
| Carbone | `#141916` | Structure, texte fort, cartes sombres, barre d'onglets, filtre sélectionné |
| Sable | `#F5F1E8` | Fond de tous les écrans clairs |
| Corail | `#FF704F` | Action, sélection, records, période en cours, onglet actif |
| Sauge marine | `#4C8F89` | Données : barres, niveaux du calendrier, répartition |
| Bleu ciel | `#9CC8D8` | Données : points de courbe, cartes, kilomètre le plus rapide |
| Lime | `#B9F34A` | **Retiré** |

Nouvelles teintes dérivées : `skyTint` `#CFE3EA` et `skyWash` `#E3EFF3` (bleu ciel pâle),
`sandDeep` `#ECE7DA` (fond des graphiques et des pastilles), `borderStrong` `#CFC8B8` (contour des filtres),
`carbonRaised` `#1A2320`, `carbonLine` `#2F3833` et `textOnDarkMuted` `#B9C0BA` (surfaces et textes sur fond sombre),
`white` `#FFFFFF` (texte et icônes sur fond Succès ou Erreur).

### Contraste

- Le Corail n'est jamais utilisé pour du petit texte sur fond clair (contraste insuffisant). Sur le Corail,
  le texte est Carbone (contraste d'environ 6:1).
- Le lien « Voir en liste » des graphiques est Carbone souligné.
- Les numéros de jour du calendrier d'activité restent Carbone, quel que soit le niveau de couleur.
- Le texte secondaire garde `#666D68` (4,5:1 sur le Sable).

## 3. Ce qui a changé, fichier par fichier

### Fondations

- `app/theme/tokens.ts` : réécrit. Palette ci-dessus, lime retiré ; rayons
  `control 12`, `button 18`, `card 22`, `nav 24`, `sheet 28`, `pill 999` ; épaisseurs de bordure
  `hairline 1`, `strong 1,5`, `selected 3` ; polices `display`, `headingBold`, `body`, `bodyMedium`,
  `bodySemiBold`, `mono` (les anciennes clés `heading` et `headingMedium` sont supprimées) ;
  fonctions `tightTracking()` et `monoTracking()` pour l'espacement des lettres.
- `app/components/UIComponents.tsx` : réécrit.
  - `NOMA_COLORS` ne contient plus que les noms de la palette ; les anciens alias
    (`charcoal`, `greige`, `sage`, `offWhite`, `primary`, `backgroundLight`, `surfaceLight`, `lime`,
    `accent`, `mediterranean`) sont supprimés.
  - Nouveaux éléments : `displayStyle()`, `monoStyle()`, `Display`, `Kicker`.
  - `Wordmark` affiche « NOMA » espacé, une barre Corail et, en option, « MOVE WITH INTENT. ».
  - `Button` : variantes `primary`, `action`, `secondary`, `dark`, `outlineLight`, `danger` ;
    option `trailingArrow`.
  - `Card` : options `selected` et `tone="dark"`.
  - `Badge` : pastille en capitales mono ; variantes `primary`, `success`, `warning`, `danger`,
    `coral`, `neutral`, `info`.
  - `ProgressBar`, `StatDisplay`, `TextInput`, `Divider` et `EmptyState` sont alignés sur les tokens.
  - `PressableScale` transmet `accessibilityState`.
- `app/components/TabBar.tsx` (nouveau) : barre d'onglets Carbone flottante, rôles d'accessibilité
  `tablist` et `tab`, appui long transmis comme avant.
- `app/components/TopoHero.tsx` (nouveau) : dégradé et courbes de niveau décoratifs (masqués aux lecteurs d'écran).
- `app/App.tsx` : charge Plus Jakarta Sans 700 et 800, Inter 400, 500 et 600, JetBrains Mono 500
  (Plus Jakarta Sans 500 et 600 ne sont plus chargées) ; utilise `NomaTabBar` ; titre d'en-tête
  en Plus Jakarta Sans ExtraBold ; thème de navigation sur les nouvelles couleurs.
- `package.json` et `package-lock.json` : ajout de `@expo-google-fonts/jetbrains-mono` ;
  retrait de `@expo-google-fonts/manrope`, qui n'était plus utilisé.
- `app.json` : fond de l'écran de lancement et de l'icône adaptative Android passé de `#0A0E27`
  (ancien bleu nuit) à Carbone `#141916`.

### Composants partagés

- `Blocks.tsx` : `ScreenTitle` (surtitre optionnel, grand titre, sous-titre), `SectionTitle`
  et `Metric` (libellé mono, valeur en grand, unité mono).
- `System.tsx` : filtres (`Chip`) en mono capitales, Carbone quand sélectionnés ; libellés de champ
  en mono ; bordure d'erreur de 1,5 px ; titres d'état en Plus Jakarta Sans.
- `Charts.tsx` : barres en Sauge marine, période en cours en Corail, valeur sélectionnée en Carbone ;
  axes en mono ; courbe sur fond `sandDeep`, points bleu ciel, meilleur point Sauge, point sélectionné Corail.
- `Insights.tsx` : titres et libellés au nouveau style ; flèches du calendrier en icônes au lieu de « ‹ › » ;
  niveaux du calendrier en Sauge marine.
- `ActivityRow.tsx` : bloc date (mois en mono, jour en grand), nom en capitales, étoile Corail pour un record.
- `SyncBadge.tsx` : libellé mono, couleur Succès quand la sortie est sauvegardée.
- `Icons.tsx` : nouvelles icônes `arrow-right`, `chevron-left`, `chevron-right`, `pause` ; épaisseur
  de trait réglable ; icônes masquées aux lecteurs d'écran (le libellé est porté par le bouton).
- `RouteMap` et `StartPointMap` : rayon des cartes, repères « Départ » (Sauge) et « Arrivée » (Corail) ;
  texte web « Carte disponible sur iOS et Android ».

### Écrans

| Écran | Changements |
| --- | --- |
| Accueil (`HomeScreen`) | Réécrit : en-tête topographique, logo, semaine et date ; titre « MOVE WITH INTENT. » ; carte de la semaine (km, sorties, allure) ; bouton Corail « Démarrer une sortie » ; carte sombre « Prochaine sortie » ; graphique hebdomadaire ; dernier succès ; dernière sortie. Le second bouton d'enregistrement en bas de page, en double, est retiré. |
| Présentation (`OnboardingScreen`) | En-tête topographique, « Étape x / 3 », grand titre, icône Corail sur carré Carbone, indicateur d'étapes, flèches sur les boutons. |
| Connexion (`AuthScreen`) | En-tête topographique, logo avec signature, grand titre, boutons pleine largeur. |
| Course en direct (`LiveTrackingScreen`) | Reste sombre ; chiffres en grand, libellés mono, point d'enregistrement Corail, bouton Pause avec icône. |
| Résumé de sortie (`ActivitySummaryScreen`) | Nouveaux records dans une carte sombre avec contour Corail ; confirmation de suppression en français (« Cette action est définitive. »). |
| Détail d'activité (`ActivityDetailsScreen`) | Titre en capitales, date en mono, records dans une carte encadrée ; kilomètre le plus rapide encadré en bleu ciel, avec une légende pour ne pas dépendre de la couleur seule ; colonne des kilomètres élargie (« 0.40 » ne passe plus à la ligne). |
| Historique, Analyses, Records, Segments | Filtres, cartes et chiffres au nouveau style ; record ouvert encadré en Corail ; pastille « Meilleur » sur les segments. Analyses : chaque bouton « i » est aligné sous le chiffre qu'il explique. |
| Plan, Nouvelle sortie | Heure en grand, méta en mono, bouton « Planifier une sortie » en Corail, « Courses à venir » en Carbone. |
| Courses (`RacesScreen`) | Surtitre avec le nombre de courses, cartes au style éditorial (titre, type, lieu, date, distances). |
| Explorer, Profil | Libellés mono, titres de carte et valeurs en Plus Jakarta Sans. |

## 4. Changements de texte et de logique

- **Carte « Prochaine sortie » (accueil)** : lit les sorties planifiées existantes (`planRepository`)
  et affiche la prochaine, avec « Aujourd'hui », « Demain » ou « J-n ». Un appui ouvre l'onglet Plan.
  Aucune donnée nouvelle n'est créée.
- **Textes de records** (`app/analytics/personalRecords.ts`) : les textes encore en anglais
  sont traduits. Exemples : « Nouveau record : 5 km », « 28:31, soit 1:06 de mieux qu'avant »,
  « Premier effort : 10 km », « Plus longue sortie », « Semi-marathon ». Le calcul des records n'a pas changé.
  Les succès déjà enregistrés sur un téléphone gardent le texte avec lequel ils ont été créés.
- **Dates abrégées** (`app/i18n/fr.ts`, `PerformanceScreen`) : l'ancien code coupait le nom du mois
  à quatre lettres (« 7 déce. »). Les abréviations usuelles sont désormais utilisées (« 7 déc. »,
  « 3 juin », « 12 sept. »).
- **Apostrophes** : tous les textes affichés utilisent l'apostrophe typographique « ’ »
  (certaines phrases mélangeaient les deux formes).

## 5. Vérifications

- TypeScript (`npx tsc --noEmit -p .`) : aucune erreur. L'erreur qui existait avant la refonte
  (`RacesScreen.tsx` : `NOMA_COLORS.border` inexistant) est corrigée.
- Tests (`npx jest`) : 15 suites, 182 tests, tous réussis, comme avant la refonte.
- Rendu : tous les écrans ont été exportés en version web et capturés avec des données de test
  (5 sorties autour de Tunis, 2 sorties planifiées). Accueil, présentation, connexion, Explorer,
  Historique, Analyses, Records, Segments, Détail d'activité, Plan, Nouvelle sortie, Courses, Profil
  et formulaire de départ ont été relus. Les défauts trouvés à cette occasion ont été corrigés
  (mots collés dans les titres en capitales, textes anglais, dates mal abrégées, colonne des splits).
- Recherche dans `app/` : plus aucune trace de lime, de `fontWeight`, d'anciens alias de couleur
  ni de couleur codée en dur hors de `tokens.ts`.
- Non vérifié sur téléphone : la carte native (`react-native-maps`) et l'écran de course en
  conditions réelles. À contrôler sur un appareil avant publication.

Le site d'entraînement `training/` a été mis au même style dans un second temps : voir la section 6.

## 6. Site d'entraînement (`training/`, WikiRun by NOMA)

Le site statique reprend le même langage visuel que l'application.

- `training/styles.css` :
  - tokens alignés sur `app/theme/tokens.ts` (lime retiré ; ajout de `--sky-tint`, `--sky-wash`, `--sand-deep`,
    `--border-strong`, `--carbon-raised`, `--text-on-dark`, `--f-display`, `--f-mono`) ;
  - titres `h1` à `h3` et titres de cartes en capitales Plus Jakarta Sans ExtraBold, avec un espacement
    entre les mots élargi pour qu'ils ne se collent pas ;
  - libellés en capitales passés en JetBrains Mono ;
  - boutons en capitales ;
  - filtres, segments et pastilles : contour fin, Carbone quand ils sont sélectionnés, texte centré ;
  - accueil et en-têtes de fiche : dégradé bleu ciel et courbes de niveau, comme l'accueil de l'application ;
  - barre d'onglets mobile Carbone flottante, onglet actif en Corail ;
  - nouveautés et éléments recommandés encadrés en Corail (3 px) ;
  - plan généré : bande des semaines en pastilles (numéro en mono et petit trait de couleur de la phase,
    légende sous la bande, semaine choisie en Carbone) ; séances en cartes blanches comme dans l'application
    (date en mono, pastille d'intensité « Facile », « Soutenu », « Intense » ou « Course », titre en capitales,
    filet, détails en mono), sans le liseré de couleur à gauche ; le jour de course est une carte sombre ;
  - cartes sans ombre, rayon 22 px.
- Contraste : les petits textes en Sauge marine (environ 3,6:1 sur le Sable) passent en texte secondaire
  (4,5:1). Le texte Corail n'est utilisé que sur fond sombre.
- `training/app.js` :
  - zones de fréquence cardiaque et d'effort du froid au chaud, sans lime : Bleu ciel, Sauge, Alerte,
    Corail, Erreur ;
  - famille « Physiologie » du glossaire et fiche « Nutrition » en Sauge.
  - plan généré : légende des phases sous la bande des semaines et pastille d'intensité sur chaque séance,
    reprenant les groupes du calendrier (`AG_GROUP`) ; libellés déjà traduits en anglais.
- `training/index.html` : chargement de Plus Jakarta Sans 700 et 800 et de JetBrains Mono 500
  (Plus Jakarta Sans 500 et 600 retirées) ; couleur de la barre du navigateur en Sable.
- `training/promo/record.js` : les incrustations des vidéos de démonstration suivent le même style
  (repère tactile Corail, titres en capitales, surtitre JetBrains Mono).
- Vérification sur mobile (390 px) et ordinateur (1280 px) : accueil, glossaire, fiche de terme, outils VMA et zones,
  séances, détail de séance, plans types, générateur de plan jusqu'au résultat, courses, corps, routine guidée,
  chaussures, météo, quiz. Aucune erreur JavaScript. Le centrage vertical du texte a été mesuré sur
  73 boutons, filtres et pastilles : écart de 1,5 px au plus.
- Photos (`training/img/`, 74 fichiers) : créées par intelligence artificielle dans le même esprit (lumière chaude,
  sable, ocre et bleu ciel, sans texte ni marque), postures des exercices vérifiées une à une. Une section « Photos »
  des Mentions légales (`app.js`, FR et EN) indique qu'il s'agit d'images générées. Détails et règles de style :
  `training/img/README.md`. Les 74 images se chargent sur toutes les pages qui les utilisent (vérifié).
- Cartes des blessures fréquentes : zoom sur la zone concernée et point rouge ajoutés en code (`INJ_FOCUS`, `.ph__dot`),
  sans toucher aux photos ; photos du genou et du talon (ampoules) refaites en gros plan. Majuscule corrigée au début
  de la deuxième phrase de chaque description.
- Cartes des blessures cliquables : un clic (ou Entrée) ouvre une fiche avec la photo et son point rouge, la description,
  les signes, les conseils et quand consulter (`sheets` dans `content.js` et `content.en.js`, `openInjury` dans `app.js`).
  La fenêtre des fiches de course et celle des blessures partagent maintenant le même composant (`openModal` : Échap, clic à
  côté ou ×, focus piégé puis rendu à la carte). Fiche des courses revérifiée.
- Accueil : le dégradé plat du haut de page est remplacé par une photo de promenade en bord de mer au lever du jour
  (course sur route, ville méditerranéenne qui s'estompe dans la brume, deux coureurs au loin), `img/hero-wide.jpg` sur ordinateur et `img/hero-tall.jpg` sur mobile, avec un voile
  clair derrière le texte (`.hero--photo` dans `styles.css`). Les autres pages gardent les courbes de niveau.
- Vidéo de présentation (`training/video/noma-wikirun.mp4`, 10 secondes, avec musique) : section « Découvrir WikiRun » sur l'accueil, sans lecture automatique (voir `training/video/README.md`).

## 7. Documentation mise à jour

`README.md`, `IMPLEMENTATION_NOTES.md`, `PROJECT_SUMMARY.md`, `DELIVERY_SUMMARY.md`, `QUICKSTART.md`,
`TESTING.md`, `ANALYTICS.md`, `FILE_INDEX.md`, `backend_dev.txt`, `docs/MVP_SOCIAL_SPEC.md`,
`docs/P4_ADVANCED_INSIGHTS_SPEC.md`, ainsi que le guide de marque en version 1.1
(`guide_de_marque_design_ui_ux.txt` et `NOMA_UI_UX_Design_System_et_Prompt_Implementation.docx` :
polices, cartes, boutons, filtres, barre d'onglets, graphiques, rayons, texte secondaire et une annexe v1.1).

## 8. Retour arrière

Trois possibilités, de la plus simple à la plus fine.

**A. Annuler le commit de la refonte** (si rien n'a été construit dessus) :

```bash
git log --oneline --grep "Refonte Mix"   # repérer le ou les commits de la refonte
git revert <commit>                       # crée un commit inverse, l'historique est conservé
npm install
```

**B. Script de retour arrière** (fonctionne même si d'autres commits ont suivi) :

```bash
scripts/rollback-redesign-mix.sh          # aperçu : liste des fichiers et des différences
scripts/rollback-redesign-mix.sh --apply  # restauration, npm install, tsc et jest
git status                                # relire, puis commiter
```

Le script remet dans leur état du commit `8ba20c0` tous les fichiers touchés par la refonte
(application, site d'entraînement, dépendances et documentation), supprime `TabBar.tsx` et `TopoHero.tsx`, puis réinstalle
les dépendances. Il ne commite rien. Attention : une modification faite après la refonte sur l'un
de ces fichiers serait aussi annulée ; l'aperçu permet de le vérifier avant.
Les photos de `training/img/` ne sont pas touchées par le script : elles restent affichées après un retour arrière,
mais la section « Photos » des Mentions légales disparaît avec `training/app.js`. Remettez-la, ou retirez les photos
(`git rm training/img/*.jpg`), pour que le site reste cohérent.
Après un retour arrière, l'erreur TypeScript d'origine dans `RacesScreen.tsx` réapparaît : elle était
déjà présente avant la refonte.

**C. Consulter l'ancienne version sans rien modifier** :

```bash
git switch --detach 8ba20c0
npm install && npx expo start
git switch -                              # revenir à la branche
```
