/**
 * Courses à venir (Tunisie) : calendrier collecté depuis les sources publiques, avec filtres.
 */

import React, { useMemo, useState } from 'react';
import { Linking, Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Badge, Card, FONTS, NOMA_COLORS } from '../components/UIComponents';
import { ScreenTitle } from '../components/Blocks';
import data from '../data/races.json';
import { distanceLabel, filterRaces, Race, RaceDistance, RaceKind } from '../plan/races';

const KINDS: [RaceKind, string][] = [['all', 'Toutes'], ['road', 'Route'], ['trail', 'Trail']];
const DISTS: [RaceDistance, string][] = [['all', 'Toutes distances'], ['short', '≤ 12 km'], ['half', '13–29 km'], ['long', '30 km +']];

const Chip: React.FC<{ label: string; on: boolean; onPress: () => void }> = ({ label, on, onPress }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityState={{ selected: on }}
    style={{
      minHeight: 44, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 999, marginRight: 8,
      backgroundColor: on ? NOMA_COLORS.carbon : NOMA_COLORS.surface, borderWidth: 1, borderColor: on ? NOMA_COLORS.carbon : NOMA_COLORS.border,
    }}
  >
    <Text style={{ fontFamily: FONTS.bodySemiBold, fontSize: 14, color: on ? NOMA_COLORS.sand : NOMA_COLORS.text }}>{label}</Text>
  </Pressable>
);

export const RacesScreen: React.FC = () => {
  const [kind, setKind] = useState<RaceKind>('all');
  const [dist, setDist] = useState<RaceDistance>('all');
  const races = useMemo(() => filterRaces((data as { races: Race[] }).races, kind, dist), [kind, dist]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NOMA_COLORS.sand }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <ScreenTitle title="Courses à venir" subtitle="Tunisie · mis à jour chaque semaine" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
          {KINDS.map(([k, l]) => <Chip key={k} label={l} on={kind === k} onPress={() => setKind(k)} />)}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          {DISTS.map(([k, l]) => <Chip key={k} label={l} on={dist === k} onPress={() => setDist(k)} />)}
        </ScrollView>
        {races.length === 0 ? (
          <Text style={{ fontFamily: FONTS.body, fontSize: 15, color: NOMA_COLORS.textSecondary }}>
            Aucune course ne correspond. Essayez d’élargir les filtres.
          </Text>
        ) : null}
        {races.map((r) => (
          <Card key={r.id} style={{ marginBottom: 12 }} onPress={() => Linking.openURL(r.url)} accessibilityLabel={`${r.title}, voir la course`}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontFamily: FONTS.bodySemiBold, fontSize: 13, color: NOMA_COLORS.seaGreen }}>
                {format(new Date(`${r.date}T12:00:00`), 'EEE d MMM yyyy', { locale: fr }).toUpperCase()}
              </Text>
              <Badge label={r.kind === 'trail' ? 'Trail' : r.kind === 'road' ? 'Route' : 'Course'} variant={r.kind === 'trail' ? 'coral' : 'primary'} />
            </View>
            <Text style={{ fontFamily: FONTS.heading, fontSize: 17, color: NOMA_COLORS.text, marginTop: 6 }}>{r.title}</Text>
            {r.place ? <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: NOMA_COLORS.textSecondary, marginTop: 2 }}>{r.place}</Text> : null}
            <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 14, color: NOMA_COLORS.text, marginTop: 8 }}>
              {distanceLabel(r)}{r.price_from_tnd ? ` · dès ${r.price_from_tnd} DT` : ''}
            </Text>
          </Card>
        ))}
        <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: NOMA_COLORS.textSecondary, marginTop: 8 }}>
          Informations issues de sportsense.tn et myevents.tn. Vérifiez date et conditions auprès de l’organisateur.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};
