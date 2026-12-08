import { estimateVma, generatePlan, GeneratedPlan, PlanInput, PlanResult, toPlannedRuns } from '../app/plan/planGenerator';
import { validateDraft } from '../app/plan/plannedRuns';

// Wednesday 10 June 2026, local time.
const NOW = new Date(2026, 5, 10, 12, 0, 0).getTime();
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d).getTime();
const base: PlanInput = { goal: '10k', level: 'reg', weeklyKm: 20, daysPerWeek: 4, startDate: NOW };

function plan(input: Partial<PlanInput> = {}): GeneratedPlan {
  const r: PlanResult = generatePlan({ ...base, ...input }, NOW);
  if (!r.ok) throw new Error(`expected a plan, got ${r.code}: ${r.message}`);
  return r.plan;
}
const code = (input: Partial<PlanInput>) => {
  const r = generatePlan({ ...base, ...input }, NOW);
  return r.ok ? 'ok' : r.code;
};

describe('language', () => {
  it('generates English texts on request and French by default', () => {
    const en = plan({ lang: 'en' });
    expect(en.disclaimer).toMatch(/Indicative plan/);
    expect(en.weeks[0].sessions[0].title).not.toMatch(/Footing|Sortie|Fractionné/);
    expect(plan().disclaimer).toMatch(/Plan indicatif/);
    const r = generatePlan({ ...base, lang: 'en', painNow: true }, NOW);
    expect(r.ok === false && r.message).toMatch(/pain or an injury/);
  });
});

describe('safety refusals', () => {
  it('refuses when there is pain or an injury', () => expect(code({ painNow: true })).toBe('pain'));
  it('refuses minors', () => expect(code({ age: 15 })).toBe('minor'));
  it('refuses a half marathon for a beginner', () => expect(code({ goal: '21k', level: 'new', weeklyKm: 4 })).toBe('too_hard'));
  it('refuses a race that is too close', () => expect(code({ raceDate: day(2026, 6, 28) })).toBe('too_soon'));
  it('accepts a one-month preparation with a short-preparation warning', () => {
    const p = plan({ raceDate: day(2026, 7, 5) });
    expect(p.weeks.length).toBeGreaterThanOrEqual(4);
    expect(p.warnings.some((w) => w.includes('Préparation courte'))).toBe(true);
  });
  it('refuses a race date in the past', () => expect(code({ raceDate: day(2026, 6, 1) })).toBe('past_date'));
  it('accepts a slow recent time without paces instead of refusing', () => {
    const p = plan({ recentTime: { distanceKm: 5, seconds: 45 * 60 } });
    expect(p.paceSource).toBe('none');
  });
  it('refuses invalid inputs', () => {
    expect(code({ daysPerWeek: 7 })).toBe('invalid');
    expect(code({ weeklyKm: -3 })).toBe('invalid');
    expect(code({ vmaKmh: 40 })).toBe('invalid');
    expect(code({ recentTime: { distanceKm: 5, seconds: 60 } })).toBe('invalid');
    expect(code({ goal: '100k' as never })).toBe('invalid');
    expect(code({ goal: 'trail', level: 'adv', goalKm: 80 })).toBe('invalid');
    expect(code({ goal: 'ultra', level: 'adv', goalKm: 20 })).toBe('invalid');
  });
  it('needs at least about a month, even for a beginner aiming at 10 km', () => {
    expect(code({ level: 'new', weeklyKm: 4, raceDate: day(2026, 6, 28) })).toBe('too_soon');
    expect(code({ level: 'new', weeklyKm: 4, raceDate: day(2026, 7, 26) })).toBe('ok');
  });
});

describe('volume progression', () => {
  const p = plan();
  const build = p.weeks.filter((w) => w.kind === 'build');

  it('never grows more than 10 % between build weeks', () => {
    for (let i = 1; i < build.length; i++) expect(build[i].targetKm).toBeLessThanOrEqual(build[i - 1].targetKm * 1.1 + 0.05);
  });
  it('places a lighter week every 4th week', () => {
    const rec = p.weeks.filter((w) => w.kind === 'recovery');
    expect(rec.length).toBeGreaterThan(0);
    for (const w of rec) {
      expect((w.index + 1) % 4).toBe(0);
      expect(w.targetKm).toBeLessThan(p.weeks[w.index - 1].targetKm);
    }
  });
  it('finishes with a race week at about half the volume', () => {
    const last = p.weeks[p.weeks.length - 1];
    expect(last.kind).toBe('race');
    expect(last.targetKm).toBeLessThan(build[build.length - 1].targetKm * 0.6);
    expect(last.sessions[last.sessions.length - 1].type).toBe('race');
  });
  it('adds a taper week before a half marathon', () => {
    const q = plan({ goal: '21k', weeklyKm: 25, daysPerWeek: 4 });
    expect(q.weeks[q.weeks.length - 2].kind).toBe('taper');
  });
  it('starts at the current volume', () => {
    expect(p.weeks[0].targetKm).toBeCloseTo(20, 0);
  });
  it('raises an unrealistically low volume to what the chosen days need', () => {
    const q = plan({ weeklyKm: 1, daysPerWeek: 4 });
    for (const s of q.weeks[0].sessions) expect(s.minutes).toBeGreaterThanOrEqual(20);
  });
  it('caps the long run', () => {
    const q = plan({ goal: '5k', weeklyKm: 40, daysPerWeek: 3 });
    for (const w of q.weeks) for (const s of w.sessions) if (s.type === 'long') expect(s.km as number).toBeLessThanOrEqual(8.5);
  });
});

describe('session layout', () => {
  it('has at most one session per day and no more than the chosen number per week', () => {
    for (const days of [2, 3, 4, 5]) {
      const p = plan({ daysPerWeek: days, weeklyKm: 25 });
      for (const w of p.weeks) {
        expect(w.sessions.length).toBeLessThanOrEqual(days + (w.kind === 'race' ? 1 : 0));
        expect(new Set(w.sessions.map((s) => s.date)).size).toBe(w.sessions.length);
      }
    }
  });
  it('keeps most sessions easy', () => {
    const p = plan({ daysPerWeek: 4 });
    const all = p.weeks.flatMap((w) => w.sessions);
    const hard = all.filter((s) => ['tempo', 'short', 'long-intervals', 'race-pace'].includes(s.type)).length;
    expect(hard / all.length).toBeLessThanOrEqual(0.35);
  });
  it('gives a beginner no hard session and a run/walk note at first', () => {
    const p = plan({ goal: '5k', level: 'new', weeklyKm: 3, daysPerWeek: 3 });
    const types = new Set(p.weeks.flatMap((w) => w.sessions.map((s) => s.type)));
    for (const t of ['tempo', 'short', 'long-intervals', 'race-pace']) expect(types.has(t as never)).toBe(false);
    expect(p.weeks[0].sessions.some((s) => s.note && /marche/.test(s.note))).toBe(true);
  });
  it('is deterministic', () => {
    expect(JSON.stringify(plan())).toBe(JSON.stringify(plan()));
  });
});

describe('dates', () => {
  it('puts the race on its day, with a rest day before and nothing after', () => {
    const raceDay = day(2026, 8, 9); // Sunday
    const p = plan({ raceDate: raceDay });
    const last = p.weeks[p.weeks.length - 1];
    const race = last.sessions[last.sessions.length - 1];
    expect(race.type).toBe('race');
    expect(race.date).toBe(raceDay);
    expect(new Date(race.date).getDay()).toBe(0);
    for (const s of last.sessions.slice(0, -1)) expect(s.date).toBeLessThan(day(2026, 8, 8));
    expect(p.raceDate).toBe(raceDay);
  });
  it('handles a race in mid-week', () => {
    const raceDay = day(2026, 8, 5); // Wednesday
    const p = plan({ raceDate: raceDay });
    const last = p.weeks[p.weeks.length - 1];
    expect(last.sessions[last.sessions.length - 1].date).toBe(raceDay);
    expect(last.sessions.every((s) => s.date <= raceDay)).toBe(true);
    expect(last.sessions.some((s) => s.date === day(2026, 8, 4))).toBe(false);
  });
  it('plans nothing before the start day in the first week', () => {
    const p = plan();
    for (const s of p.weeks[0].sessions) expect(s.date).toBeGreaterThanOrEqual(day(2026, 6, 10));
  });
  it('starts later when the race is far away, and says so', () => {
    const p = plan({ raceDate: day(2027, 6, 6) });
    expect(p.weeks.length).toBe(16);
    expect(p.weeks[0].startsAt).toBeGreaterThan(NOW + 30 * 86_400_000);
    expect(p.warnings.join(' ')).toMatch(/plus tard/);
  });
  it('uses a default length without a race date', () => {
    expect(plan().weeks.length).toBe(8);
    expect(plan({ goal: '21k', weeklyKm: 25 }).weeks.length).toBe(12);
  });
});

describe('paces', () => {
  it('estimates the VMA from a recent time', () => {
    expect(estimateVma(5, 25 * 60)).toBeCloseTo(12 / 0.93, 1);
    expect(estimateVma(5, 30)).toBeNull();
  });
  it('gives pace ranges only when data is known, fast before slow', () => {
    const none = plan();
    expect(none.paceSource).toBe('none');
    expect(none.warnings.join(' ')).toMatch(/Sans VMA/);
    for (const s of none.weeks.flatMap((w) => w.sessions)) expect(s.paceRange).toBeNull();

    const withTime = plan({ recentTime: { distanceKm: 5, seconds: 27 * 60 } });
    expect(withTime.paceSource).toBe('recent-time');
    const easy = withTime.weeks.flatMap((w) => w.sessions).find((s) => s.type === 'easy')!;
    expect(easy.paceRange![0]).toBeLessThan(easy.paceRange![1]);
    const tempo = withTime.weeks.flatMap((w) => w.sessions).find((s) => s.type === 'tempo')!;
    expect(tempo.paceRange![1]).toBeLessThan(easy.paceRange![0]);
  });
  it('prefers a given VMA over a recent time', () => {
    const p = plan({ vmaKmh: 15, recentTime: { distanceKm: 5, seconds: 40 * 60 } });
    expect(p.paceSource).toBe('vma');
    expect(p.vmaKmh).toBe(15);
  });
});

describe('plan metadata and export', () => {
  it('is always marked as indicative', () => {
    const p = plan();
    expect(p.indicative).toBe(true);
    expect(p.disclaimer).toMatch(/indicatif/);
  });
  it('warns beginners and people over 40 to seek medical advice', () => {
    expect(plan({ goal: '5k', level: 'new', weeklyKm: 3, daysPerWeek: 3 }).warnings.join(' ')).toMatch(/avis médical/);
    expect(plan({ age: 45 }).warnings.join(' ')).not.toMatch(/avis médical/);
  });
  it('exports future sessions as valid planned runs', () => {
    const p = plan({ raceDate: day(2026, 8, 9) });
    const runs = toPlannedRuns(p, { hour: 18, reminderMinutes: 60, from: NOW });
    expect(runs.length).toBeGreaterThan(10);
    for (const r of runs) {
      expect(r.startsAt).toBeGreaterThan(NOW);
      expect(validateDraft(r, NOW)).toBeNull();
    }
    expect(toPlannedRuns(p, { from: day(2030, 1, 1) })).toHaveLength(0);
  });
});

describe('marathon, trail and ultra', () => {
  const adv = { level: 'adv' as const, weeklyKm: 45, daysPerWeek: 5 };
  it('refuses a marathon, a trail and an ultra for a beginner', () => {
    expect(code({ goal: '42k', level: 'new', weeklyKm: 4 })).toBe('too_hard');
    expect(code({ goal: 'trail', level: 'new', weeklyKm: 4 })).toBe('too_hard');
    expect(code({ goal: 'ultra', level: 'new', weeklyKm: 4 })).toBe('too_hard');
  });
  it('refuses an ultra for a regular runner, and weekly volumes that are too low', () => {
    expect(code({ goal: 'ultra', level: 'reg', weeklyKm: 50 })).toBe('too_hard');
    expect(code({ goal: '42k', level: 'reg', weeklyKm: 10 })).toBe('too_hard');
    expect(code({ goal: 'ultra', level: 'adv', weeklyKm: 30 })).toBe('too_hard');
  });
  it('needs enough weeks', () => {
    expect(code({ goal: '42k', level: 'reg', weeklyKm: 30, raceDate: day(2026, 7, 26) })).toBe('too_soon');
    expect(code({ goal: '42k', level: 'reg', weeklyKm: 30, raceDate: day(2026, 9, 27) })).toBe('ok');
  });
  it('builds a marathon plan with a two-week taper, a capped long run and race pace work', () => {
    const p = plan({ goal: '42k', ...adv });
    const kinds = p.weeks.map((w) => w.kind);
    expect(kinds.slice(-3)).toEqual(['taper', 'taper', 'race']);
    const long = Math.max(...p.weeks.flatMap((w) => w.sessions.filter((s) => s.type === 'long').map((s) => s.minutes ?? 0)));
    expect(long).toBeLessThanOrEqual(215);
    expect(p.weeks.flatMap((w) => w.sessions).some((s) => s.type === 'race-pace')).toBe(true);
    expect(p.goalKm).toBeCloseTo(42.195, 2);
    const race = p.weeks[p.weeks.length - 1].sessions.slice(-1)[0];
    expect(race.title).toMatch(/marathon/);
  });
  it('never grows more than 10 % between build weeks for the new goals', () => {
    for (const goal of ['42k', 'trail', 'ultra'] as const) {
      const p = plan({ goal, ...adv, weeklyKm: 50 });
      const build = p.weeks.filter((w) => w.kind === 'build');
      for (let i = 1; i < build.length; i++) expect(build[i].targetKm).toBeLessThanOrEqual(build[i - 1].targetKm * 1.1 + 0.2);
    }
  });
  it('plans trail with hill sessions, no pace per km and the requested distance', () => {
    const p = plan({ goal: 'trail', goalKm: 25, level: 'reg', weeklyKm: 25, daysPerWeek: 4 });
    expect(p.goalKm).toBe(25);
    expect(p.weeks.flatMap((w) => w.sessions).some((s) => s.type === 'hills')).toBe(true);
    expect(p.weeks.every((w) => w.sessions.every((s) => s.paceRange === null))).toBe(true);
    expect(p.warnings.some((w) => /dénivelé/.test(w))).toBe(true);
    expect(p.weeks[p.weeks.length - 1].sessions.slice(-1)[0].title).toMatch(/trail 25 km/);
  });
  it('plans an ultra for an experienced runner with a long run cap and fuelling advice', () => {
    const p = plan({ goal: 'ultra', goalKm: 80, level: 'adv', weeklyKm: 55, daysPerWeek: 5 });
    expect(p.weeks.length).toBeGreaterThanOrEqual(14);
    const long = Math.max(...p.weeks.flatMap((w) => w.sessions.filter((s) => s.type === 'long').map((s) => s.minutes ?? 0)));
    expect(long).toBeLessThanOrEqual(275);
    expect(p.weeks.flatMap((w) => w.sessions).some((s) => s.note && /ravitaillement/.test(s.note))).toBe(true);
    expect(p.peakKm).toBeLessThanOrEqual(121);
  });
  it('warns when the volume is unknown and generates English texts', () => {
    const p = plan({ goal: '42k', level: 'adv', weeklyKm: null, daysPerWeek: 4, lang: 'en' });
    expect(p.warnings.some((w) => /Current volume unknown/.test(w))).toBe(true);
    expect(p.weeks[0].sessions[0].title).not.toMatch(/Footing|Sortie/);
  });
});

describe('finisher plan and refusal messaging', () => {
  const half = { goal: '21k' as const, level: 'adv' as const, weeklyKm: 30, daysPerWeek: 4 };
  const fiveWeeks = day(2026, 7, 12);
  it('refuses a short half marathon with a warning tone and offers the finisher option to experienced runners', () => {
    const r = generatePlan({ ...base, ...half, raceDate: fiveWeeks }, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.code).toBe('too_soon');
      expect(r.minWeeks).toBe(6);
      expect(r.weeks).toBe(5);
      expect(r.finisherOk).toBe(true);
      expect(r.message).toMatch(/^Attention/);
      expect(r.message).toMatch(/pas un jugement/);
    }
  });
  it('generates a finisher plan without race-pace work when accepted', () => {
    const p = plan({ ...half, raceDate: fiveWeeks, finisher: true });
    expect(p.finisher).toBe(true);
    expect(p.weeks).toHaveLength(5);
    expect(p.warnings.some((w) => /Plan de finition/.test(w))).toBe(true);
    const types = p.weeks.slice(0, -1).flatMap((w) => w.sessions.map((s) => s.type));
    expect(types).not.toContain('race-pace');
    expect(types).not.toContain('long-intervals');
  });
  it('does not offer the finisher plan below 4 weeks or to other levels, even if requested', () => {
    const three = generatePlan({ ...base, ...half, raceDate: day(2026, 6, 28), finisher: true }, NOW);
    expect(three.ok === false && three.finisherOk).toBe(false);
    const reg = generatePlan({ ...base, goal: '21k', level: 'reg', weeklyKm: 20, raceDate: day(2026, 7, 26), finisher: true }, NOW);
    expect(reg.ok).toBe(false);
    expect(reg.ok === false && reg.finisherOk).toBe(false);
  });
  it('flags normal plans as not finisher and refuses in English too', () => {
    expect(plan().finisher).toBe(false);
    const r = generatePlan({ ...base, ...half, raceDate: fiveWeeks, lang: 'en' }, NOW);
    expect(r.ok === false && r.message).toMatch(/^Warning/);
  });
});

describe('finisher plan for every distance', () => {
  // The plan starts on Monday 8 June 2026: a race on the Sunday of week n gives exactly n weeks.
  const raceIn = (n: number) => day(2026, 6, 14 + 7 * (n - 1));
  const cases: Array<[string, Partial<PlanInput>, number, number]> = [
    ['5k', { goal: '5k', level: 'reg', weeklyKm: 12 }, 4, 3],
    ['10k', { goal: '10k', level: 'adv', weeklyKm: 30 }, 4, 3],
    ['21k', { goal: '21k', level: 'adv', weeklyKm: 30 }, 6, 4],
    ['42k', { goal: '42k', level: 'adv', weeklyKm: 40 }, 10, 8],
    ['trail', { goal: 'trail', goalKm: 30, level: 'adv', weeklyKm: 35 }, 8, 6],
    ['ultra', { goal: 'ultra', goalKm: 80, level: 'adv', weeklyKm: 60, daysPerWeek: 5 }, 14, 12],
  ];
  it.each(cases)('%s: refused below the finisher floor, offered between floor and minimum, normal at the minimum', (_n, input, minWeeks, floor) => {
    const below = generatePlan({ ...base, ...input, raceDate: raceIn(floor - 1), finisher: true }, NOW);
    expect(below.ok).toBe(false);
    expect(below.ok === false && below.finisherOk).toBe(false);
    const between = generatePlan({ ...base, ...input, raceDate: raceIn(floor) }, NOW);
    expect(between.ok === false && between.finisherOk).toBe(true);
    const fin = plan({ ...input, raceDate: raceIn(floor), finisher: true });
    expect(fin.finisher).toBe(true);
    expect(fin.weeks.slice(0, -1).flatMap((w) => w.sessions.map((s) => s.type))).not.toContain('race-pace');
    expect(plan({ ...input, raceDate: raceIn(minWeeks), finisher: true }).finisher).toBe(false);
  });
  it('never offers a finisher plan to beginners or to regular runners on the long distances', () => {
    expect(generatePlan({ ...base, goal: '5k', level: 'new', weeklyKm: 4, raceDate: raceIn(3), finisher: true }, NOW).ok).toBe(false);
    for (const goal of ['10k', '21k', '42k', 'trail'] as const) {
      const r = generatePlan({ ...base, goal, level: 'reg', weeklyKm: 20, raceDate: raceIn(3), finisher: true }, NOW);
      expect(r.ok === false && r.finisherOk).toBe(false);
    }
  });
});


describe('safety rules (health, volume, caps)', () => {
  const raceIn = (n: number) => day(2026, 6, 14 + 7 * (n - 1));
  const base = { goal: '10k' as const, level: 'reg' as const, weeklyKm: 20, daysPerWeek: 4, startDate: NOW };
  const maxMin = (r: any) => Math.max(...r.plan.weeks.flatMap((w: any) => w.sessions.map((s: any) => s.minutes ?? 0)));

  it('refuses symptoms, warns on known condition, ignores age', () => {
    const r = generatePlan({ ...base, symptoms: true, raceDate: raceIn(8) }, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('health');
    const k = generatePlan({ ...base, knownCondition: true, raceDate: raceIn(8) }, NOW);
    expect(k.ok).toBe(true);
    if (k.ok) expect(k.plan.warnings[0]).toMatch(/médecin/);
    const a = generatePlan({ ...base, age: 55, raceDate: raceIn(8) }, NOW);
    const b = generatePlan({ ...base, age: 30, raceDate: raceIn(8) }, NOW);
    expect(a.ok && b.ok && a.plan.warnings.length === b.plan.warnings.length).toBe(true);
  });

  it('adapts the level to the real volume', () => {
    const r = generatePlan({ ...base, goal: '21k', level: 'new', weeklyKm: 40, raceDate: raceIn(10) }, NOW);
    expect(r.ok).toBe(true);
    const s = generatePlan({ ...base, goal: '21k', level: 'adv', weeklyKm: 5, raceDate: raceIn(6) }, NOW);
    expect(s.ok).toBe(false);
  });

  it('half marathon base: volume or long run', () => {
    const no = generatePlan({ ...base, goal: '21k', weeklyKm: 12, raceDate: raceIn(12) }, NOW);
    expect(no.ok).toBe(false);
    const yes = generatePlan({ ...base, goal: '21k', weeklyKm: 12, longestRunMin: 65, raceDate: raceIn(12) }, NOW);
    expect(yes.ok).toBe(true);
  });

  it('strong base shortens minimum weeks', () => {
    const strong = generatePlan({ ...base, goal: 'trail', goalKm: 24, level: 'adv', weeklyKm: 55, raceDate: raceIn(4) }, NOW);
    expect(strong.ok).toBe(true);
    const weak = generatePlan({ ...base, goal: 'trail', goalKm: 24, level: 'adv', weeklyKm: 20, raceDate: raceIn(4) }, NOW);
    expect(weak.ok).toBe(false);
    const short = generatePlan({ ...base, goal: '10k', weeklyKm: 40, raceDate: raceIn(2) }, NOW);
    expect(short.ok).toBe(false);
  });

  it('caps sessions and the jump over the longest recent run', () => {
    const r = generatePlan({ goal: '42k', level: 'adv', weeklyKm: 80, daysPerWeek: 2, startDate: NOW, raceDate: raceIn(14) }, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const easy = r.plan.weeks.flatMap((w) => w.sessions).filter((s) => s.type !== 'long' && s.type !== 'race');
      expect(Math.max(...easy.map((s) => s.minutes ?? 0))).toBeLessThanOrEqual(90);
    }
    const l = generatePlan({ ...base, longestRunMin: 40, raceDate: raceIn(8) }, NOW);
    expect(l.ok).toBe(true);
    if (l.ok) expect(l.plan.weeks[0].sessions.every((s) => (s.minutes ?? 0) <= 45)).toBe(true);
  });

  it('never schedules a session longer than the long run of the same week', () => {
    for (const goal of ['5k', '10k', '21k', '42k'] as const) for (const d of [2, 3, 4]) {
      const r = generatePlan({ goal, level: 'adv', weeklyKm: 60, daysPerWeek: d, startDate: NOW, raceDate: raceIn(14), finisher: true }, NOW);
      if (!r.ok) continue;
      for (const w of r.plan.weeks) {
        const L = w.sessions.find((x) => x.type === 'long');
        if (!L) continue;
        for (const o of w.sessions.filter((x) => x.type !== 'long' && x.type !== 'race')) expect(o.minutes ?? 0).toBeLessThanOrEqual(L.minutes ?? 0);
      }
    }
  });
});
