/**
 * Route map (web/default fallback: no native map available)
 */

import React from 'react';
import { View, Text } from 'react-native';
import { GPSPoint } from '../types';
import { NOMA_COLORS, monoStyle } from './UIComponents';
import { radius } from '../theme/tokens';

export const RouteMap: React.FC<{
  points: GPSPoint[];
  height?: number;
  follow?: boolean;
}> = ({ height = 220 }) => (
  <View
    style={{
      height,
      borderRadius: radius.card,
      backgroundColor: NOMA_COLORS.surface,
      borderWidth: 1,
      borderColor: NOMA_COLORS.border,
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Text style={monoStyle(11)}>Carte disponible sur iOS et Android</Text>
  </View>
);
