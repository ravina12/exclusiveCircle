// src/screens/profile/ProfileScreen.jsx
import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  Image, ActivityIndicator, ActionSheetIOS, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, typography } from '../../theme';
import { AvatarBox, SettingsRow, Screen, gradientFor } from '../../components/common';
import { getProfile, updateProfile, logout, getMyCircles } from '../../services/api';
import { disconnectSocket } from '../../services/socket';
import { pickAndUpload, getOptimisedUrl } from '../../services/cloudinaryService';

const SETTINGS = [
  { label: 'Edit profile', sub: 'Name, bio, photo, interests' },
  { label: 'Notifications', sub: 'Challenges, messages, votes' },
  { label: 'Privacy', sub: 'What people can see' },
  { label: 'Log out', danger: true },
];

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [uploading, setUploading] = useState(false);
  const [circles, setCircles]   = useState([]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);
      getProfile()
        .then(data => { if (!cancelled) setProfile(data); })
        .catch(() => {})
        .finally(() => { if (!cancelled) setLoading(false); });
      getMyCircles()
        .then(list => { if (!cancelled) setCircles(list ?? []); })
        .catch(() => {});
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
          disconnectSocket();
          await logout();
          navigation?.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
        },
      },
    ]);
  };

  const handleSettingPress = (label) => {
    if (label === 'Log out') { handleLogout(); return; }
    if (label === 'Edit profile') {
      navigation?.navigate('EditProfile', { profile });
    }
  };

  const avatarUrl = profile?.profilePhoto ?? null;
  const displayName = profile?.displayName ?? '—';
  const bio = profile?.bio ?? '';
  const age = profile?.age;

  return (
    <Screen edges={['top']}>
      <View style={styles.container}>
        <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

          {/* Avatar + stats */}
          <View style={styles.topRow}>
            <TouchableOpacity onPress={handleAvatarPress} activeOpacity={0.85}>
              <View style={styles.avatar}>
                {uploading ? (
                  <ActivityIndicator color={colors.cream} />
                ) : avatarUrl ? (
                  <Image
                    source={{ uri: getOptimisedUrl(avatarUrl, 168, 168) }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <AvatarBox gradientIndex={0} size={84} circular style={StyleSheet.absoluteFill} />
                )}
              </View>
            </TouchableOpacity>

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{circles.length}</Text>
                <Text style={styles.statLabel}>Circles</Text>
              </View>
              <View style={styles.stat}>
                <Text style={[styles.statValue, styles.statValueGold]}>35</Text>
                <Text style={styles.statLabel}>AP</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>7</Text>
                <Text style={styles.statLabel}>Captures</Text>
              </View>
            </View>
          </View>

          {loading ? (
            <ActivityIndicator color={colors.gold} style={{ marginTop: 20 }} />
          ) : (
            <>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{displayName}</Text>
                {!!age && <Text style={styles.age}>{age}</Text>}
              </View>
              {!!bio && <Text style={styles.bio}>{bio}</Text>}
            </>
          )}

          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation?.navigate('EditProfile', { profile })}
            activeOpacity={0.8}
          >
            <Text style={styles.editBtnText}>Edit profile</Text>
          </TouchableOpacity>

          {/* My circles */}
          <Text style={styles.sectionLabel}>Your circles</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.groupsRow}>
            {circles.map(c => (
              <TouchableOpacity
                key={c.id}
                onPress={() => navigation?.navigate('GroupChat', { circleId: c.id, groupName: c.name })}
              >
                <AvatarBox gradientIndex={gradientFor(c.id)} uri={c.photo} size={50} borderRadius={14} />
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Settings */}
          <Text style={[styles.sectionLabel, { marginTop: 26 }]}>Settings</Text>
          <View style={styles.settingsCard}>
            {SETTINGS.map(s => (
              <SettingsRow
                key={s.label}
                label={s.label}
                sub={s.sub}
                danger={s.danger}
                onPress={() => handleSettingPress(s.label)}
              />
            ))}
          </View>
        </ScrollView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 40 },

  topRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  avatar: {
    width: 84, height: 84, borderRadius: 42,
    overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.card,
    shadowColor: '#20211E', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.14, shadowRadius: 18, elevation: 3,
  },
  avatarImage: { width: '100%', height: '100%' },

  statsRow: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  stat: { alignItems: 'center' },
  statValue: { fontFamily: typography.display, fontSize: 22, fontWeight: '500', color: colors.ink },
  statValueGold: { color: colors.gold },
  statLabel: {
    fontFamily: typography.body, fontSize: 10.5, fontWeight: '600',
    letterSpacing: 1, textTransform: 'uppercase', color: 'rgba(32,33,30,0.45)', marginTop: 2,
  },

  nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 16 },
  name: { fontFamily: typography.body, fontSize: 19, fontWeight: '600', color: colors.ink },
  age: { fontFamily: typography.body, fontSize: 15, color: 'rgba(32,33,30,0.45)' },
  bio: { fontFamily: typography.body, fontSize: 13.5, color: 'rgba(32,33,30,0.55)', marginTop: 4 },

  editBtn: {
    marginTop: 14,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(32,33,30,0.15)',
    alignItems: 'center',
  },
  editBtnText: { fontFamily: typography.body, fontSize: 13, fontWeight: '600', color: colors.ink },

  sectionLabel: {
    fontFamily: typography.body,
    fontSize: 11, fontWeight: '600', letterSpacing: 1.6,
    textTransform: 'uppercase', color: 'rgba(32,33,30,0.5)',
    marginTop: 24, marginBottom: 10,
  },
  groupsRow: { gap: 10 },

  settingsCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#20211E', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 10, elevation: 1,
  },
});
