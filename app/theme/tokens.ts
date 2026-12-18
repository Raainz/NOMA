/**
 * NOMA design tokens (single source of truth).
 *
 * Direction « Mix » (v1.1) : l'audace éditoriale d'une marque de running premium
 * (titres en capitales très serrés, libellés en police mono, bandeaux de chiffres,
 * sélection par bordure épaisse) posée sur la douceur méditerranéenne de NOMA
 * (Sable, angles arrondis, ciel et courbes de niveau).
 *
 * Rôles des couleurs :
 * - Carbone + Sable : structure (fonds, texte, navigation).
 * - Corail : action et mise en avant (boutons principaux, sélection, record, période en cours, tracé).
 * - Sauge marine + Bleu ciel : données secondaires (graphiques, relief, météo, informations).
 * Le vert lime de la version 1.0 est retiré : le guide de marque déconseille les néons.
 * Voir docs/REDESIGN_MIX.md.
 */

export const colors = {
  // Brand
  carbon: '#141916',
  sand: '#F5F1E8',
  coral: '#FF704F',
  seaGreen: '#4C8F89',
  sky: '#9CC8D8',

  // Brand tints
  /** Haut du dégradé de ciel (accueil). */
  skyTint: '#CFE3EA',
  /** Bleu ciel très pâle : fond d'une ligne mise en avant sur fond clair. */
  skyWash: '#E3EFF3',
  /** Sable un peu plus foncé : pistes de graphique, blocs de date. */
  sandDeep: '#ECE7DA',

  // Functional
  text: '#202522',
  /** Slightly darker than the spec (#737A75) so small captions reach 4.5:1 on sand. */
  textSecondary: '#666D68',
  surface: '#FFFFFF',
  /** Texte et icônes sur fond Succès ou Erreur. */
  white: '#FFFFFF',
  surfaceSand: '#FBF9F4',
  border: '#E5E0D6',
  /** Contour des puces non sélectionnées (plus marqué que `border`). */
  borderStrong: '#CFC8B8',
  success: '#267F7B',
  warning: '#D99A42',
  error: '#C94F45',
  inactive: '#9AA39B',

  // Dark surfaces (mode course, cartes sombres, barre de navigation)
  runBackground: '#101715',
  /** Bloc surélevé sur fond sombre. */
  carbonRaised: '#1A2320',
  /** Séparateur sur fond sombre. */
  carbonLine: '#2F3833',
  /** Texte secondaire sur fond sombre (contraste 9:1 sur Carbone). */
  textOnDarkMuted: '#B9C0BA',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };

/** Rayons : petits contrôles 12, boutons 18, cartes 22, barre de navigation 24, feuilles 28. */
export const radius = { control: 12, button: 18, card: 22, nav: 24, sheet: 28, pill: 999 };

/** Épaisseurs de bordure : discrète, puis sélection (corail, inspirée des cartes de course). */
export const borderWidth = { hairline: 1, strong: 1.5, selected: 3 };

export const fonts = {
  /** Titres en capitales très serrés et grands chiffres. */
  display: 'PlusJakartaSans_800ExtraBold',
  /** Chiffres et valeurs en gras sans capitales (temps, heures). */
  headingBold: 'PlusJakartaSans_700Bold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  /** Micro-libellés en capitales (dates, unités, catégories, étapes). */
  mono: 'JetBrainsMono_500Medium',
};

export const typeScale = {
  display: { fontSize: 40, lineHeight: 40 },
  h1: { fontSize: 32, lineHeight: 32 },
  h2: { fontSize: 24, lineHeight: 26 },
  h3: { fontSize: 18, lineHeight: 21 },
  body: { fontSize: 15, lineHeight: 22 },
  secondary: { fontSize: 13, lineHeight: 19 },
  caption: { fontSize: 11, lineHeight: 15 },
};

/**
 * Letter-spacing in px for the display font (uppercase, editorial).
 * -0.03 em for large titles (30 px and up), -0.015 em from 24 px, and a slight +0.01 em below:
 * small uppercase text needs air, otherwise the spaces between words disappear.
 * React Native takes absolute values, so it is computed from the font size.
 */
export const tightTracking = (fontSize: number) => {
  const em = fontSize >= 30 ? -0.03 : fontSize >= 24 ? -0.015 : 0.01;
  return Math.round(fontSize * em * 10) / 10;
};

/** Letter-spacing in px for mono labels: about +0.06 em. */
export const monoTracking = (fontSize: number) => Math.round(fontSize * 0.06 * 10) / 10;

/** Animation durations (ms), per the design system. */
export const motion = {
  press: 120,
  select: 160,
  screen: 220,
  sheet: 260,
  route: 800,
  chart: 350,
  skeleton: 1400,
};

/** Minimum touch target (px). */
export const TOUCH_TARGET = 44;
