/* NOMA Training — contenu pédagogique (français, phrases complètes, sans fausses données).
   status : 'noma' = déjà mesuré par l'app NOMA ; 'soon' = pas encore mesuré, piste d'évolution. */

window.NOMA_TERMS = [
  /* ---------- Mesures de base ---------- */
  {
    id: 'distance', cat: 'base', title: 'Distance', status: 'noma',
    def: 'La longueur du parcours que vous avez couru, en kilomètres.',
    why: 'C’est la base de tout : volume, records, progression. Sans distance fiable, impossible de comparer deux sorties.',
    how: 'Le GPS enregistre votre position toutes les secondes ; la distance est la somme des petits segments. NOMA écarte les points imprécis et n’ajoute rien pendant une perte de signal.',
    tip: 'Sous les arbres ou entre des immeubles, le GPS peut varier de quelques dizaines de mètres. Pour un record, courez en terrain dégagé.'
  },
  {
    id: 'elapsed', cat: 'base', title: 'Temps écoulé et temps en mouvement', status: 'noma',
    def: 'Le temps écoulé va du départ à l’arrivée, arrêts compris. Le temps en mouvement ne compte que les moments où vous avancez vraiment.',
    why: 'Un feu rouge de 40 secondes ne dit rien sur votre forme. L’allure se calcule sur le temps en mouvement pour rester juste.',
    how: 'NOMA considère que vous bougez dès que la vitesse atteint 0,5 m/s (environ 1,8 km/h). Les pauses et les silences GPS sont exclus.',
    tip: 'Si les deux temps sont très différents, c’est que la sortie comportait beaucoup d’arrêts : rien de grave, mais c’est utile à savoir.'
  },
  {
    id: 'pace', cat: 'base', title: 'Allure', status: 'noma',
    def: 'Le temps nécessaire pour parcourir un kilomètre, exprimé en min/km. Plus le chiffre est petit, plus vous êtes rapide.',
    why: 'C’est la langue commune des coureurs : « je cours en 5:30 au kilomètre ». Elle sert à fixer l’intensité de chaque séance.',
    how: 'Temps en mouvement divisé par la distance. 30 min pour 5 km, c’est 6:00 min/km.',
    tip: 'L’allure instantanée bouge beaucoup (GPS, relief, vent). Regardez plutôt l’allure moyenne et les splits.'
  },
  {
    id: 'speed', cat: 'base', title: 'Vitesse', status: 'noma',
    def: 'La distance parcourue en une heure, en km/h. C’est l’inverse de l’allure.',
    why: 'Utile pour comparer avec le vélo ou un tapis de course, qui parlent en km/h. En course à pied, l’allure reste préférée.',
    how: '60 divisé par l’allure en minutes décimales. 6:00 min/km correspond à 10 km/h.',
    tip: 'Le calculateur plus bas convertit les deux dans les deux sens.'
  },
  {
    id: 'split', cat: 'base', title: 'Split (temps de passage)', status: 'noma',
    def: 'Le temps de chaque tranche de parcours, en général chaque kilomètre.',
    why: 'Les splits montrent comment vous avez géré votre effort : départ trop rapide, régularité, fin de course forte.',
    how: 'La trace est découpée tous les 1 000 m ; on mesure le temps de chaque tranche.',
    tip: 'Un « negative split » (deuxième moitié plus rapide que la première) est le signe d’une course bien dosée.'
  },
  {
    id: 'elevation', cat: 'base', title: 'Dénivelé positif (D+)', status: 'noma',
    def: 'Le total des mètres que vous avez montés pendant la sortie.',
    why: 'Cent mètres de D+ sur 5 km changent profondément l’effort. Deux parcours de même distance ne se valent pas.',
    how: 'L’altitude GPS est lissée puis seules les variations d’au moins 3 m comptent, pour ne pas gonfler le chiffre avec le bruit.',
    tip: 'L’altitude GPS est une estimation. NOMA ne l’affiche que si les données sont suffisantes.'
  },
  {
    id: 'maxspeed', cat: 'base', title: 'Vitesse maximale', status: 'noma',
    def: 'Votre pointe de vitesse maintenue au moins 5 secondes.',
    why: 'Utile pour repérer vos accélérations (fin de fractionné, sprint final), pas pour juger l’endurance.',
    how: 'Distance parcourue sur une fenêtre d’au moins 5 s, sur la trace nettoyée, et non la vitesse brute du GPS qui saute souvent.',
    tip: 'Un pic isolé d’une seconde n’a pas de sens : c’est pourquoi une fenêtre minimale est imposée.'
  },

  /* ---------- Cardio ---------- */
  {
    id: 'hr', cat: 'cardio', title: 'Fréquence cardiaque (FC)', status: 'soon',
    def: 'Le nombre de battements de votre cœur par minute (bpm).',
    why: 'Elle reflète l’effort que fournit votre corps, indépendamment de l’allure : chaleur, fatigue et relief la font monter même à allure constante.',
    how: 'Avec une ceinture pectorale (la plus fiable) ou une montre à capteur optique au poignet.',
    tip: 'NOMA n’enregistre pas encore la FC. La FC se lit sur des tendances, pas sur un chiffre isolé.'
  },
  {
    id: 'fcmax', cat: 'cardio', title: 'FC max et FC de repos', status: 'soon',
    def: 'La FC max est le plus haut rythme que votre cœur peut atteindre. La FC de repos est mesurée au réveil, allongé, avant de vous lever.',
    why: 'Ce sont les deux bornes qui permettent de calculer vos zones cardiaques personnelles.',
    how: 'FC de repos : moyenne de plusieurs matins. FC max : un test d’effort ou, à défaut, une estimation par formule (ex. 208 − 0,7 × âge), à prendre avec prudence : l’écart individuel peut dépasser 10 bpm.',
    tip: 'Une FC de repos qui baisse au fil des semaines est souvent le signe d’une meilleure condition.'
  },
  {
    id: 'zones', cat: 'cardio', title: 'Zones d’entraînement', status: 'soon',
    def: 'Cinq tranches d’intensité, de très facile à maximal, qui servent à doser chaque séance.',
    why: 'Courir « trop vite tout le temps » est l’erreur la plus fréquente. Les zones aident à garder les sorties faciles vraiment faciles.',
    how: 'En pourcentage de la FC max, ou selon la méthode Karvonen (réserve cardiaque). Le calculateur plus bas vous donne un ordre de grandeur.',
    tip: 'Les zones sont un repère, pas une loi. Votre ressenti (voir RPE) reste le meilleur contrôle.'
  },
  {
    id: 'drift', cat: 'cardio', title: 'Dérive cardiaque', status: 'soon',
    def: 'La hausse progressive de la FC à allure constante au fil d’une longue sortie.',
    why: 'Elle apparaît avec la chaleur, la déshydratation ou la fatigue. Une dérive faible sur une même allure indique une bonne endurance.',
    how: 'Comparer la FC de la première et de la dernière partie d’une sortie à allure stable.',
    tip: 'Sous le soleil méditerranéen, la dérive est normale en été : ralentissez plutôt que de forcer l’allure.'
  },

  /* ---------- Physiologie ---------- */
  {
    id: 'rpe', cat: 'physio', title: 'RPE — effort perçu', status: 'soon',
    def: 'Une note de 1 à 10 que vous donnez à l’effort ressenti. 3 à 4 : vous pouvez tenir une conversation. 7 à 8 : phrases courtes. 10 : maximum.',
    why: 'C’est gratuit, immédiat et étonnamment fiable. Il tient compte de tout : sommeil, chaleur, stress, fatigue.',
    how: 'Une question simple à la fin de chaque sortie : « sur 10, c’était quel niveau ? ».',
    tip: 'Test de la parole : si vous ne pouvez plus parler en phrases entières, vous êtes au-dessus d’une allure d’endurance.'
  },
  {
    id: 'vma', cat: 'physio', title: 'VMA — Vitesse Maximale Aérobie', status: 'soon',
    def: 'La vitesse à laquelle votre consommation d’oxygène atteint son maximum. Vous pouvez la tenir environ 5 à 6 minutes.',
    why: 'C’est le point de départ de nombreux plans : l’allure de chaque séance s’exprime en pourcentage de la VMA.',
    how: 'Test de 6 minutes (distance parcourue ÷ 100 = VMA en km/h), test Cooper de 12 minutes (distance ÷ 200) ou test sur piste. Le calculateur plus bas fait le calcul.',
    tip: 'Passez un test frais et reposé, avec un bon échauffement. Refaites-le tous les 6 à 8 semaines.'
  },
  {
    id: 'vo2', cat: 'physio', title: 'VO2max', status: 'soon',
    def: 'Le volume maximal d’oxygène que votre corps peut utiliser par minute et par kilo de poids (ml/kg/min).',
    why: 'C’est le « moteur » : un indicateur de potentiel cardio-respiratoire. Il progresse avec l’entraînement, mais moins que l’endurance.',
    how: 'Mesuré en laboratoire. Les montres en donnent une estimation, utile pour suivre une tendance mais pas pour comparer deux personnes.',
    tip: 'Deux coureurs de même VO2max peuvent courir à des allures très différentes : l’économie de course et le seuil comptent aussi.'
  },
  {
    id: 'threshold', cat: 'physio', title: 'Seuil lactique (allure seuil)', status: 'soon',
    def: 'L’allure la plus rapide que vous pouvez tenir longtemps (environ 45 à 60 minutes), à la limite entre effort « confortablement dur » et effort qui s’effondre.',
    why: 'C’est le meilleur prédicteur de vos performances sur 10 km et semi-marathon. Le repousser, c’est pouvoir courir plus vite sans s’épuiser.',
    how: 'Environ 85 à 90 % de la VMA, ou l’allure que vous tenez sur 30 minutes à fond. RPE autour de 7.',
    tip: 'Séances typiques : tempo continu de 20 à 40 minutes, ou 3 × 10 minutes avec courte récupération.'
  },
  {
    id: 'economy', cat: 'physio', title: 'Économie de course', status: 'soon',
    def: 'Combien d’énergie vous dépensez pour courir à une allure donnée.',
    why: 'À VO2max égale, le plus économe va plus loin et plus vite. Elle s’améliore avec le volume, les côtes, le renforcement et la technique.',
    how: 'Mesurée en labo. Dans la vie réelle, on la devine par une FC plus basse à même allure au fil des mois.',
    tip: 'Le renforcement musculaire et les éducatifs sont les leviers les plus sous-estimés.'
  },
  {
    id: 'cadence', cat: 'physio', title: 'Cadence et longueur de foulée', status: 'soon',
    def: 'La cadence est le nombre de pas par minute. La longueur de foulée, la distance entre deux appuis.',
    why: 'Allure = cadence × longueur de foulée. Une cadence trop basse allonge le temps de contact au sol et peut fatiguer les articulations.',
    how: 'Un capteur de montre ou de smartphone. Repère courant : 165 à 185 pas/min en endurance, selon la taille et l’allure.',
    tip: 'Ne la changez pas brutalement : augmentez-la de 3 à 5 % sur quelques semaines si vous voulez essayer.'
  },

  /* ---------- Charge et progression ---------- */
  {
    id: 'volume', cat: 'load', title: 'Volume', status: 'noma',
    def: 'La quantité de course sur une période : kilomètres ou heures par semaine.',
    why: 'Le volume construit l’endurance. C’est le levier principal pour progresser, mais aussi celui qui blesse s’il augmente trop vite.',
    how: 'NOMA additionne les distances et temps en mouvement par semaine et par mois dans Analyses.',
    tip: 'Un repère prudent : n’augmentez pas de plus de 10 % d’une semaine à l’autre, et placez une semaine plus légère toutes les 3 à 4 semaines.'
  },
  {
    id: 'frequency', cat: 'load', title: 'Fréquence et régularité', status: 'noma',
    def: 'Le nombre de sorties par semaine et la constance sur la durée.',
    why: 'Quatre sorties de 30 minutes sont généralement plus efficaces qu’une sortie de deux heures. La régularité bat l’intensité.',
    how: 'NOMA compte les sorties par semaine et les jours actifs sur 8 semaines.',
    tip: 'Une semaine manquée n’efface rien. Reprenez à votre rythme, sans culpabiliser.'
  },
  {
    id: 'load', cat: 'load', title: 'Charge d’entraînement', status: 'soon',
    def: 'L’effort total d’une période : volume multiplié par intensité.',
    why: 'Deux semaines de 30 km ne se valent pas si l’une est faite en endurance et l’autre en fractionné. La charge capture les deux.',
    how: 'Méthode simple : durée en minutes × RPE de la séance, puis somme sur la semaine.',
    tip: 'Surveillez les sauts brusques d’une semaine à l’autre plus que la valeur absolue.'
  },
  {
    id: 'recovery', cat: 'load', title: 'Récupération et surcompensation', status: 'soon',
    def: 'On ne progresse pas pendant la séance mais après, quand le corps se reconstruit un peu plus fort.',
    why: 'Sans repos, la fatigue s’accumule et la performance stagne ou baisse. Le sommeil est le premier outil de récupération.',
    how: 'Alternez jours faciles et jours exigeants, prévoyez au moins un jour de repos complet, et surveillez votre FC de repos et votre humeur.',
    tip: 'Si votre FC de repos est durablement plus haute et que les jambes sont lourdes, allégez quelques jours.'
  },
  {
    id: 'taper', cat: 'load', title: 'Affûtage', status: 'soon',
    def: 'La réduction du volume dans les 7 à 14 jours avant une course, en gardant un peu d’intensité.',
    why: 'Il permet d’arriver frais et reposé le jour J, avec des jambes pleines d’énergie.',
    how: 'Réduire le volume de 30 à 50 % progressivement, garder quelques courtes accélérations, dormir et bien s’alimenter.',
    tip: 'Résistez à l’envie de « rattraper » en dernière minute : ce qui n’est pas fait à J−10 ne se rattrape pas.'
  },

  /* ---------- Repères NOMA ---------- */
  {
    id: 'pr', cat: 'load', title: 'Record personnel (PR)', status: 'noma',
    def: 'Votre meilleur temps sur une distance donnée (1 km, 5 km, 10 km…).',
    why: 'Un PR est une mesure claire de progression, comparée uniquement à vous-même.',
    how: 'NOMA cherche votre meilleure fenêtre de distance dans chaque activité et la compare à vos records précédents, avec la date et la sortie d’origine.',
    tip: 'Comparez des mesures homogènes : un PR sur 5 km en course et un 5 km en sortie longue ne racontent pas la même histoire.'
  },
  {
    id: 'segment', cat: 'load', title: 'Segment', status: 'noma',
    def: 'Un tronçon de parcours (une côte, une corniche, une boucle de parc) que vous repassez régulièrement.',
    why: 'Un même tronçon mesuré à chaque passage est le meilleur étalon de comparaison : même distance, même relief.',
    how: 'NOMA détecte vos passages sur un segment et garde votre meilleur temps personnel et vos dernières tentatives.',
    tip: 'Le vent, la chaleur et la fatigue influencent le temps : regardez la tendance sur plusieurs passages.'
  }
];

window.NOMA_CATS = [
  { id: 'all', label: 'Tout' },
  { id: 'base', label: 'Mesures de base' },
  { id: 'cardio', label: 'Cardio' },
  { id: 'physio', label: 'Physiologie' },
  { id: 'load', label: 'Charge et progression' }
];

/* ---------- Séances ---------- */
/* rpe : effort perçu 1-10 ; zone : zone de FC (1-5) ; vma : % de la VMA (approximatif) */
window.NOMA_SESSIONS = [
  {
    id: 'easy', level: 'all', title: 'Footing d’endurance', tag: 'Base',
    goal: 'Construire l’endurance et la capacité à enchaîner les sorties sans fatigue excessive.',
    rpe: '3 – 4', zone: '1 – 2', vma: '60 – 70 %', duration: '30 – 60 min',
    example: '40 minutes à allure où l’on peut parler sans effort, sur terrain plat ou roulant.',
    mistake: 'Aller trop vite. Si vous ne pouvez pas tenir une conversation, ralentissez.',
    effect: 'Cœur et capillaires plus efficaces, meilleure utilisation des graisses, récupération.',
    share: 'Environ 70 à 80 % de votre volume hebdomadaire'
  },
  {
    id: 'long', level: 'all', title: 'Sortie longue', tag: 'Endurance',
    goal: 'Habituer le corps à l’effort prolongé : tendons, mental, gestion de l’énergie.',
    rpe: '4', zone: '2', vma: '60 – 70 %', duration: '60 – 150 min',
    example: '1 h 15 en allure confortable, avec boisson ; sur la fin, 10 minutes un peu plus soutenues.',
    mistake: 'Partir trop vite et finir en marchant. La sortie longue se court en économie.',
    effect: 'Endurance spécifique, confiance, capacité à courir longtemps.',
    share: 'Une fois par semaine, 25 à 35 % du volume'
  },
  {
    id: 'recovery', level: 'all', title: 'Sortie de récupération', tag: 'Récupération',
    goal: 'Relancer les jambes le lendemain d’une séance dure, sans ajouter de fatigue.',
    rpe: '2 – 3', zone: '1', vma: '55 – 65 %', duration: '20 – 35 min',
    example: '25 minutes très tranquilles, allure plus lente que votre footing habituel.',
    mistake: 'Chercher à « en faire plus ». Ici, plus lent est mieux.',
    effect: 'Circulation, détente musculaire, régularité.',
    share: 'À placer après une séance exigeante'
  },
  {
    id: 'progressive', level: 'all', title: 'Sortie progressive', tag: 'Base',
    goal: 'Apprendre à accélérer sans s’épuiser et à terminer fort.',
    rpe: '3 → 6', zone: '1 → 3', vma: '65 → 85 %', duration: '35 – 60 min',
    example: '10 min facile, 20 min qui accélèrent doucement, 5 min soutenues, 5 min de retour au calme.',
    mistake: 'Accélérer trop tôt. Chaque tiers doit être un peu plus rapide, pas plus dur d’un coup.',
    effect: 'Contrôle de l’allure, sensation de « negative split ».',
    share: '1 séance toutes les 1 à 2 semaines'
  },
  {
    id: 'tempo', level: 'regular', title: 'Tempo / seuil', tag: 'Seuil',
    goal: 'Repousser le seuil lactique : tenir plus vite et plus longtemps.',
    rpe: '7', zone: '3 – 4', vma: '80 – 90 %', duration: '35 – 60 min au total',
    example: '15 min d’échauffement, 20 min à allure « confortablement dure », 10 min de retour au calme.',
    mistake: 'Tomber dans le « trop dur » : si vous finissez épuisé, l’allure était trop haute.',
    effect: 'Meilleure endurance à haute intensité, plus d’efficacité sur 10 km et semi.',
    share: 'Une fois par semaine au maximum'
  },
  {
    id: 'short', level: 'regular', title: 'Fractionné court (30/30)', tag: 'VMA',
    goal: 'Travailler la VMA avec des répétitions courtes, moins éprouvantes que les longues.',
    rpe: '8 – 9', zone: '4 – 5', vma: '95 – 105 %', duration: '35 – 50 min au total',
    example: '15 min d’échauffement, 2 séries de 10 × (30 s rapide / 30 s trot), 3 min entre séries, retour au calme.',
    mistake: 'Partir en sprint : le vrai objectif est de tenir la même vitesse du début à la fin.',
    effect: 'Développe le moteur aérobie, améliore la vitesse de croisière.',
    share: 'Une séance de qualité par semaine suffit'
  },
  {
    id: 'long-intervals', level: 'regular', title: 'Fractionné long (1 000 m)', tag: 'VMA',
    goal: 'Tenir une allure soutenue longtemps, pour la préparation des 5 et 10 km.',
    rpe: '8', zone: '4', vma: '90 – 95 %', duration: '40 – 55 min au total',
    example: '15 min d’échauffement, 5 × 1 000 m à allure 5 km avec 2 min de trot, retour au calme.',
    mistake: 'Faire la première répétition trop vite, puis s’effondrer sur les dernières.',
    effect: 'Allure de course, résistance mentale.',
    share: 'À alterner avec le tempo, jamais les deux la même semaine pour débuter'
  },
  {
    id: 'fartlek', level: 'all', title: 'Fartlek', tag: 'Ludique',
    goal: 'Varier les allures librement : un premier pas vers le fractionné, sans chrono strict.',
    rpe: '3 – 8', zone: '1 – 4', vma: 'variable', duration: '30 – 50 min',
    example: '10 min facile, puis alternez à l’envie : 1 min vite, 2 min lentement, 3 min vite, 2 min lentement… 10 min de retour au calme.',
    mistake: 'Oublier la récupération. Chaque phase rapide doit être suivie d’une vraie pause.',
    effect: 'Plaisir de courir, transitions d’allure, découverte de ses sensations.',
    share: 'Idéal pour entrer en douceur dans la qualité'
  },
  {
    id: 'hills', level: 'regular', title: 'Côtes', tag: 'Force',
    goal: 'Gagner en puissance et en économie de course, avec moins d’impact que sur le plat.',
    rpe: '8', zone: '4 – 5', vma: 'effort court et soutenu', duration: '35 – 50 min',
    example: '15 min d’échauffement, 8 × 30 s en côte (5 à 8 % de pente) avec descente en trottinant, retour au calme.',
    mistake: 'Se pencher en avant et réduire la foulée. Gardez le buste droit, la foulée active.',
    effect: 'Force des jambes, économie de course, vitesse.',
    share: 'Une fois toutes les 1 à 2 semaines'
  },
  {
    id: 'race-pace', level: 'regular', title: 'Allure spécifique', tag: 'Objectif',
    goal: 'S’habituer à l’allure précise de votre course objectif.',
    rpe: '6 – 8', zone: '3 – 4', vma: 'selon l’objectif', duration: '40 – 70 min',
    example: 'Pour un 10 km en 55 min : 3 × 2 km à 5:30 min/km, 3 min de trot entre les blocs.',
    mistake: 'Faire toute la séance à l’allure objectif dès la première fois. Montez progressivement.',
    effect: 'Confiance et connaissance précise de votre allure cible.',
    share: 'Les 4 à 6 dernières semaines avant l’objectif'
  },
  {
    id: 'strides', level: 'all', title: 'Lignes droites (accélérations)', tag: 'Technique',
    goal: 'Entretenir la vivacité et la technique sans fatigue.',
    rpe: '6 – 7', zone: '—', vma: '100 – 110 % sur 15 – 20 s', duration: '5 min à la fin d’un footing',
    example: 'En fin de footing, 5 × 80 m en accélérant progressivement, avec marche de retour.',
    mistake: 'Les enchaîner sans récupération complète ou les transformer en sprint maximum.',
    effect: 'Foulée plus efficace, jambes réveillées.',
    share: '1 à 2 fois par semaine à la fin d’un footing'
  },
  {
    id: 'test', level: 'regular', title: 'Test de VMA', tag: 'Mesure',
    goal: 'Connaître votre VMA pour définir vos allures d’entraînement.',
    rpe: '9 – 10', zone: '5', vma: '100 %', duration: '30 min (avec échauffement)',
    example: '15 min d’échauffement progressif, puis 6 minutes à allure la plus régulière possible ; notez la distance.',
    mistake: 'Partir trop vite. Les 6 minutes se courent à allure constante.',
    effect: 'Un chiffre de référence pour personnaliser vos séances.',
    share: 'Tous les 6 à 8 semaines'
  }
];

/* ---------- Semaines types ---------- */
window.NOMA_WEEKS = {
  starter: {
    label: 'Je démarre', note: '3 sorties, 1 jour de repos entre elles. Objectif : courir 30 minutes sans s’arrêter.',
    days: [
      { d: 'Lun', s: 'Footing facile 20–30 min', k: 'easy' },
      { d: 'Mar', s: 'Repos ou marche', k: 'rest' },
      { d: 'Mer', s: 'Footing + 4 lignes droites', k: 'easy' },
      { d: 'Jeu', s: 'Repos', k: 'rest' },
      { d: 'Ven', s: 'Fartlek léger 25 min', k: 'quality' },
      { d: 'Sam', s: 'Repos ou mobilité', k: 'rest' },
      { d: 'Dim', s: 'Sortie facile un peu plus longue', k: 'long' }
    ]
  },
  regular: {
    label: 'Je cours déjà', note: '4 sorties, une séance de qualité et une sortie longue. L’essentiel reste facile.',
    days: [
      { d: 'Lun', s: 'Repos', k: 'rest' },
      { d: 'Mar', s: 'Tempo ou fractionné', k: 'quality' },
      { d: 'Mer', s: 'Footing facile 40 min', k: 'easy' },
      { d: 'Jeu', s: 'Repos ou renfo', k: 'rest' },
      { d: 'Ven', s: 'Footing + lignes droites', k: 'easy' },
      { d: 'Sam', s: 'Sortie longue', k: 'long' },
      { d: 'Dim', s: 'Récupération 25 min ou repos', k: 'easy' }
    ]
  },
  goal: {
    label: 'Je prépare une course', note: '5 sorties, deux séances de qualité. À adapter avec votre objectif et à alléger la dernière semaine.',
    days: [
      { d: 'Lun', s: 'Repos', k: 'rest' },
      { d: 'Mar', s: 'Fractionné (VMA)', k: 'quality' },
      { d: 'Mer', s: 'Footing facile + renfo', k: 'easy' },
      { d: 'Jeu', s: 'Tempo / allure spécifique', k: 'quality' },
      { d: 'Ven', s: 'Récupération 25 min', k: 'easy' },
      { d: 'Sam', s: 'Repos ou mobilité', k: 'rest' },
      { d: 'Dim', s: 'Sortie longue', k: 'long' }
    ]
  }
};

/* ---------- Idées pour la suite ---------- */
window.NOMA_IDEAS = [
  {
    title: 'Mon dernier run, expliqué',
    text: 'Chaque terme du glossaire relié à vos vraies données : « votre allure moyenne était 5:48 ; voici ce que cela veut dire ».',
    tag: 'Lien avec l’app'
  },
  {
    title: 'Séance du jour, liée au Plan',
    text: 'Choisir une fiche séance ici et l’ajouter directement au calendrier NOMA avec rappel.',
    tag: 'Lien avec l’app'
  },
  {
    title: 'Parcours d’apprentissage',
    text: 'Trois chemins courts : « Je démarre », « Je veux courir mon premier 10 km », « Je veux comprendre mes chiffres ». 5 minutes de lecture par étape.',
    tag: 'Contenu'
  },
  {
    title: 'Plans 5 km, 10 km, semi',
    text: 'Programmes de 6 à 12 semaines qui s’adaptent au niveau, avec semaines de décharge et affûtage intégrés.',
    tag: 'Contenu'
  },
  {
    title: 'Quiz de compréhension',
    text: 'Quelques questions par chapitre pour vérifier qu’on a compris, sans notes ni classement.',
    tag: 'Engagement'
  },
  {
    title: 'Courir sous la chaleur',
    text: 'Guide local : horaires (tôt le matin ou au coucher du soleil), hydratation, adaptation des allures, signes d’alerte. Pensé pour l’été méditerranéen.',
    tag: 'Local'
  },
  {
    title: 'Échauffement et mobilité',
    text: 'Routines vidéo de 5 à 10 minutes : avant la séance, après la sortie, et les jours de repos.',
    tag: 'Contenu'
  },
  {
    title: 'Renforcement pour coureurs',
    text: '15 minutes, sans matériel : gainage, fentes, mollets, hanches. Les exercices qui comptent vraiment pour l’économie de course.',
    tag: 'Contenu'
  },
  {
    title: 'Nutrition et hydratation',
    text: 'Quoi manger avant, pendant et après, selon la durée de la sortie. Informatif, sans régime ni conseil médical.',
    tag: 'Contenu'
  },
  {
    title: 'Choisir ses chaussures',
    text: 'Amorti, drop, usage (route, trail, vitesse), quand changer de paire. Lien naturel avec la future section Gear.',
    tag: 'Gear'
  },
  {
    title: 'Prévenir les bobos',
    text: 'Repères sur les douleurs courantes (périoste, genou, tendon d’Achille), quand lever le pied et quand consulter. Éducatif uniquement.',
    tag: 'Contenu'
  },
  {
    title: 'Journal de sensations',
    text: 'Noter son effort perçu, son sommeil et son humeur après chaque sortie. NOMA fait ressortir des tendances à partir de vos notes.',
    tag: 'Lien avec l’app'
  }
];
