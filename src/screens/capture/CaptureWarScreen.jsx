// src/screens/capture/CaptureWarScreen.jsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors, typography } from '../../theme';
import { BackButton, GradientButton, CrownIcon, AvatarBox, Screen } from '../../components/common';

const WAR_DATA = {
  prompt: 'Best sunset you saw today',
  groupName: 'Premier League Nerds',
  members: [
    { id: '1', letter: 'A', g: 0, name: 'Alex', submitted: true,  isYou: true,  votes: 12 },
    { id: '2', letter: 'R', g: 1, name: 'Riya', submitted: true,  isYou: false, votes: 8  },
    { id: '3', letter: 'S', g: 2, name: 'Sam',  submitted: true,  isYou: false, votes: 15 },
    { id: '4', letter: 'M', g: 3, name: 'Maya', submitted: true,  isYou: false, votes: 6  },
    { id: '5', letter: 'K', g: 4, name: 'Karan',submitted: true,  isYou: false, votes: 11 },
    { id: '6', letter: 'P', g: 5, name: 'Priya',submitted: false, isYou: false, votes: 0  },
    { id: '7', letter: 'D', g: 6, name: 'Dev',  submitted: false, isYou: false, votes: 0  },
    { id: '8', letter: 'N', g: 7, name: 'Neel', submitted: false, isYou: false, votes: 0  },
  ],
};

const PHASE_STEPS = [
  { key: 'upload',  label: 'Upload'  },
  { key: 'voting',  label: 'Voting'  },
  { key: 'results', label: 'Results' },
];

export default function CaptureWarScreen({ navigation }) {
  const [phase, setPhase] = useState('upload');

  const submitted = WAR_DATA.members.filter(m => m.submitted);
  const winner    = WAR_DATA.members.reduce((b, m) => m.votes > b.votes ? m : b, WAR_DATA.members[0]);

  return (
    <Screen dark>
      <View style={s.root}>
        {/* Header */}
        <View style={s.header}>
          <BackButton dark onPress={() => navigation?.goBack()} />
          <View style={{ flex: 1 }}>
            <Text style={s.headerTitle}>Capture war</Text>
            <Text style={s.headerSub}>{WAR_DATA.groupName}</Text>
          </View>
          <View style={s.livePill}>
            <Text style={s.livePillText}>LIVE</Text>
          </View>
        </View>

        {/* Phase bar */}
        <View style={s.phaseBar}>
          {PHASE_STEPS.map((p, i) => {
            const active = phase === p.key;
            return (
              <React.Fragment key={p.key}>
                <TouchableOpacity
                  onPress={() => setPhase(p.key)}
                  style={[s.phaseStep, active && s.phaseStepActive]}
                >
                  <Text style={[s.phaseLabel, active && s.phaseLabelActive]}>{p.label}</Text>
                </TouchableOpacity>
                {i < 2 && <View style={s.connector} />}
              </React.Fragment>
            );
          })}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

          {/* Prompt card */}
          <View style={s.promptCard}>
            <Text style={s.promptTag}>CHALLENGE PROMPT</Text>
            <Text style={s.promptQuote}>"{WAR_DATA.prompt}"</Text>
            <View style={s.promptFooter}>
              <Text style={s.promptMeta}>{submitted.length} of {WAR_DATA.members.length} submitted</Text>
              {phase === 'upload'  && <View style={s.statusPill}><Text style={s.statusPillText}>Uploading</Text></View>}
              {phase === 'voting'  && <View style={s.statusPill}><Text style={s.statusPillText}>Voting open</Text></View>}
              {phase === 'results' && <View style={s.statusPill}><Text style={s.statusPillText}>Final</Text></View>}
            </View>
          </View>

          {/* Timer */}
          {phase !== 'results' && (
            <View style={s.timerCard}>
              <Text style={s.timerLabel}>
                {phase === 'upload' ? 'UPLOAD ENDS IN' : 'VOTING ENDS IN'}
              </Text>
              <View style={s.timerRow}>
                <TimeUnit value="23" unit="HRS" />
                <Text style={s.timerColon}>:</Text>
                <TimeUnit value="14" unit="MIN" />
                <Text style={s.timerColon}>:</Text>
                <TimeUnit value="06" unit="SEC" />
              </View>
            </View>
          )}

          {/* Winner banner */}
          {phase === 'results' && (
            <View style={s.winnerCard}>
              <CrownIcon size={22} />
              <Text style={s.winnerCrownLabel}>Winner</Text>
              <AvatarBox gradientIndex={winner.g} size={64} borderRadius={20} bordered />
              <Text style={s.winnerName}>{winner.name}</Text>
              <Text style={s.winnerVotes}>{winner.votes} votes · +10 AP earned</Text>
            </View>
          )}

          {/* Member grid */}
          <View style={s.section}>
            <Text style={s.sectionLabel}>COMBATANTS · {submitted.length}/{WAR_DATA.members.length}</Text>
            <View style={s.grid}>
              {WAR_DATA.members.map(m => (
                <MemberTile key={m.id} member={m} phase={phase} winnerId={winner.id} />
              ))}
            </View>
          </View>

          {/* CTA */}
          <View style={s.ctaArea}>
            {phase === 'upload' && (
              <>
                <GradientButton title="Upload your capture" onPress={() => navigation?.navigate('CaptureUpload')} />
                <Text style={s.ctaHint}>Others can't see your photo until voting starts</Text>
              </>
            )}
            {phase === 'voting' && (
              <>
                <GradientButton title="Cast your votes" onPress={() => navigation?.navigate('CaptureVoting')} />
                <Text style={s.ctaHint}>You cannot vote for your own capture</Text>
              </>
            )}
            {phase === 'results' && (
              <GradientButton title="View full leaderboard" onPress={() => navigation?.navigate('CaptureResults')} />
            )}
          </View>

        </ScrollView>
      </View>
    </Screen>
  );
}

function TimeUnit({ value, unit }) {
  return (
    <View style={s.timeUnit}>
      <Text style={s.timeValue}>{value}</Text>
      <Text style={s.timeUnitLabel}>{unit}</Text>
    </View>
  );
}

function MemberTile({ member, phase, winnerId }) {
  const isWinner = phase === 'results' && member.id === winnerId;
  return (
    <View style={[s.tile, member.isYou && s.tileYou, isWinner && s.tileWinner]}>
      <View>
        <AvatarBox gradientIndex={member.g} size={40} borderRadius={12} bordered={isWinner} />
        {member.submitted && <View style={s.submittedDot} />}
      </View>
      <Text style={[s.tileHandle, isWinner && s.tileHandleWinner]}>
        {member.name.slice(0, 4).toUpperCase()}
      </Text>
      {phase === 'results' && member.submitted && (
        <Text style={[s.tileVotes, isWinner && s.tileVotesWinner]}>{member.votes}</Text>
      )}
      {isWinner && <CrownIcon size={12} />}
      {!member.submitted && phase !== 'results' && <View style={s.pendingDot} />}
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
  headerTitle: { fontFamily: typography.body, fontSize: 12, color: colors.gold, letterSpacing: 2, fontWeight: '600' },
  headerSub:   { fontFamily: typography.body, fontSize: 11, color: 'rgba(245,242,234,0.5)', marginTop: 1 },
  livePill: {
    backgroundColor: 'rgba(199,162,76,0.15)', borderRadius: 999,
    borderWidth: 1, borderColor: colors.gold,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  livePillText: { fontFamily: typography.body, fontSize: 9, color: colors.gold, letterSpacing: 1.5, fontWeight: '600' },

  phaseBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: colors.darkSheet,
    borderBottomWidth: 1, borderBottomColor: 'rgba(245,242,234,0.08)',
  },
  phaseStep:       { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10 },
  phaseStepActive: { backgroundColor: 'rgba(199,162,76,0.14)' },
  phaseLabel:      { fontFamily: typography.body, fontSize: 11, fontWeight: '600', color: 'rgba(245,242,234,0.45)' },
  phaseLabelActive:{ color: colors.gold },
  connector:       { width: 18, height: 1.5, backgroundColor: 'rgba(245,242,234,0.15)' },

  scroll: { paddingHorizontal: 16, paddingBottom: 36, gap: 14, paddingTop: 14 },

  promptCard: {
    backgroundColor: colors.darkSheet, borderRadius: 16,
    borderWidth: 1, borderColor: 'rgba(199,162,76,0.25)',
    padding: 16,
  },
  promptTag:   { fontFamily: typography.body, fontSize: 9, color: colors.gold, letterSpacing: 2, marginBottom: 6, fontWeight: '600' },
  promptQuote: { fontFamily: typography.display, fontSize: 19, color: colors.cream, fontStyle: 'italic', lineHeight: 26, marginBottom: 10 },
  promptFooter:{ flexDirection: 'row', alignItems: 'center', gap: 10 },
  promptMeta:  { fontFamily: typography.body, fontSize: 10, color: 'rgba(245,242,234,0.5)', flex: 1 },
  statusPill:  { backgroundColor: 'rgba(199,162,76,0.15)', borderRadius: 999, borderWidth: 1, borderColor: colors.gold, paddingHorizontal: 8, paddingVertical: 3 },
  statusPillText: { fontFamily: typography.body, fontSize: 9, color: colors.gold, letterSpacing: 0.5, fontWeight: '600' },

  timerCard: {
    backgroundColor: colors.darkSheet, borderRadius: 16,
    borderWidth: 1, borderColor: 'rgba(245,242,234,0.08)',
    padding: 16, alignItems: 'center',
  },
  timerLabel:  { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.5)', letterSpacing: 2, marginBottom: 10, fontWeight: '600' },
  timerRow:    { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timerColon:  { fontFamily: typography.body, fontSize: 26, color: 'rgba(245,242,234,0.3)' },
  timeUnit:    { alignItems: 'center', gap: 4 },
  timeValue: {
    fontFamily: typography.display, fontSize: 30, color: colors.cream,
    backgroundColor: 'rgba(245,242,234,0.06)', paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 10, borderWidth: 1, borderColor: 'rgba(245,242,234,0.1)',
  },
  timeUnitLabel: { fontFamily: typography.body, fontSize: 8, color: 'rgba(245,242,234,0.4)', letterSpacing: 1 },

  winnerCard: {
    backgroundColor: colors.darkSheet, borderRadius: 18,
    borderWidth: 1.5, borderColor: colors.gold,
    padding: 22, alignItems: 'center', gap: 6,
  },
  winnerCrownLabel: { fontFamily: typography.body, fontSize: 11, color: colors.gold, letterSpacing: 2.5, fontWeight: '600', marginTop: 4 },
  winnerName:     { fontFamily: typography.display, fontSize: 19, color: colors.cream, fontWeight: '500', marginTop: 4 },
  winnerVotes:    { fontFamily: typography.body, fontSize: 11, color: colors.gold, letterSpacing: 0.5, marginTop: 2 },

  section:      { gap: 10 },
  sectionLabel: { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.45)', letterSpacing: 2, fontWeight: '600' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '22%', alignItems: 'center', gap: 5,
    backgroundColor: colors.darkSheet, borderRadius: 13,
    borderWidth: 1, borderColor: 'rgba(245,242,234,0.08)', padding: 8,
  },
  tileYou:    { borderColor: colors.gold },
  tileWinner: { borderColor: colors.gold, backgroundColor: 'rgba(199,162,76,0.1)' },
  tileHandle:        { fontFamily: typography.body, fontSize: 8, color: 'rgba(245,242,234,0.5)', letterSpacing: 0.5, fontWeight: '600' },
  tileHandleWinner:  { color: colors.gold },
  tileVotes:         { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.5)' },
  tileVotesWinner:   { color: colors.gold, fontWeight: '700' },
  submittedDot: {
    position: 'absolute', bottom: -2, right: -2,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: colors.gold, borderWidth: 1.5, borderColor: colors.dark,
  },
  pendingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(245,242,234,0.25)' },

  ctaArea: { gap: 10, marginTop: 4 },
  ctaHint: { fontFamily: typography.body, textAlign: 'center', fontSize: 9, color: 'rgba(245,242,234,0.45)', letterSpacing: 0.5 },
});
