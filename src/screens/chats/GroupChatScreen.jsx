// src/screens/chats/GroupChatScreen.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Image,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, typography } from '../../theme';
import {
  AvatarBox, BackButton, SendIcon, AttachIcon, MembersIcon, Screen, gradientFor,
} from '../../components/common';
import { getCircle, getCircleMembers, getMessages, getMe } from '../../services/api';
import { getSocket, onMessage, sendMessage, sendPhotoMessage } from '../../services/socket';
import { pickAndUpload } from '../../services/cloudinaryService';

const PAGE_SIZE = 30;

// ─── Sub-components ───────────────────────────────────────────────────────────

function MessageItem({ item, own, senderName }) {
  if (item.type === 'SYSTEM') {
    return (
      <View style={styles.sysWrap}>
        <Text style={styles.sysText}>{item.text}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.msgWrap, own && styles.msgWrapOwn]}>
      {!own && <Text style={styles.msgSender}>{senderName}</Text>}
      {item.type === 'PHOTO' ? (
        <Image source={{ uri: item.photoUrl }} style={styles.msgPhoto} />
      ) : (
        <View style={[styles.msgBubble, own && styles.msgBubbleOwn]}>
          <Text style={[styles.msgText, own && styles.msgTextOwn]}>{item.text}</Text>
        </View>
      )}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function GroupChatScreen({ navigation, route }) {
  const circleId = route?.params?.circleId;
  const insets = useSafeAreaInsets();

  const [circle, setCircle] = useState(null);
  const [members, setMembers] = useState({}); // userId → member
  const [meId, setMeId] = useState(null);
  const [messages, setMessages] = useState([]); // newest first (inverted list)
  const [nextCursor, setNextCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [text, setText] = useState('');
  const [uploading, setUploading] = useState(false);
  const membersRefetching = useRef(false);

  const groupName = circle?.name ?? route?.params?.groupName ?? 'Circle';

  const loadMembers = useCallback(async () => {
    const list = await getCircleMembers(circleId);
    setMembers(Object.fromEntries((list ?? []).map(m => [m.userId, m])));
  }, [circleId]);

  // Initial load: circle info, members, current user, latest messages
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [c, , me, page] = await Promise.all([
          getCircle(circleId),
          loadMembers(),
          getMe(),
          getMessages(circleId, { limit: PAGE_SIZE }),
        ]);
        if (cancelled) return;
        setCircle(c);
        setMeId(me?.id ?? null);
        setMessages(page?.items ?? []);
        setNextCursor(page?.nextCursor ?? null);
      } catch (e) {
        if (!cancelled) Alert.alert('Could not open chat', e.message, [{ text: 'OK', onPress: () => navigation?.goBack() }]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [circleId, loadMembers, navigation]);

  // Live messages
  useEffect(() => {
    const unsubscribe = onMessage(msg => {
      if (msg.circleId !== circleId) return;
      setMessages(prev => (prev.some(m => m.id === msg.id) ? prev : [msg, ...prev]));
    });
    const socket = getSocket();
    const onError = err => {
      if (err?.message && err.message !== 'Unauthorized') Alert.alert('Message not sent', err.message);
    };
    socket.on('exception', onError);
    return () => {
      unsubscribe();
      socket.off('exception', onError);
    };
  }, [circleId]);

  // Someone who joined after we loaded the member list — refresh it once.
  useEffect(() => {
    const unknown = messages.some(m => m.senderId && !members[m.senderId]);
    if (unknown && !membersRefetching.current) {
      membersRefetching.current = true;
      loadMembers().catch(() => {}).finally(() => { membersRefetching.current = false; });
    }
  }, [messages, members, loadMembers]);

  const loadOlder = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await getMessages(circleId, { cursor: nextCursor, limit: PAGE_SIZE });
      setMessages(prev => [...prev, ...(page?.items ?? []).filter(m => !prev.some(p => p.id === m.id))]);
      setNextCursor(page?.nextCursor ?? null);
    } catch {} finally {
      setLoadingMore(false);
    }
  };

  const send = () => {
    const body = text.trim();
    if (!body) return;
    sendMessage(circleId, body);
    setText('');
  };

  const sendPhoto = async () => {
    setUploading(true);
    const result = await pickAndUpload('chat', false);
    setUploading(false);
    if (result.success) sendPhotoMessage(circleId, result.url);
    else if (!result.cancelled) Alert.alert('Upload failed', result.error ?? 'Please try again.');
  };

  const memberCount = Object.keys(members).length || circle?.memberCount;

  return (
    <Screen edges={['top']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <BackButton onPress={() => navigation?.goBack()} />
          <AvatarBox gradientIndex={gradientFor(circleId)} uri={circle?.photo} size={40} circular />
          <View style={styles.headerInfo}>
            <Text style={styles.headerName} numberOfLines={1}>{groupName}</Text>
            <Text style={styles.headerMeta}>{memberCount ? `${memberCount} members` : ' '}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation?.navigate('StartCaptureWar')} style={styles.warBtn}>
            <MembersIcon size={16} color={colors.dark} />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        {loading ? (
          <ActivityIndicator color={colors.gold} style={styles.loader} />
        ) : (
          <FlatList
            data={messages}
            inverted
            keyExtractor={i => i.id}
            renderItem={({ item }) => (
              <MessageItem
                item={item}
                own={!!meId && item.senderId === meId}
                senderName={members[item.senderId]?.displayName ?? members[item.senderId]?.userTag ?? 'Member'}
              />
            )}
            contentContainerStyle={styles.msgs}
            style={styles.list}
            onEndReached={loadOlder}
            onEndReachedThreshold={0.3}
            ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.gold} /> : null}
            keyboardShouldPersistTaps="handled"
          />
        )}

        {/* Input bar */}
        <View style={[styles.inputBar, { paddingBottom: 10 + insets.bottom }]}>
          <TouchableOpacity style={styles.attachBtn} onPress={sendPhoto} disabled={uploading}>
            {uploading ? <ActivityIndicator size="small" color={colors.gold} /> : <AttachIcon />}
          </TouchableOpacity>
          <TextInput
            placeholder="Message the circle…"
            placeholderTextColor={colors.goldText}
            style={styles.inputField}
            value={text}
            onChangeText={setText}
            maxLength={2000}
            onSubmitEditing={send}
            returnKeyType="send"
          />
          <TouchableOpacity style={styles.sendBtn} onPress={send}>
            <SendIcon />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  loader: { flex: 1 },
  list: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(32,33,30,0.08)',
  },
  headerInfo: { flex: 1, minWidth: 0 },
  headerName: { fontFamily: typography.body, fontSize: 15, fontWeight: '600', color: colors.ink },
  headerMeta: { fontFamily: typography.body, fontSize: 11.5, color: 'rgba(32,33,30,0.45)', marginTop: 1 },
  warBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: colors.card, borderWidth: 1.5, borderColor: 'rgba(32,33,30,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },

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
  msgPhoto: { width: 220, height: 220, borderRadius: 16, backgroundColor: 'rgba(32,33,30,0.06)' },
  sysWrap: { alignItems: 'center', paddingVertical: 2 },
  sysText: { fontFamily: typography.body, fontSize: 11.5, color: 'rgba(32,33,30,0.42)', textAlign: 'center' },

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
