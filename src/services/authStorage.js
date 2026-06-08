// src/services/authStorage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ACCESS_TOKEN:   '@ec/access_token',
  REFRESH_TOKEN:  '@ec/refresh_token',
  LAST_ACTIVE_AT: '@ec/last_active_at',
};

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export async function saveTokens(accessToken, refreshToken) {
  const pairs = [[KEYS.ACCESS_TOKEN, accessToken ?? '']];
  if (refreshToken) pairs.push([KEYS.REFRESH_TOKEN, refreshToken]);
  pairs.push([KEYS.LAST_ACTIVE_AT, String(Date.now())]);
  await AsyncStorage.multiSet(pairs);
}

export async function getStoredTokens() {
  const [[, accessToken], [, refreshToken], [, lastActiveStr]] =
    await AsyncStorage.multiGet([KEYS.ACCESS_TOKEN, KEYS.REFRESH_TOKEN, KEYS.LAST_ACTIVE_AT]);
  return {
    accessToken:  accessToken  || null,
    refreshToken: refreshToken || null,
    lastActiveAt: lastActiveStr ? Number(lastActiveStr) : null,
  };
}

export async function updateLastActive() {
  await AsyncStorage.setItem(KEYS.LAST_ACTIVE_AT, String(Date.now()));
}

export async function clearTokens() {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}

export function isSessionExpired(lastActiveAt) {
  if (!lastActiveAt) return true;
  return Date.now() - lastActiveAt > THIRTY_DAYS_MS;
}
