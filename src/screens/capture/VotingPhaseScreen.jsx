// src/screens/capture/VotingPhaseScreen.jsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, typography, avatarGradients } from '../../theme';
import { BackButton, AvatarBox, HeartIcon, Screen } from '../../components/common';

const PHOTOS = [
  { id: '2', name: 'Riya',  g: 1 },
  { id: '3', name: 'Sam',   g: 2 },
  { id: '4', name: 'Maya',  g: 3 },
  { id: '5', name: 'Karan', g: 4 },
  { id: '6', name: 'Priya', g: 5 },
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
      <Screen dark>
        <View style={s.root}>
          <View style={s.header}>
            <BackButton dark onPress={() => navigation?.goBack()} />
            <Text style={s.headerLabel}>Voting phase</Text>
          </View>
          <View style={s.doneWrap}>
            <HeartIcon size={36} filled />
            <Text style={s.doneTitle}>All votes cast!</Text>
            <Text style={s.doneSub}>
              You voted for {totalVoted} of {PHOTOS.length} captures
            </Text>
            <TouchableOpacity style={s.doneBackBtn} onPress={() => navigation?.goBack()}>
              <Text style={s.doneBackText}>Back to war hub</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen dark>
      <View style={s.root}>
        {/* Header */}
        <View style={s.header}>
          <BackButton dark onPress={() => navigation?.goBack()} />
          <View style={{ flex: 1 }}>
            <Text style={s.headerLabel}>Voting phase</Text>
            <Text style={s.headerTimer}>22:45:12 remaining</Text>
          </View>
          <Text style={s.counterText}>{index + 1} / {PHOTOS.length}</Text>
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
          <View style={s.card}>
            <LinearGradient colors={avatarGradients[photo.g]} style={StyleSheet.absoluteFill} />
            <View style={s.photoMeta}>
              <AvatarBox gradientIndex={photo.g} size={36} borderRadius={11} />
              <View style={{ flex: 1 }}>
                <Text style={s.submitterName}>{photo.name}</Text>
              </View>
              {hasVoted && (
                <View style={s.votedBadge}>
                  <Text style={s.votedBadgeText}>Voted</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Vote / Skip */}
        <View style={s.actionRow}>
          <TouchableOpacity style={s.skipBtn} onPress={goNext}>
            <Text style={s.skipText}>Skip</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.voteBtn, hasVoted && s.voteBtnActive]}
            onPress={() => !hasVoted && setVoted(v => ({ ...v, [photo.id]: true }))}
          >
            <HeartIcon size={16} filled={hasVoted} />
            <Text style={[s.voteBtnText, hasVoted && s.voteBtnTextActive]}>
              {hasVoted ? 'Voted' : 'Vote'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Prev / Next */}
        <View style={s.navRow}>
          <TouchableOpacity style={[s.navBtn, index === 0 && s.navBtnDisabled]} onPress={goPrev} disabled={index === 0}>
            <Text style={s.navBtnText}>Prev</Text>
          </TouchableOpacity>
          <Text style={s.navLabel}>{index + 1} of {PHOTOS.length}</Text>
          <TouchableOpacity style={s.navBtn} onPress={goNext}>
            <Text style={s.navBtnText}>{index === PHOTOS.length - 1 ? 'Finish' : 'Next'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.dark },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14,
    borderBottomWidth: 1, borderBottomColor: 'rgba(245,242,234,0.08)',
  },
  headerLabel: { fontFamily: typography.body, fontSize: 11, color: colors.gold, letterSpacing: 2, fontWeight: '600' },
  headerTimer: { fontFamily: typography.body, fontSize: 9, color: 'rgba(245,242,234,0.5)', marginTop: 1 },
  counterText: { fontFamily: typography.body, fontSize: 12, color: 'rgba(245,242,234,0.5)' },

  dots:      { flexDirection: 'row', gap: 8, justifyContent: 'center', paddingVertical: 14 },
  dot:       { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(245,242,234,0.2)' },
  dotActive: { backgroundColor: colors.gold, width: 20, borderRadius: 4 },
  dotVoted:  { backgroundColor: colors.gold },

  cardWrap: { flex: 1, paddingHorizontal: 16, paddingBottom: 8 },
  card: {
    flex: 1, borderRadius: 20,
    borderWidth: 1.5, borderColor: 'rgba(245,242,234,0.1)', overflow: 'hidden',
  },
  photoMeta: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 14, backgroundColor: 'rgba(17,10,16,0.7)',
    borderTopWidth: 1, borderTopColor: 'rgba(245,242,234,0.1)',
  },
  submitterName:   { fontFamily: typography.body, fontSize: 13, color: colors.cream, fontWeight: '600' },
  votedBadge: {
    backgroundColor: 'rgba(199,162,76,0.15)', borderRadius: 999,
    borderWidth: 1, borderColor: colors.gold,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  votedBadgeText: { fontFamily: typography.body, fontSize: 8, color: colors.gold, fontWeight: '600' },

  actionRow: {
    flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12,
    alignItems: 'center',
  },
  skipBtn: {
    flex: 1, paddingVertical: 14,
    backgroundColor: colors.darkSheet, borderRadius: 14,
    borderWidth: 1, borderColor: 'rgba(245,242,234,0.1)', alignItems: 'center',
  },
  skipText:  { fontFamily: typography.body, fontSize: 12, color: 'rgba(245,242,234,0.5)', letterSpacing: 1, fontWeight: '600' },
  voteBtn: {
    flex: 2, paddingVertical: 14,
    backgroundColor: colors.darkSheet, borderRadius: 14,
    borderWidth: 1.5, borderColor: 'rgba(245,242,234,0.1)',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  voteBtnActive:    { backgroundColor: 'rgba(199,162,76,0.15)', borderColor: colors.gold },
  voteBtnText:      { fontFamily: typography.body, fontSize: 13, color: 'rgba(245,242,234,0.5)', letterSpacing: 1, fontWeight: '600' },
  voteBtnTextActive:{ color: colors.gold },

  navRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingBottom: 12, paddingTop: 4,
  },
  navBtn:         { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: colors.darkSheet, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(245,242,234,0.1)' },
  navBtnDisabled: { opacity: 0.3 },
  navBtnText:     { fontFamily: typography.body, fontSize: 10, color: 'rgba(245,242,234,0.5)', letterSpacing: 1, fontWeight: '600' },
  navLabel:       { fontFamily: typography.body, fontSize: 10, color: 'rgba(245,242,234,0.5)' },

  doneWrap:     { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 },
  doneTitle:    { fontFamily: typography.display, fontSize: 24, color: colors.cream, fontWeight: '500' },
  doneSub:      { fontFamily: typography.body, fontSize: 12, color: 'rgba(245,242,234,0.55)', textAlign: 'center' },
  doneBackBtn:  { marginTop: 8, borderWidth: 1, borderColor: colors.gold, borderRadius: 999, paddingHorizontal: 24, paddingVertical: 10 },
  doneBackText: { fontFamily: typography.body, fontSize: 11, color: colors.gold, letterSpacing: 1.5, fontWeight: '600' },
});
