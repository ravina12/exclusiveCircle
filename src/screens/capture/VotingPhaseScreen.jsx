// src/screens/capture/VotingPhaseScreen.jsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, radius, avatarGradients } from '../../theme';
import { MonoText } from '../../components/common';

const PHOTOS = [
  { id: '2', letter: 'R', bg: avatarGradients.g2[0], handle: '@riya_fc',  name: 'Riya',  emoji: '🌅', cardBg: '#1a0a2a' },
  { id: '3', letter: 'S', bg: avatarGradients.g3[0], handle: '@sam_11',   name: 'Sam',   emoji: '🌄', cardBg: '#0a1a1a' },
  { id: '4', letter: 'M', bg: avatarGradients.g4[0], handle: '@maya_k',   name: 'Maya',  emoji: '🌇', cardBg: '#1a100a' },
  { id: '5', letter: 'K', bg: avatarGradients.g5[0], handle: '@karan_09', name: 'Karan', emoji: '🌆', cardBg: '#0a0a1a' },
  { id: '6', letter: 'P', bg: '#1a0015',             handle: '@priya_v',  name: 'Priya', emoji: '🌃', cardBg: '#1a0a10' },
];

export default function VotingPhaseScreen({ navigation }) {
  const [index,  setIndex]  = useState(0);
  const [voted,  setVoted]  = useState({});
  const [done,   setDone]   = useState(false);

  const photo      = PHOTOS[index];
  const hasVoted   = voted[photo?.id];
  const totalVoted = Object.keys(voted).length;

  const goNext = () => index < PHOTOS.length - 1 ? setIndex(i => i + 1) : setDone(true);
  const goPrev = () => index > 0 && setIndex(i => i - 1);

  if (done) {
    return (
      <View style={s.root}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation?.goBack()} style={s.backBtn}>
            <Text style={s.backText}>←</Text>
          </TouchableOpacity>
          <MonoText style={s.headerLabel}>🗳 VOTING PHASE</MonoText>
        </View>
        <View style={s.doneWrap}>
          <Text style={s.doneEmoji}>🗳</Text>
          <Text style={s.doneTitle}>All Votes Cast!</Text>
          <MonoText style={s.doneSub}>
            You voted for {totalVoted} of {PHOTOS.length} captures
          </MonoText>
          <TouchableOpacity style={s.doneBackBtn} onPress={() => navigation?.goBack()}>
            <MonoText style={s.doneBackText}>BACK TO WAR HUB</MonoText>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={s.root}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={s.backBtn}>
          <Text style={s.backText}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <MonoText style={s.headerLabel}>🗳 VOTING PHASE</MonoText>
          <MonoText style={s.headerTimer}>22:45:12 remaining</MonoText>
        </View>
        <MonoText style={s.counterText}>{index + 1} / {PHOTOS.length}</MonoText>
      </View>

      {/* Progress dots */}
      <View style={s.dots}>
        {PHOTOS.map((p, i) => (
          <View
            key={p.id}
            style={[s.dot, i === index && s.dotActive, voted[p.id] && s.dotVoted]}
          />
        ))}
      </View>

      {/* Photo card */}
      <View style={s.cardWrap}>
        <View style={[s.card, { backgroundColor: photo.cardBg }]}>
          <View style={s.photoArea}>
            <Text style={s.photoEmoji}>{photo.emoji}</Text>
          </View>
          <View style={s.photoMeta}>
            <View style={[s.submitterAv, { backgroundColor: photo.bg }]}>
              <Text style={s.submitterLetter}>{photo.letter}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.submitterName}>{photo.name}</Text>
              <MonoText style={s.submitterHandle}>{photo.handle}</MonoText>
            </View>
            {hasVoted && (
              <View style={s.votedBadge}>
                <MonoText style={s.votedBadgeText}>VOTED ♥</MonoText>
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Vote / Skip */}
      <View style={s.actionRow}>
        <TouchableOpacity style={s.skipBtn} onPress={goNext}>
          <MonoText style={s.skipText}>SKIP →</MonoText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.voteBtn, hasVoted && s.voteBtnActive]}
          onPress={() => !hasVoted && setVoted(v => ({ ...v, [photo.id]: true }))}
        >
          <Text style={s.voteHeart}>♥</Text>
          <MonoText style={[s.voteBtnText, hasVoted && s.voteBtnTextActive]}>
            {hasVoted ? 'VOTED' : 'VOTE'}
          </MonoText>
        </TouchableOpacity>
      </View>

      {/* Prev / Next */}
      <View style={s.navRow}>
        <TouchableOpacity style={[s.navBtn, index === 0 && s.navBtnDisabled]} onPress={goPrev} disabled={index === 0}>
          <MonoText style={s.navBtnText}>← PREV</MonoText>
        </TouchableOpacity>
        <MonoText style={s.navLabel}>{index + 1} of {PHOTOS.length}</MonoText>
        <TouchableOpacity style={s.navBtn} onPress={goNext}>
          <MonoText style={s.navBtnText}>{index === PHOTOS.length - 1 ? 'FINISH ✓' : 'NEXT →'}</MonoText>
        </TouchableOpacity>
      </View>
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
  headerLabel: { fontSize: 11, color: colors.rose, letterSpacing: 2 },
  headerTimer: { fontSize: 9, color: colors.muted, marginTop: 1 },
  counterText: { fontSize: 12, color: colors.muted },

  dots:      { flexDirection: 'row', gap: 8, justifyContent: 'center', paddingVertical: 14 },
  dot:       { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.muted2 },
  dotActive: { backgroundColor: colors.rose, width: 20, borderRadius: 4 },
  dotVoted:  { backgroundColor: colors.rose2 },

  cardWrap: { flex: 1, paddingHorizontal: 16, paddingBottom: 8 },
  card: {
    flex: 1, borderRadius: 20,
    borderWidth: 1.5, borderColor: colors.border2, overflow: 'hidden',
  },
  photoArea:  { flex: 1, alignItems: 'center', justifyContent: 'center' },
  photoEmoji: { fontSize: 90 },
  photoMeta: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 14, backgroundColor: 'rgba(17,10,16,0.88)',
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  submitterAv: {
    width: 36, height: 36, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  submitterLetter: { fontSize: 15, color: colors.white },
  submitterName:   { fontSize: 13, color: colors.white, fontWeight: '600' },
  submitterHandle: { fontSize: 9, color: colors.muted },
  votedBadge: {
    backgroundColor: colors.roseDim, borderRadius: radius.pill,
    borderWidth: 1, borderColor: colors.rose,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  votedBadgeText: { fontSize: 8, color: colors.rose },

  actionRow: {
    flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12,
    alignItems: 'center',
  },
  skipBtn: {
    flex: 1, paddingVertical: 14,
    backgroundColor: colors.bg3, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border2, alignItems: 'center',
  },
  skipText:  { fontSize: 12, color: colors.muted, letterSpacing: 1 },
  voteBtn: {
    flex: 2, paddingVertical: 14,
    backgroundColor: colors.bg3, borderRadius: radius.lg,
    borderWidth: 1.5, borderColor: colors.border2,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  voteBtnActive:    { backgroundColor: colors.roseDim, borderColor: colors.rose },
  voteHeart:        { fontSize: 18, color: colors.rose },
  voteBtnText:      { fontSize: 13, color: colors.muted, letterSpacing: 1, fontFamily: 'monospace' },
  voteBtnTextActive:{ color: colors.rose },

  navRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 28, paddingTop: 4,
  },
  navBtn:         { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.bg3, borderRadius: 8, borderWidth: 1, borderColor: colors.border2 },
  navBtnDisabled: { opacity: 0.3 },
  navBtnText:     { fontSize: 10, color: colors.muted, letterSpacing: 1 },
  navLabel:       { fontSize: 10, color: colors.muted },

  doneWrap:     { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 },
  doneEmoji:    { fontSize: 56 },
  doneTitle:    { fontSize: 22, color: colors.white, fontWeight: '700' },
  doneSub:      { fontSize: 12, color: colors.muted, textAlign: 'center' },
  doneBackBtn:  { marginTop: 8, borderWidth: 1, borderColor: colors.rose, borderRadius: radius.pill, paddingHorizontal: 24, paddingVertical: 10 },
  doneBackText: { fontSize: 11, color: colors.rose, letterSpacing: 1.5 },
});
