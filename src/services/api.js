// src/services/api.js
import { Platform } from 'react-native';
import {
  saveTokens,
  clearTokens,
  getStoredTokens,
  updateLastActive,
} from './authStorage';

// "localhost" on a device/emulator is the device itself, not your PC.
// Android emulator reaches the host machine via 10.0.2.2; iOS simulator can use localhost.
const DEV_HOST = Platform.OS === 'android' ? '10.119.114.52' : 'localhost';
export const SERVER_URL = `http://${DEV_HOST}:3000`;
const BASE_URL = `${SERVER_URL}/api/v1`;

// In-memory access token for the current session (faster than AsyncStorage reads)
let _accessToken = null;

export const authStore = {
  setToken: t => {
    _accessToken = t;
  },
  getToken: () => _accessToken,
  clear: () => {
    _accessToken = null;
  },
};

// Backend error body is { success: false, statusCode, error }
function errorMessage(body, status) {
  return body?.error || body?.message || `Server error ${status}`;
}

// ─── POST /auth/refresh ───────────────────────────────────────────────────────
// The backend rotates refresh tokens: the old one is invalid once this succeeds.
let _refreshing = null;
export function refreshAccessToken() {
  // Share one in-flight refresh — parallel 401s would otherwise each spend the
  // same (single-use) refresh token and all but the first would fail.
  if (!_refreshing) {
    _refreshing = doRefresh().finally(() => {
      _refreshing = null;
    });
  }
  return _refreshing;
}

async function doRefresh() {
  const { refreshToken } = await getStoredTokens();
  if (!refreshToken) throw new Error('No refresh token stored');

  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(errorMessage(body, res.status));

  const newAccess = body.data?.accessToken;
  const newRefresh = body.data?.refreshToken || refreshToken;
  if (!newAccess) throw new Error('Refresh response had no access token');

  authStore.setToken(newAccess);
  await saveTokens(newAccess, newRefresh);
  await updateLastActive();

  return newAccess;
}

// ─── Authenticated fetch (attach Bearer, auto-refresh on 401) ─────────────────
export async function apiFetch(path, options = {}) {
  const doFetch = token =>
    fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });

  let res = await doFetch(authStore.getToken());

  if (res.status === 401) {
    try {
      const fresh = await refreshAccessToken();
      res = await doFetch(fresh);
    } catch {
      await clearTokens();
      authStore.clear();
      throw new Error('SESSION_EXPIRED');
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(errorMessage(data, res.status));
    err.status = res.status;
    throw err;
  }
  return data;
}

// Most endpoints wrap their payload as { success, data, message } — return just data.
async function apiData(path, options) {
  const body = await apiFetch(path, options);
  return body?.data ?? null;
}

const qs = params => {
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
  return parts.length ? `?${parts.join('&')}` : '';
};

// ─── GET /interests ───────────────────────────────────────────────────────────
// Returns [{ id, label, tags: [{ id, name }] }]
export async function fetchInterests() {
  const data = await apiFetch('/interests');

  console.log('Raw interests data:', data);
  const raw = data?.data ?? data?.interests ?? data ?? [];
  const list = Array.isArray(raw) ? raw : [];

  // Already grouped: [{ category, emoji, interests: [] }]
  if (list[0]?.interests || list[0]?.tags) {
    return list.map(cat => {
      const name = cat.category ?? cat.name ?? '';
      const rawTags = cat.interests ?? cat.tags ?? [];
      return {
        id: cat._id ?? cat.id ?? name.toLowerCase().replace(/\s+/g, '_'),
        label: `${cat.emoji ?? ''} ${name}`.trim(),
        tags: rawTags.map(i =>
          typeof i === 'string'
            ? { id: i, name: i }
            : {
                id: i._id ?? i.id ?? i.name,
                name: i.name ?? i.label ?? i.interest ?? String(i),
              },
        ),
      };
    });
  }

  // Flat list: [{ id, name, category, emoji }] → group by category
  const map = {};
  list.forEach(item => {
    const cat = item.category ?? item.categoryName ?? 'Other';
    const emoji = item.categoryEmoji ?? item.emoji ?? '';
    if (!map[cat])
      map[cat] = {
        id: cat.toLowerCase().replace(/\s+/g, '_'),
        label: `${emoji} ${cat}`.trim(),
        tags: [],
      };
    map[cat].tags.push({
      id: item._id ?? item.id ?? item.name,
      name: item.name ?? item.label ?? String(item),
    });
  });
  return Object.values(map);
}

// ─── GET /users/me ────────────────────────────────────────────────────────────
// The latest profile is cached so screens (e.g. chat) can read the current
// user's id without refetching.
let _me = null;
export async function getProfile() {
  const data = await apiFetch('/users/me');
  _me = data?.data ?? data;
  return _me;
}

export async function getMe() {
  return _me ?? getProfile();
}

// ─── PATCH /users/me ──────────────────────────────────────────────────────────
export async function updateProfile(profileData) {
  return apiFetch('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(profileData),
  });
}

// ─── POST /auth/verify-firebase-token ─────────────────────────────────────────
export async function verifyFirebaseToken(idToken) {
  const res = await fetch(`${BASE_URL}/auth/verify-firebase-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ idToken }),
  });

  const data = await res.json().catch(() => ({}));
  console.log('Firebase verification response:', data);
  if (!res.ok) throw new Error(errorMessage(data, res.status));

  const accessToken = data.data?.accessToken || data.token;
  const refreshToken = data.data?.refreshToken || null;

  if (accessToken) {
    authStore.setToken(accessToken);
    await saveTokens(accessToken, refreshToken);
  }

  console.log('Verified Firebase token, received access token:', accessToken);
  return data;
}

// ─── POST /auth/logout ────────────────────────────────────────────────────────
// Best effort — local tokens are cleared by the caller regardless.
export async function logout() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } catch {}
  _me = null;
  authStore.clear();
  await clearTokens();
}

// ─── Circles ──────────────────────────────────────────────────────────────────
// Circle summary: { id, name, circleTag, description, photo, coverPhoto,
//                   interests: [{ id, name }], memberCount, spotsLeft }

// GET /circles → { items: [summary], nextCursor }
export function discoverCircles({ search, interestId, cursor, limit } = {}) {
  return apiData(`/circles${qs({ search, interestId, cursor, limit })}`);
}

// GET /circles/mine → [summary + { role, joinedAt, lastMessage: { id, senderId, senderName, type, text, createdAt } | null }]
// Sorted by most recent activity.
export function getMyCircles() {
  return apiData('/circles/mine');
}

// GET /circles/:id → summary + { questionCount, creator, members? (members only) }
export function getCircle(circleId) {
  return apiData(`/circles/${circleId}`);
}

// POST /circles → summary
// { name, description, photo, coverPhoto?, interestIds: [1–5], questions: [{ question, options, correctIndex }] }
export function createCircle(circle) {
  return apiData('/circles', { method: 'POST', body: JSON.stringify(circle) });
}

// GET /circles/:id/questions → [{ id, question, options, order }]
// Throws 403 (blocked / cooldown) or 409 (already a member / full).
export function getCircleQuestions(circleId) {
  return apiData(`/circles/${circleId}/questions`);
}

// POST /circles/:id/apply → { result: 'joined' | 'failed' | 'cooldown', score, passMark, triesLeft?, cooldownEndsAt? }
export function applyToCircle(circleId, answers) {
  return apiData(`/circles/${circleId}/apply`, {
    method: 'POST',
    body: JSON.stringify({ answers }),
  });
}

// GET /circles/:id/members → [{ userId, displayName, userTag, profilePhoto, role, crownsWon, joinedAt }]
export function getCircleMembers(circleId) {
  return apiData(`/circles/${circleId}/members`);
}

export function leaveCircle(circleId) {
  return apiData(`/circles/${circleId}/leave`, { method: 'POST' });
}

export function removeMember(circleId, userId, { block = false } = {}) {
  return apiData(`/circles/${circleId}/members/${userId}`, {
    method: 'DELETE',
    body: JSON.stringify({ block }),
  });
}

// role: 'ADMIN' | 'MEMBER'
export function updateMemberRole(circleId, userId, role) {
  return apiData(`/circles/${circleId}/members/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}

// POST /circles/ai/suggest-questions → [{ question, options, correctIndex }]
export function suggestQuestions({ topic, interests, count }) {
  return apiData('/circles/ai/suggest-questions', {
    method: 'POST',
    body: JSON.stringify({ topic, interests, count }),
  });
}

// ─── Chat history ─────────────────────────────────────────────────────────────
// GET /circles/:id/messages → { items: [message], nextCursor }, newest first.
// message: { id, circleId, senderId (null for SYSTEM), type: 'TEXT'|'PHOTO'|'SYSTEM', text, photoUrl, createdAt }
export function getMessages(circleId, { cursor, limit } = {}) {
  return apiData(`/circles/${circleId}/messages${qs({ cursor, limit })}`);
}
