/**
 * Training plan generator (version plan-g1). Pure functions, no I/O, no imports: the same file is
 * compiled for the NOMA Training website (training/planGenerator.js, see scripts/build-plan-generator.sh)
 * and used by the app.
 *
 * Rules, not AI: every number is deterministic and testable.
 * - volume: starts at the current weekly volume, +8 % per build week (never above +10 %), a lighter
 *   week (x0.75) every 4th week, then a taper and the race week;
 * - distribution: one long run, one quality session (when the level and week allow it), the rest easy;
 * - paces: from a VMA or a recent race time when given (estimates), otherwise effort only;
 * - safety: refuses pain, minors, impossible timelines and goals too far from the current level.
 *
 * The result is INDICATIVE: it is not medical advice and is not a coach's validated programme.
 */

export const PLAN_VERSION = 'plan-g1';

let LANG: 'fr' | 'en' = 'fr';
const tr = (fr: string, en: string): string => (LANG === 'en' ? en : fr);
export const PLAN_DISCLAIMER =
  'Plan indicatif, généré à partir des informations saisies. Il ne remplace ni un avis médical ni un accompagnement par un coach. En cas de douleur, levez le pied et consultez.';
export const PLAN_DISCLAIMER_EN =
  'Indicative plan, generated from the information entered. It replaces neither medical advice nor guidance from a coach. If you feel pain, ease off and see someone.';

export type PlanGoal = '5k' | '10k' | '21k' | '42k' | 'trail' | 'ultra';
export type PlanLevel = 'new' | 'reg' | 'adv';
export type SessionType =
  | 'easy'
  | 'long'
  | 'recovery'
  | 'fartlek'
  | 'tempo'
  | 'short'
  | 'long-intervals'
  | 'race-pace'
  | 'hills'
  | 'race';
export type WeekKind = 'build' | 'recovery' | 'taper' | 'race';

export interface PlanInput {
  goal: PlanGoal;
  /** Distance of the goal in km: only for 'trail' (10 to 45, default 30) and 'ultra' (46 to 200, default 50). */
  goalKm?: number | null;
  level: PlanLevel;
  /** Current weekly volume in km; null/undefined when unknown. */
  weeklyKm?: number | null;
  /** Runs per week, 2 to 5. */
  daysPerWeek: number;
  /** Date of the goal race (epoch ms); omitted for a plan without a race date. */
  raceDate?: number | null;
  /** First day of the plan (epoch ms). Defaults to `now`. */
  startDate?: number;
  /** A recent effort (distance in km, time in seconds) used to estimate paces. */
  recentTime?: { distanceKm: number; seconds: number } | null;
  /** Known VMA in km/h (takes precedence over recentTime). */
  vmaKmh?: number | null;
  /** Pain or injury right now: no plan is generated. */
  painNow?: boolean;
  age?: number | null;
  /** Longest run of the last 30 days, in minutes (optional). No session will exceed it by more than about 10 %. */
  longestRunMin?: number | null;
  /** Unusual symptoms when running (chest pain, breathlessness, dizziness): no plan is generated. */
  symptoms?: boolean;
  /** Known cardiac, metabolic, renal or pulmonary condition: plan generated with a strong medical-advice warning. */
  knownCondition?: boolean;
  /** Language of the generated texts (default French). */
  lang?: 'fr' | 'en';
  /** Accept a finisher plan (finish healthy, no pace work) when the time is short but still workable. */
  finisher?: boolean;
}

export interface PlanSession {
  /** Local midnight of the day (epoch ms). */
  date: number;
  /** 0 = Monday ... 6 = Sunday. */
  day: number;
  type: SessionType;
  title: string;
  minutes: number | null;
  /** Approximate distance (km), rounded to 0.5. */
  km: number | null;
  /** Perceived effort out of 10, e.g. "3 – 4". */
  rpe: string;
  /** [fastest, slowest] pace in min/km, only when VMA or a recent time is known. */
  paceRange: [number, number] | null;
  detail: string;
  note: string | null;
}

export interface PlanWeek {
  index: number;
  startsAt: number;
  kind: WeekKind;
  /** Planned volume for the week (km), before rounding of sessions. */
  targetKm: number;
  /** Sum of the session distances (km). */
  totalKm: number;
  sessions: PlanSession[];
}

export interface GeneratedPlan {
  version: string;
  indicative: true;
  disclaimer: string;
  goal: PlanGoal;
  /** Distance of the goal in km. */
  goalKm: number;
  level: PlanLevel;
  daysPerWeek: number;
  startsAt: number;
  raceDate: number | null;
  paceSource: 'vma' | 'recent-time' | 'none';
  vmaKmh: number | null;
  weeks: PlanWeek[];
  peakKm: number;
  warnings: string[];
  /** True for a finisher plan: goal is to reach the start line healthy, no race-pace work. */
  finisher: boolean;
}

export type RefusalCode = 'invalid' | 'pain' | 'minor' | 'too_soon' | 'too_hard' | 'past_date' | 'health';
export type PlanResult =
  | { ok: true; plan: GeneratedPlan }
  | { ok: false; code: RefusalCode; message: string; minWeeks?: number; weeks?: number; finisherOk?: boolean };

const DAY_MS = 86_400_000;
const GROWTH = 1.08;
const MAX_GROWTH = 1.1;

export const GOAL_KM: Record<PlanGoal, number> = { '5k': 5, '10k': 10, '21k': 21.0975, '42k': 42.195, trail: 30, ultra: 50 };
const goalLabel = (g: PlanGoal, km?: number): string =>
  g === '21k' ? tr('semi-marathon', 'half marathon')
    : g === '42k' ? tr('marathon', 'marathon')
      : g === 'trail' ? `trail ${km ?? 30} km`
        : g === 'ultra' ? `ultra ${km ?? 50} km`
          : g === '5k' ? '5 km' : '10 km';
const isTrail = (g: PlanGoal): boolean => g === 'trail' || g === 'ultra';
const ALL_GOALS: PlanGoal[] = ['5k', '10k', '21k', '42k', 'trail', 'ultra'];

/** Minimum weeks needed, by goal and level; null = goal not offered at this level. */
const MIN_WEEKS: Record<PlanGoal, Record<PlanLevel, number | null>> = {
  '5k': { new: 4, reg: 4, adv: 4 },
  '10k': { new: 4, reg: 4, adv: 4 },
  '21k': { new: null, reg: 8, adv: 6 },
  '42k': { new: null, reg: 12, adv: 10 },
  trail: { new: null, reg: 10, adv: 8 },
  ultra: { new: null, reg: null, adv: 14 },
};
/** Finisher plan: shortest accepted preparation (weeks) when the full minimum is not met. Only for experienced runners; never for beginners. */
const FINISH_WEEKS: Partial<Record<PlanGoal, Partial<Record<PlanLevel, number>>>> = {
  '5k': { reg: 3, adv: 3 },
  '10k': { adv: 3 },
  '21k': { adv: 4 },
  '42k': { adv: 8 },
  trail: { adv: 6 },
  ultra: { adv: 12 },
};
/** Below this many weeks the plan is generated but flagged as a short preparation. */
const COMFORT_WEEKS: Record<PlanGoal, Record<PlanLevel, number>> = {
  '5k': { new: 8, reg: 6, adv: 4 },
  '10k': { new: 12, reg: 8, adv: 6 },
  '21k': { new: 12, reg: 12, adv: 8 },
  '42k': { new: 20, reg: 16, adv: 12 },
  trail: { new: 16, reg: 12, adv: 10 },
  ultra: { new: 30, reg: 30, adv: 20 },
};
const DEFAULT_WEEKS: Record<PlanGoal, Record<PlanLevel, number>> = {
  '5k': { new: 8, reg: 6, adv: 6 },
  '10k': { new: 12, reg: 8, adv: 8 },
  '21k': { new: 12, reg: 12, adv: 10 },
  '42k': { new: 20, reg: 16, adv: 14 },
  trail: { new: 16, reg: 12, adv: 10 },
  ultra: { new: 24, reg: 24, adv: 20 },
};
const MAX_WEEKS: Record<PlanGoal, number> = { '5k': 12, '10k': 16, '21k': 20, '42k': 24, trail: 20, ultra: 30 };
/** Weeks of reduced load before the race week. */
const TAPER_WEEKS: Record<PlanGoal, number> = { '5k': 0, '10k': 0, '21k': 1, '42k': 2, trail: 1, ultra: 2 };
const PEAK_KM: Record<PlanGoal, Record<PlanLevel, number>> = {
  '5k': { new: 12, reg: 20, adv: 28 },
  '10k': { new: 20, reg: 30, adv: 40 },
  '21k': { new: 30, reg: 42, adv: 55 },
  '42k': { new: 40, reg: 55, adv: 75 },
  trail: { new: 25, reg: 42, adv: 54 },
  ultra: { new: 50, reg: 60, adv: 70 },
};
/** Weekly volume (km) below which a marathon / trail / ultra plan is refused when the volume is known. */
const MIN_BASE_KM: Partial<Record<PlanGoal, number>> = { '42k': 20, trail: 12, ultra: 40 };
const DEFAULT_WEEKLY_KM: Record<PlanLevel, number> = { new: 6, reg: 15, adv: 30 };
const DEFAULT_EASY_PACE: Record<PlanLevel, number> = { new: 7.5, reg: 6.25, adv: 5.5 };
const LONG_CAP_KM: Record<PlanGoal, number> = { '5k': 8, '10k': 12, '21k': 19, '42k': 32, trail: 24, ultra: 36 };
/** Longest run in minutes, by goal. */
const LONG_CAP_MIN: Record<PlanGoal, number> = { '5k': 75, '10k': 105, '21k': 150, '42k': 210, trail: 180, ultra: 270 };
/** Trail pace is slower than road pace for the same effort. */
const TERRAIN_MULT = 1.25;

const TITLES_FR: Record<SessionType, string> = {
  easy: 'Footing d’endurance',
  long: 'Sortie longue',
  recovery: 'Sortie de récupération',
  fartlek: 'Fartlek',
  tempo: 'Tempo / seuil',
  short: 'Fractionné court (30/30)',
  'long-intervals': 'Fractionné long (1 000 m)',
  'race-pace': 'Allure spécifique',
  hills: 'Côtes',
  race: 'Objectif',
};
const TITLES_EN: Record<SessionType, string> = {
  easy: 'Endurance easy run',
  long: 'Long run',
  recovery: 'Recovery run',
  fartlek: 'Fartlek',
  tempo: 'Tempo / threshold',
  short: 'Short intervals (30/30)',
  'long-intervals': 'Long intervals (1,000 m)',
  'race-pace': 'Race pace',
  hills: 'Hill repeats',
  race: 'Goal',
};
const titleOf = (t: SessionType): string => (LANG === 'en' ? TITLES_EN : TITLES_FR)[t];
const RPE: Record<SessionType, string> = {
  easy: '3 – 4',
  long: '4',
  recovery: '2 – 3',
  fartlek: '3 – 8',
  tempo: '7',
  short: '8 – 9',
  'long-intervals': '8',
  'race-pace': '6 – 8',
  hills: '8',
  race: '9',
};
/** Average pace of a session relative to the easy pace, warm-up and cool-down included. */
const AVG_MULT: Record<SessionType, number> = {
  easy: 1, long: 1.04, recovery: 1.1, fartlek: 0.93, tempo: 0.88, short: 0.9, 'long-intervals': 0.9, 'race-pace': 0.9, hills: 0.95, race: 1,
};
const VMA_FRACTION: Record<SessionType, [number, number] | null> = {
  easy: [0.6, 0.7], long: [0.6, 0.68], recovery: [0.55, 0.62], tempo: [0.8, 0.9], short: [0.95, 1.05],
  'long-intervals': [0.9, 0.95], 'race-pace': null, fartlek: null, hills: null, race: null,
};
const RACE_PACE_FRACTION: Record<PlanGoal, [number, number]> = { '5k': [0.9, 0.95], '10k': [0.86, 0.9], '21k': [0.8, 0.85], '42k': [0.74, 0.79], trail: [0.6, 0.7], ultra: [0.55, 0.65] };
const QUALITY_ROTATION: Record<PlanGoal, SessionType[]> = {
  '5k': ['fartlek', 'short', 'tempo', 'long-intervals'],
  '10k': ['fartlek', 'tempo', 'long-intervals', 'tempo'],
  '21k': ['fartlek', 'tempo', 'tempo', 'long-intervals'],
  '42k': ['fartlek', 'tempo', 'tempo', 'long-intervals'],
  trail: ['hills', 'tempo', 'fartlek', 'hills'],
  ultra: ['hills', 'tempo', 'fartlek', 'hills'],
};

interface Slot { day: number; role: 'easy' | 'quality' | 'long'; w: number }
const SLOTS: Record<number, Slot[]> = {
  2: [{ day: 2, role: 'quality', w: 0.45 }, { day: 6, role: 'long', w: 0.55 }],
  3: [{ day: 1, role: 'easy', w: 0.3 }, { day: 3, role: 'quality', w: 0.3 }, { day: 6, role: 'long', w: 0.4 }],
  4: [{ day: 1, role: 'easy', w: 0.22 }, { day: 3, role: 'quality', w: 0.25 }, { day: 5, role: 'easy', w: 0.18 }, { day: 6, role: 'long', w: 0.35 }],
  5: [{ day: 0, role: 'easy', w: 0.15 }, { day: 1, role: 'quality', w: 0.22 }, { day: 3, role: 'easy', w: 0.18 }, { day: 5, role: 'easy', w: 0.15 }, { day: 6, role: 'long', w: 0.3 }],
};

/* ---------- dates (local time, weeks start on Monday) ---------- */
const startOfDay = (ts: number): number => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
const addDays = (ts: number, n: number): number => { const d = new Date(ts); d.setDate(d.getDate() + n); return d.getTime(); };
const startOfWeek = (ts: number): number => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
};
const weeksBetween = (a: number, b: number): number => Math.round((b - a) / (7 * DAY_MS));

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const round05 = (v: number): number => Math.round(v * 2) / 2;
const round5 = (v: number): number => Math.round(v / 5) * 5;
const fail = (code: RefusalCode, message: string, extra: { minWeeks?: number; weeks?: number; finisherOk?: boolean } = {}): PlanResult => ({ ok: false, code, message, ...extra });

/** VMA (km/h) estimated from a recent effort, via the usual fraction of VMA sustainable over that distance. */
export function estimateVma(distanceKm: number, seconds: number): number | null {
  if (!(distanceKm > 0) || !(seconds > 0)) return null;
  const speed = distanceKm / (seconds / 3600);
  if (speed < 4 || speed > 25) return null;
  const fraction = distanceKm <= 2 ? 1 : distanceKm <= 4 ? 0.97 : distanceKm <= 7 ? 0.93 : distanceKm <= 15 ? 0.88 : 0.83;
  const vma = speed / fraction;
  return vma >= 8 && vma <= 25 ? vma : null;
}

function validate(input: PlanInput): string | null {
  if (!ALL_GOALS.includes(input.goal)) return tr('Objectif inconnu.', 'Unknown goal.');
  if (input.goalKm != null) {
    const ok = input.goal === 'trail' ? input.goalKm >= 10 && input.goalKm <= 45 : input.goal === 'ultra' ? input.goalKm >= 46 && input.goalKm <= 200 : true;
    if (!ok) return input.goal === 'trail' ? tr('La distance d’un trail doit être comprise entre 10 et 45 km (au-delà, choisissez « ultra »).', 'A trail distance must be between 10 and 45 km (beyond that, choose “ultra”).') : tr('La distance d’un ultra doit être comprise entre 46 et 200 km.', 'An ultra distance must be between 46 and 200 km.');
  }
  if (!['new', 'reg', 'adv'].includes(input.level)) return tr('Niveau inconnu.', 'Unknown level.');
  if (!Number.isInteger(input.daysPerWeek) || input.daysPerWeek < 2 || input.daysPerWeek > 5) return tr('Choisissez entre 2 et 5 sorties par semaine.', 'Choose between 2 and 5 runs per week.');
  if (input.weeklyKm != null && !(input.weeklyKm >= 0 && input.weeklyKm <= 150)) return tr('Le volume hebdomadaire doit être compris entre 0 et 150 km.', 'Weekly volume must be between 0 and 150 km.');
  if (input.vmaKmh != null && !(input.vmaKmh >= 8 && input.vmaKmh <= 25)) return tr('La VMA doit être comprise entre 8 et 25 km/h.', 'MAS must be between 8 and 25 km/h.');
  if (input.recentTime != null) {
    const { distanceKm, seconds } = input.recentTime;
    const speed = distanceKm / (seconds / 3600);
    if (!(distanceKm > 0) || !(seconds > 0) || !(speed >= 2 && speed <= 25)) return tr('Ce temps récent semble irréaliste : vérifiez la distance et le temps (ex. 5 km en 30:00).', 'This recent time looks unrealistic: check the distance and the time (e.g. 5 km in 30:00).');
  }
  if (input.age != null && !(input.age >= 5 && input.age <= 100)) return tr('Âge invalide.', 'Invalid age.');
  return null;
}

/* ---------- session text ---------- */
function describe(type: SessionType, minutes: number, goal: PlanGoal, km: number): string {
  const core = Math.max(10, minutes - 20);
  switch (type) {
    case 'easy':
      return tr(`Footing facile de ${minutes} min, à une allure où vous pouvez parler en phrases complètes.`, `Easy run of ${minutes} min, at a pace where you can speak in full sentences.`);
    case 'recovery':
      return tr(`${minutes} min très tranquilles, plus lent que votre footing habituel.`, `${minutes} very easy minutes, slower than your usual easy run.`);
    case 'long':
      return tr(`Sortie longue de ${minutes} min (environ ${km} km), allure confortable. Buvez régulièrement.`, `Long run of ${minutes} min (about ${km} km), comfortable pace. Drink regularly.`);
    case 'fartlek':
      return tr(`10 min d’échauffement, puis ${Math.max(10, minutes - 20)} min en alternant 1 min rapide et 2 min lentes, puis 10 min de retour au calme.`, `10 min warm-up, then ${Math.max(10, minutes - 20)} min alternating 1 min fast and 2 min slow, then 10 min cool-down.`);
    case 'tempo': {
      const c = clamp(core, 10, 35);
      return c <= 20
        ? tr(`15 min d’échauffement, ${c} min à allure « confortablement dure », 5 à 10 min de retour au calme.`, `15 min warm-up, ${c} min at a “comfortably hard” pace, 5 to 10 min cool-down.`)
        : tr(`15 min d’échauffement, 2 × ${Math.round(c / 2)} min à allure « confortablement dure » (3 min de trot entre les blocs), 5 à 10 min de retour au calme.`, `15 min warm-up, 2 × ${Math.round(c / 2)} min at a “comfortably hard” pace (3 min jog between blocks), 5 to 10 min cool-down.`);
    }
    case 'long-intervals': {
      const reps = clamp(Math.floor(core / 7), 3, 7);
      return tr(`15 min d’échauffement, ${reps} × 1 000 m à allure soutenue (2 min de trot entre les répétitions), retour au calme.`, `15 min warm-up, ${reps} × 1,000 m at a sustained pace (2 min jog between repetitions), cool-down.`);
    }
    case 'short': {
      const sets = clamp(Math.floor(core / 13), 1, 3);
      return tr(`15 min d’échauffement, ${sets} série${sets > 1 ? 's' : ''} de 10 × (30 s rapide / 30 s trot), 3 min entre les séries, retour au calme.`, `15 min warm-up, ${sets} set${sets > 1 ? 's' : ''} of 10 × (30 s fast / 30 s jog), 3 min between sets, cool-down.`);
    }
    case 'hills': {
      const reps = clamp(Math.floor(core / 6), 4, 10);
      return tr(`15 min d’échauffement, ${reps} × 1 min 30 en côte à effort soutenu (redescente en trottinant), 10 min de retour au calme. Pas de côte ? Un escalier ou un pont fait l’affaire.`, `15 min warm-up, ${reps} × 1 min 30 uphill at a sustained effort (jog back down), 10 min cool-down. No hill? Stairs or a bridge will do.`);
    }
    case 'race-pace': {
      let block = goal === '5k' ? 4 : goal === '10k' ? 8 : goal === '21k' ? 10 : 15;
      let n = clamp(Math.floor(core / (block + 3)), 2, 4);
      if (n === 2 && core < 2 * (block + 3)) block = Math.max(3, Math.floor((core - 3) / 2));
      n = Math.max(2, n);
      return tr(`15 min d’échauffement, ${n} × ${block} min à l’allure de votre objectif (3 min de trot entre les blocs), retour au calme.`, `15 min warm-up, ${n} × ${block} min at your goal pace (3 min jog between blocks), cool-down.`);
    }
    default:
      return '';
  }
}

/* ---------- main ---------- */
export function generatePlan(input: PlanInput, now: number = Date.now()): PlanResult {
  LANG = input && input.lang === 'en' ? 'en' : 'fr';
  const invalid = validate(input);
  if (invalid) return fail('invalid', invalid);
  if (input.painNow) {
    return fail('pain', tr('Vous signalez une douleur ou une blessure : nous ne générons pas de plan dans ce cas. Faites-vous examiner, puis revenez quand vous êtes prêt.', 'You report a pain or an injury: we do not generate a plan in that case. Get checked, then come back when you are ready.'));
  }
  if (input.symptoms) {
    return fail('health', tr('Vous signalez des symptômes inhabituels à l’effort. Avant de démarrer un plan, demandez l’avis d’un médecin : c’est la première étape, et le plan vous attendra.', 'You report unusual symptoms during exercise. Before starting a plan, get a doctor’s advice: it is the first step, and the plan will be waiting for you.'));
  }
  if (input.age != null && input.age < 18) {
    return fail('minor', tr('Ce plan est conçu pour les adultes. Pour un jeune coureur, parlez-en à un éducateur sportif ou à un médecin.', 'This plan is designed for adults. For a young runner, talk to a sports coach or a doctor.'));
  }
  const { goal, daysPerWeek } = input;
  /* effective level: the declared level is adjusted to the real weekly volume */
  let level: PlanLevel = input.level;
  let levelAdjusted = false;
  if (input.weeklyKm != null) {
    const order: PlanLevel[] = ['new', 'reg', 'adv'];
    const wk = input.weeklyKm;
    let eff: PlanLevel = level;
    if (eff === 'adv' && wk < 10) eff = 'reg';
    const byVolume: PlanLevel = wk >= 30 ? 'adv' : wk >= 15 ? 'reg' : 'new';
    /* an ultra needs real experience: volume alone never upgrades to the advanced level */
    if (order.indexOf(byVolume) > order.indexOf(eff) && !(input.goal === 'ultra' && byVolume === 'adv')) eff = byVolume;
    if (eff !== level) { level = eff; levelAdjusted = true; }
  }
  const gk = goal === 'trail' ? input.goalKm ?? 30 : goal === 'ultra' ? input.goalKm ?? 50 : GOAL_KM[goal];
  let minWeeks = MIN_WEEKS[goal][level];
  let strongBase = false;
  if (minWeeks === null) {
    if (goal === 'ultra') {
      return fail('too_hard', tr('Un ultra demande une solide expérience : plusieurs mois de course régulière et idéalement un marathon ou un long trail déjà terminé. Commencez par un trail ou un marathon, l’ultra viendra ensuite.', 'An ultra needs solid experience: several months of regular running and ideally a marathon or a long trail already finished. Start with a trail or a marathon, the ultra will come after.'));
    }
    if (goal === '42k' || goal === 'trail') {
      return fail('too_hard', tr(`${goal === '42k' ? 'Un marathon' : 'Un trail'} est un objectif trop éloigné pour un début. Commencez par le plan 10 km ou le semi-marathon, puis revenez.`, `${goal === '42k' ? 'A marathon' : 'A trail race'} is too far a goal for a start. Begin with the 10 km plan or the half marathon, then come back.`));
    }
    return fail('too_hard', tr('Un semi-marathon est un objectif trop éloigné pour un début. Commencez par le plan 5 km, puis 10 km : le semi viendra ensuite.', 'A half marathon is too far a goal for a start. Begin with the 5 km plan, then 10 km: the half will come after.'));
  }
  if (minWeeks !== null && goal !== 'ultra' && level !== 'new' && input.weeklyKm != null) {
    const mult = goal === 'trail' ? 1.5 : 2;
    if (input.weeklyKm >= mult * gk) {
      const strongMin = goal === '42k' || (goal === 'trail' && gk > 25) ? 6 : 4;
      if (strongMin < minWeeks) { minWeeks = strongMin; strongBase = true; }
    }
  }
  const minBase = MIN_BASE_KM[goal];
  if (minBase !== undefined && input.weeklyKm != null && input.weeklyKm < minBase) {
    return fail('too_hard', tr(`Pour préparer ${goalLabel(goal, gk)} en sécurité, il faut déjà courir au moins ${minBase} km par semaine. Construisez d’abord cette base (plan 10 km ou semi-marathon), puis revenez.`, `To prepare ${goalLabel(goal, gk)} safely, you should already run at least ${minBase} km per week. Build that base first (10 km or half-marathon plan), then come back.`));
  }

  if (goal === '21k') {
    const longOk = input.longestRunMin != null && input.longestRunMin >= 60;
    const volKnown = input.weeklyKm != null;
    const volOk = volKnown && (input.weeklyKm as number) >= 15;
    if (!volOk && !longOk && (volKnown || input.longestRunMin != null)) {
      return fail('too_hard', tr('Pour préparer un semi-marathon en sécurité, il faut d’abord avoir une base de course régulière. Construisez-la avec le plan 10 km, puis revenez : le semi sera bien plus agréable.', 'To prepare a half marathon safely, you first need a regular running base. Build it with the 10 km plan, then come back: the half will be much more enjoyable.'));
    }
  }

  const start = input.startDate ?? now;
  const warnings: string[] = [];
  if (levelAdjusted) {
    warnings.push(tr('Votre plan a été adapté à votre volume réel de course, qui sert de référence plutôt que le niveau indiqué.', 'Your plan was adapted to your actual running volume, which is used as the reference rather than the level you indicated.'));
  }
  let week0 = startOfWeek(start);
  let n: number;
  let raceDay: number | null = null;

  if (input.raceDate != null) {
    raceDay = startOfDay(input.raceDate);
    if (raceDay <= startOfDay(start)) return fail('past_date', tr('La date de la course doit être dans le futur.', 'The race date must be in the future.'));
    n = weeksBetween(week0, startOfWeek(raceDay)) + 1;
  } else {
    n = DEFAULT_WEEKS[goal][level];
  }
  const finisherMin = FINISH_WEEKS[goal]?.[level];
  const finisherOk = finisherMin !== undefined && n >= finisherMin;
  let finisher = false;
  if (n < minWeeks) {
    if (finisherOk && input.finisher) {
      finisher = true;
    } else {
      const what = goal === '21k' ? tr('un semi-marathon', 'a half marathon') : goalLabel(goal, gk);
      return fail(
        'too_soon',
        tr(
          `Attention : en ${n} semaine${n > 1 ? 's' : ''}, préparer ${what} depuis votre niveau expose à la blessure. Le corps a besoin d’environ ${minWeeks} semaines pour s’adapter à cette distance, et forcer le calendrier est la première cause de blessure. Ce n’est pas un jugement sur vous : c’est de la prudence pour que vous soyez au départ, en forme.`,
          `Warning: with ${n} week${n > 1 ? 's' : ''} to go, preparing for ${what} from your level exposes you to injury. The body needs about ${minWeeks} weeks to adapt to this distance, and forcing the calendar is the first cause of injury. This is not a judgement on you: it is caution so that you reach the start line healthy.`,
        ),
        { minWeeks, weeks: n, finisherOk },
      );
    }
  }
  if (strongBase && n < (MIN_WEEKS[goal][level] as number)) {
    warnings.push(tr('Nous avons tenu compte de votre volume actuel pour raccourcir la préparation. Restez attentif à vos sensations et ralentissez au moindre signal de fatigue anormale.', 'We took your current volume into account to shorten the preparation. Stay attentive to how you feel and slow down at any sign of unusual fatigue.'));
  }
  if (finisher) {
    warnings.push(tr(`Plan de finition (${n} semaines) : l’objectif est d’arriver au départ en bonne santé et de finir, pas de réaliser un chrono. Aucune séance à l’allure de course, marchez quand il le faut, et au moindre signal de douleur ralentissez ou renoncez.`, `Finisher plan (${n} weeks): the goal is to reach the start line healthy and finish, not to chase a time. No race-pace work, walk when you need to, and at the first sign of pain slow down or step back.`));
  }
  if (!finisher && n < COMFORT_WEEKS[goal][level]) {
    warnings.push(tr(`Préparation courte (${n} semaines) : le plan reste prudent, mais visez plutôt ${COMFORT_WEEKS[goal][level]} semaines si vous le pouvez. Si une douleur apparaît, ralentissez ou reportez l’objectif.`, `Short preparation (${n} weeks): the plan stays cautious, but aim for ${COMFORT_WEEKS[goal][level]} weeks if you can. If a pain appears, slow down or postpone the goal.`));
  }
  let shifted = false;
  if (n > MAX_WEEKS[goal]) {
    const shift = n - MAX_WEEKS[goal];
    week0 = addDays(week0, 7 * shift);
    n = MAX_WEEKS[goal];
    shifted = true;
    warnings.push(tr(`Votre course est dans plus de ${n} semaines : le plan commence ${shift} semaine${shift > 1 ? 's' : ''} plus tard. D’ici là, gardez votre volume actuel avec des sorties faciles.`, `Your race is in more than ${n} weeks: the plan starts ${shift} week${shift > 1 ? 's' : ''} later. Until then, keep your current volume with easy runs.`));
  }

  /* paces */
  let vma: number | null = null;
  let paceSource: GeneratedPlan['paceSource'] = 'none';
  if (input.vmaKmh != null) { vma = input.vmaKmh; paceSource = 'vma'; }
  else if (input.recentTime) { vma = estimateVma(input.recentTime.distanceKm, input.recentTime.seconds); paceSource = vma === null ? 'none' : 'recent-time'; if (vma === null) warnings.push(tr('Votre temps récent est plus lent que ce que le calcul d’allures peut estimer : le plan donne l’effort à viser (sur 10) plutôt que des allures.', 'Your recent time is slower than what the pace calculation can estimate: the plan gives the effort to aim for (out of 10) rather than paces.')); }
  const trailLike = isTrail(goal);
  const easyPace = vma ? 60 / (vma * 0.65) : DEFAULT_EASY_PACE[level];
  const avgPace = (t: SessionType): number => easyPace * AVG_MULT[t] * (trailLike ? TERRAIN_MULT : 1);
  const paceRange = (t: SessionType): [number, number] | null => {
    if (!vma || trailLike) return null;
    const f = t === 'race-pace' ? RACE_PACE_FRACTION[goal] : VMA_FRACTION[t];
    return f ? [60 / (vma * f[1]), 60 / (vma * f[0])] : null;
  };
  if (trailLike) warnings.push(tr('En trail, l’allure dépend du dénivelé et du terrain : le plan donne l’effort à viser (sur 10) et une durée, pas d’allure au kilomètre. Marchez les montées raides sans complexe.', 'On trails, pace depends on elevation and terrain: the plan gives the effort to aim for (out of 10) and a duration, not a pace per kilometre. Walk the steep climbs without guilt.'));
  else if (paceSource === 'none' && !input.recentTime) warnings.push(tr('Sans VMA ni temps récent, le plan donne l’effort à viser (sur 10) mais pas d’allure. Ajoutez un temps récent pour obtenir des allures estimées.', 'Without MAS or a recent time, the plan gives the effort to aim for (out of 10) but no pace. Add a recent time to get estimated paces.'));

  /* volume */
  const minMinutes = level === 'new' ? 15 : 20;
  const minVolume = (daysPerWeek * minMinutes) / easyPace;
  const baseline = Math.max(input.weeklyKm ?? DEFAULT_WEEKLY_KM[level], minVolume);
  const scale = goal === 'trail' ? gk / 30 : goal === 'ultra' ? gk / 50 : 1;
  const peakTarget = Math.min(goal === 'ultra' ? 120 : 150, PEAK_KM[goal][level] * scale);
  const peak = Math.max(peakTarget, baseline);
  const capKm = goal === 'trail' ? clamp(LONG_CAP_KM.trail * scale, 12, 28) : goal === 'ultra' ? clamp(LONG_CAP_KM.ultra * scale, 28, 42) : LONG_CAP_KM[goal];
  const longCap = Math.min(capKm, LONG_CAP_MIN[goal] / (easyPace * AVG_MULT.long * (trailLike ? TERRAIN_MULT : 1)));

  const kinds: WeekKind[] = [];
  const taperN = TAPER_WEEKS[goal];
  for (let i = 0; i < n; i++) {
    if (i === n - 1) kinds.push('race');
    else if (i >= n - 1 - taperN) kinds.push('taper');
    else if ((i + 1) % 4 === 0 && i < n - 1 - Math.max(taperN, 1)) kinds.push('recovery');
    else kinds.push('build');
  }
  const nBuild = kinds.filter((k) => k === 'build').length;

  const weeks: PlanWeek[] = [];
  let base = baseline;
  let buildIdx = 0;
  let reachedPeak = baseline;
  const sessionCapMin = trailLike ? 120 : 90;
  const longRunKnown = input.longestRunMin != null && input.longestRunMin >= 20 ? input.longestRunMin : null;
  let longestSoFar = longRunKnown ?? 0;
  let volumeLimited = false;
  let longRunLimited = false;

  for (let i = 0; i < n; i++) {
    const kind = kinds[i];
    const startsAt = addDays(week0, 7 * i);
    let target: number;
    if (kind === 'build') {
      if (buildIdx > 0) base = Math.min(peak, base * GROWTH, base * MAX_GROWTH);
      target = base;
      reachedPeak = Math.max(reachedPeak, target);
    } else if (kind === 'recovery') target = base * 0.75;
    else if (kind === 'taper') target = base * (taperN === 2 && i === n - 3 ? 0.85 : 0.7);
    else target = base * 0.5;

    /* slots for this week */
    let slots = SLOTS[daysPerWeek].map((s) => ({ ...s }));
    if (kind === 'race') slots = slots.filter((s) => s.role !== 'long');
    const wSum = slots.reduce((a, s) => a + s.w, 0);
    const cap = kind === 'taper' ? longCap * 0.6 : longCap;
    let km = slots.map((s) => (target * s.w) / wSum);
    const li = slots.findIndex((s) => s.role === 'long');
    if (li >= 0 && km[li] > cap) {
      const excess = km[li] - cap;
      km[li] = cap;
      const others = slots.reduce((a, s, k) => (k === li ? a : a + s.w), 0);
      km = km.map((v, k) => (k === li ? v : v + (excess * slots[k].w) / others));
    }

    const qualityType = ((): SessionType => {
      if (finisher) return kind === 'build' && buildIdx > 0 ? (trailLike ? 'hills' : 'fartlek') : 'easy';
      if (kind === 'recovery') return 'easy';
      if (kind === 'taper' || kind === 'race') return level === 'new' || trailLike ? 'easy' : 'race-pace';
      if (level === 'new') return buildIdx >= 2 ? 'fartlek' : 'easy';
      if (!trailLike && (buildIdx === nBuild - 1 || buildIdx === nBuild - 3)) return 'race-pace';
      return QUALITY_ROTATION[goal][buildIdx % 4];
    })();

    /* no session may be longer than the week's long run */
    let longLimit = Infinity;
    if (li >= 0) {
      longLimit = Math.max(round5(km[li] * avgPace('long')), minMinutes);
      if (longRunKnown !== null) longLimit = Math.min(longLimit, Math.max(round5(longestSoFar * 1.1), minMinutes));
    }
    const sessions: PlanSession[] = [];
    slots.forEach((s, k) => {
      const type: SessionType = s.role === 'long' ? 'long' : s.role === 'quality' ? qualityType : 'easy';
      const pace = avgPace(type);
      let minutes = round5(km[k] * pace);
      if (type !== 'long' && minutes > sessionCapMin) { minutes = sessionCapMin; volumeLimited = true; }
      if (type !== 'long' && minutes > longLimit) { minutes = longLimit; volumeLimited = true; }
      if (longRunKnown !== null) {
        const allowed = Math.max(round5(longestSoFar * 1.1), minMinutes);
        if (minutes > allowed) { minutes = allowed; longRunLimited = true; }
      }
      minutes = Math.max(minutes, minMinutes);
      if (longRunKnown !== null) longestSoFar = Math.max(longestSoFar, minutes);
      const dist = round05(minutes / pace);
      const note =
        level === 'new' && i < 3 && (type === 'easy' || type === 'long')
          ? tr('Alternez course lente et marche (par exemple 2 min / 1 min) autant que nécessaire.', 'Alternate slow running and walking (for example 2 min / 1 min) as much as needed.')
          : kind === 'recovery' && s.role === 'quality'
            ? tr('Semaine plus légère : on récupère pour mieux progresser.', 'Lighter week: we recover to progress better.')
            : type === 'long' && goal === 'trail'
              ? tr('Courez en nature avec du dénivelé et marchez les montées raides : c’est la bonne façon de s’entraîner.', 'Run on trails with some elevation and walk the steep climbs: that is the right way to train.')
              : type === 'long' && goal === 'ultra'
                ? tr('Alternez course et marche active. Testez votre ravitaillement (boisson, nourriture) comme le jour J.', 'Alternate running and brisk walking. Test your fuelling (drink, food) as on race day.')
                : null;
      sessions.push({
        date: addDays(week0, 7 * i + s.day), day: s.day, type, title: titleOf(type), minutes, km: dist,
        rpe: RPE[type], paceRange: paceRange(type), detail: describe(type, minutes, goal, dist), note,
      });
    });

    /* race week: keep a day of rest before the race, drop what comes after */
    let finalSessions = sessions;
    if (kind === 'race') {
      if (raceDay !== null) {
        finalSessions = sessions.filter((s) => s.date < addDays(raceDay as number, -1));
        const dayIdx = (new Date(raceDay).getDay() + 6) % 7;
        finalSessions.push(raceSession(goal, gk, raceDay, dayIdx, paceRange('race-pace'), avgPace('race-pace'), true));
      } else {
        const lastDay = Math.max(...SLOTS[daysPerWeek].map((s) => s.day));
        finalSessions.push(raceSession(goal, gk, addDays(week0, 7 * i + lastDay), lastDay, paceRange('race-pace'), avgPace('race-pace'), false));
      }
    }
    /* first week: nothing before the start day */
    if (i === 0 && !shifted) finalSessions = finalSessions.filter((s) => s.date >= startOfDay(start));
    finalSessions.sort((a, b) => a.date - b.date);

    weeks.push({
      index: i, startsAt, kind, targetKm: Math.round(target * 10) / 10,
      totalKm: round05(finalSessions.reduce((a, s) => a + (s.km ?? 0), 0)), sessions: finalSessions,
    });
    if (kind === 'build') buildIdx++;
  }

  if (reachedPeak < PEAK_KM[goal][level] * 0.85 && nBuild > 1) {
    warnings.push(tr('Avec le temps disponible et une progression prudente (environ 8 % de volume par semaine), votre volume final restera modeste. C’est suffisant pour terminer l’objectif, sans viser un chrono.', 'With the time available and cautious progression (about 8% more volume per week), your final volume will stay modest. That is enough to finish the goal, without aiming for a time.'));
  }
  if (volumeLimited) warnings.push(tr('Avec ce nombre de sorties par semaine, certaines séances deviendraient trop longues : le volume a été limité. Ajoutez une sortie par semaine si vous le pouvez pour progresser davantage.', 'With this number of runs per week, some sessions would become too long: the volume was limited. Add one more run per week if you can to progress further.'));
  if (longRunLimited) warnings.push(tr('La durée des séances augmente progressivement à partir de votre plus longue sortie récente, par prudence.', 'Session length increases gradually from your longest recent run, as a precaution.'));
  if (goal === '21k' && input.weeklyKm == null && input.longestRunMin == null) warnings.push(tr('Volume actuel inconnu : pour un semi-marathon, une base de course régulière est nécessaire. Si vous courez peu en ce moment, commencez par le plan 10 km.', 'Current volume unknown: a half marathon requires a regular running base. If you run little at the moment, start with the 10 km plan.'));
  if (MIN_BASE_KM[goal] !== undefined && input.weeklyKm == null) warnings.push(tr(`Volume actuel inconnu : pour ${goalLabel(goal, gk)}, une base d’au moins ${MIN_BASE_KM[goal]} km par semaine est nécessaire. Si vous courez moins, commencez par un objectif plus court.`, `Current volume unknown: for ${goalLabel(goal, gk)}, a base of at least ${MIN_BASE_KM[goal]} km per week is needed. If you run less, start with a shorter goal.`));
  if ((goal === '42k' || goal === 'ultra') && daysPerWeek < 4) warnings.push(tr('Pour un marathon ou un ultra, 4 sorties par semaine au minimum sont recommandées.', 'For a marathon or an ultra, at least 4 runs per week are recommended.'));
  if (goal === 'trail' && daysPerWeek < 3) warnings.push(tr('Pour un trail, 3 sorties par semaine au minimum sont recommandées.', 'For a trail race, at least 3 runs per week are recommended.'));
  if (goal === '42k' || goal === 'ultra') warnings.push(tr('Un marathon ou un ultra est une épreuve exigeante : faites vérifier votre santé (selon l’âge, un bilan cardiaque) et essayez vos chaussures et votre ravitaillement à l’entraînement, jamais le jour J.', 'A marathon or an ultra is a demanding event: have your health checked (depending on age, a heart check-up) and try your shoes and fuelling in training, never on race day.'));
  if (isTrail(goal)) warnings.push(tr('Le plan ne gère pas le dénivelé kilomètre par kilomètre : ajoutez du dénivelé progressivement, et prévoyez l’équipement obligatoire de votre course (eau, vêtement chaud, lampe selon l’épreuve).', 'The plan does not handle elevation kilometre by kilometre: add elevation gradually, and plan the mandatory gear of your race (water, warm layer, headlamp depending on the event).'));
  if (goal === '21k' && daysPerWeek < 3) warnings.push(tr('Pour un semi-marathon, 3 sorties par semaine au minimum sont recommandées.', 'For a half marathon, at least 3 runs per week are recommended.'));
  if (input.knownCondition) {
    warnings.unshift(tr('Vous indiquez une condition médicale connue : consultez votre médecin avant toute séance intense, et validez ce plan avec lui.', 'You report a known medical condition: see your doctor before any intense session, and have this plan validated by them.'));
  }
  if (level === 'new') {
    warnings.push(tr('Avant de démarrer ou de reprendre une activité régulière, un avis médical est conseillé, surtout après une longue pause ou si vous avez un doute sur votre santé.', 'Before starting or resuming regular activity, medical advice is recommended, especially after a long break or if you have any doubt about your health.'));
  }

  return {
    ok: true,
    plan: {
      version: PLAN_VERSION, indicative: true, disclaimer: LANG === 'en' ? PLAN_DISCLAIMER_EN : PLAN_DISCLAIMER, goal, goalKm: gk, level, daysPerWeek,
      startsAt: weeks[0].startsAt, raceDate: raceDay, paceSource, vmaKmh: vma ? Math.round(vma * 10) / 10 : null,
      weeks, peakKm: Math.max(...weeks.map((w) => w.targetKm)), warnings, finisher,
    },
  };
}

function raceSession(
  goal: PlanGoal, gk: number, date: number, day: number, range: [number, number] | null, avg: number, dated: boolean
): PlanSession {
  const km = gk;
  const trailLike = isTrail(goal);
  return {
    date, day, type: 'race', title: dated ? tr(`Course : ${goalLabel(goal, gk)}`, `Race: ${goalLabel(goal, gk)}`) : tr(`Votre objectif : ${goalLabel(goal, gk)}`, `Your goal: ${goalLabel(goal, gk)}`),
    minutes: range ? Math.round(km * avg) : null, km: round05(km), rpe: RPE.race, paceRange: range,
    detail: trailLike
      ? tr(`Partez prudemment, marchez les montées raides, mangez et buvez régulièrement dès le début. Gardez de l’énergie pour la fin : c’est le moment de ${dated ? 'la course' : 'votre objectif'}.`, `Start cautiously, walk the steep climbs, eat and drink regularly from the start. Keep some energy for the end: this is the moment of ${dated ? 'the race' : 'your goal'}.`)
      : tr(`Échauffez-vous 10 à 15 min, partez prudemment sur le premier kilomètre, puis installez votre allure. Profitez : c’est le moment de ${dated ? 'la course' : 'votre objectif'}.`, `Warm up for 10 to 15 min, start cautiously over the first kilometre, then settle into your pace. Enjoy: this is the moment of ${dated ? 'the race' : 'your goal'}.`),
    note: null,
  };
}

/** Planned runs ready for the app's Plan screen (same shape as PlannedRunDraft). */
export function toPlannedRuns(
  plan: GeneratedPlan,
  opts: { hour?: number; reminderMinutes?: number | null; from?: number } = {}
): Array<{ title: string; startsAt: number; distanceKm: number | null; reminderMinutes: number | null }> {
  const hour = opts.hour ?? 18;
  const from = opts.from ?? 0;
  const out: Array<{ title: string; startsAt: number; distanceKm: number | null; reminderMinutes: number | null }> = [];
  for (const w of plan.weeks) {
    for (const s of w.sessions) {
      const d = new Date(s.date);
      d.setHours(hour, 0, 0, 0);
      if (d.getTime() <= from) continue;
      out.push({ title: s.title, startsAt: d.getTime(), distanceKm: s.km, reminderMinutes: opts.reminderMinutes ?? 60 });
    }
  }
  return out;
}
