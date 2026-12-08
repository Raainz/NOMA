/**
 * Calendrier des courses (collecte : scripts/calendar). Fonctions pures de filtrage.
 */

export interface Race {
  id: string;
  title: string;
  url: string;
  date: string | null;
  kind: 'road' | 'trail' | 'other';
  place?: string | null;
  distances_km: number[];
  goal: string | null;
  price_from_tnd?: number | null;
  upcoming: boolean;
  needs_review: boolean;
}

/** 2 km et moins : course enfants (étiquette automatique). */
export const KIDS_MAX_KM = 2;

export type RaceKind = 'all' | 'road' | 'trail';
export type RaceDistance = 'all' | 'short' | 'half' | 'long';

/** Plus longue distance de la course. */
export const longest = (r: Race): number => (r.distances_km.length ? Math.max(...r.distances_km) : 0);

/** short = jusqu'à 12 km, half = 13 à 29 km, long = 30 km et plus. Sans distance connue : exclue des filtres de distance. */
export const matchesDistance = (r: Race, d: RaceDistance): boolean => {
  if (d === 'all') return true;
  const km = longest(r);
  if (!km) return false;
  return d === 'short' ? km <= 12 : d === 'half' ? km > 12 && km < 30 : km >= 30;
};

export const filterRaces = (races: Race[], kind: RaceKind, distance: RaceDistance): Race[] =>
  races
    .filter((r) => r.upcoming && r.date)
    .filter((r) => kind === 'all' || r.kind === kind)
    .filter((r) => matchesDistance(r, distance))
    .sort((a, b) => (a.date as string).localeCompare(b.date as string));

export const distanceLabel = (r: Race): string =>
  r.distances_km.length ? r.distances_km.map((d) => `${d} km${d <= KIDS_MAX_KM ? ' (enfants)' : ''}`).join(' · ') : 'Distances à confirmer';
