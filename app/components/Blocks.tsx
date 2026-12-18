/**
 * Small shared layout blocks: screen title, section title, metric, delta, empty text.
 * Direction « Mix » : titres en capitales serrées, libellés mono.
 */

import React from 'react';
import { View, Text } from 'react-native';
import { NOMA_COLORS, FONTS, Display, Kicker, displayStyle } from './UIComponents';

/** Screen title: optional mono kicker above, large display title, optional subtitle below. */
export const ScreenTitle: React.FC<{ title: string; subtitle?: string; kicker?: string }> = ({ title, subtitle, kicker }) => (
  <View style={{ marginBottom: 24 }}>
    {kicker ? <Kicker style={{ marginBottom: 10 }}>{kicker}</Kicker> : null}
    <Display size={36}>{title}</Display>
    {subtitle ? (
      <Text style={{ fontFamily: FONTS.body, fontSize: 15, lineHeight: 22, color: NOMA_COLORS.textSecondary, marginTop: 10 }}>{subtitle}</Text>
    ) : null}
  </View>
);

/** Section title inside a screen or a card: display capitals, 17 px. */
export const SectionTitle: React.FC<{ title: string; right?: React.ReactNode }> = ({ title, right }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, minHeight: 24 }}>
    <Text accessibilityRole="header" style={[displayStyle(17), { flexShrink: 1 }]}>
      {title}
    </Text>
    {right}
  </View>
);

/** One figure: mono label, display value, optional mono unit. */
export const Metric: React.FC<{ label: string; value: string; unit?: string; large?: boolean }> = ({
  label,
  value,
  unit,
  large,
}) => (
  <View style={{ flex: 1 }} accessible accessibilityLabel={`${label} : ${value}${unit ? ` ${unit}` : ''}`}>
    <Kicker size={10}>{label}</Kicker>
    <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
      <Text style={displayStyle(large ? 36 : 22)} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {unit ? <Kicker style={{ marginLeft: 4 }}>{unit}</Kicker> : null}
    </View>
  </View>
);

/** Percent change chip; `betterWhenLower` is for pace. Shows nothing without a comparable base. */
export const DeltaText: React.FC<{ percent: number | null; betterWhenLower?: boolean; suffix?: string }> = ({
  percent,
  betterWhenLower,
  suffix = 'vs période précédente',
}) => {
  if (percent === null) {
    return <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: NOMA_COLORS.textSecondary }}>Pas de période comparable</Text>;
  }
  const improved = betterWhenLower ? percent < 0 : percent > 0;
  const sign = percent > 0 ? '+' : '';
  return (
    <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: NOMA_COLORS.textSecondary }}>
      <Text style={{ fontFamily: FONTS.headingBold, color: improved ? NOMA_COLORS.carbon : NOMA_COLORS.textSecondary }}>
        {sign}
        {percent.toFixed(0)} %
      </Text>{' '}
      {suffix}
    </Text>
  );
};

export const InsightEmpty: React.FC<{ message: string }> = ({ message }) => (
  <View style={{ paddingVertical: 16 }}>
    <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: NOMA_COLORS.textSecondary, textAlign: 'center', lineHeight: 20 }}>{message}</Text>
  </View>
);

export const formatDay = (ts: number) =>
  new Date(ts).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

export const formatShortDate = (ts: number) =>
  new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
