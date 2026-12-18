/**
 * Decorative hero background — direction « Mix »: a soft Mediterranean sky (Bleu ciel pâle fading into Sable)
 * crossed by faint contour lines (courbes de niveau). Purely decorative, hidden from screen readers.
 */

import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme/tokens';

const CONTOURS = [
  'M-10 250C60 210 90 260 160 220S280 180 400 230',
  'M-10 224C60 184 100 232 165 196S285 154 400 204',
  'M-10 198C60 158 105 206 170 172S290 130 400 178',
  'M-10 172C60 132 110 180 175 148S295 106 400 152',
  'M-10 146C60 106 115 154 180 124S300 82 400 126',
];

export const TopoHero: React.FC<{ height?: number }> = ({ height = 340 }) => (
  <View
    pointerEvents="none"
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    style={{ position: 'absolute', left: 0, right: 0, top: 0, height }}
  >
    <Svg width="100%" height="100%" viewBox="0 0 390 340" preserveAspectRatio="xMidYMin slice">
      <Defs>
        <LinearGradient id="nomaSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.skyTint} />
          <Stop offset="1" stopColor={colors.sand} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="390" height="340" fill="url(#nomaSky)" />
      {CONTOURS.map((d) => (
        <Path key={d} d={d} fill="none" stroke={colors.carbon} strokeOpacity={0.14} strokeWidth={1.2} />
      ))}
    </Svg>
  </View>
);
