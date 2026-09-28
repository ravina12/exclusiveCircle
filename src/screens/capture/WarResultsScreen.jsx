// src/screens/capture/WarResultsScreen.jsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { colors, typography } from '../../theme';
import { BackButton, GradientButton, CrownIcon, AvatarBox, Screen } from '../../components/common';

const RESULTS = [
  { rank: 1,    id: '3', g: 2, name: 'Sam',   votes: 15, ap: 10 },
  { rank: 2,    id: '1', g: 0, name: 'Alex',  votes: 12, ap: 5,  isYou: true },
  { rank: 3,    id: '5', g: 4, name: 'Karan', votes: 11, ap: 3  },
  { rank: 4,    id: '2', g: 1, name: 'Riya',  votes: 8,  ap: 2  },
  { rank: 5,    id: '4', g: 3, name: 'Maya',  votes: 6,  ap: 1  },
  { rank: null, id: '6', g: 5, name: 'Priya', votes: null, ap: 0 },
  { rank: null, id: '7', g: 6, name: 'Dev',   votes: null, ap: 0 },
  { rank: null, id: '8', g: 7, name: 'Neel',  votes: null, ap: 0 },
];

const winner = RESULTS[0];
const me     = RESULTS.find(r => r.isYou);

export default function WarResultsScreen({ navigation }) {
  return (
    <Screen dark>
      <View style={s.root}>
        {/* Header */}
        <View style={s.header}>
          <BackButton dark onPress={() => navigation?.goBack()} />
          <View style={{ flex: 1 }}>
            <Text style={s.headerLabel}>War results</Text>
            <Text style={s.headerSub}>Premier League Nerds</Text>
          </View>
          <View style={s.finalBadge}>
            <Text style={s.finalBadgeText}>Final</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

          {/* Winner card */}
          <View style={s.winnerCard}>
            <Text style={s.warOverLabel}>War over</Text>
            <View style={s.crownRow}>
              <CrownIcon size={16} />
              <Text style={s.crownLabel}>Winner</Text>
            </View>
            <AvatarBox gradientIndex={winner.g} size={72} borderRadius={22} bordered />
            <Text style={s.winnerName}>{winner.name}</Text>
            <View style={s.winnerStats}>
              <View style={s.stat}>
                <Text style={s.statValue}>{winner.votes}</Text>
                <Text style={s.statLabel}>VOTES</Text>
              </View>
              <View style={s.statDivider} />
              <View style={s.stat}>
                <Text style={[s.statValue, { color: colors.gold }]}>+{winner.ap}</Text>
                <Text style={s.statLabel}>AP EARNED</Text>
              </View>
            </View>
          </View>

          {/* My result */}
          {me && (
            <View style={s.myCard}>
              <Text style={s.myCardLabel}>YOUR RESULT</Text>
              <View style={s.myRow}>
                <Text style={s.myRank}>#{me.rank}</Text>
                <AvatarBox gradientIndex={me.g} size={38} borderRadius={12} />
                <View style={{ flex: 1 }}>
                  <Text style={s.myName}>You</Text>
                  <Text style={s.myVotes}>{me.votes} votes received</Text>
                </View>
                <View style={s.apBadge}>
                  <Text style={s.apBadgeText}>+{me.ap} AP</Text>
                </View>
              </View>
            </View>
          )}

          {/* Leaderboard */}
          <View style={s.section}>
            <Text style={s.sectionLabel}>LEADERBOARD</Text>
            <View style={s.leaderboard}>
              {RESULTS.filter(r => r.rank !== null).map(r => (
                <LeaderRow key={r.id} result={r} />
              ))}
              <View style={s.noSubmitDivider}>
                <View style={s.divLine} />
                <Text style={s.divText}>DID NOT SUBMIT</Text>
                <View style={s.divLine} />
              </View>
              {RESULTS.filter(r => r.rank === null).map(r => (
                <LeaderRow key={r.id} result={r} noSubmit />
              ))}
            </View>
          </View>

          <GradientButton title="Back to circle" onPress={() => navigation?.navigate('Main')} />

        </ScrollView>
      </View>
    </Screen>
  );
}

function LeaderRow({ result, noSubmit }) {
  const isFirst = result.rank === 1;
  return (
    <View style={[
      s.leaderRow,
      isFirst      && s.leaderRowFirst,
      result.isYou && s.leaderRowYou,
      noSubmit     && s.leaderRowMuted,
    ]}>
      <Text style={[s.rankNum, isFirst && s.rankNumFirst]}>
        {noSubmit ? '—' : `#${result.rank}`}
      </Text>
      <AvatarBox gradientIndex={result.g} size={34} borderRadius={10} />
      <View style={{ flex: 1 }}>
        <View style={s.leaderNameRow}>
          <Text style={[s.leaderName, isFirst && s.leaderNameFirst]}>
            {result.name}{result.isYou ? ' (You)' : ''}
          </Text>
          {isFirst && <CrownIcon size={11} />}
        </View>
      </View>
      {!noSubmit ? (
        <>
          <Text style={[s.leaderVotes, isFirst && s.leaderVotesFirst]}>{result.votes}</Text>
          {result.ap > 0 && (
            <View style={[s.leaderApPill, isFirst && s.leaderApPillFirst]}>
              <Text style={[s.leaderApText, isFirst && s.leaderApTextFirst]}>+{result.ap}AP</Text>
            </View>
          )}
        </>
      ) : (
        <Text style={s.noSubmitTag}>no capture</Text>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.dark },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14,
    borderBottomWidth: 1, borderBottomColor: 'rgba(245,242,234,0.08)',
  },
  headerLabel:    { fontFamily: typography.body, fontSize: 12, color: colors.gold, letterSpacing: 2, fontWeight: '600' },
  headerSub:      { fontFamily: typography.body, fontSize: 11, color: 'rgba(245,242,234,0.5)', marginTop: 1 },
  finalBadge: {
    backgroundColor: 'rgba(199,162,76,0.15)', borderRadius: 999,
    borderWidth: 1, borderColor: colors.gold,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  finalBadgeText: { fontFamily: typography.body, fontSize: 9, color: colors.gold, letterSpacing: 1.5, fontWeight: '600' },

  scroll: { paddingHorizontal: 16, paddingBottom: 36, gap: 16, paddingTop: 14 },

  winnerCard: {
    backgroundColor: colors.darkSheet, borderRadius: 18,
    borderWidth: 1.5, borderColor: colors.gold,
    padding: 24, alignItems: 'center', gap: 6,
  },
  warOverLabel:   { fontFamily: typography.body, fontSize: 11, color: 'rgba(245,242,234,0.5)' },
  crownRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  crownLabel:     { fontFamily: typography.body, fontSize: 12, color: colors.gold, letterSpacing: 2.5, fontWeight: '600' },
  winnerName:     { fontFamily: typography.display, fontSize: 22, color: colors.cream, fontWeight: '500', marginTop: 6 },
  winnerStats:    { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 8 },
  stat:           { alignItems: 'center', gap: 2 },
  statValue:      { fontFamily: typography.display, fontSize: 20, color: colors.cream, fontWeight: '500' },
  statLabel:      { fontFamily: typography.body, fontSize: 8, color: 'rgba(245,242,234,0.5)', letterSpacing: 1.5, fontWeight: '600' },
  statDivider:    { width: 1, height: 32, backgroundColor: 'rgba(245,242,234,0.12)' },

  myCard: {
    backgroundColor: colors.darkSheet, borderRadius: 16,
    borderWidth: 1, borderColor: 'rgba(199,162,76,0.3)', padding: 14, gap: 8,
  },
  myCardLabel: { fontFamily: typography.body, fontSize: 9, color: colors.gold, letterSpacing: 2, fontWeight: '600' },
  myRow:       { flexDirection: 'row', alignItems: 'center', gap: 10 },
  myRank:      { fontFamily: typography.display, fontSize: 18, color: colors.gold, fontWeight: '500', width: 30 },
  myName:      { fontFamily: typography.body, fontSize: 13, color: colors.cream, fontWeight: '600' },
  myVotes:     { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.5)' },
  apBadge: {
    backgroundColor: 'rgba(199,162,76,0.15)', borderRadius: 999,
    borderWidth: 1, borderColor: colors.gold,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  apBadgeText: { fontFamily: typography.body, fontSize: 10, color: colors.gold, fontWeight: '600' },

  section:      { gap: 10 },
  sectionLabel: { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.45)', letterSpacing: 2, fontWeight: '600' },
  leaderboard:  {
    backgroundColor: colors.darkSheet, borderRadius: 16,
    borderWidth: 1, borderColor: 'rgba(245,242,234,0.08)', overflow: 'hidden',
  },
  leaderRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 11,
    borderBottomWidth: 1, borderBottomColor: 'rgba(245,242,234,0.06)',
  },
  leaderRowFirst: { backgroundColor: 'rgba(199,162,76,0.1)' },
  leaderRowYou:   { backgroundColor: 'rgba(199,162,76,0.06)' },
  leaderRowMuted: { opacity: 0.5 },
  rankNum:        { fontFamily: typography.body, fontSize: 12, color: 'rgba(245,242,234,0.45)', width: 24 },
  rankNumFirst:   { color: colors.gold, fontSize: 14, fontWeight: '700' },
  leaderNameRow:  { flexDirection: 'row', alignItems: 'center', gap: 6 },
  leaderName:        { fontFamily: typography.body, fontSize: 13, color: colors.cream },
  leaderNameFirst:   { color: colors.gold, fontWeight: '600' },
  leaderVotes:       { fontFamily: typography.body, fontSize: 12, color: 'rgba(245,242,234,0.5)' },
  leaderVotesFirst:  { color: colors.gold },
  leaderApPill: {
    backgroundColor: 'rgba(199,162,76,0.12)', borderRadius: 8,
    borderWidth: 1, borderColor: 'rgba(245,242,234,0.1)',
    paddingHorizontal: 6, paddingVertical: 2,
  },
  leaderApPillFirst: { backgroundColor: 'rgba(199,162,76,0.2)', borderColor: colors.gold },
  leaderApText:      { fontFamily: typography.body, fontSize: 8, color: colors.gold },
  leaderApTextFirst: { color: colors.gold },
  noSubmitDivider: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 8, backgroundColor: 'rgba(245,242,234,0.03)',
  },
  divLine: { flex: 1, height: 1, backgroundColor: 'rgba(245,242,234,0.1)' },
  divText: { fontFamily: typography.body, fontSize: 8, color: 'rgba(245,242,234,0.35)', letterSpacing: 1 },
  noSubmitTag: { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.35)' },
});
