/* NOMA Training — cartes à faire défiler (une photo par élément).
   Photo attendue : img/<id>.jpg (voir img/README.md). Sans photo, la carte s'affiche sans image. */
window.NOMA_MEDIA = {
  nutrition: [
    { h: 'Choisir ses glucides', en: 'Choosing your carbs', cards: [
      { id: 'riz', t: 'Riz', d: 'Digeste et neutre : la base du repas d’avant sortie.', en: ['Rice', 'Easy to digest and neutral: the base of a pre-run meal.'] },
      { id: 'pates', t: 'Pâtes', d: 'Un classique, à manger 2 à 3 heures avant une séance importante.', en: ['Pasta', 'A classic, eaten 2 to 3 hours before an important session.'] },
      { id: 'pain', t: 'Pain', d: 'Simple et rapide. Préférez-le peu riche en fibres si vous digérez mal.', en: ['Bread', 'Simple and quick. Choose a low-fibre one if you digest poorly.'] },
      { id: 'flocons', t: 'Flocons d’avoine', d: 'Une énergie durable pour un petit-déjeuner avant la sortie.', en: ['Oats', 'Lasting energy for a breakfast before the run.'] }
    ] },
    { h: 'Pendant et après la sortie', en: 'During and after the run', cards: [
      { id: 'banane', t: 'Banane', d: 'Facile à digérer : une collation pratique 30 à 60 minutes avant.', en: ['Banana', 'Easy to digest: a handy snack 30 to 60 minutes before.'] },
      { id: 'eau', t: 'Eau', d: 'Elle suffit sous une heure. Buvez par petites gorgées, selon la soif.', en: ['Water', 'Enough under an hour. Drink small sips, according to thirst.'] },
      { id: 'fruitsecs', t: 'Fruits secs', d: 'Des glucides rapides, faciles à emporter pendant une longue sortie.', en: ['Dried fruit', 'Quick carbs, easy to carry on a long run.'] },
      { id: 'yaourt', t: 'Yaourt et fruits', d: 'Après la sortie : des glucides et des protéines.', en: ['Yoghurt and fruit', 'After the run: carbs and protein.'] },
      { id: 'oeufs', t: 'Œufs', d: 'Une bonne source de protéines pour la récupération.', en: ['Eggs', 'A good source of protein for recovery.'] },
      { id: 'lentilles', t: 'Lentilles et légumineuses', d: 'Glucides et protéines végétales, avec du riz pour un repas complet.', en: ['Lentils and pulses', 'Plant carbs and protein; add rice for a full meal.'] }
    ] }
  ],
  warmup: [
    { h: 'Les mouvements, un par un', en: 'The movements, one by one', cards: [
      { id: 'chevilles', t: 'Rotations de chevilles', d: '10 de chaque côté, pour réveiller l’articulation.', en: ['Ankle circles', '10 each side, to wake up the joint.'] },
      { id: 'fentes-marchees', t: 'Fentes marchées', d: '8 par jambe, le buste droit.', en: ['Walking lunges', '8 per leg, chest upright.'] },
      { id: 'montees-genoux', t: 'Montées de genoux', d: '2 fois 15 secondes, sans forcer.', en: ['High knees', '2 × 15 seconds, without forcing.'] },
      { id: 'lignes-droites', t: 'Lignes droites progressives', d: '3 accélérations de 15 secondes, de plus en plus vives.', en: ['Progressive strides', '3 accelerations of 15 seconds, building up.'] },
      { id: 'mollets-marche', t: 'Mollets sur marche', d: 'Descente lente, 2 fois 12, un jour de repos.', en: ['Calf raises on a step', 'Slow lowering, 2 × 12, on a rest day.'] }
    ] }
  ],
  strength: [
    { h: 'Les exercices du circuit', en: 'The circuit exercises', cards: [
      { id: 'squat', t: 'Squats', d: 'Dos droit, genoux dans l’axe des pieds.', en: ['Squats', 'Straight back, knees in line with the feet.'] },
      { id: 'fente', t: 'Fentes', d: 'Marchées ou en arrière, mouvement lent et contrôlé.', en: ['Lunges', 'Walking or reverse, slow and controlled.'] },
      { id: 'pont-fessier', t: 'Pont fessier', d: 'Sur deux jambes, puis sur une jambe.', en: ['Glute bridge', 'On two legs, then on one.'] },
      { id: 'planche', t: 'Planche', d: 'Sur les avant-bras, bassin aligné.', en: ['Plank', 'On the forearms, hips in line.'] },
      { id: 'planche-laterale', t: 'Planche latérale', d: '20 à 30 secondes de chaque côté.', en: ['Side plank', '20 to 30 seconds each side.'] },
      { id: 'step-up', t: 'Montée sur marche', d: '10 par jambe, sans pousser avec l’autre pied.', en: ['Step-ups', '10 per leg, without pushing off the other foot.'] }
    ] }
  ],
  heat: [
    { h: 'Les bons réflexes', en: 'Good habits', cards: [
      { id: 'tot-matin', t: 'Courir tôt', d: 'Le matin ou le soir, à l’ombre si possible.', en: ['Run early', 'In the morning or evening, in the shade if possible.'] },
      { id: 'boire', t: 'Boire régulièrement', d: 'Par petites gorgées. Prévoyez de l’eau ou des fontaines.', en: ['Drink regularly', 'In small sips. Plan for water or fountains.'] },
      { id: 'casquette', t: 'Casquette et vêtements clairs', d: 'Légers et respirants, jamais en coton.', en: ['Cap and light clothes', 'Light and breathable, never cotton.'] },
      { id: 'creme-solaire', t: 'Crème solaire', d: 'Appliquez-la avant de sortir, même par temps voilé.', en: ['Sunscreen', 'Apply it before heading out, even when hazy.'] }
    ] }
  ]
};

/* Chaussures : 4 profils en langage simple (aucune marque). */
window.NOMA_SHOE_PLAIN = {
  fr: {
    daily: { t: 'La polyvalente', why: 'Une paire de base qui fait bien presque tout : footing, sorties régulières, route ou parc.', plain: ['Confortable dès la première sortie', 'Solide : elle dure longtemps', 'Un bon choix quand on démarre'] },
    cushion: { t: 'La très confortable', why: 'Beaucoup de matière sous le pied : le sol paraît plus doux, surtout sur les sorties longues.', plain: ['Très douce sous le pied', 'Agréable sur les longues sorties', 'Un peu plus lourde, mais rassurante'] },
    fast: { t: 'La légère et vive', why: 'Plus légère et plus dynamique, pour les jours où vous voulez aller plus vite ou faire une course.', plain: ['Légère, on la sent à peine', 'Donne envie d’accélérer', 'À réserver aux séances rapides : elle s’use plus vite'] },
    trail: { t: 'La chaussure de sentier', why: 'Une semelle qui accroche sur la terre, la boue et les cailloux, avec une protection pour les pieds.', plain: ['Accroche bien sur terrain glissant', 'Protège les orteils des cailloux', 'Trop rigide pour la route : à éviter en ville'] }
  },
  en: {
    daily: { t: 'The all-rounder', why: 'A base pair that does almost everything well: easy runs, regular outings, road or park.', plain: ['Comfortable from the very first run', 'Hard-wearing: it lasts a long time', 'A good choice when you are starting'] },
    cushion: { t: 'The very comfortable one', why: 'Plenty of material under the foot: the ground feels softer, especially on long runs.', plain: ['Very soft underfoot', 'Pleasant on long runs', 'A bit heavier, but reassuring'] },
    fast: { t: 'The light and lively one', why: 'Lighter and more responsive, for days when you want to go faster or race.', plain: ['Light, you barely feel it', 'Makes you want to speed up', 'Keep it for fast sessions: it wears out sooner'] },
    trail: { t: 'The trail shoe', why: 'A sole that grips on earth, mud and stones, with protection for the foot.', plain: ['Grips well on slippery ground', 'Protects the toes from stones', 'Too stiff for the road: avoid it in town'] }
  }
};
