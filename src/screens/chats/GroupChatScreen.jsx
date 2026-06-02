// src/screens/chats/GroupChatScreen.jsx
import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, radius } from '../../theme';
import { MonoText, AvatarBox } from '../../components/common';
import { avatarGradients } from '../../theme';

// ─── Sub-components ───────────────────────────────────────────────────────────

function NewsFeedPanel() {
  return (
    <View style={styles.newsPanel}>
      <Text style={{ fontSize: 14 }}>⚡</Text>
      <View style={{ flex: 1, minWidth: 0 }}>
        <MonoText style={styles.newsLabel}>Sports News</MonoText>
        <Text style={styles.newsHeadline} numberOfLines={1}>
          Man City 3–1 Arsenal: Haaland double seals...
        </Text>
      </View>
      <View style={styles.newsBadge}>
        <MonoText style={styles.newsBadgeText}>NEW</MonoText>
      </View>
    </View>
  );
}

const MESSAGES = [
  { id: 's1', type: 'system', text: 'Riya joined the group' },
  {
    id: '1', type: 'msg', sender: 'Riya', handle: '@riya_fc',
    text: 'Did anyone watch the match last night? 👀',
    time: '9:32', own: false, av: avatarGradients.g2, letter: 'R',
  },
  {
    id: '2', type: 'msg', sender: 'Sam', handle: '@sam_11',
    text: 'Haaland was absolutely unreal 🔥',
    time: '9:33', own: false, av: avatarGradients.g3, letter: 'S',
  },
  {
    id: '3', type: 'msg',
    text: 'Top 3 PL striker ever, no debate',
    time: '9:35 ✓✓', own: true, av: avatarGradients.g1, letter: 'A',
  },
  { id: 's2', type: 'system', text: '🏅 Alex won the Capture Challenge! +5 AP', accent: true },
];

function MessageItem({ item }) {
  if (item.type === 'system') {
    return (
      <View style={styles.sysWrap}>
        <Text style={[styles.sysText, item.accent && styles.sysAccent]}>
          {item.text}
        </Text>
      </View>
    );
  }
  return (
    <View style={[styles.msgRow, item.own && styles.msgRowOwn]}>
      {!item.own && (
        <View style={[styles.msgAv, { backgroundColor: item.av?.[0] }]}>
          <Text style={{ fontSize: 11, color: colors.white }}>{item.letter}</Text>
        </View>
      )}
      <View style={styles.msgContent}>
        {!item.own && (
          <MonoText style={styles.msgSender}>{item.handle}</MonoText>
        )}
        <View style={[styles.msgBubble, item.own && styles.msgBubbleOwn]}>
          <Text style={styles.msgText}>{item.text}</Text>
        </View>
        <MonoText style={[styles.msgTime, item.own && { textAlign: 'right' }]}>
          {item.time}
        </MonoText>
      </View>
      {item.own && (
        <View style={[styles.msgAv, { backgroundColor: item.av?.[0] }]}>
          <Text style={{ fontSize: 11, color: colors.white }}>{item.letter}</Text>
        </View>
      )}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function GroupChatScreen({ navigation, route }) {
  const groupName = route?.params?.groupName ?? 'Premier League Nerds';
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: 14 + insets.top }]}>
        <TouchableOpacity onPress={() => navigation?.goBack()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <AvatarBox emoji="⚽" size={40} borderRadius={12} colors={avatarGradients.g1} style={styles.headerAv} />
        <View style={{ flex: 1 }}>
          <Text style={styles.headerName}>{groupName}</Text>
          <MonoText style={styles.headerId}>GRP-K9X2MN4P · 7/8</MonoText>
        </View>
        <TouchableOpacity onPress={() => navigation?.navigate('StartCaptureWar')} style={styles.warBtn}>
          <Text style={styles.warBtnIcon}>⚔</Text>
        </TouchableOpacity>
        <TouchableOpacity><Text style={styles.headerIcon}>👥</Text></TouchableOpacity>
      </View>

      {/* Pinned: News feed */}
      <NewsFeedPanel />

      {/* Messages */}
      <FlatList
        data={MESSAGES}
        keyExtractor={i => i.id}
        renderItem={({ item }) => <MessageItem item={item} />}
        contentContainerStyle={styles.msgs}
        style={{ flex: 1 }}
      />

      {/* Input bar */}
      <View style={[styles.inputBar, { paddingBottom: 8 + insets.bottom }]}>
        <TouchableOpacity style={styles.attachBtn}>
          <Text style={{ fontSize: 16 }}>📎</Text>
        </TouchableOpacity>
        <View style={styles.inputWrap}>
          <Text style={styles.inputPlaceholder}>Message...</Text>
        </View>
        <TouchableOpacity style={styles.sendBtn}>
          <Text style={styles.sendIcon}>➤</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  back: { fontSize: 20, color: colors.rose },
  headerAv: { borderWidth: 1.5, borderColor: colors.border2 },
  headerName: { fontSize: 14, fontWeight: '600', color: colors.white },
  headerId: { fontSize: 9, color: colors.muted },
  headerIcon: { fontSize: 18, color: colors.rose },
  warBtn: {
    width: 34, height: 34, backgroundColor: colors.roseDim,
    borderRadius: 10, borderWidth: 1, borderColor: colors.rose,
    alignItems: 'center', justifyContent: 'center',
  },
  warBtnIcon: { fontSize: 14 },

  // News panel
  newsPanel: {
    marginHorizontal: 12,
    marginBottom: 6,
    backgroundColor: colors.bg2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  newsLabel: { fontSize: 9, letterSpacing: 1, color: colors.rose, fontWeight: '700' },
  newsHeadline: { fontSize: 11, color: colors.muted },
  newsBadge: {
    backgroundColor: colors.roseDim,
    borderWidth: 1,
    borderColor: colors.rose,
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 2,
    flexShrink: 0,
  },
  newsBadgeText: { fontSize: 8, color: colors.rose },

  // Messages
  msgs: { paddingHorizontal: 12, paddingVertical: 6, gap: 7 },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 7,
    maxWidth: '82%',
    alignSelf: 'flex-start',
  },
  msgRowOwn: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  msgAv: {
    width: 26, height: 26, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  msgContent: { gap: 2 },
  msgSender: { fontSize: 9, color: colors.muted },
  msgBubble: {
    backgroundColor: colors.bg3,
    borderRadius: 14,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colors.border,
  },
  msgBubbleOwn: {
    backgroundColor: '#2a0a1a',
    borderColor: colors.border2,
    borderRadius: 14,
    borderBottomRightRadius: 4,
    borderBottomLeftRadius: 14,
  },
  msgText: { fontSize: 12, color: colors.white, lineHeight: 17 },
  msgTime: { fontSize: 8, color: colors.muted2, fontFamily: 'monospace' },
  sysWrap: { alignItems: 'center', paddingVertical: 2 },
  sysText: { fontSize: 10, color: colors.muted, fontStyle: 'italic' },
  sysAccent: { color: colors.rose },

  // Input
  inputBar: {
    paddingHorizontal: 12,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  attachBtn: {
    width: 38, height: 38,
    backgroundColor: colors.bg3,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border2,
  },
  inputWrap: {
    flex: 1,
    backgroundColor: colors.bg3,
    borderWidth: 1,
    borderColor: colors.border2,
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  inputPlaceholder: { fontSize: 12, color: colors.muted2 },
  sendBtn: {
    width: 38, height: 38,
    backgroundColor: colors.rose,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.rose,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  sendIcon: { fontSize: 14, color: colors.black },
});
