# WikiRun by NOMA — scripts de contenus (Reels / TikTok / Shorts)

**Ligne éditoriale** : « le guide à voir sans être surmené ». Ton calme, concret, jamais culpabilisant. On enlève du bruit, on ne rajoute pas de pression.
**Format** : vertical 9:16, 20 à 45 secondes, lisible **sans le son** (texte à l’écran), voix off facultative. Un seul message par vidéo, un seul appel à l’action.
**Appel à l’action unique** : « Génère ton plan indicatif (lien en bio) » ou « Prévenez-moi du lancement » une fois le formulaire en place.

> Avant publication : faire relire les scripts santé (4, 6, 7, 9) par un coach ou un kiné. Ne jamais dire « adapté à vous » ni « coach virtuel » : le plan est **indicatif**. Si un créateur est rémunéré ou reçoit un avantage, la mention « collaboration commerciale » / « publicité » doit être claire et visible.

---

## Les 5 vidéos de démonstration (générées dans `promo/out/`, dossier non versionné)

| # | Fichier | Durée | Message |
|---|---|---|---|
| D1 | `plan-en-2-minutes` | ≈ 50 s | Générer son plan en six questions, le voir semaine par semaine, en calendrier, reçu par e-mail |
| D2 | `comprendre-un-mot` | ≈ 45 s | Chercher un mot, lire la fiche, utiliser le calculateur de VMA |
| D3 | `quelle-chaussure` | ≈ 45 s | Quatre questions, un type de chaussure (aucune marque) |
| D4 | `que-mettre-meteo` | ≈ 40 s | Régler la température, obtenir la tenue |
| D5 | `mon-parcours` | ≈ 35 s | Deux questions, un parcours de lecture dans le bon ordre |

Chaque vidéo existe en **français** (`fr-…`) et en **anglais** (`en-…`). Elles sont sous-titrées dans l’image, sans son. Musique : une piste calme et libre de droits, volume bas, ajoutée dans l’outil de montage de la plateforme.
Pour les refaire après une modification du site : `node promo/record.js all <url> <dossier>`.

**Texte de publication type (D1)** : « Courir sans te noyer dans les chiffres ? Six questions, un plan indicatif semaine par semaine, reçu par e-mail. Gratuit, sans compte. Lien en bio. »

---

## 10 scripts de contenus

### 1. « Ce que tu peux ignorer quand tu débutes »
- **Hook (0–3 s)** : « Tu débutes ? Voilà 5 chiffres que ta montre affiche… et que tu peux ignorer. »
- **Corps** : à l’écran, une liste qui se barre : VO2max, dérive cardiaque, cadence, charge d’entraînement, vitesse max. Puis : « Garde seulement 2 choses : l’allure facile et la régularité. »
- **Voix off** : « Les autres chiffres viendront plus tard, ou jamais. Courir doit rester simple. »
- **Fin / CTA** : « Les fiches expliquées simplement : lien en bio. »
- **Source dans le site** : Comprendre → Glossaire.

### 2. « Le test de la parole »
- **Hook** : « Un seul test pour savoir si tu cours trop vite. »
- **Corps** : démonstration à la caméra, en marchant ou en courant doucement : « Si tu peux parler en phrases entières, c’est bon. Si tu ne peux dire que des mots isolés, ralentis. »
- **Texte à l’écran** : « Phrases entières = allure d’endurance ».
- **CTA** : « Trouve ton effort sur 10 avec le curseur : lien en bio. »
- **Source** : S’entraîner → Effort (curseur de 1 à 10).

### 3. « 80 % de tes sorties devraient être faciles »
- **Hook** : « Courir plus vite tout le temps ne te fait pas progresser. »
- **Corps** : schéma animé d’une semaine : quatre jours faciles pour une séance exigeante. « Repère courant : environ 80 % du volume en facile. »
- **Message** : « Facile, c’est ce qui construit l’endurance sans t’épuiser. »
- **CTA** : « La semaine type en un coup d’œil : lien en bio. »
- **Source** : S’entraîner → Semaine, « Cinq règles qui valent de l’or ».

### 4. « La règle des 10 % »
- **Hook** : « Tu veux courir plus ? Voilà comment ne pas te blesser. »
- **Corps** : exemple chiffré : 20 km cette semaine, 22 km la suivante au maximum. « Pas plus de 10 % d’une semaine à l’autre, et une semaine légère toutes les 3 à 4 semaines. »
- **Mention** : « Repère courant, pas une loi. En cas de douleur, lève le pied. »
- **CTA** : « Un plan qui applique ça pour toi : lien en bio. »
- **Source** : glossaire « Volume », générateur de plan.
- ⚠ À valider par un pro avant diffusion.

### 5. « Mythe : il faut courir vite pour progresser »
- **Hook** : « On t’a menti sur la vitesse. »
- **Corps** : mythe / réalité en deux cartes. Mythe : « Plus c’est dur, mieux c’est. » Réalité : « La régularité bat l’intensité. Quatre sorties de 30 minutes valent souvent mieux qu’une sortie de deux heures. »
- **Fin** : « Reprends à ton rythme, sans culpabiliser. »
- **Source** : glossaire « Fréquence et régularité ».

### 6. « Ta première course : 5 km en 8 semaines »
- **Hook** : « De la marche aux 5 km, sans te forcer. »
- **Corps** : montrer le plan type : semaine 1 = 8 × (1 min de course, 2 min de marche). « Si une semaine est trop dure, répète-la. Il n’y a pas d’échéance. »
- **Mention santé** : « Un avis médical est conseillé avant de reprendre, surtout après une longue pause. »
- **CTA** : « Ton plan indicatif en 2 minutes : lien en bio. »
- **Source** : Plans types → 5 km, générateur.
- ⚠ À valider par un pro.

### 7. « Courir quand il fait chaud »
- **Hook** : « 30 °C. Tu cours quand même ? Lis ça avant. »
- **Corps** : quatre gestes : courir tôt ou tard, ralentir (15 à 30 s de plus au kilomètre est normal), s’habiller clair, emporter de l’eau. Puis les signes d’alerte : vertiges, nausées, frissons malgré la chaleur → on s’arrête.
- **Fin** : « Un jour trop chaud, ne pas courir est aussi une bonne décision. »
- **Source** : Se préparer → Corps → Courir sous la chaleur.
- ⚠ À valider par un pro. Message sécurité : appeler les secours en cas de confusion ou de malaise.

### 8. « Que mettre selon la météo ? »
- **Hook** : « Il fait 15 °C. Tu t’habilles comment ? »
- **Corps** : règle d’or : « Habille-toi comme s’il faisait 10 °C de plus. Tu dois avoir un peu frais au départ. » Démo du curseur météo de l’application.
- **CTA** : « Compose ta tenue en 10 secondes : lien en bio. »
- **Source** : Se préparer → Équipement → Météo (démo D4).

### 9. « Choisir ses chaussures sans se faire avoir »
- **Hook** : « Ne choisis pas tes chaussures sur la marque. »
- **Corps** : trois conseils : essaie-les en fin de journée, garde 0,5 à 1 cm devant les orteils, le critère n°1 est le confort au premier essai. « Compter environ 600 à 800 km de durée de vie. »
- **CTA** : « Quatre questions, un type de chaussure : lien en bio. »
- **Source** : Se préparer → Chaussures (démo D3).
- ⚠ Aucune marque nommée, aucun modèle : c’est un parti pris à garder.

### 10. « Un mot par jour »
- **Hook** : « Le mot de running du jour : [allure / VMA / seuil / RPE…]. »
- **Corps** : format série : une définition en une phrase, pourquoi c’est important, comment le mesurer, toujours dans le même gabarit visuel.
- **CTA** : « 24 mots expliqués simplement : lien en bio. »
- **Source** : le « mot du jour » de l’accueil. Un script réutilisable pour 24 vidéos.

---

## Calendrier de publication conseillé (6 semaines)

- **Semaines 1–2** : D1 puis D2, un script par jour ouvré (1, 2, 3, 5, 10).
- **Semaines 3–4** : D3, D4, puis les scripts 6, 8, 9. Contacter les micro-créateurs (coachs, kinés, coureurs débutants) avec D1 en démonstration.
- **Semaines 5–6** : scripts santé (4, 7) une fois validés, reprise des meilleurs formats, questions du public.

## À mesurer à chaque publication

- Part de visiteurs qui arrivent sur le site (clics lien en bio).
- Part qui génère un plan (événement `plan_generated`).
- Inscriptions « prévenez-moi du lancement ».
- Le commentaire qui revient le plus : c’est le prochain script.

---

## Modèle « texte animé » (inspiré d'un Reel de référence de 85 s) — version courte ≈ 30 s

**Ce qu'on garde de la référence** : fond sombre, un gros titre blanc/jaune par plan (3 à 5 mots), un visuel animé simple par plan (jauge, barre, personnage, mur), un seul message, lisible sans le son.
**Ce qu'on coupe** : les 2 chapitres (J0→J21 + « ça dépend »), les 12+ plans. Ici : **1 idée, 6 plans, 4 à 6 s chacun**.

### Exemple : « 80 % de tes sorties devraient être faciles » (script 3)

| Plan | Durée | Titre à l'écran | Visuel animé |
|---|---|---|---|
| 1 | 0–4 s | **COURIR VITE, TOUT LE TEMPS ?** | Jauge d'allure qui reste dans le rouge |
| 2 | 4–9 s | **ÇA NE FAIT PAS PROGRESSER** | La jauge « forme » stagne à 35 %, fatigue qui monte |
| 3 | 9–16 s | **4 SORTIES FACILES** | Semaine en 7 cases : 4 vertes (facile) |
| 4 | 16–21 s | **1 SÉANCE EXIGEANTE** | Une case orange s'allume |
| 5 | 21–26 s | **FACILE = TU PEUX PARLER** | Bonhomme qui court, bulle de dialogue |
| 6 | 26–30 s | **TON PLAN INDICATIF** + « Lien en bio » | Logo NOMA · WikiRun |

- **Voix off (facultative)** : « Courir vite tout le temps ne te fait pas progresser. Vise environ quatre sorties faciles pour une séance exigeante. Facile, c'est quand tu peux parler en phrases entières. »
- **Mention à l'écran (plan 6, petit)** : « Repère courant, pas une règle. Plan indicatif. »
- **Style** : mêmes couleurs que le site (fond #141916, vert #B9F34A, corail #FF704F), police Plus Jakarta Sans, un « cut » toutes les 4–6 s, aucun texte hors du tiers central pour éviter l'interface du réseau social.
- **Réalisation** : à enregistrer comme les démos (`record.js`) ou à monter dans CapCut avec ces 6 cartons.

---

## Promouvoir les guides de WikiRun — 10 guides, 10 Reels de ≈ 30 s

**Principe** : 1 guide = 1 Reel = 1 promesse concrète + 1 chiffre/geste utile *dans la vidéo* (la valeur est donnée tout de suite), puis « le guide complet, lien en bio ». Même gabarit que le modèle « texte animé » ci-dessus : 6 plans, titres de 3 à 5 mots, sans son.
**CTA unique** : « Lis le guide (lien en bio) ». Un lien profond par guide, pas la page d'accueil.
**Rythme conseillé** : 3 Reels par semaine pendant 3 semaines + 1 récap. Reposter les 2 meilleurs en carrousel (1 carte par plan).

### Les parcours de lecture (3)

| Guide | Hook (plan 1) | Idée du Reel | Temps de lecture |
|---|---|---|---|
| **Je démarre** — courir 30 min sans s'arrêter | « 30 MIN SANS T'ARRÊTER ? » | Barre de progression marche/course qui se remplit sur 8 semaines | 20 min |
| **Mon premier 10 km** — de 5 à 10 km sereinement | « DE 5 À 10 KM » | Une jauge de distance qui monte de 10 % par semaine, sans zone rouge | 25 min |
| **Comprendre mes chiffres** — lire sa montre | « TA MONTRE T'EN DIT TROP » | Écran de montre dont 5 chiffres se barrent, 2 restent (allure facile, régularité) | 20 min |

### Les guides « Préparer son corps » (7)

| Guide | Hook (plan 1) | Le geste/chiffre donné dans la vidéo | Vigilance |
|---|---|---|---|
| **Premiers pas** (2 premières semaines) | « TA 1RE SEMAINE DE COURSE » | S1 : 6 × (1 min course + 2 min marche), 3 sorties | Avis médical si longue inactivité ou > 40 ans |
| **Reprendre après une pause** | « TU REPRENDS ? RALENTIS. » | Reprendre plus bas que là où tu t'es arrêté, répéter une semaine si dure | ⚠ relecture pro |
| **Échauffement et mobilité** | « 5 MIN AVANT DE COURIR » | Séquence de 3 mouvements animés (bonhomme) | — |
| **Renforcement pour coureurs** | « COURIR NE SUFFIT PAS » | 3 exercices courts, 2 fois par semaine | ⚠ relecture pro |
| **Nutrition et hydratation** | « QUOI MANGER AVANT ? » | Une assiette simple + un verre d'eau, sans régime | ⚠ pas de promesse santé |
| **Courir sous la chaleur** | « 30 °C : TU COURS ? » | 4 gestes (tôt/tard, ralentir de 15-30 s/km, vêtements clairs, eau) puis signaux d'alerte | ⚠ sécurité : confusion/malaise = secours |
| **Prévenir les blessures** | « UNE DOULEUR QUI REVIENT » | Normal vs à surveiller vs on s'arrête (3 cartes vert/orange/rouge) | ⚠ relecture pro, jamais de diagnostic |

### Fil rouge de chaque Reel (modèle)
1. **0–4 s** hook en question ou affirmation courte
2. **4–9 s** le problème (visuel : jauge, mur, bonhomme qui hésite)
3. **9–22 s** 2 ou 3 conseils, un par plan, un visuel par conseil
4. **22–26 s** la nuance (« repère courant, pas une règle »)
5. **26–30 s** CTA : « Le guide complet : lien en bio » + logo NOMA · WikiRun

### Texte de publication type
« [Titre du guide] en 30 secondes. Le guide complet, lisible en [N] min, est gratuit et sans compte : lien en bio. Contenu informatif, pas un avis médical. »

### Pour que ça marche
- Ajouter dans l'app un lien direct (ancre) par guide, à mettre dans la bio ou en lien de story.
- Mesurer par vidéo : vues à 3 s (accroche), partages, clics vers le guide ; garder les 2 sujets qui font le plus de clics et les décliner.
- Faire relire les guides marqués ⚠ par un coach ou un kiné avant publication.
