/**
 * NOMA reusable UI components — direction « Mix » (v1.1).
 *
 * Titres en capitales très serrés (Plus Jakarta Sans 800), micro-libellés en police mono,
 * cartes blanches arrondies sur fond Sable, Corail réservé à l'action et à la sélection.
 * Toutes les valeurs viennent de app/theme/tokens.ts. Voir docs/REDESIGN_MIX.md.
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  ViewStyle,
  TextInput as RNTextInput,
  TextStyle,
  ActivityIndicator,
  Animated,
  Pressable,
  StyleProp,
} from 'react-native';

import { borderWidth, colors, fonts, monoTracking, motion, radius, tightTracking } from '../theme/tokens';
import { useReducedMotion } from '../theme/useReducedMotion';
import { Icon } from './Icons';

/** Palette object used by the screens, derived from the design tokens (app/theme/tokens.ts). */
export const NOMA_COLORS = {
  // Brand palette
  carbon: colors.carbon,
  sand: colors.sand,
  coral: colors.coral, // Action: buttons, selection, records, current period, route trace
  sky: colors.sky, // Information: weather, water, secondary data
  seaGreen: colors.seaGreen, // Data: charts, elevation, positive secondary states
  skyTint: colors.skyTint,
  skyWash: colors.skyWash,
  sandDeep: colors.sandDeep,

  // Semantic aliases used across screens
  background: colors.sand,
  surface: colors.surface,
  border: colors.border,
  borderStrong: colors.borderStrong,
  text: colors.text,
  textSecondary: colors.textSecondary,
  success: colors.success,
  danger: colors.error,
  warning: colors.warning,

  // Dark surfaces
  runBackground: colors.runBackground,
  carbonRaised: colors.carbonRaised,
  carbonLine: colors.carbonLine,
  textOnDarkMuted: colors.textOnDarkMuted,
};

/** Brand typography: Plus Jakarta Sans for titles and figures, Inter for text, JetBrains Mono for labels. */
export const FONTS = fonts;

/** Display text style: capitals, extra-bold, tight letter-spacing. */
export const displayStyle = (fontSize: number, color: string = colors.carbon): TextStyle => ({
  fontFamily: fonts.display,
  fontSize,
  lineHeight: Math.round(fontSize * 1.02),
  letterSpacing: tightTracking(fontSize),
  textTransform: 'uppercase',
  color,
});

/** Mono label style: capitals, medium, slightly spaced. */
export const monoStyle = (fontSize = 11, color: string = colors.textSecondary): TextStyle => ({
  fontFamily: fonts.mono,
  fontSize,
  lineHeight: Math.round(fontSize * 1.4),
  letterSpacing: monoTracking(fontSize),
  textTransform: 'uppercase',
  color,
});

/** Large editorial title (screens, hero). */
export const Display: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}> = ({ children, size = 34, color = colors.carbon, style, numberOfLines }) => (
  <Text accessibilityRole="header" numberOfLines={numberOfLines} style={[displayStyle(size, color), style]}>
    {children}
  </Text>
);

/** Small mono label (« CETTE SEMAINE », « KM / SEM. », dates, étapes). */
export const Kicker: React.FC<{
  children: React.ReactNode;
  color?: string;
  size?: number;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}> = ({ children, color = colors.textSecondary, size = 11, style, numberOfLines }) => (
  <Text numberOfLines={numberOfLines} style={[monoStyle(size, color), style]}>
    {children}
  </Text>
);

/** Short coral bar: NOMA signature accent next to the logo. */
export const AccentBar: React.FC<{ color?: string; width?: number; style?: ViewStyle }> = ({
  color = colors.coral,
  width = 18,
  style,
}) => <View style={[{ width, height: 3, borderRadius: 2, backgroundColor: color }, style]} />;

/** Letter-spaced NOMA wordmark followed by the coral bar, with the optional signature below. */
export const Wordmark: React.FC<{ color?: string; tagline?: boolean; size?: number }> = ({
  color = colors.carbon,
  tagline = false,
  size = 20,
}) => (
  <View accessible accessibilityRole="header" accessibilityLabel={tagline ? 'NOMA, Move with intent.' : 'NOMA'}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ fontFamily: fonts.display, fontSize: size, letterSpacing: Math.round(size * 0.32), color }}>NOMA</Text>
      <AccentBar width={Math.round(size * 0.9)} style={{ marginLeft: 4 }} />
    </View>
    {tagline ? <Kicker color={color} style={{ marginTop: 8, opacity: 0.85 }}>MOVE WITH INTENT.</Kicker> : null}
  </View>
);

/** Fades and slides children in on mount (subtle entrance animation). */
export const FadeInView: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: ViewStyle;
}> = ({ children, delay = 0, style }) => {
  const progress = useRef(new Animated.Value(0)).current;
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return;
    }
    Animated.timing(progress, {
      toValue: 1,
      duration: motion.screen + 100,
      delay,
      useNativeDriver: true,
    }).start();
  }, [progress, delay, reduced]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

/** Pressable with a light scale micro-animation. */
export const PressableScale: React.FC<{
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityState?: { selected?: boolean; disabled?: boolean; busy?: boolean };
}> = ({ children, onPress, disabled, style, accessibilityLabel, accessibilityState }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const reduced = useReducedMotion();
  const to = (value: number) => {
    if (reduced) return;
    Animated.timing(scale, { toValue: value, duration: motion.press, useNativeDriver: true }).start();
  };
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled, ...accessibilityState }}
      onPressIn={() => to(0.97)}
      onPressOut={() => to(1)}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
};

type ButtonVariant = 'primary' | 'action' | 'secondary' | 'dark' | 'outlineLight' | 'danger';

const BUTTON_COLORS: Record<ButtonVariant, { bg: string; fg: string; border?: string }> = {
  primary: { bg: colors.coral, fg: colors.carbon }, // carbon on coral keeps 6:1 contrast
  action: { bg: colors.coral, fg: colors.carbon },
  secondary: { bg: colors.surface, fg: colors.carbon, border: colors.carbon },
  dark: { bg: colors.carbon, fg: colors.sand },
  outlineLight: { bg: 'transparent', fg: colors.sand, border: colors.sand },
  danger: { bg: colors.error, fg: colors.white },
};

/**
 * Button. Label in display capitals; coral for the main action, outlined for the secondary one,
 * `dark` for a carbon call to action and `outlineLight` on dark screens (run mode).
 */
export const Button: React.FC<{
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: 'large' | 'medium' | 'small';
  disabled?: boolean;
  loading?: boolean;
  /** Shows a confirmation state (check) once the action really succeeded. */
  success?: boolean;
  icon?: React.ReactNode;
  /** Adds the arrow used on the main calls to action. */
  trailingArrow?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  success = false,
  icon,
  trailingArrow = false,
  accessibilityLabel,
  style,
}) => {
  const palette = BUTTON_COLORS[variant];
  const bg = disabled ? colors.sandDeep : success ? colors.success : palette.bg;
  const fg = disabled ? colors.textSecondary : success ? colors.white : palette.fg;
  const border = disabled ? colors.border : success ? undefined : palette.border;
  const minHeight = size === 'large' ? 56 : size === 'small' ? 44 : 50;
  const fontSize = size === 'large' ? 16 : size === 'small' ? 12 : 14;

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ busy: loading }}
      style={[
        {
          backgroundColor: bg,
          paddingVertical: size === 'small' ? 8 : 12,
          paddingHorizontal: size === 'small' ? 14 : 20,
          minHeight,
          borderRadius: radius.button,
          alignItems: 'center',
          justifyContent: trailingArrow ? 'space-between' : 'center',
          flexDirection: 'row',
          borderWidth: border ? borderWidth.strong : 0,
          borderColor: border,
          opacity: disabled ? 0.7 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} size="small" />
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
            {success ? (
              <View style={{ marginRight: 8 }}>
                <Icon name="check" size={18} color={colors.white} />
              </View>
            ) : (
              icon && <View style={{ marginRight: 8 }}>{icon}</View>
            )}
            <Text style={[displayStyle(fontSize, fg), { lineHeight: Math.round(fontSize * 1.25), letterSpacing: 0.3 }]} numberOfLines={2}>
              {label}
            </Text>
          </View>
          {trailingArrow ? <Icon name="arrow-right" size={20} color={fg} strokeWidth={2.2} /> : null}
        </>
      )}
    </PressableScale>
  );
};

/**
 * Card. White on sand, 22 px radius, hairline border and no shadow (flat, editorial).
 * `selected` draws the thick coral border used for a chosen item; `tone="dark"` gives a carbon card.
 */
export const Card: React.FC<{
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
  selected?: boolean;
  tone?: 'light' | 'dark';
}> = ({ children, style, onPress, accessibilityLabel, selected = false, tone = 'light' }) => {
  const dark = tone === 'dark';
  // The selected border is thicker: padding shrinks by the same amount so content does not move.
  const width = selected ? borderWidth.selected : borderWidth.hairline;
  const content = (
    <View
      style={[
        {
          backgroundColor: dark ? colors.carbon : colors.surface,
          borderRadius: radius.card,
          padding: 18 - (width - borderWidth.hairline),
          borderWidth: width,
          borderColor: selected ? colors.coral : dark ? colors.carbon : colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <PressableScale onPress={onPress} accessibilityLabel={accessibilityLabel} accessibilityState={{ selected }}>
        {content}
      </PressableScale>
    );
  }

  return content;
};

/** Stat with a mono label and a large display value. */
export const StatDisplay: React.FC<{
  label: string;
  value: string;
  unit?: string;
  highlight?: boolean;
}> = ({ label, value, unit, highlight = false }) => (
  <View style={{ alignItems: 'center', paddingVertical: 12 }} accessible accessibilityLabel={`${label} ${value} ${unit ?? ''}`}>
    <Kicker>{label}</Kicker>
    <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
      <Text style={displayStyle(highlight ? 44 : 28)}>{value}</Text>
      {unit ? <Kicker style={{ marginLeft: 4 }}>{unit}</Kicker> : null}
    </View>
  </View>
);

/** Progress bar (rounded track, coral fill by default). */
export const ProgressBar: React.FC<{
  progress: number; // 0 to 1
  height?: number;
  backgroundColor?: string;
  progressColor?: string;
}> = ({ progress, height = 4, backgroundColor = colors.sandDeep, progressColor = colors.coral }) => (
  <View style={{ width: '100%', height, backgroundColor, borderRadius: height / 2, overflow: 'hidden' }}>
    <View
      style={{
        width: `${Math.max(0, Math.min(100, progress * 100))}%`,
        height: '100%',
        backgroundColor: progressColor,
        borderRadius: height / 2,
      }}
    />
  </View>
);

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'coral' | 'neutral' | 'info';

const BADGE_COLORS: Record<BadgeVariant, { bg: string; fg: string }> = {
  primary: { bg: colors.carbon, fg: colors.sand },
  success: { bg: colors.success, fg: colors.white },
  warning: { bg: colors.warning, fg: colors.carbon },
  danger: { bg: colors.error, fg: colors.white },
  coral: { bg: colors.coral, fg: colors.carbon },
  neutral: { bg: colors.sandDeep, fg: colors.text },
  info: { bg: colors.sky, fg: colors.carbon },
};

/** Pill badge with a mono label. */
export const Badge: React.FC<{ label: string; variant?: BadgeVariant }> = ({ label, variant = 'primary' }) => {
  const c = BADGE_COLORS[variant];
  return (
    <View style={{ backgroundColor: c.bg, paddingVertical: 4, paddingHorizontal: 10, borderRadius: radius.pill, alignSelf: 'flex-start' }}>
      <Text style={monoStyle(11, c.fg)}>{label}</Text>
    </View>
  );
};

/** Simple text input. */
export const TextInput: React.FC<{
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  style?: ViewStyle;
}> = ({ placeholder, value, onChangeText, style }) => (
  <View
    style={[
      {
        backgroundColor: colors.surface,
        borderRadius: radius.control,
        paddingHorizontal: 14,
        borderWidth: borderWidth.hairline,
        borderColor: colors.border,
      },
      style,
    ]}
  >
    <RNTextInput
      placeholder={placeholder}
      placeholderTextColor={colors.inactive}
      value={value}
      onChangeText={onChangeText}
      style={{ color: colors.text, paddingVertical: 14, fontSize: 15, fontFamily: fonts.body }}
    />
  </View>
);

/** Hairline divider. */
export const Divider: React.FC<{ color?: string; style?: ViewStyle }> = ({ color = colors.border, style }) => (
  <View style={[{ height: 1, backgroundColor: color, marginVertical: 16 }, style]} />
);

/** Empty state with an optional action. */
export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onPress: () => void;
  };
}> = ({ icon, title, description, action }) => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
    {icon && <View style={{ marginBottom: 16 }}>{icon}</View>}
    <Text style={[displayStyle(22), { marginBottom: 10, textAlign: 'center' }]}>{title}</Text>
    <Text style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.textSecondary, textAlign: 'center', marginBottom: 24 }}>
      {description}
    </Text>
    {action && <Button label={action.label} onPress={action.onPress} size="large" trailingArrow />}
  </View>
);
