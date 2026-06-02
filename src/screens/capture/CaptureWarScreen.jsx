// src/screens/capture/CaptureWarScreen.jsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { colors, radius, avatarGradients } from '../../theme';
import { MonoText, GradientButton } from '../../components/common';

const GOLD = '#E8B84B';
const GOLD_DIM = 'rgba(232,184,75,0.12)';

const WAR_DATA = {
  prompt: 'Best sunset you saw today',
  groupName: 'Premier League Nerds',
  members: [
    { id: '1', letter: 'A', bg: avatarGradients.g1[0], handle: '@alex_hunter', name: 'Alex', submitted: true,  isYou: true,  votes: 12 },
    { id: '2', letter: 'R', bg: avatarGradients.g2[0], handle: '@riya_fc',     name: 'Riya', submitted: true,  isYou: false, votes: 8  },
    { id: '3', letter: 'S', bg: avatarGradients.g3[0], handle: '@sam_11',      name: 'Sam',  submitted: true,  isYou: false, votes: 15 },
    { id: '4', letter: 'M', bg: avatarGradients.g4[0], handle: '@maya_k',      name: 'Maya', submitted: true,  isYou: false, votes: 6  },
    { id: '5', letter: 'K', bg: avatarGradients.g5[0], handle: '@karan_09',    name: 'Karan',submitted: true,  isYou: false, votes: 11 },
    { id: '6', letter: 'P', bg: '#1a0015',             handle: '@priya_v',     name: 'Priya',submitted: false, isYou: false, votes: 0  },
    { id: '7', letter: 'D', bg: '#001a15',             handle: '@dev_m',       name: 'Dev',  submitted: false, isYou: false, votes: 0  },
    { id: '8', letter: 'N', bg: '#1a1500',             handle: '@neel_s',      name: 'Neel', submitted: false, isYou: false, votes: 0  },
  ],
};

const PHASE_STEPS = [
  { key: 'upload',  icon: '📷', label: 'UPLOAD'  },
  { key: 'voting',  icon: '🗳',  label: 'VOTING'  },
  { key: 'results', icon: '🏆', label: 'RESULTS' },
];

export default function CaptureWarScreen({ navigation }) {
  const [phase, setPhase] = useState('upload');

  const submitted = WAR_DATA.members.filter(m => m.submitted);
  const winner    = WAR_DATA.members.reduce((b, m) => m.votes > b.votes ? m : b, WAR_DATA.members[0]);

  return (
    <View style={s.root}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={s.backBtn}>
          <Text style={s.backText}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <MonoText style={s.headerTitle}>⚔ CAPTURE WAR</MonoText>
          <Text style={s.headerSub}>{WAR_DATA.groupName}</Text>
        </View>
        <View style={s.livePill}>
          <MonoText style={s.livePillText}>LIVE</MonoText>
        </View>
      </View>

      {/* Phase bar */}
      <View style={s.phaseBar}>
        {PHASE_STEPS.map((p, i) => {
          const active = phase === p.key;
          const done   = PHASE_STEPS.findIndex(x => x.key === phase) > i;
          return (
            <React.Fragment key={p.key}>
              <TouchableOpacity
                onPress={() => setPhase(p.key)}
                style={[s.phaseStep, active && s.phaseStepActive, done && s.phaseStepDone]}
              >
                <Text style={s.phaseIcon}>{p.icon}</Text>
                <MonoText style={[s.phaseLabel, active && s.phaseLabelActive, done && s.phaseLabelDone]}>
                  {p.label}
                </MonoText>
              </TouchableOpacity>
              {i < 2 && <View style={[s.connector, done && s.connectorDone]} />}
            </React.Fragment>
          );
        })}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        {/* Prompt card */}
        <View style={s.promptCard}>
          <View style={s.promptLine} />
          <MonoText style={s.promptTag}>⚔ CHALLENGE PROMPT</MonoText>
          <Text style={s.promptQuote}>"{WAR_DATA.prompt}"</Text>
          <View style={s.promptFooter}>
            <MonoText style={s.promptMeta}>{submitted.length} of {WAR_DATA.members.length} submitted</MonoText>
            {phase === 'upload'  && <View style={s.uploadPill}><MonoText style={s.uploadPillText}>UPLOADING</MonoText></View>}
            {phase === 'voting'  && <View style={s.votePill}><MonoText style={s.votePillText}>VOTING OPEN</MonoText></View>}
            {phase === 'results' && <View style={s.finalPill}><MonoText style={s.finalPillText}>FINAL</MonoText></View>}
          </View>
        </View>

        {/* Timer */}
        {phase !== 'results' && (
          <View style={s.timerCard}>
            <MonoText style={s.timerLabel}>
              {phase === 'upload' ? 'UPLOAD ENDS IN' : 'VOTING ENDS IN'}
            </MonoText>
            <View style={s.timerRow}>
              <TimeUnit value="23" unit="HRS" />
              <MonoText style={s.timerColon}>:</MonoText>
              <TimeUnit value="14" unit="MIN" />
              <MonoText style={s.timerColon}>:</MonoText>
              <TimeUnit value="06" unit="SEC" />
            </View>
          </View>
        )}

        {/* Winner banner */}
        {phase === 'results' && (
          <View style={s.winnerCard}>
            <View style={s.winnerGoldLine} />
            <MonoText style={s.winnerCrown}>👑 WINNER</MonoText>
            <View style={[s.winnerAv, { backgroundColor: winner.bg }]}>
              <Text style={s.winnerAvLetter}>{winner.letter}</Text>
            </View>
            <Text style={s.winnerName}>{winner.name}</Text>
            <MonoText style={s.winnerHandle}>{winner.handle}</MonoText>
            <MonoText style={s.winnerVotes}>{winner.votes} votes · +10 AP earned</MonoText>
          </View>
        )}

        {/* Member grid */}
        <View style={s.section}>
          <MonoText style={s.sectionLabel}>COMBATANTS  {submitted.length}/{WAR_DATA.members.length}</MonoText>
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
              <GradientButton title="📷  UPLOAD YOUR CAPTURE" onPress={() => navigation?.navigate('CaptureUpload')} />
              <MonoText style={s.ctaHint}>Others can't see your photo until voting starts</MonoText>
            </>
          )}
          {phase === 'voting' && (
            <>
              <GradientButton title="🗳  CAST YOUR VOTES" onPress={() => navigation?.navigate('CaptureVoting')} />
              <MonoText style={s.ctaHint}>You cannot vote for your own capture</MonoText>
            </>
          )}
          {phase === 'results' && (
            <GradientButton title="🏆  VIEW FULL LEADERBOARD" onPress={() => navigation?.navigate('CaptureResults')} />
          )}
        </View>

      </ScrollView>
    </View>
  );
}

function TimeUnit({ value, unit }) {
  return (
    <View style={s.timeUnit}>
      <MonoText style={s.timeValue}>{value}</MonoText>
      <MonoText style={s.timeUnitLabel}>{unit}</MonoText>
    </View>
  );
}

function MemberTile({ member, phase, winnerId }) {
  const isWinner = phase === 'results' && member.id === winnerId;
  return (
    <View style={[s.tile, member.isYou && s.tileYou, isWinner && s.tileWinner]}>
      <View style={[s.tileAv, { backgroundColor: member.bg }, isWinner && s.tileAvWinner]}>
        <Text style={s.tileLetter}>{member.letter}</Text>
        {member.submitted && <View style={s.submittedDot} />}
      </View>
      <MonoText style={[s.tileHandle, isWinner && s.tileHandleWinner]}>
        {member.name.slice(0, 4).toUpperCase()}
      </MonoText>
      {phase === 'results' && member.submitted && (
        <MonoText style={[s.tileVotes, isWinner && s.tileVotesWinner]}>{member.votes}♥</MonoText>
      )}
      {isWinner && <Text style={s.tileCrown}>👑</Text>}
      {!member.submitted && phase !== 'results' && <View style={s.pendingDot} />}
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
  backText:    { color: colors.rose, fontSize: 16 },
  headerTitle: { fontSize: 12, color: colors.rose, letterSpacing: 2 },
  headerSub:   { fontSize: 11, color: colors.muted, marginTop: 1 },
  livePill: {
    backgroundColor: colors.roseDim, borderRadius: radius.pill,
    borderWidth: 1, borderColor: colors.rose,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  livePillText: { fontSize: 9, color: colors.rose, letterSpacing: 1.5 },

  phaseBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: colors.bg2,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  phaseStep:       { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 6, borderRadius: 8 },
  phaseStepActive: { backgroundColor: colors.roseDim, borderWidth: 1, borderColor: colors.border2 },
  phaseStepDone:   {},
  phaseIcon:       { fontSize: 14 },
  phaseLabel:      { fontSize: 8, color: colors.muted, letterSpacing: 1 },
  phaseLabelActive:{ color: colors.rose },
  phaseLabelDone:  { color: colors.rose2 },
  connector:       { width: 18, height: 1.5, backgroundColor: colors.muted2 },
  connectorDone:   { backgroundColor: colors.rose },

  scroll: { paddingHorizontal: 16, paddingBottom: 36, gap: 14 },

  promptCard: {
    backgroundColor: colors.bg2, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border2,
    padding: 16, overflow: 'hidden', marginTop: 14,
  },
  promptLine: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 2,
    backgroundColor: colors.rose,
  },
  promptTag:   { fontSize: 9, color: colors.rose, letterSpacing: 2, marginBottom: 6 },
  promptQuote: { fontSize: 18, color: colors.white, fontStyle: 'italic', lineHeight: 26, marginBottom: 10 },
  promptFooter:{ flexDirection: 'row', alignItems: 'center', gap: 10 },
  promptMeta:  { fontSize: 10, color: colors.muted, flex: 1 },
  uploadPill:  { backgroundColor: colors.roseDim2, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.rose, paddingHorizontal: 7, paddingVertical: 2 },
  uploadPillText: { fontSize: 8, color: colors.rose, letterSpacing: 1 },
  votePill:    { backgroundColor: GOLD_DIM, borderRadius: radius.pill, borderWidth: 1, borderColor: GOLD, paddingHorizontal: 7, paddingVertical: 2 },
  votePillText:{ fontSize: 8, color: GOLD, letterSpacing: 1 },
  finalPill:   { backgroundColor: GOLD_DIM, borderRadius: radius.pill, borderWidth: 1, borderColor: GOLD, paddingHorizontal: 7, paddingVertical: 2 },
  finalPillText:{ fontSize: 8, color: GOLD, letterSpacing: 1 },

  timerCard: {
    backgroundColor: colors.bg2, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    padding: 16, alignItems: 'center',
  },
  timerLabel:  { fontSize: 9, color: colors.muted, letterSpacing: 2, marginBottom: 10 },
  timerRow:    { flexDirection: 'row', alignItems: 'center', gap: 6 },
  timerColon:  { fontSize: 28, color: colors.muted2, lineHeight: 36 },
  timeUnit:    { alignItems: 'center', gap: 2 },
  timeValue: {
    fontSize: 36, color: colors.white, letterSpacing: 2,
    backgroundColor: colors.bg3, paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 8, borderWidth: 1, borderColor: colors.border2,
  },
  timeUnitLabel: { fontSize: 8, color: colors.muted, letterSpacing: 1 },

  winnerCard: {
    backgroundColor: colors.bg2, borderRadius: radius.xl,
    borderWidth: 1.5, borderColor: GOLD,
    padding: 24, alignItems: 'center', gap: 6, overflow: 'hidden',
  },
  winnerGoldLine: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, backgroundColor: GOLD },
  winnerCrown:    { fontSize: 12, color: GOLD, letterSpacing: 3 },
  winnerAv: {
    width: 64, height: 64, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: GOLD, marginVertical: 4,
  },
  winnerAvLetter: { fontSize: 26, color: colors.white },
  winnerName:     { fontSize: 18, color: colors.white, fontWeight: '700' },
  winnerHandle:   { fontSize: 10, color: colors.muted },
  winnerVotes:    { fontSize: 10, color: GOLD, letterSpacing: 1, marginTop: 2 },

  section:      { gap: 10 },
  sectionLabel: { fontSize: 9, color: colors.muted, letterSpacing: 2 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '22%', alignItems: 'center', gap: 3,
    backgroundColor: colors.bg2, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, padding: 8,
  },
  tileYou:    { borderColor: colors.rose, backgroundColor: colors.roseDim },
  tileWinner: { borderColor: GOLD, backgroundColor: GOLD_DIM },
  tileAv: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  tileAvWinner:      { borderWidth: 1.5, borderColor: GOLD },
  tileLetter:        { fontSize: 16, color: colors.white },
  tileHandle:        { fontSize: 7, color: colors.muted, letterSpacing: 0.5 },
  tileHandleWinner:  { color: GOLD },
  tileVotes:         { fontSize: 8, color: colors.muted },
  tileVotesWinner:   { color: GOLD, fontWeight: '700' },
  tileCrown:         { fontSize: 10 },
  submittedDot: {
    position: 'absolute', bottom: -2, right: -2,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: colors.rose, borderWidth: 1.5, borderColor: colors.bg,
  },
  pendingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.muted2 },

  ctaArea: { gap: 10, marginTop: 4 },
  ctaHint: { textAlign: 'center', fontSize: 9, color: colors.muted, letterSpacing: 0.5 },
});
