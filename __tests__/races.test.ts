import { distanceLabel, filterRaces, matchesDistance, Race } from '../app/plan/races';

const mk = (o: Partial<Race>): Race => ({ id: 'x', title: 't', url: 'u', date: '2027-01-01', kind: 'road', distances_km: [], goal: null, upcoming: true, needs_review: false, ...o });

describe('races', () => {
  it('filters by kind and distance, keeps upcoming sorted by date', () => {
    const rs = [mk({ id: 'b', date: '2027-02-01', kind: 'trail', distances_km: [30] }), mk({ id: 'a', date: '2027-01-01', distances_km: [5, 10] }), mk({ id: 'p', upcoming: false })];
    expect(filterRaces(rs, 'all', 'all').map((r) => r.id)).toEqual(['a', 'b']);
    expect(filterRaces(rs, 'trail', 'all').map((r) => r.id)).toEqual(['b']);
    expect(filterRaces(rs, 'all', 'short').map((r) => r.id)).toEqual(['a']);
    expect(filterRaces(rs, 'all', 'long').map((r) => r.id)).toEqual(['b']);
  });
  it('excludes unknown distances from distance filters only', () => {
    expect(matchesDistance(mk({}), 'short')).toBe(false);
    expect(matchesDistance(mk({}), 'all')).toBe(true);
  });
  it('tags 2 km and below as kids', () => {
    expect(distanceLabel(mk({ distances_km: [1, 7, 21] }))).toBe('1 km (enfants) · 7 km · 21 km');
  });
});
