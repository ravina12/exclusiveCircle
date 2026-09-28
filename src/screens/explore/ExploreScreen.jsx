// src/screens/explore/ExploreScreen.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, TextInput,
  Image, ActivityIndicator, RefreshControl,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, typography, avatarGradients } from '../../theme';
import { SearchIcon, HeartIcon, Screen, gradientFor } from '../../components/common';
import { discoverCircles, fetchInterests } from '../../services/api';

const PAGE_SIZE = 20;

function GroupTile({ item, saved, onSave, onPress }) {
  const g = gradientFor(item.id);
  const full = item.spotsLeft === 0;
  const capacity = item.memberCount + item.spotsLeft;
  const cover = item.coverPhoto || item.photo;
  return (
    <TouchableOpacity style={styles.tile} onPress={onPress} activeOpacity={0.9}>
      <LinearGradient colors={avatarGradients[g]} style={StyleSheet.absoluteFill} />
      {!!cover && <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} />}

      {item.photo ? (
        <Image source={{ uri: item.photo }} style={styles.tileAvatar} />
      ) : (
        <LinearGradient
          colors={avatarGradients[(g + 3) % avatarGradients.length]}
          style={styles.tileAvatar}
        />
      )}

      <TouchableOpacity style={styles.tileSave} onPress={onSave} hitSlop={8}>
        <HeartIcon size={13} filled={saved} />
      </TouchableOpacity>

      <View style={styles.tileCaption}>
        <Text style={styles.tileCat} numberOfLines={1}>{item.interests?.[0]?.name ?? 'Circle'}</Text>
        <Text style={styles.tileName} numberOfLines={1}>{item.name}</Text>
        <View style={styles.tileMetaRow}>
          <View style={[styles.liveDot, full && styles.liveDotFull]} />
          <Text style={styles.tileMeta}>
            {full ? `${capacity}/${capacity} full` : `${item.memberCount}/${capacity} · ${item.spotsLeft} left`}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ExploreScreen({ navigation }) {
  const [interests, setInterests] = useState([]); // flat [{ id, name }]
  const [activeInterest, setActiveInterest] = useState(null); // null = All
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState(''); // debounced search
  const [circles, setCircles] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState({});
  const requestId = useRef(0);

  const toggleSave = id => setSaved(s => ({ ...s, [id]: !s[id] }));

  useEffect(() => {
    fetchInterests()
      .then(groups => setInterests(groups.flatMap(gr => gr.tags)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async ({ refresh = false } = {}) => {
    const id = ++requestId.current;
    if (refresh) setRefreshing(true); else setLoading(true);
    setError(null);
    try {
      const page = await discoverCircles({ search: query, interestId: activeInterest, limit: PAGE_SIZE });
      if (id !== requestId.current) return; // a newer filter superseded this request
      setCircles(page?.items ?? []);
      setNextCursor(page?.nextCursor ?? null);
    } catch (e) {
      if (id === requestId.current) setError(e.message);
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [query, activeInterest]);

  useEffect(() => { load(); }, [load]);

  const loadMore = async () => {
    if (!nextCursor || loadingMore || loading) return;
    const id = requestId.current;
    setLoadingMore(true);
    try {
      const page = await discoverCircles({
        search: query, interestId: activeInterest, cursor: nextCursor, limit: PAGE_SIZE,
      });
      if (id !== requestId.current) return;
      setCircles(prev => [...prev, ...(page?.items ?? [])]);
      setNextCursor(page?.nextCursor ?? null);
    } catch {} finally {
      setLoadingMore(false);
    }
  };

  const openCircle = item => {
    if (item.spotsLeft === 0) return;
    navigation?.navigate?.('Quiz', { circleId: item.id, groupName: item.name });
  };

  const header = (
    <View>
      <Text style={styles.eyebrow}>Explore</Text>
      <Text style={styles.title}>Find your circle.</Text>

      <View style={styles.searchBar}>
        <SearchIcon />
        <TextInput
          placeholder="Search circles"
          placeholderTextColor={colors.goldText}
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
          autoCorrect={false}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {[{ id: null, name: 'All' }, ...interests].map(c => (
          <TouchableOpacity
            key={c.id ?? 'all'}
            onPress={() => setActiveInterest(c.id)}
            style={[styles.chip, activeInterest === c.id && styles.chipActive]}
          >
            <Text style={[styles.chipText, activeInterest === c.id && styles.chipTextActive]}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const empty = loading ? (
    <ActivityIndicator color={colors.gold} style={styles.stateBox} />
  ) : (
    <View style={styles.stateBox}>
      <Text style={styles.stateText}>{error ?? 'No circles found.'}</Text>
      {!!error && (
        <TouchableOpacity onPress={() => load()}>
          <Text style={styles.retry}>Try again</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <Screen edges={['top']}>
      <View style={styles.container}>
        <FlatList
          data={loading ? [] : circles}
          keyExtractor={i => i.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.scroll}
          ListHeaderComponent={header}
          ListEmptyComponent={empty}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.gold} style={styles.footerSpinner} /> : null}
          ItemSeparatorComponent={Separator}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load({ refresh: true })} tintColor={colors.gold} />
          }
          renderItem={({ item }) => (
            <GroupTile
              item={item}
              saved={!!saved[item.id]}
              onSave={() => toggleSave(item.id)}
              onPress={() => openCircle(item)}
            />
          )}
        />
      </View>
    </Screen>
  );
}

const Separator = () => <View style={styles.separator} />;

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

  chipRow: { gap: 8, paddingTop: 14, paddingBottom: 14 },
  chip: {
    paddingHorizontal: 15, paddingVertical: 9, borderRadius: 999,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.12)', backgroundColor: colors.card,
  },
  chipActive: { backgroundColor: colors.dark, borderColor: colors.dark },
  chipText: { fontFamily: typography.body, fontSize: 13, fontWeight: '600', color: colors.ink },
  chipTextActive: { color: colors.cream },

  gridRow: { gap: 14 },
  separator: { height: 14 },
  footerSpinner: { marginTop: 16 },

  stateBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  stateText: { fontFamily: typography.body, fontSize: 13.5, color: 'rgba(32,33,30,0.55)', textAlign: 'center' },
  retry: { fontFamily: typography.body, fontSize: 13, fontWeight: '600', color: colors.goldText },

  tile: {
    flex: 1,
    maxWidth: '48%',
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
