/**
 * Courses à venir (Tunisie) : calendrier collecté depuis les sources publiques, avec filtres.
 * Direction « Mix » : cartes de course nom / lieu / date / distance, libellés mono.
 */

import React, { useMemo, useState } from 'react';
import { Linking, SafeAreaView, ScrollView, Text, View } from 'react-native';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Badge, Card, FONTS, Kicker, NOMA_COLORS, displayStyle } from '../components/UIComponents';
import { Chip } from '../components/System';
import { ScreenTitle } from '../components/Blocks';
import data from '../data/races.json';
import { distanceLabel, filterRaces, Race, RaceDistance, RaceKind } from '../plan/races';

const KINDS: [RaceKind, string][] = [['all', 'Toutes'], ['road', 'Route'], ['trail', 'Trail']];
const DISTS: [RaceDistance, string][] = [['all', 'Toutes distances'], ['short', '≤ 12 km'], ['half', '13–29 km'], ['long', '30 km +']];

export const RacesScreen: React.FC = () => {
  const [kind, setKind] = useState<RaceKind>('all');
  const [dist, setDist] = useState<RaceDistance>('all');
  const races = useMemo(() => filterRaces((data as { races: Race[] }).races, kind, dist), [kind, dist]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NOMA_COLORS.sand }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <ScreenTitle kicker={`${races.length} course${races.length > 1 ? 's' : ''} en Tunisie`} title="Courses à venir" subtitle="Mis à jour chaque semaine" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
          {KINDS.map(([k, l]) => <Chip key={k} label={l} selected={kind === k} onPress={() => setKind(k)} style={{ marginRight: 8 }} />)}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          {DISTS.map(([k, l]) => <Chip key={k} label={l} selected={dist === k} onPress={() => setDist(k)} style={{ marginRight: 8 }} />)}
        </ScrollView>
        {races.length === 0 ? (
          <Text style={{ fontFamily: FONTS.body, fontSize: 15, color: NOMA_COLORS.textSecondary }}>
            Aucune course ne correspond. Essayez d’élargir les filtres.
          </Text>
        ) : null}
        {races.map((r) => (
          <Card
            key={r.id}
            style={{ marginBottom: 10 }}
            onPress={() => Linking.openURL(r.url)}
            accessibilityLabel={`${r.title}, ${r.place ? `${r.place}, ` : ''}${format(new Date(`${r.date}T12:00:00`), 'EEEE d MMMM yyyy', { locale: fr })}, ${distanceLabel(r)}${r.price_from_tnd ? `, dès ${r.price_from_tnd} dinars` : ''}. Voir la course`}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <Text style={[displayStyle(18), { flex: 1 }]}>{r.title}</Text>
              <Badge label={r.kind === 'trail' ? 'Trail' : r.kind === 'road' ? 'Route' : 'Course'} variant={r.kind === 'trail' ? 'coral' : 'primary'} />
            </View>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                marginTop: 12,
                paddingTop: 10,
                borderTopWidth: 1,
                borderTopColor: NOMA_COLORS.border,
              }}
            >
              <Kicker>{r.place || 'Tunisie'}</Kicker>
              <Kicker color={NOMA_COLORS.text}>{format(new Date(`${r.date}T12:00:00`), 'EEE d MMM yyyy', { locale: fr })}</Kicker>
              <View style={{ backgroundColor: NOMA_COLORS.sand, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
                <Kicker color={NOMA_COLORS.text}>
                  {distanceLabel(r)}
                  {r.price_from_tnd ? ` · dès ${r.price_from_tnd} DT` : ''}
                </Kicker>
              </View>
            </View>
          </Card>
        ))}
        <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: NOMA_COLORS.textSecondary, marginTop: 8 }}>
          Informations issues de sportsense.tn et myevents.tn. Vérifiez date et conditions auprès de l’organisateur.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};
