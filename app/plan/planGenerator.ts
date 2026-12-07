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
export const PLAN_DISCLAIMER =
  'Plan indicatif, généré à partir des informations saisies. Il ne remplace ni un avis médical ni un accompagnement par un coach. En cas de douleur, levez le pied et consultez.';

export type PlanGoal = '5k' | '10k' | '21k';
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
  | 'race';
export type WeekKind = 'build' | 'recovery' | 'taper' | 'race';

export interface PlanInput {
  goal: PlanGoal;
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
  level: PlanLevel;
  daysPerWeek: number;
  startsAt: number;
  raceDate: number | null;
  paceSource: 'vma' | 'recent-time' | 'none';
  vmaKmh: number | null;
  weeks: PlanWeek[];
  peakKm: number;
  warnings: string[];
}

export type RefusalCode = 'invalid' | 'pain' | 'minor' | 'too_soon' | 'too_hard' | 'past_date';
export type PlanResult =
  | { ok: true; plan: GeneratedPlan }
  | { ok: false; code: RefusalCode; message: string };

const DAY_MS = 86_400_000;
const GROWTH = 1.08;
const MAX_GROWTH = 1.1;

export const GOAL_KM: Record<PlanGoal, number> = { '5k': 5, '10k': 10, '21k': 21.0975 };
const GOAL_LABEL: Record<PlanGoal, string> = { '5k': '5 km', '10k': '10 km', '21k': 'semi-marathon' };

/** Minimum weeks needed, by goal and level; null = goal not offered at this level. */
const MIN_WEEKS: Record<PlanGoal, Record<PlanLevel, number | null>> = {
  '5k': { new: 4, reg: 4, adv: 4 },
  '10k': { new: 4, reg: 4, adv: 4 },
  '21k': { new: null, reg: 8, adv: 6 },
};
/** Below this many weeks the plan is generated but flagged as a short preparation. */
const COMFORT_WEEKS: Record<PlanGoal, Record<PlanLevel, number>> = {
  '5k': { new: 8, reg: 6, adv: 4 },
  '10k': { new: 12, reg: 8, adv: 6 },
  '21k': { new: 12, reg: 12, adv: 8 },
};
const DEFAULT_WEEKS: Record<PlanGoal, Record<PlanLevel, number>> = {
  '5k': { new: 8, reg: 6, adv: 6 },
  '10k': { new: 12, reg: 8, adv: 8 },
  '21k': { new: 12, reg: 12, adv: 10 },
};
const MAX_WEEKS: Record<PlanGoal, number> = { '5k': 12, '10k': 16, '21k': 20 };
const PEAK_KM: Record<PlanGoal, Record<PlanLevel, number>> = {
  '5k': { new: 12, reg: 20, adv: 28 },
  '10k': { new: 20, reg: 30, adv: 40 },
  '21k': { new: 30, reg: 42, adv: 55 },
};
const DEFAULT_WEEKLY_KM: Record<PlanLevel, number> = { new: 6, reg: 15, adv: 30 };
const DEFAULT_EASY_PACE: Record<PlanLevel, number> = { new: 7.5, reg: 6.25, adv: 5.5 };
const LONG_CAP_KM: Record<PlanGoal, number> = { '5k': 8, '10k': 12, '21k': 19 };

const TITLES: Record<SessionType, string> = {
  easy: 'Footing d’endurance',
  long: 'Sortie longue',
  recovery: 'Sortie de récupération',
  fartlek: 'Fartlek',
  tempo: 'Tempo / seuil',
  short: 'Fractionné court (30/30)',
  'long-intervals': 'Fractionné long (1 000 m)',
  'race-pace': 'Allure spécifique',
  race: 'Objectif',
};
const RPE: Record<SessionType, string> = {
  easy: '3 – 4',
  long: '4',
  recovery: '2 – 3',
  fartlek: '3 – 8',
  tempo: '7',
  short: '8 – 9',
  'long-intervals': '8',
  'race-pace': '6 – 8',
  race: '9',
};
/** Average pace of a session relative to the easy pace, warm-up and cool-down included. */
const AVG_MULT: Record<SessionType, number> = {
  easy: 1, long: 1.04, recovery: 1.1, fartlek: 0.93, tempo: 0.88, short: 0.9, 'long-intervals': 0.9, 'race-pace': 0.9, race: 1,
};
const VMA_FRACTION: Record<SessionType, [number, number] | null> = {
  easy: [0.6, 0.7], long: [0.6, 0.68], recovery: [0.55, 0.62], tempo: [0.8, 0.9], short: [0.95, 1.05],
  'long-intervals': [0.9, 0.95], 'race-pace': null, fartlek: null, race: null,
};
const RACE_PACE_FRACTION: Record<PlanGoal, [number, number]> = { '5k': [0.9, 0.95], '10k': [0.86, 0.9], '21k': [0.8, 0.85] };
const QUALITY_ROTATION: Record<PlanGoal, SessionType[]> = {
  '5k': ['fartlek', 'short', 'tempo', 'long-intervals'],
  '10k': ['fartlek', 'tempo', 'long-intervals', 'tempo'],
  '21k': ['fartlek', 'tempo', 'tempo', 'long-intervals'],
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
const fail = (code: RefusalCode, message: string): PlanResult => ({ ok: false, code, message });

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
  if (!['5k', '10k', '21k'].includes(input.goal)) return 'Objectif inconnu.';
  if (!['new', 'reg', 'adv'].includes(input.level)) return 'Niveau inconnu.';
  if (!Number.isInteger(input.daysPerWeek) || input.daysPerWeek < 2 || input.daysPerWeek > 5) return 'Choisissez entre 2 et 5 sorties par semaine.';
  if (input.weeklyKm != null && !(input.weeklyKm >= 0 && input.weeklyKm <= 150)) return 'Le volume hebdomadaire doit être compris entre 0 et 150 km.';
  if (input.vmaKmh != null && !(input.vmaKmh >= 8 && input.vmaKmh <= 25)) return 'La VMA doit être comprise entre 8 et 25 km/h.';
  if (input.recentTime != null) {
    const { distanceKm, seconds } = input.recentTime;
    const speed = distanceKm / (seconds / 3600);
    if (!(distanceKm > 0) || !(seconds > 0) || !(speed >= 2 && speed <= 25)) return 'Ce temps récent semble irréaliste : vérifiez la distance et le temps (ex. 5 km en 30:00).';
  }
  if (input.age != null && !(input.age >= 5 && input.age <= 100)) return 'Âge invalide.';
  return null;
}

/* ---------- session text ---------- */
function describe(type: SessionType, minutes: number, goal: PlanGoal, km: number): string {
  const core = Math.max(10, minutes - 20);
  switch (type) {
    case 'easy':
      return `Footing facile de ${minutes} min, à une allure où vous pouvez parler en phrases complètes.`;
    case 'recovery':
      return `${minutes} min très tranquilles, plus lent que votre footing habituel.`;
    case 'long':
      return `Sortie longue de ${minutes} min (environ ${km} km), allure confortable. Buvez régulièrement.`;
    case 'fartlek':
      return `10 min d’échauffement, puis ${Math.max(10, minutes - 20)} min en alternant 1 min rapide et 2 min lentes, puis 10 min de retour au calme.`;
    case 'tempo': {
      const c = clamp(core, 10, 35);
      return c <= 20
        ? `15 min d’échauffement, ${c} min à allure « confortablement dure », 5 à 10 min de retour au calme.`
        : `15 min d’échauffement, 2 × ${Math.round(c / 2)} min à allure « confortablement dure » (3 min de trot entre les blocs), 5 à 10 min de retour au calme.`;
    }
    case 'long-intervals': {
      const reps = clamp(Math.floor(core / 7), 3, 7);
      return `15 min d’échauffement, ${reps} × 1 000 m à allure soutenue (2 min de trot entre les répétitions), retour au calme.`;
    }
    case 'short': {
      const sets = clamp(Math.floor(core / 13), 1, 3);
      return `15 min d’échauffement, ${sets} série${sets > 1 ? 's' : ''} de 10 × (30 s rapide / 30 s trot), 3 min entre les séries, retour au calme.`;
    }
    case 'race-pace': {
      let block = goal === '5k' ? 4 : goal === '10k' ? 8 : 10;
      let n = clamp(Math.floor(core / (block + 3)), 2, 4);
      if (n === 2 && core < 2 * (block + 3)) block = Math.max(3, Math.floor((core - 3) / 2));
      n = Math.max(2, n);
      return `15 min d’échauffement, ${n} × ${block} min à l’allure de votre objectif (3 min de trot entre les blocs), retour au calme.`;
    }
    default:
      return '';
  }
}

/* ---------- main ---------- */
export function generatePlan(input: PlanInput, now: number = Date.now()): PlanResult {
  const invalid = validate(input);
  if (invalid) return fail('invalid', invalid);
  if (input.painNow) {
    return fail('pain', 'Vous signalez une douleur ou une blessure : nous ne générons pas de plan dans ce cas. Faites-vous examiner, puis revenez quand vous êtes prêt.');
  }
  if (input.age != null && input.age < 18) {
    return fail('minor', 'Ce plan est conçu pour les adultes. Pour un jeune coureur, parlez-en à un éducateur sportif ou à un médecin.');
  }
  const { goal, level, daysPerWeek } = input;
  const minWeeks = MIN_WEEKS[goal][level];
  if (minWeeks === null) {
    return fail('too_hard', 'Un semi-marathon est un objectif trop éloigné pour un début. Commencez par le plan 5 km, puis 10 km : le semi viendra ensuite.');
  }

  const start = input.startDate ?? now;
  const warnings: string[] = [];
  let week0 = startOfWeek(start);
  let n: number;
  let raceDay: number | null = null;

  if (input.raceDate != null) {
    raceDay = startOfDay(input.raceDate);
    if (raceDay <= startOfDay(start)) return fail('past_date', 'La date de la course doit être dans le futur.');
    n = weeksBetween(week0, startOfWeek(raceDay)) + 1;
  } else {
    n = DEFAULT_WEEKS[goal][level];
  }
  if (n < minWeeks) {
    return fail('too_soon', `Il faut au moins ${minWeeks} semaines pour préparer ${GOAL_LABEL[goal] === 'semi-marathon' ? 'un semi-marathon' : GOAL_LABEL[goal]} de façon prudente depuis ce niveau. Choisissez une date plus éloignée ou un objectif plus court.`);
  }
  if (n < COMFORT_WEEKS[goal][level]) {
    warnings.push(`Préparation courte (${n} semaines) : le plan reste prudent, mais visez plutôt ${COMFORT_WEEKS[goal][level]} semaines si vous le pouvez. Si une douleur apparaît, ralentissez ou reportez l’objectif.`);
  }
  let shifted = false;
  if (n > MAX_WEEKS[goal]) {
    const shift = n - MAX_WEEKS[goal];
    week0 = addDays(week0, 7 * shift);
    n = MAX_WEEKS[goal];
    shifted = true;
    warnings.push(`Votre course est dans plus de ${n} semaines : le plan commence ${shift} semaine${shift > 1 ? 's' : ''} plus tard. D’ici là, gardez votre volume actuel avec des sorties faciles.`);
  }

  /* paces */
  let vma: number | null = null;
  let paceSource: GeneratedPlan['paceSource'] = 'none';
  if (input.vmaKmh != null) { vma = input.vmaKmh; paceSource = 'vma'; }
  else if (input.recentTime) { vma = estimateVma(input.recentTime.distanceKm, input.recentTime.seconds); paceSource = vma === null ? 'none' : 'recent-time'; if (vma === null) warnings.push('Votre temps récent est plus lent que ce que le calcul d’allures peut estimer : le plan donne l’effort à viser (sur 10) plutôt que des allures.'); }
  const easyPace = vma ? 60 / (vma * 0.65) : DEFAULT_EASY_PACE[level];
  const avgPace = (t: SessionType): number => easyPace * AVG_MULT[t];
  const paceRange = (t: SessionType): [number, number] | null => {
    if (!vma) return null;
    const f = t === 'race-pace' ? RACE_PACE_FRACTION[goal] : VMA_FRACTION[t];
    return f ? [60 / (vma * f[1]), 60 / (vma * f[0])] : null;
  };
  if (paceSource === 'none' && !input.recentTime) warnings.push('Sans VMA ni temps récent, le plan donne l’effort à viser (sur 10) mais pas d’allure. Ajoutez un temps récent pour obtenir des allures estimées.');

  /* volume */
  const minMinutes = level === 'new' ? 15 : 20;
  const minVolume = (daysPerWeek * minMinutes) / easyPace;
  const baseline = Math.max(input.weeklyKm ?? DEFAULT_WEEKLY_KM[level], minVolume);
  const peak = Math.max(PEAK_KM[goal][level], baseline);
  const longCap = Math.min(LONG_CAP_KM[goal], (goal === '5k' ? 75 : goal === '10k' ? 105 : 150) / (easyPace * AVG_MULT.long));

  const kinds: WeekKind[] = [];
  for (let i = 0; i < n; i++) {
    if (i === n - 1) kinds.push('race');
    else if (goal === '21k' && i === n - 2) kinds.push('taper');
    else if ((i + 1) % 4 === 0 && i < n - 2) kinds.push('recovery');
    else kinds.push('build');
  }
  const nBuild = kinds.filter((k) => k === 'build').length;

  const weeks: PlanWeek[] = [];
  let base = baseline;
  let buildIdx = 0;
  let reachedPeak = baseline;

  for (let i = 0; i < n; i++) {
    const kind = kinds[i];
    const startsAt = addDays(week0, 7 * i);
    let target: number;
    if (kind === 'build') {
      if (buildIdx > 0) base = Math.min(peak, base * GROWTH, base * MAX_GROWTH);
      target = base;
      reachedPeak = Math.max(reachedPeak, target);
    } else if (kind === 'recovery') target = base * 0.75;
    else if (kind === 'taper') target = base * 0.7;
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
      if (kind === 'recovery') return 'easy';
      if (kind === 'taper' || kind === 'race') return level === 'new' ? 'easy' : 'race-pace';
      if (level === 'new') return buildIdx >= 2 ? 'fartlek' : 'easy';
      if (buildIdx === nBuild - 1 || buildIdx === nBuild - 3) return 'race-pace';
      return QUALITY_ROTATION[goal][buildIdx % 4];
    })();

    const sessions: PlanSession[] = [];
    slots.forEach((s, k) => {
      const type: SessionType = s.role === 'long' ? 'long' : s.role === 'quality' ? qualityType : 'easy';
      const pace = avgPace(type);
      let minutes = round5(km[k] * pace);
      minutes = Math.max(minutes, minMinutes);
      const dist = round05(minutes / pace);
      const note =
        level === 'new' && i < 3 && (type === 'easy' || type === 'long')
          ? 'Alternez course lente et marche (par exemple 2 min / 1 min) autant que nécessaire.'
          : kind === 'recovery' && s.role === 'quality'
            ? 'Semaine plus légère : on récupère pour mieux progresser.'
            : null;
      sessions.push({
        date: addDays(week0, 7 * i + s.day), day: s.day, type, title: TITLES[type], minutes, km: dist,
        rpe: RPE[type], paceRange: paceRange(type), detail: describe(type, minutes, goal, dist), note,
      });
    });

    /* race week: keep a day of rest before the race, drop what comes after */
    let finalSessions = sessions;
    if (kind === 'race') {
      if (raceDay !== null) {
        finalSessions = sessions.filter((s) => s.date < addDays(raceDay as number, -1));
        const dayIdx = (new Date(raceDay).getDay() + 6) % 7;
        finalSessions.push(raceSession(goal, raceDay, dayIdx, paceRange('race-pace'), avgPace('race-pace'), true));
      } else {
        const lastDay = Math.max(...SLOTS[daysPerWeek].map((s) => s.day));
        finalSessions.push(raceSession(goal, addDays(week0, 7 * i + lastDay), lastDay, paceRange('race-pace'), avgPace('race-pace'), false));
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
    warnings.push('Avec le temps disponible et une progression prudente (environ 8 % de volume par semaine), votre volume final restera modeste. C’est suffisant pour terminer l’objectif, sans viser un chrono.');
  }
  if (goal === '21k' && daysPerWeek < 3) warnings.push('Pour un semi-marathon, 3 sorties par semaine au minimum sont recommandées.');
  if (level === 'new' || (input.age != null && input.age >= 40)) {
    warnings.push('Avant de démarrer ou de reprendre une activité régulière, un avis médical est conseillé, surtout après une longue pause ou si vous avez un doute sur votre santé.');
  }

  return {
    ok: true,
    plan: {
      version: PLAN_VERSION, indicative: true, disclaimer: PLAN_DISCLAIMER, goal, level, daysPerWeek,
      startsAt: weeks[0].startsAt, raceDate: raceDay, paceSource, vmaKmh: vma ? Math.round(vma * 10) / 10 : null,
      weeks, peakKm: Math.max(...weeks.map((w) => w.targetKm)), warnings,
    },
  };
}

function raceSession(
  goal: PlanGoal, date: number, day: number, range: [number, number] | null, avg: number, dated: boolean
): PlanSession {
  const km = GOAL_KM[goal];
  return {
    date, day, type: 'race', title: dated ? `Course : ${GOAL_LABEL[goal]}` : `Votre objectif : ${GOAL_LABEL[goal]}`,
    minutes: range ? Math.round(km * avg) : null, km: round05(km), rpe: RPE.race, paceRange: range,
    detail: `Échauffez-vous 10 à 15 min, partez prudemment sur le premier kilomètre, puis installez votre allure. Profitez : c’est le moment de ${dated ? 'la course' : 'votre objectif'}.`,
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
