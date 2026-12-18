/* NOMA Training — contenu étendu : parcours, plans, corps, équipement, quiz.
   Contenu éducatif : ne remplace pas un avis médical ni un accompagnement professionnel. */

/* ---------- Parcours d'apprentissage ---------- */
/* step : { t: titre, min: minutes de lecture, to: ancre, term?: id de terme à ouvrir } */
window.NOMA_PATHS = [
  {
    id: 'start', title: 'Je démarre', sub: 'Courir 30 minutes sans s’arrêter', total: '20 min',
    steps: [
      { t: 'Allure : le mot que tout le monde utilise', min: 2, to: '#glossaire', term: 'pace' },
      { t: 'RPE : doser l’effort sans montre', min: 2, to: '#glossaire', term: 'rpe' },
      { t: 'Le footing d’endurance, votre séance de base', min: 3, to: '#seances' },
      { t: 'Plan 5 km en 8 semaines', min: 4, to: '#plans' },
      { t: 'Choisir ses chaussures', min: 5, to: '#equipement' },
      { t: 'Échauffement de 5 minutes', min: 3, to: '#corps' }
    ]
  },
  {
    id: 'ten', title: 'Mon premier 10 km', sub: 'Passer de 5 à 10 km sereinement', total: '25 min',
    steps: [
      { t: 'Volume et progression : la règle des 10 %', min: 3, to: '#glossaire', term: 'volume' },
      { t: 'Sortie longue et tempo : à quoi servent-elles ?', min: 4, to: '#seances' },
      { t: 'Plan 10 km en 8 semaines', min: 4, to: '#plans' },
      { t: 'Nutrition et hydratation', min: 5, to: '#corps' },
      { t: 'Affûtage : arriver frais le jour J', min: 2, to: '#glossaire', term: 'taper' },
      { t: 'Prévoir son temps de course', min: 2, to: '#outils' }
    ]
  },
  {
    id: 'numbers', title: 'Comprendre mes chiffres', sub: 'Lire sa montre sans se perdre', total: '20 min',
    steps: [
      { t: 'Temps écoulé ou temps en mouvement ?', min: 2, to: '#glossaire', term: 'elapsed' },
      { t: 'Fréquence cardiaque et zones', min: 4, to: '#glossaire', term: 'zones' },
      { t: 'VMA, seuil, VO2max : le moteur du coureur', min: 5, to: '#glossaire', term: 'vma' },
      { t: 'Calculer sa VMA et ses allures', min: 3, to: '#outils' },
      { t: 'Quiz : testez vos acquis', min: 4, to: '#quiz' }
    ]
  }
];

/* ---------- Plans d'entraînement ---------- */
window.NOMA_PLANS = [
  {
    id: 'p5', label: '5 km', title: 'Plan 5 km — de la marche à la course', weeks: 8, perWeek: '3 sorties',
    prereq: 'Aucun : il suffit de savoir marcher 30 minutes.',
    goal: 'Courir 30 minutes sans s’arrêter ou parcourir 5 km, à votre rythme.',
    note: 'Alternez des jours de repos entre les sorties. Si une semaine est trop dure, répétez-la : il n’y a pas d’échéance.',
    rows: [
      ['1', '8 × (1 min course / 2 min marche)', 'Idem', 'Idem', 'Course très lente : vous devez pouvoir parler.'],
      ['2', '8 × (2 min / 2 min)', 'Idem', 'Idem', ''],
      ['3', '6 × (3 min / 2 min)', 'Idem', 'Idem', ''],
      ['4', '5 × (5 min / 2 min)', 'Idem', 'Idem', ''],
      ['5', '3 × (8 min / 2 min)', 'Idem', '2 × (12 min / 3 min)', ''],
      ['6', '2 × (12 min / 2 min)', '15 min continu + 5 min marche', '20 min continu', 'Première sortie sans pause.'],
      ['7', '20 min continu', '25 min continu', '25 min continu', ''],
      ['8', '25 min continu', '20 min facile', '30 min ou 5 km', 'Votre objectif. Bravo.']
    ]
  },
  {
    id: 'p10', label: '10 km', title: 'Plan 10 km — en 8 semaines', weeks: 8, perWeek: '4 sorties',
    prereq: 'Courir 5 km (ou 30 minutes) sans s’arrêter, 2 à 3 fois par semaine.',
    goal: 'Courir 10 km à allure régulière.',
    note: 'Sorties faciles en endurance (parler possible). Qualité = un seul type par semaine. Semaine 4 : plus légère pour assimiler.',
    rows: [
      ['1', 'Footing 30 min', 'Fartlek 30 min', 'Footing 30 min', 'Sortie longue 6 km'],
      ['2', 'Footing 35 min', 'Tempo : 10 min à allure seuil', 'Footing 30 min', 'Sortie longue 7 km'],
      ['3', 'Footing 35 min', 'Fractionné : 6 × 400 m (récup 90 s)', 'Footing 35 min', 'Sortie longue 8 km'],
      ['4', 'Footing 30 min', 'Fartlek 30 min', 'Footing 25 min', 'Sortie longue 6 km (semaine légère)'],
      ['5', 'Footing 40 min', 'Tempo : 2 × 10 min (récup 3 min)', 'Footing 35 min', 'Sortie longue 9 km'],
      ['6', 'Footing 40 min', 'Fractionné : 5 × 1 000 m (récup 2 min)', 'Footing 35 min', 'Sortie longue 10 km'],
      ['7', 'Footing 35 min', 'Tempo : 20 min à allure seuil', 'Footing 30 min', 'Sortie longue 10 km, dernière partie plus soutenue'],
      ['8', 'Footing 30 min', 'Allure spécifique : 3 × 1 500 m', 'Footing 20 min + lignes droites', 'Course : 10 km']
    ]
  },
  {
    id: 'p21', label: 'Semi-marathon', title: 'Plan semi-marathon — en 10 semaines', weeks: 10, perWeek: '4 sorties',
    prereq: 'Courir 10 km confortablement, 3 fois par semaine depuis au moins 6 semaines.',
    goal: 'Terminer 21,1 km, à une allure que vous maîtrisez.',
    note: 'La sortie longue est la séance clé. Semaines 4 et 8 plus légères. Semaine 10 : affûtage.',
    rows: [
      ['1', 'Footing 40 min', 'Fartlek 40 min', 'Footing 35 min', 'Sortie longue 11 km'],
      ['2', 'Footing 40 min', 'Tempo : 15 min à allure seuil', 'Footing 35 min', 'Sortie longue 12 km'],
      ['3', 'Footing 45 min', 'Fractionné : 6 × 1 000 m', 'Footing 35 min', 'Sortie longue 14 km'],
      ['4', 'Footing 35 min', 'Fartlek 35 min', 'Footing 30 min', 'Sortie longue 10 km (semaine légère)'],
      ['5', 'Footing 45 min', 'Tempo : 2 × 12 min', 'Footing 40 min', 'Sortie longue 15 km'],
      ['6', 'Footing 45 min', 'Fractionné : 5 × 1 500 m', 'Footing 40 min', 'Sortie longue 16 km'],
      ['7', 'Footing 45 min', 'Tempo : 25 min', 'Footing 40 min', 'Sortie longue 18 km'],
      ['8', 'Footing 35 min', 'Fartlek 35 min', 'Footing 30 min', 'Sortie longue 12 km (semaine légère)'],
      ['9', 'Footing 40 min', 'Allure spécifique : 3 × 3 km', 'Footing 35 min', 'Sortie longue 19 km'],
      ['10', 'Footing 30 min', 'Allure spécifique : 3 × 1 000 m', 'Footing 20 min + lignes droites', 'Course : 21,1 km']
    ]
  }
];

/* ---------- Préparer son corps ---------- */
/* Chaque thème : intro + blocs { h: titre, items?: liste, p?: paragraphe } */
window.NOMA_BODY = [
  {
    id: 'first-steps', label: 'Premiers pas', title: 'Premiers pas : vos deux premières semaines',
    intro: 'Pour commencer à courir, il ne faut pas être en forme : il faut partir plus doucement que vous ne le pensez. Voici deux semaines concrètes, sans chrono.',
    blocks: [
      { h: 'Avant la première sortie', items: [
        'Des chaussures confortables suffisent. Pas besoin d’un modèle technique pour démarrer.',
        'Bloquez 3 créneaux de 30 minutes dans votre agenda, avec un jour de repos entre chaque.',
        'Choisissez un parcours plat, éclairé, que vous connaissez : vous n’aurez pas à réfléchir.',
        'Le test de la parole : si vous ne pouvez pas dire une phrase entière, ralentissez ou marchez.' ] },
      { h: 'Semaine 1 : marcher et courir', items: [
        '5 minutes de marche rapide pour vous échauffer.',
        '6 fois : 1 minute de course très lente, puis 2 minutes de marche.',
        '5 minutes de marche pour finir. Total : environ 30 minutes.',
        'Trois sorties, par exemple lundi, mercredi et samedi.' ] },
      { h: 'Semaine 2 : un peu plus de course', items: [
        '5 minutes de marche rapide.',
        '8 fois : 1 minute 30 de course, puis 1 minute 30 de marche.',
        '5 minutes de marche pour finir.',
        'Si la semaine 1 vous a paru dure, refaites-la : personne ne vous chronomètre.' ] },
      { h: 'Les erreurs qu’on fait tous', items: [
        'Partir trop vite : au bout de 3 minutes, on est essoufflé et on croit qu’on n’est pas fait pour ça.',
        'Courir tous les jours pour « rattraper le temps perdu ». Les muscles et les tendons s’adaptent pendant le repos.',
        'Se comparer à quelqu’un qui court depuis des années.',
        'Regarder l’allure. Au début, seul l’effort compte.' ] },
      { h: 'Ce qui est normal, ce qui ne l’est pas', items: [
        'Normal : être essoufflé, avoir les jambes lourdes, des courbatures pendant 24 à 48 heures.',
        'À surveiller : une douleur localisée qui revient à chaque sortie. Marchez, reposez-vous quelques jours.',
        'On s’arrête et on consulte : douleur vive, douleur dans la poitrine, vertiges, malaise.' ] }
    ],
    warn: 'Si vous êtes resté longtemps inactif, si vous avez plus de 40 ans ou un doute sur votre santé, demandez un avis médical avant de commencer.'
  },
  {
    id: 'restart', label: 'Reprendre après une pause', title: 'Reprendre après une pause',
    intro: 'Le souffle et les muscles reviennent plus vite que les tendons. La reprise se règle sur la durée de la pause, pas sur ce que vous couriez avant.',
    blocks: [
      { h: 'Selon la durée de la pause (repères)', items: [
        'Moins de 2 semaines : reprenez à environ 80 % de votre volume habituel, sans fractionné.',
        '2 à 4 semaines : 60 à 70 % du volume, sorties faciles uniquement.',
        '1 à 3 mois : repartez comme à la semaine 3 d’un plan débutant, en alternant marche et course.',
        'Plus de 3 mois : traitez-vous comme un débutant et suivez « Premiers pas ».' ] },
      { h: 'La première semaine', items: [
        'Trois sorties faciles, jamais deux jours de suite.',
        'Pas de fractionné, pas de côtes, pas de sortie longue.',
        'Terminez chaque sortie avec l’envie d’en refaire une. C’est le bon dosage.' ] },
      { h: 'Les quatre semaines suivantes', items: [
        'Augmentez le volume de 10 % au plus d’une semaine à l’autre.',
        'Réintroduisez d’abord la sortie longue, puis seulement la séance rapide.',
        'Au bout de 4 semaines, prévoyez une semaine plus légère.' ] },
      { h: 'Après une blessure ou une maladie', items: [
        'Reprenez seulement avec l’accord du médecin ou du kiné, surtout après une douleur ou une fièvre.',
        'Commencez par la marche, puis alternez marche et course.',
        'Une douleur qui apparaît pendant la sortie ou qui augmente le lendemain : on arrête, on consulte.' ] },
      { h: 'Les signes qu’il faut ralentir', items: [
        'La douleur d’avant revient.',
        'Une fatigue inhabituelle ou un sommeil perturbé.',
        'Une fréquence cardiaque au repos plus haute que d’habitude pendant plusieurs matins.' ] }
    ],
    warn: 'Ces repères sont généraux. Après une longue pause, un accident ou une maladie, l’avis d’un professionnel de santé prime sur toute règle.'
  },
  {
    id: 'warmup', label: 'Échauffement et mobilité', title: 'Échauffement et mobilité',
    intro: 'Cinq à dix minutes suffisent pour préparer les articulations, monter doucement la température du corps et rendre les premiers kilomètres plus agréables.',
    blocks: [
      { h: 'Avant la sortie (5 à 8 min, dynamique)', items: [
        'Marche rapide ou trot très lent : 3 minutes.',
        'Rotations des chevilles et cercles de hanches : 10 de chaque côté.',
        'Fentes marchées : 8 par jambe.',
        'Montées de genoux et talons-fesses : 2 × 15 secondes.',
        '3 lignes droites progressives de 15 secondes.' ] },
      { h: 'Après la sortie (5 min)', items: [
        'Marche de retour au calme : 3 à 5 minutes.',
        'Étirements doux des mollets, quadriceps et fessiers : 20 à 30 secondes, sans douleur.' ] },
      { h: 'Les jours de repos (10 min)', items: [
        'Mobilité de hanches : cercles, fentes basses, position du « 90/90 ».',
        'Mollets sur marche : descente lente, 2 × 12.',
        'Respiration profonde et marche tranquille.' ] }
    ],
    warn: 'Évitez les étirements statiques longs avant une séance exigeante : ils ne préparent pas mieux et peuvent diminuer la puissance sur le moment.'
  },
  {
    id: 'strength', label: 'Renforcement', title: 'Renforcement pour coureurs',
    intro: 'Quinze minutes, deux fois par semaine, sans matériel. Des muscles plus forts stabilisent la foulée, améliorent l’économie de course et aident à encaisser le volume.',
    blocks: [
      { h: 'Le circuit (2 à 3 tours, 30 à 40 s par exercice, 20 s de repos)', items: [
        'Squats : dos droit, genoux dans l’axe des pieds.',
        'Fentes marchées ou fentes arrière.',
        'Pont fessier (2 jambes, puis 1 jambe).',
        'Montées sur pointes de pieds (mollets), idéalement sur une marche.',
        'Planche sur les avant-bras, bassin aligné.',
        'Planche latérale : 20 à 30 s de chaque côté.',
        'Bird-dog : bras et jambe opposés, sans cambrer.',
        'Montée sur marche (step-up) : 10 par jambe.' ] },
      { h: 'Comment progresser', items: [
        'Qualité d’abord : mouvement lent et contrôlé.',
        'Ajoutez une répétition ou 5 secondes par semaine, pas plus.',
        'Placez-le après un footing facile, jamais la veille d’une séance clé.' ] }
    ],
    warn: 'Si un exercice déclenche une douleur vive (pas la brûlure musculaire), arrêtez-le et demandez conseil à un professionnel.'
  },
  {
    id: 'nutrition', label: 'Nutrition et hydratation', title: 'Nutrition et hydratation',
    intro: 'Des repères généraux pour courir avec de l’énergie. Chaque corps est différent : testez à l’entraînement, jamais pour la première fois le jour d’une course.',
    blocks: [
      { h: 'Avant', items: [
        '2 à 3 heures avant une séance importante : un repas riche en glucides (riz, pâtes, pain, flocons d’avoine), pauvre en graisses et en fibres.',
        '30 à 60 minutes avant : une petite collation facile à digérer (banane, compote, barre de céréales) si vous en avez besoin.' ] },
      { h: 'Pendant', items: [
        'Sortie de moins de 60 minutes : de l’eau suffit.',
        'Sortie de plus de 60 à 75 minutes : visez 30 à 60 g de glucides par heure (boisson, gel, fruits secs) et buvez régulièrement.',
        'Buvez par petites gorgées, selon la soif ; ne forcez pas des quantités importantes.' ] },
      { h: 'Après', items: [
        'Dans les 1 à 2 heures : glucides + protéines (yaourt et fruits, œufs et pain, riz et poulet ou légumineuses).',
        'Réhydratez-vous jusqu’à ce que l’urine redevienne claire.' ] }
    ],
    warn: 'Ces repères sont informatifs. Pour un régime particulier, une maladie, une grossesse ou un objectif de poids, parlez-en à un médecin ou un diététicien.'
  },
  {
    id: 'heat', label: 'Courir sous la chaleur', title: 'Courir sous la chaleur méditerranéenne',
    intro: 'L’été, la chaleur et l’humidité transforment un footing facile en effort difficile. Quelques ajustements permettent de continuer à courir en sécurité.',
    blocks: [
      { h: 'Adapter sa sortie', items: [
        'Courez tôt le matin ou après le coucher du soleil, à l’ombre si possible.',
        'Ralentissez : par forte chaleur, compter 15 à 30 secondes de plus au kilomètre est normal.',
        'Raccourcissez ou passez à l’effort perçu plutôt qu’à l’allure.',
        'Choisissez un parcours avec fontaines, ou emportez de l’eau.' ] },
      { h: 'S’équiper', items: [
        'Vêtements clairs, légers et respirants ; casquette ou visière.',
        'Crème solaire, lunettes de soleil.',
        'Le coton retient la sueur : préférez des matières techniques.' ] },
      { h: 'S’acclimater', items: [
        'Il faut environ 10 à 14 jours pour que le corps s’adapte.',
        'Réduisez d’abord le volume et l’intensité, puis remontez progressivement.' ] },
      { h: 'Signaux d’alerte : on s’arrête', items: [
        'Vertiges, nausées, maux de tête, frissons malgré la chaleur, crampes importantes.',
        'Arrêtez-vous, mettez-vous à l’ombre, buvez et rafraîchissez-vous.',
        'Confusion, malaise, absence de sueur : appelez les secours.' ] }
    ],
    warn: 'En cas de canicule, de fièvre ou de fatigue inhabituelle, il est raisonnable de ne pas courir ce jour-là.'
  },
  {
    id: 'injury', label: 'Prévenir les blessures', title: 'Prévenir et reconnaître les blessures',
    intro: 'La plupart des douleurs de coureur viennent d’une augmentation trop rapide de la charge. Les reconnaître tôt permet souvent de les régler simplement.',
    sheets: [
      { what: 'Une douleur diffuse le long de l’intérieur du tibia, causée par une surcharge répétée de l’os et des muscles qui s’y attachent.',
        signs: ['Douleur sur plusieurs centimètres, le long du tibia.', 'Elle apparaît au début de la sortie, s’atténue en courant, puis revient après l’effort.', 'Le tibia est sensible quand on appuie dessus.'],
        todo: ['Réduisez le volume et remplacez quelques sorties par de la marche, du vélo ou de la natation.', 'Courez sur un terrain souple (terre, herbe) et évitez le bitume et les descentes.', 'Renforcez les mollets : montées sur pointes, 2 fois 12, lentement.', 'Reprenez progressivement, avec 10 % de volume en plus par semaine au maximum.', 'Vérifiez l’usure de vos chaussures.'],
        see: 'Consultez si la douleur se concentre sur un point précis de l’os, si elle réveille la nuit ou si elle dure plus de 2 semaines : une fracture de fatigue doit être écartée.' },
      { what: 'Une douleur autour ou derrière la rotule, très fréquente chez les coureurs. Elle vient souvent d’un manque de force des fessiers et des cuisses.',
        signs: ['Douleur à l’avant du genou, surtout en descente, dans les escaliers ou après être resté assis longtemps.', 'Parfois une sensation de craquement, sans gonflement important.', 'La douleur augmente avec la distance.'],
        todo: ['Réduisez les descentes et la durée des sorties jusqu’à ce que la douleur disparaisse.', 'Renforcez fessiers et cuisses : pont fessier, squats lents, montées sur marche.', 'Raccourcissez la foulée et augmentez un peu la cadence si vous courez à grandes foulées.', 'Appliquez du froid 10 minutes après la sortie si le genou est sensible.', 'Gardez des chaussures confortables et pas trop usées.'],
        see: 'Consultez si le genou gonfle, se bloque, cède sous votre poids ou si la douleur dure plus de 2 semaines.' },
      { what: 'Une irritation du tendon qui relie le mollet au talon, due à une charge trop forte ou trop rapide, surtout après des séances de côtes ou de vitesse.',
        signs: ['Raideur et douleur juste au-dessus du talon, surtout le matin ou après être resté assis.', 'La douleur diminue à l’échauffement, puis revient après la sortie.', 'Le tendon est épaissi ou sensible quand on le pince.'],
        todo: ['Réduisez la charge : moins de vitesse et de côtes, sorties plus courtes et sur terrain plat.', 'Faites des montées sur pointes lentes (descente en 3 secondes), 3 fois 12, un jour sur deux, sans douleur forte.', 'Assouplissez les mollets en douceur.', 'Évitez de changer brusquement de chaussures et de marcher longtemps pieds nus sur sol dur.', 'Reprenez par paliers, sans douleur persistante le lendemain.'],
        see: 'Arrêtez et consultez sans attendre en cas de douleur brutale avec un claquement. Sinon, consultez si le tendon ne s’améliore pas en 2 semaines.' },
      { what: 'Une inflammation de la bande de tissu qui soutient la voûte sous le pied, à l’endroit où elle s’attache au talon.',
        signs: ['Douleur sous le talon aux premiers pas du matin ou après être resté assis.', 'Elle diminue après quelques minutes de marche, puis peut revenir en fin de journée.', 'Le dessous du talon est sensible quand on appuie.'],
        todo: ['Réduisez le volume et privilégiez les surfaces souples pendant quelques semaines.', 'Assouplissez les mollets et la voûte : étirement du mollet contre un mur, rouler une balle sous le pied 2 à 3 minutes.', 'Portez des chaussures confortables et amortissantes, même à la maison.', 'Évitez de marcher longtemps pieds nus.', 'Reprenez par paliers.'],
        see: 'Consultez si la douleur dure plus de 2 à 3 semaines, si elle réveille la nuit ou si le pied gonfle.' },
      { what: 'Une poche de liquide qui se forme sous la peau à cause du frottement répété, de l’humidité et de la chaleur.',
        signs: ['Zone rouge et chaude, qui brûle, sur le talon, les orteils ou le bord du pied.', 'Peau soulevée avec du liquide clair.', 'Une gêne qui augmente avec la distance.'],
        todo: ['Dès que vous sentez un point chaud, arrêtez-vous et protégez la zone avec un pansement avant que la peau ne se soulève.', 'Portez des chaussettes techniques sans coutures, jamais en coton.', 'Choisissez la bonne pointure (le pied gonfle : prévoyez un peu de marge) et testez des chaussures neuves sur de courtes sorties.', 'Appliquez un peu de lubrifiant sur les zones de frottement avant les longues sorties.', 'Gardez les pieds secs et changez de chaussettes si elles sont mouillées.', 'Évitez de percer l’ampoule : la peau protège la plaie. Couvrez-la d’un pansement.'],
        see: 'Consultez si la zone devient très rouge, chaude, douloureuse, avec du pus ou de la fièvre, surtout en cas de diabète.' }
    ],
    blocks: [
      { h: 'Les plus fréquents', items: [
        'Périostite (douleur le long de l’intérieur du tibia) : souvent liée à une reprise trop rapide ou à un terrain dur. Réduisez le volume, évitez la descente et le bitume, renforcez les mollets.',
        'Genou du coureur (douleur autour de la rotule) : souvent liée à la faiblesse des fessiers et des cuisses. Réduisez les descentes, travaillez les fessiers.',
        'Tendon d’Achille (raideur et douleur au talon, surtout le matin) : réduisez la charge, évitez les séances de côtes et de vitesse, consultez si cela persiste.',
        'Fasciite plantaire (douleur sous le talon au lever) : mollets souples, chaussures confortables, progression douce.',
        'Ampoules : chaussettes techniques sans coutures, bonne pointure, un peu de lubrifiant sur les zones de frottement.' ] },
      { h: 'Les bons réflexes', items: [
        'Augmentez le volume de 10 % maximum par semaine.',
        'Variez les surfaces et alternez deux paires de chaussures.',
        'Ajoutez du renforcement deux fois par semaine.',
        'Dormez : le sommeil est le premier outil de récupération.' ] },
      { h: 'Quand consulter', items: [
        'Une douleur qui modifie votre foulée ou vous fait boiter.',
        'Une douleur qui persiste plus de 1 à 2 semaines malgré le repos relatif.',
        'Un gonflement, une douleur la nuit, une douleur à un point précis de l’os.',
        'Une douleur dans la poitrine, un essoufflement anormal ou un malaise : arrêtez-vous et consultez sans attendre.' ] }
    ],
    warn: 'Ces informations sont éducatives et ne constituent pas un diagnostic. En cas de doute, consultez un médecin ou un kinésithérapeute.'
  }
];

/* ---------- Équipement ---------- */
window.NOMA_SHOE = {
  questions: [
    { id: 'surface', q: 'Où courez-vous le plus souvent ?', a: [
      ['road', 'Sur route, trottoir ou piste'],
      ['mixed', 'Un peu de tout (route, chemins, parc)'],
      ['trail', 'Surtout sur chemins, sentiers ou en pleine nature'] ] },
    { id: 'goal', q: 'Quel est votre objectif principal ?', a: [
      ['easy', 'Courir régulièrement, sans me poser de questions'],
      ['long', 'Rouler de longues distances confortablement'],
      ['fast', 'Aller plus vite et faire des courses'] ] },
    { id: 'volume', q: 'Combien courez-vous par semaine ?', a: [
      ['low', 'Moins de 15 km'],
      ['mid', '15 à 40 km'],
      ['high', 'Plus de 40 km'] ] },
    { id: 'feel', q: 'Quelle sensation préférez-vous au sol ?', a: [
      ['soft', 'Très amorti, doux'],
      ['balanced', 'Équilibré'],
      ['firm', 'Ferme et réactif'] ] }
  ],
  results: {
    daily: { t: 'Chaussure d’entraînement polyvalente', d: 'Amorti modéré, semelle durable, confort immédiat : la paire de base pour 80 % de vos sorties.', crit: ['Amorti : moyen', 'Drop : 6 à 10 mm', 'Poids : 250 à 300 g environ', 'Usage : footing, sorties régulières'] },
    cushion: { t: 'Chaussure très amortie', d: 'Beaucoup de matière sous le pied pour absorber les impacts et rester confortable longtemps.', crit: ['Amorti : maximal', 'Drop : 6 à 10 mm', 'Poids : plus élevé', 'Usage : longues sorties, gros volume, récupération'] },
    fast: { t: 'Chaussure légère et réactive', d: 'Plus légère et plus dynamique, pour les séances rapides et les courses. Moins durable : à garder pour les jours de qualité.', crit: ['Amorti : léger à moyen', 'Drop : 4 à 8 mm', 'Poids : moins de 230 g', 'Usage : fractionné, tempo, course'] },
    trail: { t: 'Chaussure de trail', d: 'Crampons marqués pour l’accroche, protection des orteils et de la semelle contre les cailloux.', crit: ['Accroche : crampons de 3 à 5 mm', 'Protection : pare-pierre / bout renforcé', 'Tige : solide et respirante', 'Usage : chemins, sentiers, terrain irrégulier'] }
  },
  tips: [
    'Essayez vos chaussures en fin de journée, quand les pieds sont légèrement gonflés, avec vos chaussettes de course.',
    'Prenez 0,5 à 1 cm de marge devant les orteils : les pieds gonflent pendant l’effort.',
    'Le critère numéro 1 est le confort au premier essai. Aucun modèle n’est « le meilleur » pour tout le monde.',
    'La durée de vie est d’environ 600 à 800 km selon le poids, le terrain et la mousse. Une usure irrégulière ou des douleurs nouvelles sont des signes.',
    'Alterner deux paires différentes répartit les contraintes et allonge la durée de vie des chaussures.'
  ]
};

window.NOMA_GEAR = [
  { id: 'socks', title: 'Chaussettes', ico: 'foot',
    why: 'Elles évitent ampoules et frottements : le plus petit équipement avec le plus gros effet sur le confort.',
    pick: ['Matière technique (polyester, polyamide, laine mérinos fine)', 'Coutures plates ou absence de couture aux orteils', 'Maintien à la voûte plantaire', 'Hauteur adaptée à la chaussure et à la météo'],
    avoid: 'Le coton pur : il garde l’humidité et favorise les ampoules.' },
  { id: 'tee', title: 'T-shirt et haut', ico: 'shirt',
    why: 'Il évacue la transpiration et limite les frottements sur de longues sorties.',
    pick: ['Matière technique respirante ou mérinos léger', 'Coutures plates, étiquettes imprimées', 'Coupe près du corps sans serrer, bras libres', 'Couleur claire en été, éléments réfléchissants le soir'],
    avoid: 'Le coton épais : il devient lourd, froid et irritant quand il est mouillé.' },
  { id: 'short', title: 'Short', ico: 'short',
    why: 'Il doit se faire oublier : pas de frottement entre les cuisses ni de ceinture qui glisse.',
    pick: ['Slip intégré ou short de compression par-dessous', 'Poche zippée pour clé ou téléphone', 'Longueur adaptée : court pour la vitesse, mi-long pour le confort', 'Taille élastique sans pression'],
    avoid: 'Un short de sport en coton ou un short trop large qui bat sur les cuisses.' },
  { id: 'legging', title: 'Legging et collant', ico: 'legging',
    why: 'Utile dès que la température baisse ou pour le maintien musculaire sur longue distance.',
    pick: ['Taille haute, ceinture plate qui ne roule pas', 'Compression légère à modérée, confortable', 'Poche pour téléphone (taille ou mollet)', 'Version thermique en hiver, légère en mi-saison', 'Opacité vérifiée (flexions, lumière)'],
    avoid: 'Un legging trop fin ou trop serré qui gêne la respiration ou les mouvements.' },
  { id: 'bra', title: 'Soutien-gorge de sport', ico: 'support',
    why: 'Un bon maintien réduit l’inconfort et la fatigue ; le choix dépend du bonnet et de l’intensité.',
    pick: ['Maintien élevé pour la course à pied', 'Tour de poitrine et bonnet essayés, pas seulement la taille S, M ou L', 'Bretelles réglables, coutures plates', 'Test : sautiller sur place pour vérifier le maintien'],
    avoid: 'Un modèle prévu pour le yoga ou le fitness léger : l’impact de la course demande plus.' },
  { id: 'jacket', title: 'Veste coupe-vent ou de pluie', ico: 'jacket',
    why: 'Elle protège du vent et de la pluie sans transformer le corps en sauna.',
    pick: ['Très légère, qui se range dans une poche', 'Respirante, aérations dans le dos', 'Capuche ajustable, bandes réfléchissantes', 'Longueur couvrant les reins'],
    avoid: 'Un imperméable en plastique non respirant : la transpiration reste dedans.' },
  { id: 'cap', title: 'Casquette, bandeau, gants', ico: 'cap',
    why: 'La tête et les mains régulent beaucoup la température : de petits accessoires, un grand confort.',
    pick: ['Casquette ou visière en été, anti-UV', 'Bandeau ou bonnet fin quand il fait froid', 'Gants légers à partir de 8 °C environ'],
    avoid: 'Un bonnet épais par temps doux : la chaleur s’accumule vite.' },
  { id: 'watch', title: 'Montre et capteurs', ico: 'watch',
    why: 'Pour suivre distance, allure et fréquence cardiaque. Utile mais jamais indispensable.',
    pick: ['GPS fiable et batterie suffisante pour vos sorties longues', 'Écran lisible en plein soleil', 'Ceinture cardio si vous souhaitez une FC précise', 'Possibilité d’exporter ses données'],
    avoid: 'Acheter pour les fonctions avant d’avoir couru régulièrement : le RPE et un simple chronomètre suffisent au début.' },
  { id: 'safety', title: 'Visibilité et sécurité', ico: 'light',
    why: 'Courir tôt le matin ou le soir est agréable, mais il faut être vu.',
    pick: ['Bandes réfléchissantes, vêtements clairs ou fluo', 'Lampe frontale ou lampe de poitrine si l’éclairage est faible', 'Pièce d’identité ou bracelet avec contact d’urgence', 'Téléphone chargé et partage de trajet avec un proche'],
    avoid: 'Courir avec deux écouteurs à fort volume sur la route : gardez une oreille libre.' },
  { id: 'hydra', title: 'Ceinture ou sac d’hydratation', ico: 'bottle',
    why: 'Indispensable pour les sorties de plus d’une heure ou par forte chaleur.',
    pick: ['Flasque souple de 250 à 500 ml, ceinture ou gilet léger', 'Ne ballotte pas : testez-le à vide, puis plein', 'Poche pour gels, clé et téléphone'],
    avoid: 'Un sac à dos classique qui rebondit et frotte.' }
];

window.NOMA_DRESS = {
  title: 'Comment s’habiller selon la température',
  rule: 'Règle d’or : habillez-vous comme s’il faisait 10 °C de plus que la température réelle. Vous devez avoir un peu frais au départ.',
  rows: [
    ['Plus de 25 °C', 'T-shirt léger ou débardeur, short', 'Casquette, lunettes, eau. Courez tôt ou tard.'],
    ['15 à 25 °C', 'T-shirt technique, short', 'Rien d’autre, sauf vent ou pluie.'],
    ['8 à 15 °C', 'T-shirt ou haut manches longues fin, short ou collant 3/4', 'Gants légers à partir de 8 °C, veste coupe-vent dans la poche.'],
    ['0 à 8 °C', 'Haut manches longues, collant long', 'Gants, bandeau ou bonnet, coupe-vent si vent.'],
    ['Moins de 0 °C', 'Deux couches (technique + chaude), collant thermique', 'Gants, bonnet, cache-cou ; attention à la glace.']
  ]
};

/* ---------- Quiz ---------- */
/* q: question ; a: réponses ; c: index de la bonne ; e: explication affichée après la réponse */
window.NOMA_QUIZ = [
  { id: 'q-metrics', label: 'Comprendre ses chiffres', questions: [
    { q: 'Vous courez 5 km en 30 minutes. Quelle est votre allure moyenne ?', a: ['5:00 min/km', '6:00 min/km', '7:00 min/km'], c: 1, e: '30 minutes ÷ 5 km = 6 minutes par kilomètre, soit 10 km/h.' },
    { q: 'Que signifie une allure de 5:00 par rapport à 6:00 ?', a: ['Plus lent', 'Plus rapide', 'La même vitesse'], c: 1, e: 'Plus le nombre de minutes par kilomètre est petit, plus on va vite.' },
    { q: 'Pourquoi calcule-t-on l’allure sur le temps en mouvement ?', a: ['Pour que le chiffre soit plus joli', 'Pour ne pas pénaliser un arrêt à un feu rouge', 'Parce que la montre ne mesure rien d’autre'], c: 1, e: 'Les arrêts ne reflètent pas votre forme : seul le temps passé à avancer compte dans l’allure.' },
    { q: 'Que mesure la VMA ?', a: ['La vitesse maximale en sprint', 'La vitesse à laquelle la consommation d’oxygène est maximale', 'La vitesse moyenne sur un marathon'], c: 1, e: 'La VMA est la vitesse associée à votre consommation maximale d’oxygène, tenable 5 à 6 minutes environ.' },
    { q: 'Votre FC monte à allure constante en plein été. C’est…', a: ['Un signe de contre-performance grave', 'Normal : chaleur et déshydratation font monter la FC', 'Une erreur de la montre uniquement'], c: 1, e: 'La chaleur fait grimper la FC (dérive cardiaque). Ajustez l’allure plutôt que de forcer.' }
  ]},
  { id: 'q-sessions', label: 'Les séances', questions: [
    { q: 'Quelle part de votre volume devrait être en endurance facile ?', a: ['20 %', '50 %', 'Environ 80 %'], c: 2, e: 'Environ 80 % du volume en facile : c’est ce qui construit l’endurance en limitant la fatigue.' },
    { q: 'Test de la parole : en footing d’endurance, vous devez pouvoir…', a: ['Parler en phrases complètes', 'Dire seulement un mot à la fois', 'Ne pas parler'], c: 0, e: 'Si vous ne pouvez plus parler en phrases entières, vous êtes au-dessus de l’endurance.' },
    { q: 'À quoi sert principalement la séance de tempo / seuil ?', a: ['À se reposer', 'À repousser l’allure que l’on peut tenir longtemps', 'À améliorer la souplesse'], c: 1, e: 'Le tempo travaille l’allure seuil, déterminante sur 10 km et semi-marathon.' },
    { q: 'Dans un fractionné, l’erreur la plus fréquente est…', a: ['Partir trop vite sur les premières répétitions', 'Trop récupérer', 'S’échauffer'], c: 0, e: 'Il faut tenir la même vitesse du début à la fin : la première répétition ne doit pas être la plus rapide.' },
    { q: 'La sortie de récupération doit être…', a: ['Aussi rapide que le footing habituel', 'Plus lente que le footing habituel', 'Remplacée par un test de VMA'], c: 1, e: 'Plus lent est mieux : l’objectif est de relancer les jambes sans fatigue supplémentaire.' }
  ]},
  { id: 'q-load', label: 'Charge et récupération', questions: [
    { q: 'De combien augmenter son volume d’une semaine à l’autre, au maximum ?', a: ['Environ 10 %', '50 %', 'Doubler pour progresser vite'], c: 0, e: 'Une augmentation d’environ 10 % laisse au corps le temps de s’adapter et limite le risque de blessure.' },
    { q: 'Quand le corps progresse-t-il ?', a: ['Pendant la séance', 'Pendant la récupération', 'Uniquement les jours de compétition'], c: 1, e: 'La séance est le stimulus ; l’adaptation se produit pendant le repos (surcompensation).' },
    { q: 'À quoi sert l’affûtage ?', a: ['À gagner du volume avant la course', 'À arriver frais en réduisant le volume avant l’objectif', 'À tester une nouvelle paire de chaussures'], c: 1, e: 'On réduit le volume de 30 à 50 % dans les 7 à 14 jours avant, en gardant un peu d’intensité.' },
    { q: 'Vous ressentez une douleur qui vous fait boiter. Que faites-vous ?', a: ['Courir pour « la chasser »', 'Arrêter, lever le pied et consulter si cela persiste', 'Augmenter la distance'], c: 1, e: 'Une douleur qui modifie la foulée n’est pas une courbature : on lève le pied et on consulte si elle persiste.' }
  ]},
  { id: 'q-gear', label: 'Équipement', questions: [
    { q: 'Le premier critère pour choisir ses chaussures est…', a: ['La marque la plus connue', 'Le confort au premier essai', 'Le prix le plus élevé'], c: 1, e: 'Le confort immédiat est le meilleur indicateur : aucun modèle n’est le meilleur pour tout le monde.' },
    { q: 'Quelle marge prévoir devant les orteils ?', a: ['Aucune', '0,5 à 1 cm', '3 cm'], c: 1, e: 'Les pieds gonflent pendant l’effort : une petite marge évite les ongles noirs et les ampoules.' },
    { q: 'Quelle matière éviter pour les chaussettes de course ?', a: ['Le coton pur', 'La laine mérinos fine', 'Les fibres techniques'], c: 0, e: 'Le coton garde l’humidité, ce qui favorise les ampoules.' },
    { q: 'Il fait 15 °C. Comment vous habillez-vous ?', a: ['Comme s’il faisait 25 °C', 'Comme s’il faisait 5 °C', 'Avec une doudoune'], c: 0, e: 'Règle d’or : s’habiller comme s’il faisait 10 °C de plus. Vous devez avoir un peu frais au départ.' },
    { q: 'Au bout de combien de kilomètres changer ses chaussures, environ ?', a: ['100 à 200 km', '600 à 800 km', '3 000 km'], c: 1, e: 'La mousse perd de ses qualités autour de 600 à 800 km selon le poids, le terrain et le modèle.' }
  ]}
];
