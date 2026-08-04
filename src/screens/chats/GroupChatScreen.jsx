// src/screens/chats/GroupChatScreen.jsx
import React from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography } from '../../theme';
import { AvatarBox, BackButton, SendIcon, AttachIcon, MembersIcon } from '../../components/common';

// ─── Sub-components ───────────────────────────────────────────────────────────

function PinnedBanner() {
  return (
    <View style={styles.pinBar}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={styles.pinLabelRow}>
          <View style={styles.pinDot} />
          <Text style={styles.pinLabel}>Sports News</Text>
        </View>
        <Text style={styles.pinHeadline} numberOfLines={1}>
          Man City 3–1 Arsenal: Haaland double seals win
        </Text>
      </View>
      <View style={styles.pinBadge}>
        <Text style={styles.pinBadgeText}>New</Text>
      </View>
    </View>
  );
}

const MESSAGES = [
  { id: 's1', type: 'system', text: 'Riya joined the circle' },
  {
    id: '1', type: 'msg', sender: 'Riya',
    text: 'Did anyone watch the match last night?',
    own: false, g: 1,
  },
  {
    id: '2', type: 'msg', sender: 'Sam',
    text: 'Haaland was absolutely unreal',
    own: false, g: 2,
  },
  {
    id: '3', type: 'msg',
    text: 'Top 3 PL striker ever, no debate',
    own: true, g: 0,
  },
  { id: 's2', type: 'system', text: 'Alex won the Capture Challenge!', accent: true },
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
    <View style={[styles.msgWrap, item.own && styles.msgWrapOwn]}>
      {!item.own && <Text style={styles.msgSender}>{item.sender}</Text>}
      <View style={[styles.msgBubble, item.own && styles.msgBubbleOwn]}>
        <Text style={[styles.msgText, item.own && styles.msgTextOwn]}>{item.text}</Text>
      </View>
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
      <View style={styles.header}>
        <BackButton onPress={() => navigation?.goBack()} />
        <AvatarBox gradientIndex={0} size={40} circular />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.headerName} numberOfLines={1}>{groupName}</Text>
          <Text style={styles.headerMeta}>7 members</Text>
        </View>
        <TouchableOpacity onPress={() => navigation?.navigate('StartCaptureWar')} style={styles.warBtn}>
          <MembersIcon size={16} color={colors.dark} />
        </TouchableOpacity>
      </View>

      {/* Pinned: News feed */}
      <PinnedBanner />

      {/* Messages */}
      <FlatList
        data={MESSAGES}
        keyExtractor={i => i.id}
        renderItem={({ item }) => <MessageItem item={item} />}
        contentContainerStyle={styles.msgs}
        style={{ flex: 1 }}
      />

      {/* Input bar */}
      <View style={[styles.inputBar, { paddingBottom: 10 + insets.bottom }]}>
        <TouchableOpacity style={styles.attachBtn}>
          <AttachIcon />
        </TouchableOpacity>
        <TextInput
          placeholder="Message the circle…"
          placeholderTextColor={colors.goldText}
          style={styles.inputField}
        />
        <TouchableOpacity style={styles.sendBtn}>
          <SendIcon />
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
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 58,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(32,33,30,0.08)',
  },
  headerName: { fontFamily: typography.body, fontSize: 15, fontWeight: '600', color: colors.ink },
  headerMeta: { fontFamily: typography.body, fontSize: 11.5, color: 'rgba(32,33,30,0.45)', marginTop: 1 },
  warBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: colors.card, borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },

  // Pinned banner
  pinBar: {
    marginHorizontal: 0,
    backgroundColor: colors.dark,
    padding: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  pinLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pinDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.gold },
  pinLabel: {
    fontFamily: typography.body, fontSize: 10, fontWeight: '600',
    letterSpacing: 1.6, textTransform: 'uppercase', color: colors.gold,
  },
  pinHeadline: { fontFamily: typography.display, fontSize: 15, color: colors.cream, marginTop: 4 },
  pinBadge: {
    backgroundColor: colors.gold, borderRadius: 999,
    paddingHorizontal: 9, paddingVertical: 4, flexShrink: 0,
  },
  pinBadgeText: { fontFamily: typography.body, fontSize: 10, fontWeight: '600', color: colors.dark },

  // Messages
  msgs: { paddingHorizontal: 18, paddingVertical: 16, gap: 10 },
  msgWrap: { alignItems: 'flex-start', maxWidth: '82%' },
  msgWrapOwn: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  msgSender: { fontFamily: typography.body, fontSize: 11, fontWeight: '600', color: colors.ink, marginBottom: 3, marginLeft: 4 },
  msgBubble: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.08)',
  },
  msgBubbleOwn: {
    backgroundColor: colors.dark,
    borderColor: colors.dark,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 4,
  },
  msgText: { fontFamily: typography.body, fontSize: 14, color: colors.ink, lineHeight: 20 },
  msgTextOwn: { color: colors.cream },
  sysWrap: { alignItems: 'center', paddingVertical: 2 },
  sysText: { fontFamily: typography.body, fontSize: 11.5, color: 'rgba(32,33,30,0.42)', textAlign: 'center' },
  sysAccent: { color: colors.goldText },

  // Input
  inputBar: {
    paddingHorizontal: 14,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(32,33,30,0.08)',
  },
  attachBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: colors.card, borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  inputField: {
    fontFamily: typography.body,
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.1)',
    borderRadius: 999,
    paddingHorizontal: 16, paddingVertical: 11,
    fontSize: 14, color: colors.ink,
  },
  sendBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: colors.dark,
    alignItems: 'center', justifyContent: 'center',
  },
});
