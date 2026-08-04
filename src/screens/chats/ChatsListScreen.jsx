// src/screens/chats/ChatsListScreen.jsx
import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
} from 'react-native';
import { colors, typography } from '../../theme';
import { AvatarBox, CrownIcon, PlusIcon } from '../../components/common';

const CHATS = [
  {
    id: '1', name: 'Premier League Nerds',
    preview: 'Capture challenge active!', time: '2m',
    unread: 5, live: true, mine: true, g: 0,
  },
  {
    id: '2', name: 'Nolan Universe',
    preview: 'Riya: Oppenheimer rewatch tonight?', time: '18m',
    unread: 2, g: 1,
  },
  {
    id: '3', name: 'Elden Ring Scholars',
    preview: 'You: lore drop incoming', time: '1h',
    g: 2,
  },
  {
    id: '4', name: 'Midnight Readers',
    preview: 'Joined the circle', time: '3h',
    g: 3,
  },
  {
    id: '5', name: 'Jazz Heads Only',
    preview: 'Sam: that Miles Davis clip', time: 'Yesterday',
    g: 4,
  },
];

function ChatRow({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <AvatarBox gradientIndex={item.g} size={54} circular />

      <View style={styles.info}>
        <View style={styles.topLine}>
          <View style={styles.nameLine}>
            <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
            {item.mine && <CrownIcon size={13} />}
          </View>
          <Text style={styles.time}>{item.time}</Text>
        </View>
        <View style={styles.previewLine}>
          {item.live && <View style={styles.liveDot} />}
          <Text
            style={[styles.preview, item.live && styles.previewAccent]}
            numberOfLines={1}
          >
            {item.preview}
          </Text>
        </View>
      </View>

      {!!item.unread && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{item.unread}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function ChatsListScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <FlatList
        data={CHATS}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <ChatRow
            item={item}
            onPress={() => navigation?.navigate?.('GroupChat', { groupId: item.id, groupName: item.name })}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>Your circles</Text>
            <Text style={styles.title}>Chats.</Text>
          </View>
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
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold },
  preview: { fontFamily: typography.body, fontSize: 13, color: 'rgba(32,33,30,0.55)', flexShrink: 1 },
  previewAccent: { color: colors.goldText, fontWeight: '600' },

  unreadBadge: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: colors.gold,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  unreadText: { fontFamily: typography.body, fontSize: 11, fontWeight: '600', color: colors.dark },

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
