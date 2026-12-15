# NOMA — Récap au 15 décembre 2026 + contenu « solo entrepreneur »

> Sources : les 3 discussions NOMA (app « Lecture du spec et démarrage », site « NOMA Training site », contenu « Vidéos contenu NOMA court »). J'ai lu les derniers échanges de chacune ainsi que les résumés de contexte qu'elles contiennent. Les tout premiers échanges (début novembre) ne sont lus qu'à travers ces résumés. Les discussions « Neonat » et « Bonjour » (offres d'emploi) ne concernent pas NOMA : ignorées.

---

## 1. Où tu en es : 3 chantiers en parallèle

### A. L'app NOMA (Expo / FastAPI / Supabase) — la plus avancée côté technique
**Fait**
- Badges finisher : médailles pour tous les finishers, **trophée réservé aux podiums** d'un événement officiel, symboles pour les succès personnels (migration 0013 appliquée).
- **Lot 1 sécurité** : bouton SOS (maintenu 1 s → SMS prérempli + appel 190/198/197), contact d'urgence, fiche médicale (reste sur le téléphone), annonces vocales par km, rappel d'hydratation, météo avant départ.
- **Météo dans la planification** : prévision au départ du tracé choisi, emoji + température sur les cartes de runs, conseils sur la page du run, prévision dans le rappel. Tu as confirmé que ça s'affiche.
- 272 tests passent.

**Pas fait / bloquant**
- **Rien n'a été testé en vrai sur ton iPhone** : SOS, choix du contact, voix, rappels.
- **Lot 2** (position en direct avec le contact d'urgence, lien de suivi sans compte, encouragements, alerte batterie, **course en groupe**) : en attente. Il exige d'héberger l'API ailleurs que sur ton PC (aujourd'hui PC + tunnel qui plante).
- **Lot 3** (GPS écran éteint, affichage verrouillé temps/allure/distance) : demande un build dev + compte Apple Developer (~99 $/an).
- Questions que tu n'as pas tranchées : compte Apple ? que veut exactement le club pour la course en groupe ? SOS par SMS du téléphone (choix par défaut) ou SMS serveur payant ?
- Open-Meteo : offre gratuite = usage non commercial uniquement → à régler avant le lancement.

### B. WikiRun / NOMA Training (site statique sur Vercel) — le plus proche du public
**Fait**
- Calendrier des courses (scraping myevents.tn, sportsense.tn, finisher.tn), fiches d'événement, **espace admin** pour corriger les distances, courses aussi dans l'app.
- Générateur de plan : marathon / trail / ultra, plan de finition, refus doux, alternatives, et **6 nouvelles règles de sécurité** (symptômes → pas de plan, condition connue → avertissement, plus longue sortie récente, plafond par séance, base minimale semi, cohérence niveau/volume). Aucune règle n'est citée aux utilisateurs. Bug corrigé : footing plus long que la sortie longue.
- Accueil : 3 boutons d'action, onglet Courses.

**Pas fait**
- **Relecture par un coach ou un médecin du sport** : les seuils sont ton jugement + moi, sans source. **C'est le vrai prérequis avant tout lancement.**
- **Dossier `img/` vide** : le site attend environ 60 images (25 cartes, 5 thèmes, 25 étapes de guides, 5 blessures).
- Liens directs par guide (pour la bio/stories) : n'existent pas.

### C. Contenu vidéo / réseaux
**Fait**
- 5 vidéos de démo × FR/EN (10 fichiers). ⚠️ Elles étaient dans un dossier temporaire de session : **vérifie que tu les as téléchargées**.
- Plan promo des 10 guides WikiRun + 1er Reel « Premiers pas » (31 s).
- 7 scripts de tutos (T0–T6) ; **T1 « Générer mon plan » validé sans compteur** et filmé (45 s) avec un défaut : le titre recouvre un peu le formulaire.
- Décision : **ne pas tout produire d'un coup**, étaler sur plus d'un mois. Photos : Unsplash/Pexels pour les exercices (l'IA se trompe de posture), Gemini gratuit ou fal.ai pour nourriture/décors ; Higgsfield Basic (9 $) un seul mois, plus tard.

**Pas fait** : T0, T2–T6 ; les 9 autres Reels de guides ; relecture santé des scripts (guides Reprise, Renforcement, Nutrition, Chaleur, Blessures) ; rien n'est publié.

---

## 2. Pourquoi tu te disperses (diagnostic honnête)

Tu avances sur **trois produits/projets** (app, site, contenu) avec **chacun** une liste de « et si on ajoutait… ». Résultat : beaucoup de fonctions finies, **zéro utilisateur réel qui les a testées**, et le seul vrai blocage (relecture santé, test iPhone, héberger l'API) n'est pas du code.

> Règle pour sortir de la dispersion : **plus aucune nouvelle fonctionnalité tant qu'il n'y a pas 5 vraies personnes qui ont utilisé ce qui existe.**

---

## 3. Par quoi commencer — plan sur 4 semaines

**Objectif unique : lancer WikiRun (le site) et obtenir les 50 premiers utilisateurs.** L'app suit derrière.

| Semaine | Une seule priorité | Détail |
|---|---|---|
| **S1 (15–21 déc)** | **Valider ce qui existe** | ① Télécharger/retrouver les vidéos. ② Tester sur iPhone l'app (SOS avec TON numéro, voix, météo, rappel) : 30 min. ③ Contacter 1 coach ou kiné pour relire les règles du plan + les guides santé. ④ Répondre au club de running : « que voulez-vous exactement en course en groupe ? » |
| **S2** | **Habiller le site** | 60 photos par petits lots (20 libres de droits Unsplash/Pexels pour les exercices, 20 IA pour nourriture/décors, le reste selon besoin). Pas d'abonnement avant d'avoir fini les libres. |
| **S3** | **Publier** | Corriger T1, filmer T0 + T2, publier 3 vidéos dans la semaine. Lien en bio vers le plan. |
| **S4** | **Écouter** | Regarder ce que les gens demandent. Seulement après, décider du lot 2 (et héberger l'API) ou d'autre chose. |

**À mettre en pause volontairement** : lot 3, nouveaux outils vidéo, Higgsfield, nouvelles idées de fonctions.

---

## 4. Contenu à filmer : « Je construis NOMA tout seul » (build in public)

**Angle** : un entrepreneur seul, à Tunis, qui construit une appli de running avec l'IA, en toute transparence : ce qui marche, ce qui plante, ce qu'il décide. Ton calme, concret, jamais de promesse santé (même ligne que WikiRun).

**Format** : vertical 9:16, 30–60 s, face caméra + captures d'écran. 1 idée par vidéo. Sous-titres obligatoires. Mention « contenu généré/assisté par IA » si tu utilises des images IA.

**Règles à ne pas casser** : ne montre jamais de vraies données perso (numéros de contact, fiche médicale) ; ne dis pas « plan adapté à toi », dis « plan indicatif » ; pas d'avis médical.

### Les 12 vidéos prêtes à tourner (tirées de ce qui s'est réellement passé)

| # | Titre / hook (3 premières secondes) | Scène à filmer | Message |
|---|---|---|---|
| **1** | « J'ai 3 projets en même temps et je ne sais plus par où commencer. » | Toi devant un tableau/feuille, tu écris app / site / vidéos | Présentation de la série + la règle « rien de nouveau avant 5 testeurs » |
| **2** | « J'ai demandé à l'IA un plan de course. Elle a refusé. » | Capture du refus doux (symptômes → avis médical d'abord) | Pourquoi ton plan refuse dans certains cas : la sécurité avant la performance |
| **3** | « La règle des 10 % ? Pas prouvée. » | Tu montres la recherche de sources (revue 2022, étude BJSM sur la sortie la plus longue) | Tu corriges tes propres règles avec des sources : transparence = confiance |
| **4** | « Mon plan m'a donné un footing plus long que ma sortie longue. » | Capture du bug, puis du plan corrigé | Montrer un bug trouvé et corrigé : « 292 plans sur 544 avaient le défaut, 0 maintenant » |
| **5** | « Ma montre dit "seuil". Tu comprends ? » | T2 du plan : glossaire WikiRun | Premier vrai contenu utile, lien en bio |
| **6** | « Un plan de course en 2 minutes. Gratuit. » | Vidéo T1 déjà filmée (corriger le titre) | CTA : générer son plan |
| **7** | « Mon appli peut envoyer un SOS. » | Toi qui maintiens le bouton 1 s (avec TON numéro), SMS qui arrive | La fonction qui rassure : coureurs seuls le matin tôt/le soir |
| **8** | « Un club de running m'a demandé une fonction. » | Toi au téléphone/chat avec le club (floute les noms) | Comment les vrais besoins arrivent : écouter plutôt qu'imaginer |
| **9** | « Il fait 15 °C. Tu mets quoi ? » | Carte météo dans l'app + conseil tenue | Météo + planification, démonstration courte |
| **10** | « Combien ça coûte de créer une appli seul ? » | Tableau : Vercel gratuit, Supabase, Apple 99 $/an, images ~9 $ | Transparence sur les coûts réels |
| **11** | « Mon API tourne sur mon PC. Oui, vraiment. » | Ton PC + tunnel qui plante, avec humour | Prochaine étape : héberger. Les galères de solo dev |
| **12** | « Je teste mon appli en vrai, dehors. » | Toi qui cours avec l'app (annonces vocales, SOS en test) | Le test iPhone dont tu as besoin de toute façon : 2 en 1 |

### Planning de tournage réaliste (pas tout d'un coup)
- **Session 1 (1 h 30)** : vidéos 1, 2, 3 face caméra (tu parles, je fournis les captures).
- **Session 2 (dehors, 1 h)** : vidéos 7 et 12 (test réel de l'app en courant).
- **Session 3** : 4, 8, 10, 11 (face caméra + captures).
- Les vidéos 5, 6, 9 viennent des tutos déjà scriptés (T1, T2, T4/T5).
- **Rythme** : 3 publications par semaine pendant 4 semaines = les 12 vidéos.

### Calendrier de publication
| Semaine | Lun | Mer | Ven |
|---|---|---|---|
| 1 | #1 Dispersion | #6 Plan en 2 min | #2 L'IA refuse |
| 2 | #3 Règle des 10 % | #5 « Seuil » | #7 SOS |
| 3 | #9 Météo | #4 Bug corrigé | #8 Le club |
| 4 | #10 Coûts | #11 L'API sur mon PC | #12 Test en vrai |

### Trame de script (à réutiliser)
1. **Hook** (3 s) : phrase choc ou question, en gros texte.
2. **Contexte** (5–10 s) : « Aujourd'hui j'ai… »
3. **Preuve** (15–30 s) : capture d'écran ou démo.
4. **Leçon** (5–10 s) : ce que tu en retiens.
5. **CTA** (3 s) : « Lien en bio pour générer ton plan » ou « Dis-moi en commentaire ».

### Texte de publication type
« Je construis une appli de running tout seul, en toute transparence. Aujourd'hui : [sujet]. Jour [n]. Le plan indicatif est gratuit, lien en bio. #buildinpublic #running #entrepreneur #Tunisie #solofounder »

### Premier script complet : vidéo #1 (à filmer en premier)
> *(face caméra, 35 s)*
> « Je construis NOMA, une appli de running. Tout seul. Et je me suis perdu.
> J'ai une appli, un site, des vidéos, et chaque jour une nouvelle idée.
> Résultat : plein de fonctions finies, et zéro vrai utilisateur.
> Alors voilà ma règle : plus rien de nouveau tant que cinq personnes n'ont pas testé ce qui existe.
> Je vous montre tout, les bugs compris. Abonne-toi si tu veux suivre. »
>
> *Texte à l'écran* : « 3 projets · 0 utilisateur · nouvelle règle ».
