// src/screens/explore/ExploreScreen.jsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, TextInput,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, typography, avatarGradients } from '../../theme';
import { SearchIcon, HeartIcon } from '../../components/common';

const DISTANCES = ['5km', '10km', '25km', 'Anywhere'];
const CATEGORIES = ['All', 'Sports', 'Gaming', 'Movies', 'Music', 'Books', 'Food', 'Tech'];

const GROUPS = [
  { id: '1', name: 'Premier League Nerds', cat: 'Sports', dist: '3.2km', members: '7/8', full: false, g: 0 },
  { id: '2', name: 'IPL Super Fans',        cat: 'Sports', dist: '1.1km', members: '8/8', full: true,  g: 1 },
  { id: '3', name: 'Slam Serve Club',       cat: 'Sports', dist: '8.7km', members: '4/8', full: false, g: 2 },
  { id: '4', name: 'Fight IQ',              cat: 'Sports', dist: '12km',  members: '6/8', full: false, g: 3 },
];

function GroupTile({ item, saved, onSave, onPress }) {
  return (
    <TouchableOpacity style={styles.tile} onPress={onPress} activeOpacity={0.9}>
      <LinearGradient colors={avatarGradients[item.g]} style={StyleSheet.absoluteFill} />

      <LinearGradient
        colors={avatarGradients[(item.g + 3) % avatarGradients.length]}
        style={styles.tileAvatar}
      />

      <TouchableOpacity style={styles.tileSave} onPress={onSave} hitSlop={8}>
        <HeartIcon size={13} filled={saved} />
      </TouchableOpacity>

      <View style={styles.tileCaption}>
        <Text style={styles.tileCat}>{item.cat}</Text>
        <Text style={styles.tileName} numberOfLines={1}>{item.name}</Text>
        <View style={styles.tileMetaRow}>
          <View style={[styles.liveDot, item.full && styles.liveDotFull]} />
          <Text style={styles.tileMeta}>{item.full ? `${item.members} full` : `${item.members} · ${item.dist}`}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ExploreScreen({ navigation }) {
  const [activeDist, setActiveDist] = useState('5km');
  const [activeCat, setActiveCat] = useState('Sports');
  const [saved, setSaved] = useState({});

  const toggleSave = id => setSaved(s => ({ ...s, [id]: !s[id] }));

  return (
    <View style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>Explore</Text>
        <Text style={styles.title}>Find your circle.</Text>

        <View style={styles.searchBar}>
          <SearchIcon />
          <TextInput
            placeholder="Search circles"
            placeholderTextColor={colors.goldText}
            style={styles.searchInput}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {DISTANCES.map(d => (
            <TouchableOpacity
              key={d}
              onPress={() => setActiveDist(d)}
              style={[styles.chip, activeDist === d && styles.chipActive]}
            >
              <Text style={[styles.chipText, activeDist === d && styles.chipTextActive]}>{d}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {CATEGORIES.map(c => (
            <TouchableOpacity
              key={c}
              onPress={() => setActiveCat(c)}
              style={[styles.chip, activeCat === c && styles.chipActive]}
            >
              <Text style={[styles.chipText, activeCat === c && styles.chipTextActive]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <FlatList
          data={GROUPS}
          keyExtractor={i => i.id}
          numColumns={2}
          scrollEnabled={false}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          renderItem={({ item }) => (
            <GroupTile
              item={item}
              saved={!!saved[item.id]}
              onSave={() => toggleSave(item.id)}
              onPress={() => !item.full && navigation?.navigate?.('Quiz', { groupId: item.id, groupName: item.name })}
            />
          )}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { padding: 20, paddingTop: 20, paddingBottom: 24 },

  eyebrow: {
    fontFamily: typography.body,
    fontSize: 10.5, fontWeight: '600', letterSpacing: 2.4,
    textTransform: 'uppercase', color: colors.gold,
  },
  title: {
    fontFamily: typography.display,
    fontSize: 30, fontWeight: '500', color: colors.ink, marginTop: 6,
  },

  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: colors.card, borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.1)',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, marginTop: 16,
  },
  searchInput: { fontFamily: typography.body, flex: 1, fontSize: 14.5, color: colors.ink },

  chipRow: { gap: 8, paddingVertical: 6, paddingBottom: 8 },
  chip: {
    paddingHorizontal: 15, paddingVertical: 9, borderRadius: 999,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.12)', backgroundColor: colors.card,
  },
  chipActive: { backgroundColor: colors.dark, borderColor: colors.dark },
  chipText: { fontFamily: typography.body, fontSize: 13, fontWeight: '600', color: colors.ink },
  chipTextActive: { color: colors.cream },

  gridRow: { gap: 14 },
  gridContent: { paddingTop: 8, gap: 14 },

  tile: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    aspectRatio: 3 / 4,
    ...({ shadowColor: '#20211E', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 4 }),
  },
  tileAvatar: {
    position: 'absolute', top: 8, left: 8,
    width: 34, height: 34, borderRadius: 11,
    borderWidth: 1.5, borderColor: 'rgba(245,242,234,0.7)',
  },
  tileSave: {
    position: 'absolute', top: 8, right: 8,
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: 'rgba(24,22,18,0.45)',
    alignItems: 'center', justifyContent: 'center',
  },
  tileCaption: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(22,20,16,0.55)',
    paddingHorizontal: 12, paddingTop: 38, paddingBottom: 12,
  },
  tileCat: {
    fontFamily: typography.body, fontSize: 9.5, fontWeight: '600',
    letterSpacing: 1.4, textTransform: 'uppercase', color: colors.gold,
  },
  tileName: { fontFamily: typography.display, fontSize: 18, color: colors.cream, marginTop: 3 },
  tileMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.liveGreen },
  liveDotFull: { backgroundColor: colors.clay },
  tileMeta: { fontFamily: typography.body, fontSize: 10.5, color: 'rgba(245,242,234,0.75)' },
});
