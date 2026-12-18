/**
 * NOMA bottom navigation — direction « Mix ».
 * A floating Carbone bar with rounded corners over the Sable background; the active tab is Corail,
 * labels are mono capitals. Each tab is announced as a tab with its selected state.
 */

import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Icon, IconName } from './Icons';
import { monoStyle } from './UIComponents';
import { colors, radius } from '../theme/tokens';

export const NomaTabBar: React.FC<BottomTabBarProps & { icons: Record<string, IconName> }> = ({
  state,
  descriptors,
  navigation,
  insets,
  icons,
}) => (
  <View style={{ backgroundColor: colors.sand, paddingHorizontal: 12, paddingTop: 6, paddingBottom: Math.max(insets.bottom, 12) }}>
    <View
      accessibilityRole="tablist"
      style={{ flexDirection: 'row', backgroundColor: colors.carbon, borderRadius: radius.nav, minHeight: 64, paddingHorizontal: 6 }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === 'string' ? options.tabBarLabel : options.title !== undefined ? options.title : route.name;
        const focused = state.index === index;
        const tint = focused ? colors.coral : colors.textOnDarkMuted;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        };
        const onLongPress = () => navigation.emit({ type: 'tabLongPress', target: route.key });

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={onLongPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            style={{ flex: 1, minWidth: 0, minHeight: 64, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name={icons[route.name] ?? 'home'} size={22} color={tint} />
            <Text numberOfLines={1} style={[monoStyle(10, tint), { marginTop: 5 }]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);
