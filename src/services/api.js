// src/services/api.js
import {
  saveTokens,
  clearTokens,
  getStoredTokens,
  updateLastActive,
} from './authStorage';

const BASE_URL =
  'https://exclusive-circle-backend-production.up.railway.app/api/v1';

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

// ─── POST /auth/refresh-token ─────────────────────────────────────────────────
export async function refreshAccessToken() {
  const { refreshToken } = await getStoredTokens();
  if (!refreshToken) throw new Error('No refresh token stored');

  const res = await fetch(`${BASE_URL}/auth/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || `Refresh failed ${res.status}`);

  const newAccess = data.accessToken || data.token;
  // Use rotated refresh token if backend sends one, otherwise keep existing
  const newRefresh = data.refreshToken || refreshToken;

  authStore.setToken(newAccess);
  await saveTokens(newAccess, newRefresh);
  await updateLastActive();

  return newAccess;
}

// ─── Authenticated fetch (attach Bearer, auto-refresh on 401) ─────────────────
export async function apiFetch(path, options = {}) {
  console.log(
    `API ${options.method || 'GET'} ${path} with token:`,
    authStore.getToken(),
  );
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
  if (!res.ok) throw new Error(data?.message || `Server error ${res.status}`);
  return data;
}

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
            : { id: i._id ?? i.id ?? i.name, name: i.name ?? i.label ?? i.interest ?? String(i) },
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
export async function getProfile() {
  const data = await apiFetch('/users/me');
  return data?.data ?? data;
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
  if (!res.ok) throw new Error(data?.message || `Server error ${res.status}`);

  const accessToken = data.data?.accessToken || data.token;
  const refreshToken = data.data?.refreshToken || null;

  if (accessToken) {
    authStore.setToken(accessToken);
    await saveTokens(accessToken, refreshToken);
  }

  console.log('Verified Firebase token, received access token:', accessToken);
  return data;
}
