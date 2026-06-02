// src/screens/capture/WarResultsScreen.jsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors, radius, avatarGradients } from '../../theme';
import { MonoText, GradientButton } from '../../components/common';

const GOLD     = '#E8B84B';
const GOLD_DIM = 'rgba(232,184,75,0.12)';

const RESULTS = [
  { rank: 1,    id: '3', letter: 'S', bg: avatarGradients.g3[0], name: 'Sam',   handle: '@sam_11',      votes: 15, ap: 10 },
  { rank: 2,    id: '1', letter: 'A', bg: avatarGradients.g1[0], name: 'Alex',  handle: '@alex_hunter', votes: 12, ap: 5,  isYou: true },
  { rank: 3,    id: '5', letter: 'K', bg: avatarGradients.g5[0], name: 'Karan', handle: '@karan_09',    votes: 11, ap: 3  },
  { rank: 4,    id: '2', letter: 'R', bg: avatarGradients.g2[0], name: 'Riya',  handle: '@riya_fc',     votes: 8,  ap: 2  },
  { rank: 5,    id: '4', letter: 'M', bg: avatarGradients.g4[0], name: 'Maya',  handle: '@maya_k',      votes: 6,  ap: 1  },
  { rank: null, id: '6', letter: 'P', bg: '#1a0015',             name: 'Priya', handle: '@priya_v',     votes: null, ap: 0 },
  { rank: null, id: '7', letter: 'D', bg: '#001a15',             name: 'Dev',   handle: '@dev_m',       votes: null, ap: 0 },
  { rank: null, id: '8', letter: 'N', bg: '#1a1500',             name: 'Neel',  handle: '@neel_s',      votes: null, ap: 0 },
];

const winner = RESULTS[0];
const me     = RESULTS.find(r => r.isYou);

export default function WarResultsScreen({ navigation }) {
  return (
    <View style={s.root}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={s.backBtn}>
          <Text style={s.backText}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <MonoText style={s.headerLabel}>🏆 WAR RESULTS</MonoText>
          <Text style={s.headerSub}>Premier League Nerds</Text>
        </View>
        <View style={s.finalBadge}>
          <MonoText style={s.finalBadgeText}>FINAL</MonoText>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* Winner card */}
        <View style={s.winnerCard}>
          <View style={s.winnerGoldLine} />
          <Text style={s.warOverLabel}>⚔ WAR OVER</Text>
          <MonoText style={s.crownLabel}>👑 WINNER</MonoText>
          <View style={[s.winnerAv, { backgroundColor: winner.bg }]}>
            <Text style={s.winnerAvLetter}>{winner.letter}</Text>
          </View>
          <Text style={s.winnerName}>{winner.name}</Text>
          <MonoText style={s.winnerHandle}>{winner.handle}</MonoText>
          <View style={s.winnerStats}>
            <View style={s.stat}>
              <MonoText style={s.statValue}>{winner.votes}</MonoText>
              <MonoText style={s.statLabel}>VOTES</MonoText>
            </View>
            <View style={s.statDivider} />
            <View style={s.stat}>
              <MonoText style={[s.statValue, { color: GOLD }]}>+{winner.ap}</MonoText>
              <MonoText style={s.statLabel}>AP EARNED</MonoText>
            </View>
          </View>
        </View>

        {/* My result */}
        {me && (
          <View style={s.myCard}>
            <MonoText style={s.myCardLabel}>YOUR RESULT</MonoText>
            <View style={s.myRow}>
              <MonoText style={s.myRank}>#{me.rank}</MonoText>
              <View style={[s.myAv, { backgroundColor: me.bg }]}>
                <Text style={s.myAvLetter}>{me.letter}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.myName}>You · {me.handle}</Text>
                <MonoText style={s.myVotes}>{me.votes} votes received</MonoText>
              </View>
              <View style={s.apBadge}>
                <MonoText style={s.apBadgeText}>+{me.ap} AP</MonoText>
              </View>
            </View>
          </View>
        )}

        {/* Leaderboard */}
        <View style={s.section}>
          <MonoText style={s.sectionLabel}>LEADERBOARD</MonoText>
          <View style={s.leaderboard}>
            {RESULTS.filter(r => r.rank !== null).map(r => (
              <LeaderRow key={r.id} result={r} />
            ))}
            <View style={s.noSubmitDivider}>
              <View style={s.divLine} />
              <MonoText style={s.divText}>DID NOT SUBMIT</MonoText>
              <View style={s.divLine} />
            </View>
            {RESULTS.filter(r => r.rank === null).map(r => (
              <LeaderRow key={r.id} result={r} noSubmit />
            ))}
          </View>
        </View>

        <GradientButton title="← BACK TO CIRCLE" onPress={() => navigation?.navigate('Main')} />

      </ScrollView>
    </View>
  );
}

function LeaderRow({ result, noSubmit }) {
  const isFirst = result.rank === 1;
  return (
    <View style={[
      s.leaderRow,
      isFirst     && s.leaderRowFirst,
      result.isYou && s.leaderRowYou,
      noSubmit    && s.leaderRowMuted,
    ]}>
      <MonoText style={[s.rankNum, isFirst && s.rankNumFirst]}>
        {noSubmit ? '—' : `#${result.rank}`}
      </MonoText>
      <View style={[s.leaderAv, { backgroundColor: result.bg }]}>
        <Text style={s.leaderAvLetter}>{result.letter}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.leaderName, isFirst && s.leaderNameFirst]}>
          {result.name}{result.isYou ? ' (You)' : ''}{isFirst ? ' 👑' : ''}
        </Text>
        <MonoText style={s.leaderHandle}>{result.handle}</MonoText>
      </View>
      {!noSubmit ? (
        <>
          <MonoText style={[s.leaderVotes, isFirst && s.leaderVotesFirst]}>{result.votes}♥</MonoText>
          {result.ap > 0 && (
            <View style={[s.leaderApPill, isFirst && s.leaderApPillFirst]}>
              <MonoText style={[s.leaderApText, isFirst && s.leaderApTextFirst]}>+{result.ap}AP</MonoText>
            </View>
          )}
        </>
      ) : (
        <MonoText style={s.noSubmitTag}>no capture</MonoText>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: {
    width: 34, height: 34, backgroundColor: colors.bg3,
    borderRadius: 10, borderWidth: 1, borderColor: colors.border2,
    alignItems: 'center', justifyContent: 'center',
  },
  backText:       { color: colors.rose, fontSize: 16 },
  headerLabel:    { fontSize: 12, color: colors.rose, letterSpacing: 2 },
  headerSub:      { fontSize: 11, color: colors.muted, marginTop: 1 },
  finalBadge: {
    backgroundColor: GOLD_DIM, borderRadius: radius.pill,
    borderWidth: 1, borderColor: GOLD,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  finalBadgeText: { fontSize: 9, color: GOLD, letterSpacing: 1.5 },

  scroll: { paddingHorizontal: 16, paddingBottom: 36, gap: 16 },

  winnerCard: {
    backgroundColor: colors.bg2, borderRadius: radius.xl,
    borderWidth: 1.5, borderColor: GOLD,
    padding: 24, alignItems: 'center', gap: 8, overflow: 'hidden', marginTop: 14,
  },
  winnerGoldLine: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, backgroundColor: GOLD },
  warOverLabel:   { fontSize: 11, color: colors.muted },
  crownLabel:     { fontSize: 13, color: GOLD, letterSpacing: 3 },
  winnerAv: {
    width: 72, height: 72, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: GOLD, marginVertical: 4,
  },
  winnerAvLetter: { fontSize: 30, color: colors.white },
  winnerName:     { fontSize: 20, color: colors.white, fontWeight: '700' },
  winnerHandle:   { fontSize: 10, color: colors.muted },
  winnerStats:    { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 8 },
  stat:           { alignItems: 'center', gap: 2 },
  statValue:      { fontSize: 22, color: colors.rose, fontFamily: 'monospace', fontWeight: '700' },
  statLabel:      { fontSize: 8, color: colors.muted, letterSpacing: 1.5 },
  statDivider:    { width: 1, height: 32, backgroundColor: colors.border2 },

  myCard: {
    backgroundColor: colors.bg2, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.rose, padding: 14, gap: 8,
  },
  myCardLabel: { fontSize: 9, color: colors.rose, letterSpacing: 2 },
  myRow:       { flexDirection: 'row', alignItems: 'center', gap: 10 },
  myRank:      { fontSize: 18, color: colors.rose, fontWeight: '700', width: 30 },
  myAv: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  myAvLetter:  { fontSize: 16, color: colors.white },
  myName:      { fontSize: 13, color: colors.white },
  myVotes:     { fontSize: 9, color: colors.muted },
  apBadge: {
    backgroundColor: GOLD_DIM, borderRadius: radius.pill,
    borderWidth: 1, borderColor: GOLD,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  apBadgeText: { fontSize: 10, color: GOLD },

  section:      { gap: 10 },
  sectionLabel: { fontSize: 9, color: colors.muted, letterSpacing: 2 },
  leaderboard:  {
    backgroundColor: colors.bg2, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
  },
  leaderRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 11,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  leaderRowFirst: { backgroundColor: GOLD_DIM },
  leaderRowYou:   { backgroundColor: colors.roseDim },
  leaderRowMuted: { opacity: 0.5 },
  rankNum:        { fontSize: 12, color: colors.muted, width: 24, fontFamily: 'monospace' },
  rankNumFirst:   { color: GOLD, fontSize: 14, fontWeight: '700' },
  leaderAv: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  leaderAvLetter:    { fontSize: 14, color: colors.white },
  leaderName:        { fontSize: 13, color: colors.white },
  leaderNameFirst:   { color: GOLD, fontWeight: '600' },
  leaderHandle:      { fontSize: 9, color: colors.muted },
  leaderVotes:       { fontSize: 12, color: colors.muted, fontFamily: 'monospace' },
  leaderVotesFirst:  { color: GOLD },
  leaderApPill: {
    backgroundColor: colors.roseDim, borderRadius: radius.sm,
    borderWidth: 1, borderColor: colors.border2,
    paddingHorizontal: 6, paddingVertical: 2,
  },
  leaderApPillFirst: { backgroundColor: GOLD_DIM, borderColor: GOLD },
  leaderApText:      { fontSize: 8, color: colors.rose },
  leaderApTextFirst: { color: GOLD },
  noSubmitDivider: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.bg3,
  },
  divLine: { flex: 1, height: 1, backgroundColor: colors.border2 },
  divText: { fontSize: 8, color: colors.muted2, letterSpacing: 1 },
  noSubmitTag: { fontSize: 9, color: colors.muted2 },
});
