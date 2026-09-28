// src/screens/chats/ChatsListScreen.jsx
import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, typography } from '../../theme';
import { AvatarBox, CrownIcon, PlusIcon, Screen, gradientFor } from '../../components/common';
import { getMyCircles } from '../../services/api';
import { onMessage } from '../../services/socket';

function timeAgo(iso) {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  if (diff < 172800) return 'Yesterday';
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function previewOf(msg) {
  if (!msg) return 'No messages yet';
  const body = msg.type === 'PHOTO' ? '📷 Photo' : msg.text ?? '';
  if (msg.type === 'SYSTEM' || !msg.senderName) return body;
  return `${msg.senderName}: ${body}`;
}

function ChatRow({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <AvatarBox gradientIndex={gradientFor(item.id)} uri={item.photo} size={54} circular />

      <View style={styles.info}>
        <View style={styles.topLine}>
          <View style={styles.nameLine}>
            <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
            {item.role === 'CREATOR' && <CrownIcon size={13} />}
          </View>
          <Text style={styles.time}>{timeAgo(item.lastMessage?.createdAt)}</Text>
        </View>
        <View style={styles.previewLine}>
          <Text style={styles.preview} numberOfLines={1}>
            {previewOf(item.lastMessage)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ChatsListScreen({ navigation }) {
  const [circles, setCircles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async ({ refresh = false } = {}) => {
    if (refresh) setRefreshing(true);
    setError(null);
    try {
      setCircles((await getMyCircles()) ?? []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Reload whenever the tab comes back into view (e.g. after joining a circle)
  useFocusEffect(useCallback(() => { load(); }, [load]));

  // Live previews: bump the circle to the top with its new last message.
  // senderName isn't in the socket payload — keep the previous name only if it's the same sender.
  useEffect(() => onMessage(msg => {
    setCircles(prev => {
      const idx = prev.findIndex(c => c.id === msg.circleId);
      if (idx === -1) return prev;
      const c = prev[idx];
      const senderName = msg.senderId && msg.senderId === c.lastMessage?.senderId ? c.lastMessage.senderName : null;
      const updated = { ...c, lastMessage: { ...msg, senderName } };
      return [updated, ...prev.slice(0, idx), ...prev.slice(idx + 1)];
    });
  }), []);

  const empty = loading ? (
    <ActivityIndicator color={colors.gold} style={styles.stateBox} />
  ) : (
    <View style={styles.stateBox}>
      <Text style={styles.stateText}>{error ?? "You're not in any circles yet."}</Text>
      <TouchableOpacity onPress={() => (error ? load() : navigation?.navigate?.('Explore'))}>
        <Text style={styles.stateLink}>{error ? 'Try again' : 'Find a circle'}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Screen edges={['top']}>
      <View style={styles.container}>
        <FlatList
          data={circles}
          keyExtractor={i => i.id}
          renderItem={({ item }) => (
            <ChatRow
              item={item}
              onPress={() => navigation?.navigate?.('GroupChat', { circleId: item.id, groupName: item.name })}
            />
          )}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.eyebrow}>Your circles</Text>
              <Text style={styles.title}>Chats.</Text>
            </View>
          }
          ListEmptyComponent={empty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => load({ refresh: true })} tintColor={colors.gold} />
          }
        />

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation?.navigate?.('CreateGroup1')}
          activeOpacity={0.85}
        >
          <PlusIcon />
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  listContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 100 },
  header: { marginBottom: 14 },
  eyebrow: {
    fontFamily: typography.body,
    fontSize: 10.5, fontWeight: '600', letterSpacing: 2.4,
    textTransform: 'uppercase', color: colors.gold,
  },
  title: { fontFamily: typography.display, fontSize: 30, fontWeight: '500', color: colors.ink, marginTop: 6 },

  row: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: 'rgba(32,33,30,0.07)',
  },
  info: { flex: 1, minWidth: 0 },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1, minWidth: 0 },
  name: { fontFamily: typography.body, fontSize: 15, fontWeight: '600', color: colors.ink, flexShrink: 1 },
  time: { fontFamily: typography.body, fontSize: 11, color: 'rgba(32,33,30,0.4)', flexShrink: 0 },
  previewLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  preview: { fontFamily: typography.body, fontSize: 13, color: 'rgba(32,33,30,0.55)', flexShrink: 1 },

  stateBox: { paddingVertical: 48, alignItems: 'center', gap: 10 },
  stateText: { fontFamily: typography.body, fontSize: 13.5, color: 'rgba(32,33,30,0.55)', textAlign: 'center' },
  stateLink: { fontFamily: typography.body, fontSize: 13, fontWeight: '600', color: colors.goldText },

  fab: {
    position: 'absolute', bottom: 26, right: 20,
    width: 56, height: 56, borderRadius: 18,
    backgroundColor: colors.dark,
    borderWidth: 1, borderColor: 'rgba(245,242,234,0.18)',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#20211E', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3, shadowRadius: 24, elevation: 8,
  },
});
