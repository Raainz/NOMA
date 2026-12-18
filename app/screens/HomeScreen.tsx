/**
 * Home — direction « Mix »: sky and contour-line hero, « Move with intent. » title,
 * this week's figures, the main call to action, the next planned run, progression and latest activity.
 */

import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { format, getISOWeek } from 'date-fns';
import { fr as frLocale } from 'date-fns/locale';
import { useSummaries } from '../hooks/useSummaries';
import { useAnalytics } from '../context/AnalyticsContext';
import {
  Button,
  Card,
  Display,
  FadeInView,
  Kicker,
  NOMA_COLORS,
  Badge,
  FONTS,
  Wordmark,
  displayStyle,
} from '../components/UIComponents';
import { BarChart } from '../components/Charts';
import { ActivityRow } from '../components/ActivityRow';
import { SectionTitle, formatShortDate } from '../components/Blocks';
import { TopoHero } from '../components/TopoHero';
import { Icon } from '../components/Icons';
import { StatisticsService } from '../services/StatisticsService';
import { weeklyBuckets } from '../analytics/performance';
import { compareToPrevious } from '../analytics/periods';
import { planRepository } from '../plan/PlanRepository';
import { PlannedRun, splitRuns, startOfDay } from '../plan/plannedRuns';

/** « AUJOURD’HUI », « DEMAIN » or « J-5 ». */
const countdown = (startsAt: number, now: number) => {
  const days = Math.round((startOfDay(startsAt) - startOfDay(now)) / 86_400_000);
  if (days <= 0) return { short: 'Aujourd’hui', spoken: 'aujourd’hui' };
  if (days === 1) return { short: 'Demain', spoken: 'demain' };
  return { short: `J-${days}`, spoken: `dans ${days} jours` };
};

const WeekFigure: React.FC<{ value: string; label: string; first?: boolean }> = ({ value, label, first }) => (
  <View
    style={{ flex: 1, paddingHorizontal: 14, borderLeftWidth: first ? 0 : 1, borderLeftColor: NOMA_COLORS.border }}
    accessible
    accessibilityLabel={`${label} : ${value}`}
  >
    <Text style={displayStyle(28)} numberOfLines={1} adjustsFontSizeToFit>
      {value}
    </Text>
    <Kicker size={10} style={{ marginTop: 6 }}>
      {label}
    </Kicker>
  </View>
);

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { summaries: activities, loading, refresh } = useSummaries();
  const { snapshot } = useAnalytics();
  const [nextRun, setNextRun] = useState<PlannedRun | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      planRepository
        .list()
        .then((runs) => active && setNextRun(splitRuns(runs).upcoming[0] ?? null))
        .catch(() => active && setNextRun(null));
      return () => {
        active = false;
      };
    }, [])
  );

  const now = useMemo(() => Date.now(), [activities]);
  const buckets = useMemo(() => weeklyBuckets(activities, now, 8), [activities, now]);
  const comparison = useMemo(() => compareToPrevious(activities, 'week', now), [activities, now]);
  const week = buckets[buckets.length - 1];
  const latest = useMemo(
    () => [...activities].sort((a, b) => b.startTime - a.startTime)[0],
    [activities]
  );
  const latestAchievement = useMemo(
    () => [...snapshot.records.achievements].sort((a, b) => b.achievedAt - a.achievedAt)[0],
    [snapshot.records.achievements]
  );
  const recordActivityIds = useMemo(
    () => new Set(snapshot.records.achievements.filter((a) => a.type === 'personal_record').map((a) => a.activityId)),
    [snapshot.records.achievements]
  );

  const weekLabel = `Sem. ${getISOWeek(now)} · ${format(now, 'd MMM', { locale: frLocale })}`;
  const next = nextRun ? countdown(nextRun.startsAt, now) : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: NOMA_COLORS.background }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={NOMA_COLORS.carbon} />}
      >
        <TopoHero />
        <View style={{ padding: 20, paddingTop: 16 }}>
          <FadeInView>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Wordmark />
              <Kicker color={NOMA_COLORS.text}>{weekLabel}</Kicker>
            </View>
            <Display size={54} style={{ marginTop: 28 }}>
              {'Move\nwith\nintent.'}
            </Display>
          </FadeInView>

          <FadeInView delay={60}>
            <Card style={{ marginTop: 24, paddingHorizontal: 4 }}>
              <Kicker style={{ marginLeft: 14, marginBottom: 12 }}>Cette semaine</Kicker>
              <View style={{ flexDirection: 'row' }}>
                <WeekFigure first value={week.distanceKm.toFixed(1)} label="Km" />
                <WeekFigure value={`${week.count}`} label="Sorties" />
                <WeekFigure value={week.avgPaceMinKm ? StatisticsService.formatPace(week.avgPaceMinKm) : '--'} label="Allure /km" />
              </View>
              {activities.length > 0 && (
                <Text style={{ fontFamily: FONTS.body, fontSize: 13, lineHeight: 19, color: NOMA_COLORS.textSecondary, marginTop: 14, marginHorizontal: 14 }}>
                  {comparison.status !== 'ok' || comparison.comparison?.distance.percent == null
                    ? 'Pas encore assez de sorties pour comparer avec la semaine dernière'
                    : `${comparison.comparison.distance.percent > 0 ? '+' : ''}${comparison.comparison.distance.percent.toFixed(0)} % de distance vs mêmes jours de la semaine dernière`}
                </Text>
              )}
            </Card>
          </FadeInView>

          <FadeInView delay={90}>
            <Button
              label="Démarrer une sortie"
              onPress={() => navigation.navigate('Record')}
              size="large"
              variant="action"
              trailingArrow
              style={{ marginTop: 14 }}
            />
          </FadeInView>

          {nextRun && next && (
            <FadeInView delay={110}>
              <Card
                tone="dark"
                style={{ marginTop: 14 }}
                onPress={() => navigation.navigate('Plan')}
                accessibilityLabel={`Prochaine sortie ${next.spoken} : ${nextRun.title}, ${format(nextRun.startsAt, "EEEE d MMMM 'à' HH:mm", { locale: frLocale })}${nextRun.distanceKm ? `, ${nextRun.distanceKm} kilomètres` : ''}. Ouvrir le plan`}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Kicker color={NOMA_COLORS.sky}>Prochaine sortie</Kicker>
                  <Badge label={next.short} variant="coral" />
                </View>
                <Text style={[displayStyle(24, NOMA_COLORS.sand), { marginTop: 12 }]} numberOfLines={2}>
                  {nextRun.title}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 14,
                    paddingTop: 10,
                    borderTopWidth: 1,
                    borderTopColor: NOMA_COLORS.carbonLine,
                  }}
                >
                  <Kicker color={NOMA_COLORS.textOnDarkMuted}>{format(nextRun.startsAt, 'EEE d MMM · HH:mm', { locale: frLocale })}</Kicker>
                  <Kicker color={NOMA_COLORS.sand}>{nextRun.distanceKm ? `${nextRun.distanceKm} km` : 'Distance libre'}</Kicker>
                </View>
              </Card>
            </FadeInView>
          )}

          {activities.length === 0 ? (
            <FadeInView delay={130}>
              <Card style={{ alignItems: 'center', paddingVertical: 28, marginTop: 20 }}>
                <Text style={[displayStyle(20), { marginBottom: 8, textAlign: 'center' }]}>Aucune sortie pour le moment</Text>
                <Text style={{ fontFamily: FONTS.body, fontSize: 14, color: NOMA_COLORS.textSecondary, textAlign: 'center', lineHeight: 21 }}>
                  Enregistrez votre première sortie pour suivre votre semaine, vos records et vos analyses.
                </Text>
              </Card>
            </FadeInView>
          ) : (
            <>
              <FadeInView delay={130}>
                <Card style={{ marginTop: 20 }}>
                  <SectionTitle title="Distance par semaine" />
                  <BarChart
                    unit="km"
                    data={buckets.map((b, i) => ({
                      label: new Date(b.start).getDate().toString(),
                      value: b.distanceKm,
                      highlight: i === buckets.length - 1,
                      caption: `semaine du ${formatShortDate(b.start)}${i === buckets.length - 1 ? ' (en cours)' : ''}`,
                    }))}
                    formatValue={(v) => v.toFixed(0)}
                  />
                  <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: NOMA_COLORS.textSecondary, marginTop: 4 }}>
                    Semaine commençant le (jour du mois), en km. La semaine en cours est en corail.
                  </Text>
                </Card>
              </FadeInView>

              {latestAchievement && (
                <FadeInView delay={160}>
                  <Card
                    style={{ marginTop: 16 }}
                    onPress={() => navigation.navigate('ActivityDetails', { activityId: latestAchievement.activityId })}
                    accessibilityLabel={`Dernier succès : ${latestAchievement.title}. Ouvrir la sortie`}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Badge label="Dernier succès" variant="coral" />
                      <Icon name="star" size={20} color={NOMA_COLORS.coral} strokeWidth={2} />
                    </View>
                    <Text style={[displayStyle(18), { marginTop: 12 }]}>{latestAchievement.title}</Text>
                    <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: NOMA_COLORS.textSecondary, marginTop: 4 }}>
                      {latestAchievement.description} · {formatShortDate(latestAchievement.achievedAt)}
                    </Text>
                  </Card>
                </FadeInView>
              )}

              <FadeInView delay={200}>
                <View style={{ marginTop: 24 }}>
                  <SectionTitle title="Dernière sortie" />
                  {latest && (
                    <ActivityRow
                      summary={latest}
                      hasRecord={recordActivityIds.has(latest.id)}
                      onPress={() => navigation.navigate('ActivityDetails', { activityId: latest.id })}
                    />
                  )}
                </View>
              </FadeInView>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
