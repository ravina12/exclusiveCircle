// src/screens/chats/ChatsListScreen.jsx
import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput,
} from 'react-native';
import { colors, spacing, radius } from '../../theme';
import {
  IconButton, MonoText, AvatarBox,
} from '../../components/common';
import { avatarGradients } from '../../theme';

const CHATS = [
  {
    id: '1', emoji: '⚽', name: 'Premier League Nerds',
    preview: '📷 Capture challenge active!', time: '2m',
    unread: 5, capture: true, colors: avatarGradients.g1, goldRing: true,
  },
  {
    id: '2', emoji: '🎬', name: 'Nolan Universe',
    preview: 'Riya: Oppenheimer rewatch tonight?', time: '18m',
    unread: 2, colors: avatarGradients.g2,
  },
  {
    id: '3', emoji: '🎮', name: 'Elden Ring Scholars',
    preview: 'You: lore drop incoming 🔥', time: '1h',
    colors: avatarGradients.g3,
  },
  {
    id: '4', emoji: '📚', name: 'Midnight Readers',
    preview: 'Joined the group', time: '3h',
    colors: avatarGradients.g4,
  },
  {
    id: '5', emoji: '🎵', name: 'Jazz Heads Only',
    preview: "Sam: that Miles Davis clip 🎷", time: 'Yesterday',
    colors: avatarGradients.g5,
  },
];

function ChatRow({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      {/* Avatar */}
      <View>
        <AvatarBox
          emoji={item.emoji}
          size={50}
          borderRadius={16}
          colors={item.colors}
          style={item.goldRing ? styles.goldRing : styles.normalRing}
        />
        {item.capture && (
          <View style={styles.capDot}>
            <Text style={{ fontSize: 9 }}>📷</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text
          style={[styles.preview, item.capture && styles.previewAccent]}
          numberOfLines={1}
        >
          {item.preview}
        </Text>
      </View>

      {/* Meta */}
      <View style={styles.meta}>
        <MonoText style={styles.time}>{item.time}</MonoText>
        {item.unread && (
          <View style={styles.unreadBadge}>
            <MonoText style={styles.unreadText}>{item.unread}</MonoText>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function ChatsListScreen({ navigation }) {
  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>
          EC<Text style={styles.logoAccent}>●</Text>
        </Text>
        <View style={styles.headerRight}>
          <IconButton icon="🔔" badge={3} />
          <IconButton icon="⋯" />
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          placeholder="Search circles..."
          placeholderTextColor={colors.muted2}
          style={styles.searchInput}
        />
      </View>

      {/* List */}
      <FlatList
        data={CHATS}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <ChatRow
            item={item}
            onPress={() => navigation?.navigate?.('GroupChat', { groupId: item.id, groupName: item.name })}
          />
        )}
        style={{ flex: 1 }}
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation?.navigate?.('CreateGroup1')}
      >
        <Text style={styles.fabIcon}>＋</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  logo: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 2,
  },
  logoAccent: { color: colors.rose },
  headerRight: { flexDirection: 'row', gap: 8 },
  searchBar: {
    marginHorizontal: 18,
    marginBottom: 10,
    backgroundColor: colors.bg3,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchIcon: { fontSize: 13, color: colors.muted },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.white,
    fontFamily: 'sans-serif',
  },
  row: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212,83,126,0.05)',
  },
  goldRing: {
    borderWidth: 1.5,
    borderColor: colors.rose,
  },
  normalRing: {
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  capDot: {
    position: 'absolute',
    bottom: -3,
    right: -3,
    width: 18,
    height: 18,
    backgroundColor: colors.rose,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.bg,
  },
  info: { flex: 1, minWidth: 0 },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
    marginBottom: 2,
  },
  preview: {
    fontSize: 12,
    color: colors.muted,
  },
  previewAccent: { color: colors.rose },
  meta: {
    alignItems: 'flex-end',
    gap: 5,
    flexShrink: 0,
  },
  time: { fontSize: 10, color: colors.muted },
  unreadBadge: {
    width: 18,
    height: 18,
    backgroundColor: colors.rose,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    fontSize: 9,
    color: colors.black,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    width: 54,
    height: 54,
    backgroundColor: colors.rose,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
    zIndex: 10,
  },
  fabIcon: { fontSize: 26, color: colors.black },
});
