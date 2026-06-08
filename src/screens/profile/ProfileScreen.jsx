// src/screens/profile/ProfileScreen.jsx
import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  Image, ActivityIndicator, ActionSheetIOS, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, avatarGradients } from '../../theme';
import { MonoText, AvatarBox } from '../../components/common';
import { clearTokens } from '../../services/authStorage';
import { authStore, getProfile, updateProfile } from '../../services/api';
import { pickAndUpload, getOptimisedUrl } from '../../services/cloudinaryService';

const MY_GROUPS = [
  { id: '1', emoji: '⚽', colors: avatarGradients.g1, active: true },
  { id: '2', emoji: '🎬', colors: avatarGradients.g2 },
  { id: '3', emoji: '🎮', colors: avatarGradients.g3 },
  { id: '4', emoji: '📚', colors: avatarGradients.g4 },
  { id: '5', emoji: '🎵', colors: avatarGradients.g5 },
];

const SETTINGS = [
  { icon: '✏', label: 'Edit Profile' },
  { icon: '🔔', label: 'Notifications' },
  { icon: '🔒', label: 'Privacy' },
  { icon: '🚪', label: 'Log Out', danger: true },
];

function SettingRow({ item, onPress }) {
  return (
    <TouchableOpacity style={styles.settingRow} activeOpacity={0.7} onPress={onPress}>
      <View style={[styles.settingIcon, item.danger && styles.settingIconDanger]}>
        <Text style={{ fontSize: 14 }}>{item.icon}</Text>
      </View>
      <Text style={[styles.settingLabel, item.danger && styles.settingLabelDanger]}>
        {item.label}
      </Text>
      <Text style={[styles.settingArr, item.danger && { color: colors.rose }]}>›</Text>
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [uploading, setUploading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);
      getProfile()
        .then(data => { if (!cancelled) setProfile(data); })
        .catch(() => {})
        .finally(() => { if (!cancelled) setLoading(false); });
      return () => { cancelled = true; };
    }, []),
  );

  const handleAvatarPress = () => {
    const options = ['Take Photo', 'Choose from Gallery', 'Cancel'];
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options, cancelButtonIndex: 2 },
        index => { if (index !== 2) uploadAvatar(index === 0); },
      );
    } else {
      Alert.alert('Profile Photo', 'Choose an option', [
        { text: 'Take Photo',           onPress: () => uploadAvatar(true) },
        { text: 'Choose from Gallery',  onPress: () => uploadAvatar(false) },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  const uploadAvatar = async (fromCamera) => {
    setUploading(true);
    const result = await pickAndUpload('avatar', fromCamera);
    setUploading(false);
    if (result.success) {
      setProfile(prev => ({ ...prev, profilePhoto: result.url }));
      updateProfile({ profilePhoto: result.url }).catch(() => {});
    } else if (!result.cancelled) {
      Alert.alert('Upload failed', result.error ?? 'Please try again.');
    }
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await clearTokens();
          authStore.clear();
          navigation?.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
        },
      },
    ]);
  };

  const handleSettingPress = (label) => {
    if (label === 'Log Out') { handleLogout(); return; }
    if (label === 'Edit Profile') {
      navigation?.navigate('EditProfile', { profile });
    }
  };

  const avatarUrl = profile?.profilePhoto ?? null;
  const displayName = profile?.displayName ?? '—';
  const bio = profile?.bio ?? '';

  return (
    <View style={styles.container}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>

        {/* Cover */}
        <View style={styles.cover}>
          <View style={styles.coverLines} />
          <View style={styles.coverGlow} />
          <TouchableOpacity style={styles.avatarWrap} onPress={handleAvatarPress} activeOpacity={0.8}>
            <View style={styles.avatar}>
              {uploading ? (
                <ActivityIndicator color={colors.white} />
              ) : avatarUrl ? (
                <Image
                  source={{ uri: getOptimisedUrl(avatarUrl, 136, 136) }}
                  style={styles.avatarImage}
                />
              ) : (
                <Text style={{ fontSize: 30 }}>🧑</Text>
              )}
            </View>
            <View style={styles.avatarEdit}>
              <Text style={{ fontSize: 10, color: colors.white }}>✏</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Identity */}
        <View style={styles.section}>
          {loading ? (
            <ActivityIndicator color={colors.rose} style={{ marginTop: 16 }} />
          ) : (
            <>
              <Text style={styles.name}>{displayName.toUpperCase()}</Text>
              {!!bio && <Text style={styles.bio}>{bio}</Text>}
            </>
          )}
        </View>

        {/* AP Card */}
        <View style={styles.apCard}>
          <View style={styles.apInner}>
            <View>
              <MonoText style={styles.apLabel}>Activity Points</MonoText>
              <Text style={styles.apNum}>
                <Text style={styles.apAccent}>🏅 </Text>35 AP
              </Text>
              <Text style={styles.apSub}>Captures won: 7</Text>
            </View>
            <View style={styles.apBadge}>
              <MonoText style={styles.apBadgeText}>TOP 10%</MonoText>
            </View>
          </View>
        </View>

        {/* My Circles */}
        <View style={styles.sectionHeader}>
          <MonoText style={styles.sectionLabel}>My Circles</MonoText>
          <Text style={styles.sectionAction}>See all</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.groupsRow}>
          {MY_GROUPS.map(g => (
            <TouchableOpacity
              key={g.id}
              style={[styles.groupBubble, g.active && styles.groupBubbleActive]}
            >
              <AvatarBox
                emoji={g.emoji}
                size={50}
                borderRadius={14}
                colors={g.colors}
              />
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Settings */}
        <View style={styles.sectionHeader}>
          <MonoText style={styles.sectionLabel}>Settings</MonoText>
        </View>
        <View style={styles.settingsList}>
          {SETTINGS.map(s => (
            <SettingRow
              key={s.label}
              item={s}
              onPress={() => handleSettingPress(s.label)}
            />
          ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },

  cover: {
    height: 140,
    backgroundColor: '#1a0515',
    position: 'relative',
    overflow: 'hidden',
  },
  coverLines: {
    position: 'absolute',
    inset: 0,
    top: 0, left: 0, right: 0, bottom: 0,
    opacity: 0.3,
  },
  coverGlow: {
    position: 'absolute',
    top: -60, right: -60,
    width: 220, height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(212,83,126,0.2)',
  },
  avatarWrap: {
    position: 'absolute',
    bottom: -30,
    left: 22,
  },
  avatar: {
    width: 68, height: 68, borderRadius: 22,
    backgroundColor: colors.rose,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.bg,
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%', borderRadius: 19 },
  avatarEdit: {
    position: 'absolute', bottom: 0, right: 0,
    width: 20, height: 20, borderRadius: 6,
    backgroundColor: colors.rose,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: colors.bg,
  },

  section: {
    paddingHorizontal: 22,
    paddingTop: 42,
    paddingBottom: 16,
    minHeight: 80,
  },
  name: {
    fontSize: 30, fontWeight: '700', color: colors.white, letterSpacing: 1,
  },
  bio: {
    fontSize: 12, color: colors.muted, marginTop: 10, lineHeight: 19,
  },

  apCard: {
    marginHorizontal: 18, marginBottom: 14,
    backgroundColor: colors.bg2,
    borderRadius: 18, borderWidth: 1, borderColor: colors.border2,
    padding: 16, overflow: 'hidden',
  },
  apInner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  apLabel: { fontSize: 9, letterSpacing: 2, color: colors.muted, textTransform: 'uppercase' },
  apNum: { fontSize: 48, fontWeight: '700', color: colors.white, lineHeight: 52 },
  apAccent: { color: colors.rose },
  apSub: { fontSize: 11, color: colors.muted, marginTop: 2 },
  apBadge: {
    backgroundColor: colors.rose, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 6,
  },
  apBadgeText: { fontSize: 10, color: colors.black, fontWeight: '700', letterSpacing: 1 },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 18, marginBottom: 10,
  },
  sectionLabel: { fontSize: 9, letterSpacing: 2, color: colors.muted, textTransform: 'uppercase' },
  sectionAction: { fontSize: 11, color: colors.rose },

  groupsRow: { paddingHorizontal: 18, gap: 10, paddingBottom: 16 },
  groupBubble: { borderRadius: 14, borderWidth: 1.5, borderColor: colors.border },
  groupBubbleActive: {
    borderColor: colors.rose,
    shadowColor: colors.rose, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },

  settingsList: { paddingHorizontal: 18, gap: 2 },
  settingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, backgroundColor: colors.bg2,
    borderRadius: 12, marginBottom: 2,
  },
  settingIcon: {
    width: 32, height: 32, borderRadius: 9,
    backgroundColor: colors.bg4,
    alignItems: 'center', justifyContent: 'center',
  },
  settingIconDanger: { backgroundColor: colors.roseDim },
  settingLabel: { flex: 1, fontSize: 13, color: colors.white },
  settingLabelDanger: { color: colors.rose },
  settingArr: { fontSize: 14, color: colors.muted2 },
});
