/* NOMA Training — English text for content.js. Merged over the French objects by id (see app.js, applyLocale).
   Educational content: does not replace medical advice or professional guidance. */

window.NOMA_EN = window.NOMA_EN || {};

window.NOMA_EN.paths = {
  start: { title: 'I’m starting out', sub: 'Run 30 minutes without stopping', steps: [
    'Pace: the word everyone uses', 'RPE: gauging effort without a watch', 'The endurance easy run, your base session',
    '5 km plan in 8 weeks', 'Choosing your shoes', '5-minute warm-up'] },
  ten: { title: 'My first 10 km', sub: 'Go from 5 to 10 km with confidence', steps: [
    'Volume and progression: the 10% rule', 'Long run and tempo: what are they for?', '10 km plan in 8 weeks',
    'Nutrition and hydration', 'Taper: arriving fresh on race day', 'Predicting your race time'] },
  numbers: { title: 'Understanding my numbers', sub: 'Read your watch without getting lost', steps: [
    'Elapsed time or moving time?', 'Heart rate and zones', 'MAS, threshold, VO2max: the runner’s engine',
    'Calculating your MAS and paces', 'Quiz: test what you’ve learned'] }
};

window.NOMA_EN.plans = {
  p5: { label: '5 km', title: '5 km plan — from walking to running', perWeek: '3 runs',
    prereq: 'None: you just need to be able to walk for 30 minutes.',
    goal: 'Run 30 minutes without stopping, or cover 5 km, at your own pace.',
    note: 'Leave rest days between runs. If a week is too hard, repeat it: there is no deadline.',
    rows: [
      ['1', '8 × (1 min run / 2 min walk)', 'Same', 'Same', 'Very slow running: you should be able to talk.'],
      ['2', '8 × (2 min / 2 min)', 'Same', 'Same', ''],
      ['3', '6 × (3 min / 2 min)', 'Same', 'Same', ''],
      ['4', '5 × (5 min / 2 min)', 'Same', 'Same', ''],
      ['5', '3 × (8 min / 2 min)', 'Same', '2 × (12 min / 3 min)', ''],
      ['6', '2 × (12 min / 2 min)', '15 min continuous + 5 min walk', '20 min continuous', 'First run without a break.'],
      ['7', '20 min continuous', '25 min continuous', '25 min continuous', ''],
      ['8', '25 min continuous', '20 min easy', '30 min or 5 km', 'Your goal. Well done.']
    ] },
  p10: { label: '10 km', title: '10 km plan — in 8 weeks', perWeek: '4 runs',
    prereq: 'Run 5 km (or 30 minutes) without stopping, 2 to 3 times a week.',
    goal: 'Run 10 km at a steady pace.',
    note: 'Easy endurance runs (able to talk). Quality = one type only per week. Week 4: lighter to absorb the work.',
    rows: [
      ['1', 'Easy run 30 min', 'Fartlek 30 min', 'Easy run 30 min', 'Long run 6 km'],
      ['2', 'Easy run 35 min', 'Tempo: 10 min at threshold pace', 'Easy run 30 min', 'Long run 7 km'],
      ['3', 'Easy run 35 min', 'Intervals: 6 × 400 m (90 s recovery)', 'Easy run 35 min', 'Long run 8 km'],
      ['4', 'Easy run 30 min', 'Fartlek 30 min', 'Easy run 25 min', 'Long run 6 km (light week)'],
      ['5', 'Easy run 40 min', 'Tempo: 2 × 10 min (3 min recovery)', 'Easy run 35 min', 'Long run 9 km'],
      ['6', 'Easy run 40 min', 'Intervals: 5 × 1,000 m (2 min recovery)', 'Easy run 35 min', 'Long run 10 km'],
      ['7', 'Easy run 35 min', 'Tempo: 20 min at threshold pace', 'Easy run 30 min', 'Long run 10 km, last part more sustained'],
      ['8', 'Easy run 30 min', 'Race pace: 3 × 1,500 m', 'Easy run 20 min + strides', 'Race: 10 km']
    ] },
  p21: { label: 'Half marathon', title: 'Half-marathon plan — in 10 weeks', perWeek: '4 runs',
    prereq: 'Run 10 km comfortably, 3 times a week for at least 6 weeks.',
    goal: 'Finish 21.1 km at a pace you control.',
    note: 'The long run is the key session. Weeks 4 and 8 lighter. Week 10: taper.',
    rows: [
      ['1', 'Easy run 40 min', 'Fartlek 40 min', 'Easy run 35 min', 'Long run 11 km'],
      ['2', 'Easy run 40 min', 'Tempo: 15 min at threshold pace', 'Easy run 35 min', 'Long run 12 km'],
      ['3', 'Easy run 45 min', 'Intervals: 6 × 1,000 m', 'Easy run 35 min', 'Long run 14 km'],
      ['4', 'Easy run 35 min', 'Fartlek 35 min', 'Easy run 30 min', 'Long run 10 km (light week)'],
      ['5', 'Easy run 45 min', 'Tempo: 2 × 12 min', 'Easy run 40 min', 'Long run 15 km'],
      ['6', 'Easy run 45 min', 'Intervals: 5 × 1,500 m', 'Easy run 40 min', 'Long run 16 km'],
      ['7', 'Easy run 45 min', 'Tempo: 25 min', 'Easy run 40 min', 'Long run 18 km'],
      ['8', 'Easy run 35 min', 'Fartlek 35 min', 'Easy run 30 min', 'Long run 12 km (light week)'],
      ['9', 'Easy run 40 min', 'Race pace: 3 × 3 km', 'Easy run 35 min', 'Long run 19 km'],
      ['10', 'Easy run 30 min', 'Race pace: 3 × 1,000 m', 'Easy run 20 min + strides', 'Race: 21.1 km']
    ] }
};

window.NOMA_EN.body = {
  'first-steps': { label: 'First steps', title: 'First steps: your first two weeks',
    intro: 'To start running you don’t need to be fit: you need to go slower than you think. Here are two concrete weeks, no stopwatch.',
    blocks: [
      { h: 'Before the first run', items: [
        'Comfortable shoes are enough. You don’t need a technical model to start.',
        'Block 3 slots of 30 minutes in your diary, with a rest day between each.',
        'Pick a flat, lit route you know: you won’t have to think.',
        'The talk test: if you can’t say a whole sentence, slow down or walk.' ] },
      { h: 'Week 1: walk and run', items: [
        '5 minutes of brisk walking to warm up.',
        '6 times: 1 minute of very slow running, then 2 minutes of walking.',
        '5 minutes of walking to finish. Total: about 30 minutes.',
        'Three runs, for example Monday, Wednesday and Saturday.' ] },
      { h: 'Week 2: a bit more running', items: [
        '5 minutes of brisk walking.',
        '8 times: 1 minute 30 of running, then 1 minute 30 of walking.',
        '5 minutes of walking to finish.',
        'If week 1 felt hard, repeat it: nobody is timing you.' ] },
      { h: 'The mistakes we all make', items: [
        'Starting too fast: after 3 minutes you are out of breath and think you’re not made for this.',
        'Running every day to “catch up”. Muscles and tendons adapt while you rest.',
        'Comparing yourself to someone who has run for years.',
        'Watching the pace. At the start, only effort matters.' ] },
      { h: 'What is normal, what is not', items: [
        'Normal: being out of breath, heavy legs, soreness for 24 to 48 hours.',
        'Watch out: a localised pain that comes back every run. Walk, rest for a few days.',
        'Stop and see someone: sharp pain, chest pain, dizziness, feeling faint.' ] }
    ],
    warn: 'If you have been inactive for a long time, are over 40, or have any doubt about your health, get medical advice before starting.' },
  restart: { label: 'Restarting after a break', title: 'Restarting after a break',
    intro: 'Breathing and muscles come back faster than tendons. The restart depends on the length of the break, not on what you used to run.',
    blocks: [
      { h: 'According to the length of the break (guidelines)', items: [
        'Less than 2 weeks: restart at about 80% of your usual volume, no intervals.',
        '2 to 4 weeks: 60 to 70% of the volume, easy runs only.',
        '1 to 3 months: restart like week 3 of a beginner plan, alternating walking and running.',
        'More than 3 months: treat yourself as a beginner and follow “First steps”.' ] },
      { h: 'The first week', items: [
        'Three easy runs, never two days in a row.',
        'No intervals, no hills, no long run.',
        'Finish each run wanting to do another one. That is the right dose.' ] },
      { h: 'The next four weeks', items: [
        'Increase volume by 10% at most from one week to the next.',
        'Bring back the long run first, and only then the fast session.',
        'After 4 weeks, plan a lighter week.' ] },
      { h: 'After an injury or an illness', items: [
        'Restart only with the agreement of a doctor or physio, especially after pain or a fever.',
        'Begin with walking, then alternate walking and running.',
        'Pain that appears during the run or grows the next day: stop and see someone.' ] },
      { h: 'Signs that you should slow down', items: [
        'The earlier pain comes back.',
        'Unusual tiredness or disturbed sleep.',
        'A resting heart rate higher than usual for several mornings.' ] }
    ],
    warn: 'These guidelines are general. After a long break, an accident or an illness, the advice of a health professional comes before any rule.' },
  warmup: { label: 'Warm-up and mobility', title: 'Warm-up and mobility',
    intro: 'Five to ten minutes are enough to prepare the joints, gently raise body temperature and make the first kilometres more pleasant.',
    blocks: [
      { h: 'Before the run (5 to 8 min, dynamic)', items: [
        'Brisk walk or very slow jog: 3 minutes.',
        'Ankle rotations and hip circles: 10 each side.',
        'Walking lunges: 8 per leg.',
        'High knees and butt kicks: 2 × 15 seconds.',
        '3 progressive strides of 15 seconds.' ] },
      { h: 'After the run (5 min)', items: [
        'Cool-down walk: 3 to 5 minutes.',
        'Gentle stretching of calves, quadriceps and glutes: 20 to 30 seconds, pain-free.' ] },
      { h: 'On rest days (10 min)', items: [
        'Hip mobility: circles, low lunges, the “90/90” position.',
        'Calves on a step: slow lowering, 2 × 12.',
        'Deep breathing and a relaxed walk.' ] }
    ],
    warn: 'Avoid long static stretching before a demanding session: it does not prepare you better and can reduce power in the moment.' },
  strength: { label: 'Strength', title: 'Strength for runners',
    intro: 'Fifteen minutes, twice a week, no equipment. Stronger muscles steady the stride, improve running economy and help absorb volume.',
    blocks: [
      { h: 'The circuit (2 to 3 rounds, 30 to 40 s per exercise, 20 s rest)', items: [
        'Squats: straight back, knees in line with the feet.',
        'Walking lunges or reverse lunges.',
        'Glute bridge (2 legs, then 1 leg).',
        'Calf raises, ideally on a step.',
        'Forearm plank, hips aligned.',
        'Side plank: 20 to 30 s each side.',
        'Bird-dog: opposite arm and leg, without arching the back.',
        'Step-ups: 10 per leg.' ] },
      { h: 'How to progress', items: [
        'Quality first: slow, controlled movement.',
        'Add one repetition or 5 seconds per week, no more.',
        'Place it after an easy run, never the day before a key session.' ] }
    ],
    warn: 'If an exercise triggers sharp pain (not muscle burn), stop it and ask a professional for advice.' },
  nutrition: { label: 'Nutrition and hydration', title: 'Nutrition and hydration',
    intro: 'General guidelines for running with energy. Every body is different: test in training, never for the first time on race day.',
    blocks: [
      { h: 'Before', items: [
        '2 to 3 hours before an important session: a meal rich in carbohydrates (rice, pasta, bread, oats), low in fat and fibre.',
        '30 to 60 minutes before: a small, easily digested snack (banana, apple sauce, cereal bar) if you need it.' ] },
      { h: 'During', items: [
        'Run under 60 minutes: water is enough.',
        'Run over 60 to 75 minutes: aim for 30 to 60 g of carbohydrates per hour (drink, gel, dried fruit) and drink regularly.',
        'Drink in small sips, according to thirst; do not force large amounts.' ] },
      { h: 'After', items: [
        'Within 1 to 2 hours: carbohydrates + protein (yoghurt and fruit, eggs and bread, rice and chicken or legumes).',
        'Rehydrate until your urine is clear again.' ] }
    ],
    warn: 'These guidelines are informational. For a special diet, an illness, a pregnancy or a weight goal, talk to a doctor or a dietitian.' },
  heat: { label: 'Running in the heat', title: 'Running in Mediterranean heat',
    intro: 'In summer, heat and humidity turn an easy run into a hard effort. A few adjustments let you keep running safely.',
    blocks: [
      { h: 'Adapt your run', items: [
        'Run early in the morning or after sunset, in the shade if possible.',
        'Slow down: in strong heat, 15 to 30 seconds more per kilometre is normal.',
        'Shorten the run or go by perceived effort rather than pace.',
        'Choose a route with water fountains, or carry water.' ] },
      { h: 'Gear up', items: [
        'Light-coloured, light, breathable clothing; cap or visor.',
        'Sunscreen, sunglasses.',
        'Cotton holds sweat: prefer technical fabrics.' ] },
      { h: 'Acclimatise', items: [
        'It takes about 10 to 14 days for the body to adapt.',
        'First reduce volume and intensity, then build back up gradually.' ] },
      { h: 'Warning signs: stop', items: [
        'Dizziness, nausea, headache, chills despite the heat, severe cramps.',
        'Stop, get into the shade, drink and cool down.',
        'Confusion, feeling faint, no sweating: call emergency services.' ] }
    ],
    warn: 'In a heatwave, with a fever or unusual tiredness, it is reasonable not to run that day.' },
  injury: { label: 'Preventing injuries', title: 'Preventing and recognising injuries',
    intro: 'Most runners’ pains come from raising the load too fast. Recognising them early often lets you sort them out simply.',
    sheets: [
      { what: 'A diffuse pain along the inside of the shin, caused by repeated overload of the bone and the muscles attached to it.',
        signs: ['Pain over several centimetres along the shin.', 'It appears at the start of the run, eases while running, then comes back afterwards.', 'The shin is tender when you press on it.'],
        todo: ['Reduce volume and replace some runs with walking, cycling or swimming.', 'Run on soft ground (dirt, grass) and avoid tarmac and downhills.', 'Strengthen the calves: calf raises, 2 × 12, slowly.', 'Restart gradually, adding 10% of volume a week at most.', 'Check how worn your shoes are.'],
        see: 'See someone if the pain is concentrated on one precise point of the bone, wakes you at night or lasts more than 2 weeks: a stress fracture must be ruled out.' },
      { what: 'A pain around or behind the kneecap, very common in runners. It often comes from a lack of strength in the glutes and thighs.',
        signs: ['Pain at the front of the knee, especially downhill, on stairs or after sitting for a long time.', 'Sometimes a cracking feeling, without major swelling.', 'The pain increases with distance.'],
        todo: ['Reduce downhills and the length of runs until the pain goes away.', 'Strengthen glutes and thighs: glute bridge, slow squats, step-ups.', 'Shorten your stride and raise your cadence a little if you run with long strides.', 'Apply cold for 10 minutes after the run if the knee is sore.', 'Keep comfortable shoes that are not too worn.'],
        see: 'See someone if the knee swells, locks, gives way under your weight or if the pain lasts more than 2 weeks.' },
      { what: 'An irritation of the tendon that links the calf to the heel, caused by a load that is too high or increased too fast, especially after hill or speed sessions.',
        signs: ['Stiffness and pain just above the heel, especially in the morning or after sitting.', 'The pain eases during the warm-up, then returns after the run.', 'The tendon is thickened or tender when pinched.'],
        todo: ['Reduce the load: less speed and hills, shorter runs on flat ground.', 'Do slow calf raises (lowering over 3 seconds), 3 × 12, every other day, without sharp pain.', 'Gently loosen the calves.', 'Avoid changing shoes abruptly and walking barefoot for long on hard floors.', 'Restart in steps, with no lasting pain the next day.'],
        see: 'Stop and see someone without delay if the pain is sudden with a snapping feeling. Otherwise, see someone if the tendon does not improve within 2 weeks.' },
      { what: 'An inflammation of the band of tissue that supports the arch under the foot, where it attaches to the heel.',
        signs: ['Pain under the heel on the first steps in the morning or after sitting.', 'It eases after a few minutes of walking, then may return at the end of the day.', 'The underside of the heel is tender when pressed.'],
        todo: ['Reduce volume and favour soft surfaces for a few weeks.', 'Loosen the calves and the arch: calf stretch against a wall, roll a ball under the foot for 2 to 3 minutes.', 'Wear comfortable, cushioned shoes, even at home.', 'Avoid walking barefoot for long.', 'Restart in steps.'],
        see: 'See someone if the pain lasts more than 2 to 3 weeks, wakes you at night or if the foot swells.' },
      { what: 'A pocket of fluid that forms under the skin because of repeated friction, moisture and heat.',
        signs: ['A red, hot, burning area on the heel, toes or edge of the foot.', 'Raised skin with clear fluid.', 'Discomfort that increases with distance.'],
        todo: ['As soon as you feel a hot spot, stop and protect the area with a plaster before the skin lifts.', 'Wear seamless technical socks, never cotton.', 'Choose the right size (feet swell: allow a little room) and test new shoes on short runs.', 'Apply a little lubricant to friction areas before long runs.', 'Keep your feet dry and change socks if they are wet.', 'Avoid popping a blister: the skin protects the wound. Cover it with a plaster.'],
        see: 'See someone if the area becomes very red, hot, painful, with pus or a fever, especially if you have diabetes.' }
    ],
    blocks: [
      { h: 'The most common', items: [
        'Shin splints (pain along the inside of the shin): often linked to restarting too fast or hard ground. Reduce volume, avoid downhill and tarmac, strengthen the calves.',
        'Runner’s knee (pain around the kneecap): often linked to weak glutes and thighs. Reduce downhills, work the glutes.',
        'Achilles tendon (stiffness and pain at the heel, especially in the morning): reduce the load, avoid hill and speed sessions, see someone if it persists.',
        'Plantar fasciitis (pain under the heel on getting up): supple calves, comfortable shoes, gentle progression.',
        'Blisters: seamless technical socks, the right size, a little lubricant on friction areas.' ] },
      { h: 'Good habits', items: [
        'Increase volume by 10% a week at most.',
        'Vary surfaces and alternate two pairs of shoes.',
        'Add strength work twice a week.',
        'Sleep: sleep is the first recovery tool.' ] },
      { h: 'When to see someone', items: [
        'Pain that changes your stride or makes you limp.',
        'Pain that persists more than 1 to 2 weeks despite relative rest.',
        'Swelling, pain at night, pain at a precise point on the bone.',
        'Chest pain, abnormal breathlessness or feeling faint: stop and get help without delay.' ] }
    ],
    warn: 'This information is educational and is not a diagnosis. If in doubt, see a doctor or a physiotherapist.' }
};

window.NOMA_EN.shoe = {
  questions: [
    { q: 'Where do you run most often?', a: ['On road, pavement or track', 'A bit of everything (road, paths, park)', 'Mostly on trails, paths or out in nature'] },
    { q: 'What is your main goal?', a: ['Run regularly, without overthinking', 'Cover long distances comfortably', 'Go faster and race'] },
    { q: 'How much do you run per week?', a: ['Less than 15 km', '15 to 40 km', 'More than 40 km'] },
    { q: 'What feel do you prefer underfoot?', a: ['Very cushioned, soft', 'Balanced', 'Firm and responsive'] }
  ],
  results: {
    daily: { t: 'Versatile training shoe', d: 'Moderate cushioning, durable outsole, immediate comfort: the base pair for 80% of your runs.', crit: ['Cushioning: medium', 'Drop: 6 to 10 mm', 'Weight: about 250 to 300 g', 'Use: easy runs, regular runs'] },
    cushion: { t: 'Highly cushioned shoe', d: 'Plenty of material under the foot to absorb impact and stay comfortable for a long time.', crit: ['Cushioning: maximal', 'Drop: 6 to 10 mm', 'Weight: higher', 'Use: long runs, high volume, recovery'] },
    fast: { t: 'Light, responsive shoe', d: 'Lighter and more dynamic, for fast sessions and races. Less durable: keep it for quality days.', crit: ['Cushioning: light to medium', 'Drop: 4 to 8 mm', 'Weight: under 230 g', 'Use: intervals, tempo, racing'] },
    trail: { t: 'Trail shoe', d: 'Pronounced lugs for grip, protection for the toes and the sole against stones.', crit: ['Grip: 3 to 5 mm lugs', 'Protection: rock plate / reinforced toe', 'Upper: sturdy and breathable', 'Use: paths, trails, uneven ground'] }
  },
  tips: [
    'Try shoes on at the end of the day, when feet are slightly swollen, with your running socks.',
    'Leave 0.5 to 1 cm of room in front of the toes: feet swell during effort.',
    'Criterion number 1 is comfort on first try. No model is “the best” for everyone.',
    'Lifespan is about 600 to 800 km depending on weight, terrain and foam. Uneven wear or new pains are signs.',
    'Alternating two different pairs spreads the stress and extends the life of the shoes.'
  ]
};

window.NOMA_EN.gear = {
  socks: { title: 'Socks',
    why: 'They prevent blisters and rubbing: the smallest piece of kit with the biggest effect on comfort.',
    pick: ['Technical fabric (polyester, polyamide, fine merino wool)', 'Flat seams or no seam at the toes', 'Arch support', 'Height suited to the shoe and the weather'],
    avoid: 'Pure cotton: it holds moisture and encourages blisters.' },
  tee: { title: 'T-shirt and top',
    why: 'It wicks away sweat and limits chafing on long runs.',
    pick: ['Breathable technical fabric or light merino', 'Flat seams, printed labels', 'Close-fitting without being tight, arms free', 'Light colour in summer, reflective elements in the evening'],
    avoid: 'Thick cotton: it becomes heavy, cold and irritating when wet.' },
  short: { title: 'Shorts',
    why: 'They should be forgotten: no rubbing between the thighs and no waistband that slips.',
    pick: ['Built-in brief or compression shorts underneath', 'Zipped pocket for key or phone', 'Suitable length: short for speed, mid-length for comfort', 'Elastic waist without pressure'],
    avoid: 'Cotton sports shorts or loose shorts that flap against the thighs.' },
  legging: { title: 'Leggings and tights',
    why: 'Useful as soon as the temperature drops, or for muscle support over long distances.',
    pick: ['High waist, flat waistband that does not roll', 'Light to moderate compression, comfortable', 'Pocket for phone (waist or calf)', 'Thermal version in winter, light in mid-season', 'Opacity checked (bending, light)'],
    avoid: 'Leggings that are too thin or too tight, restricting breathing or movement.' },
  bra: { title: 'Sports bra',
    why: 'Good support reduces discomfort and fatigue; the choice depends on cup size and intensity.',
    pick: ['High support for running', 'Band and cup tried on, not just size S, M or L', 'Adjustable straps, flat seams', 'Test: jump on the spot to check the support'],
    avoid: 'A model made for yoga or light fitness: running impact demands more.' },
  jacket: { title: 'Windproof or rain jacket',
    why: 'It protects from wind and rain without turning the body into a sauna.',
    pick: ['Very light, packs into a pocket', 'Breathable, vents in the back', 'Adjustable hood, reflective strips', 'Length covering the lower back'],
    avoid: 'A non-breathable plastic raincoat: sweat stays inside.' },
  cap: { title: 'Cap, headband, gloves',
    why: 'Head and hands regulate a lot of temperature: small accessories, big comfort.',
    pick: ['Cap or visor in summer, UV-protective', 'Headband or thin beanie when cold', 'Light gloves from about 8 °C'],
    avoid: 'A thick beanie in mild weather: heat builds up fast.' },
  watch: { title: 'Watch and sensors',
    why: 'To track distance, pace and heart rate. Useful but never essential.',
    pick: ['Reliable GPS and enough battery for your long runs', 'Screen readable in full sun', 'Chest strap if you want an accurate HR', 'Ability to export your data'],
    avoid: 'Buying for the features before having run regularly: RPE and a simple stopwatch are enough at first.' },
  safety: { title: 'Visibility and safety',
    why: 'Running early in the morning or in the evening is pleasant, but you need to be seen.',
    pick: ['Reflective strips, light or fluorescent clothing', 'Head torch or chest light if lighting is poor', 'ID or a wristband with an emergency contact', 'Charged phone and route sharing with someone close'],
    avoid: 'Running on the road with both earbuds at high volume: keep one ear free.' },
  hydra: { title: 'Hydration belt or pack',
    why: 'Essential for runs over an hour or in strong heat.',
    pick: ['Soft flask of 250 to 500 ml, belt or light vest', 'Does not bounce: test it empty, then full', 'Pocket for gels, key and phone'],
    avoid: 'A regular backpack that bounces and rubs.' }
};

window.NOMA_EN.dress = {
  title: 'How to dress for the temperature',
  rule: 'Golden rule: dress as if it were 10 °C warmer than the actual temperature. You should feel slightly cool at the start.',
  rows: [
    ['Over 25 °C', 'Light T-shirt or tank top, shorts', 'Cap, sunglasses, water. Run early or late.'],
    ['15 to 25 °C', 'Technical T-shirt, shorts', 'Nothing else, except wind or rain.'],
    ['8 to 15 °C', 'T-shirt or thin long-sleeve top, shorts or 3/4 tights', 'Light gloves from 8 °C, windproof jacket in a pocket.'],
    ['0 to 8 °C', 'Long-sleeve top, long tights', 'Gloves, headband or beanie, windproof if windy.'],
    ['Below 0 °C', 'Two layers (technical + warm), thermal tights', 'Gloves, beanie, neck warmer; watch out for ice.']
  ]
};

window.NOMA_EN.quiz = {
  'q-metrics': { label: 'Understanding my numbers', questions: [
    { q: 'You run 5 km in 30 minutes. What is your average pace?', a: ['5:00 min/km', '6:00 min/km', '7:00 min/km'], e: '30 minutes ÷ 5 km = 6 minutes per kilometre, i.e. 10 km/h.' },
    { q: 'What does a pace of 5:00 mean compared with 6:00?', a: ['Slower', 'Faster', 'The same speed'], e: 'The smaller the number of minutes per kilometre, the faster you go.' },
    { q: 'Why is pace calculated on moving time?', a: ['So the number looks nicer', 'So a stop at a red light is not penalised', 'Because the watch measures nothing else'], e: 'Stops do not reflect your fitness: only time spent moving counts in pace.' },
    { q: 'What does MAS measure?', a: ['Maximum speed in a sprint', 'The speed at which oxygen consumption is maximal', 'Average speed over a marathon'], e: 'MAS is the speed associated with your maximal oxygen consumption, holdable for about 5 to 6 minutes.' },
    { q: 'Your HR rises at a constant pace in midsummer. It is…', a: ['A sign of a serious drop in performance', 'Normal: heat and dehydration raise HR', 'Only a watch error'], e: 'Heat pushes HR up (cardiac drift). Adjust the pace rather than forcing it.' }
  ]},
  'q-sessions': { label: 'The sessions', questions: [
    { q: 'What share of your volume should be easy endurance?', a: ['20%', '50%', 'About 80%'], e: 'About 80% of volume easy: that is what builds endurance while limiting fatigue.' },
    { q: 'Talk test: on an endurance easy run, you should be able to…', a: ['Speak in full sentences', 'Say only one word at a time', 'Not speak'], e: 'If you can no longer speak in full sentences, you are above endurance pace.' },
    { q: 'What is the tempo / threshold session mainly for?', a: ['Resting', 'Pushing back the pace you can hold for a long time', 'Improving flexibility'], e: 'Tempo works on threshold pace, decisive over 10 km and half marathon.' },
    { q: 'In an interval session, the most common mistake is…', a: ['Starting too fast on the first repetitions', 'Recovering too much', 'Warming up'], e: 'You must hold the same speed from start to finish: the first repetition must not be the fastest.' },
    { q: 'The recovery run should be…', a: ['As fast as your usual easy run', 'Slower than your usual easy run', 'Replaced by a MAS test'], e: 'Slower is better: the goal is to loosen the legs without extra fatigue.' }
  ]},
  'q-load': { label: 'Load and recovery', questions: [
    { q: 'By how much should you increase your volume from one week to the next, at most?', a: ['About 10%', '50%', 'Double to progress fast'], e: 'An increase of about 10% gives the body time to adapt and limits injury risk.' },
    { q: 'When does the body improve?', a: ['During the session', 'During recovery', 'Only on race days'], e: 'The session is the stimulus; adaptation happens during rest (supercompensation).' },
    { q: 'What is the taper for?', a: ['Gaining volume before the race', 'Arriving fresh by reducing volume before the goal', 'Testing a new pair of shoes'], e: 'Volume is cut by 30 to 50% in the 7 to 14 days before, keeping a little intensity.' },
    { q: 'You feel a pain that makes you limp. What do you do?', a: ['Run to “chase it away”', 'Stop, ease off and see someone if it persists', 'Increase the distance'], e: 'A pain that changes your stride is not muscle soreness: ease off and get checked if it persists.' }
  ]},
  'q-gear': { label: 'Gear', questions: [
    { q: 'The first criterion for choosing shoes is…', a: ['The best-known brand', 'Comfort on first try', 'The highest price'], e: 'Immediate comfort is the best indicator: no model is the best for everyone.' },
    { q: 'How much room should you leave in front of the toes?', a: ['None', '0.5 to 1 cm', '3 cm'], e: 'Feet swell during effort: a small margin avoids black toenails and blisters.' },
    { q: 'Which material should you avoid for running socks?', a: ['Pure cotton', 'Fine merino wool', 'Technical fibres'], e: 'Cotton holds moisture, which encourages blisters.' },
    { q: 'It is 15 °C. How do you dress?', a: ['As if it were 25 °C', 'As if it were 5 °C', 'With a puffer jacket'], e: 'Golden rule: dress as if it were 10 °C warmer. You should feel slightly cool at the start.' },
    { q: 'After roughly how many kilometres should you change your shoes?', a: ['100 to 200 km', '600 to 800 km', '3,000 km'], e: 'The foam loses its qualities around 600 to 800 km depending on weight, terrain and model.' }
  ]}
};
