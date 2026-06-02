// src/screens/explore/ExploreScreen.jsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList,
} from 'react-native';
import { colors, spacing, radius } from '../../theme';
import { MonoText } from '../../components/common';

const DISTANCES = ['5km', '10km', '25km', 'Anywhere'];
const CATEGORIES = ['All', '⚽ Sports', '🎮 Gaming', '🎬 Movies', '🎵 Music', '📚 Books', '🍜 Food', '💻 Tech'];

const GROUPS = [
  {
    id: '1', emoji: '⚽', name: 'Premier League Nerds',
    cat: 'Sports', dist: '3.2km', members: '7/8', full: false,
    bg: '#1a0010',
  },
  {
    id: '2', emoji: '🏏', name: 'IPL Super Fans',
    cat: 'Sports', dist: '1.1km', members: '8/8', full: true,
    bg: '#0a001a',
  },
  {
    id: '3', emoji: '🎾', name: 'Slam Serve Club',
    cat: 'Sports', dist: '8.7km', members: '4/8', full: false,
    bg: '#1a000f',
  },
  {
    id: '4', emoji: '🥊', name: 'Fight IQ',
    cat: 'Sports', dist: '12km', members: '6/8', full: false,
    bg: '#12001a',
  },
];

function GroupCard({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={[styles.cardCover, { backgroundColor: item.bg }]}>
        <Text style={styles.cardEmoji}>{item.emoji}</Text>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.catChip}>
          <MonoText style={styles.catChipText}>{item.cat}</MonoText>
        </View>
        <Text style={styles.cardName}>{item.name}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardDist}>{item.dist}</Text>
          <MonoText style={[styles.cardMem, item.full && styles.cardMemFull]}>
            {item.full ? `${item.members} FULL` : item.members}
          </MonoText>
        </View>
        <View style={[styles.quizCta, item.full && styles.quizCtaFull]}>
          <MonoText style={[styles.quizCtaText, item.full && styles.quizCtaTextFull]}>
            {item.full ? '⛔ FULL' : '🔒 TAKE QUIZ'}
          </MonoText>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ExploreScreen({ navigation }) {
  const [activeDist, setActiveDist] = useState('5km');
  const [activeCat, setActiveCat] = useState('⚽ Sports');

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          EX<Text style={styles.titleAccent}>PLORE</Text>
        </Text>
      </View>

      {/* Distance filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {DISTANCES.map(d => (
          <TouchableOpacity
            key={d}
            onPress={() => setActiveDist(d)}
            style={[styles.chip, activeDist === d && styles.chipActive]}
          >
            <MonoText style={[styles.chipText, activeDist === d && styles.chipTextActive]}>
              {d}
            </MonoText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Category filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {CATEGORIES.map(c => (
          <TouchableOpacity
            key={c}
            onPress={() => setActiveCat(c)}
            style={[styles.chip, activeCat === c && styles.chipActive]}
          >
            <MonoText style={[styles.chipText, activeCat === c && styles.chipTextActive]}>
              {c}
            </MonoText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Grid */}
      <FlatList
        data={GROUPS}
        keyExtractor={i => i.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.gridContent}
        renderItem={({ item }) => (
          <GroupCard
            item={item}
            onPress={() => !item.full && navigation?.navigate?.('Quiz', { groupId: item.id, groupName: item.name })}
          />
        )}
        style={{ flex: 1 }}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  title: { fontSize: 38, fontWeight: '700', color: colors.white, letterSpacing: 1 },
  titleAccent: { color: colors.rose },
  filterRow: { paddingHorizontal: 20, paddingBottom: 8, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border2,
    backgroundColor: colors.bg3,
    flexShrink: 0,
  },
  chipActive: {
    backgroundColor: colors.roseDim2,
    borderColor: colors.rose,
  },
  chipText: { fontSize: 11, color: colors.muted },
  chipTextActive: { color: colors.rose2 },
  gridRow: { gap: 10, paddingHorizontal: 18 },
  gridContent: { paddingBottom: 16, gap: 10 },

  card: {
    flex: 1,
    backgroundColor: colors.bg2,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  cardCover: {
    height: 85,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardEmoji: { fontSize: 38, zIndex: 1 },
  cardBody: { padding: 10 },
  catChip: {
    alignSelf: 'flex-start',
    backgroundColor: colors.roseDim,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 5,
  },
  catChipText: { fontSize: 9, color: colors.rose },
  cardName: { fontSize: 12, fontWeight: '600', color: colors.white, marginBottom: 5 },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardDist: { fontSize: 10, color: colors.muted },
  cardMem: { fontSize: 10, color: colors.muted },
  cardMemFull: { color: colors.rose },
  quizCta: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.roseDim,
    borderWidth: 1,
    borderColor: colors.border2,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  quizCtaFull: {
    backgroundColor: 'transparent',
    borderColor: colors.border,
  },
  quizCtaText: { fontSize: 9, color: colors.rose2 },
  quizCtaTextFull: { color: colors.muted },
});
