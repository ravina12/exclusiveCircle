// src/services/api.js
const BASE_URL = 'https://exclusive-circle-backend-production.up.railway.app/api/v1';

// In-memory session — survives the JS session, cleared on app restart.
// Upgrade to AsyncStorage when you add persistent login.
let _authToken = null;
let _currentUser = null;

export const authStore = {
  setToken: (token) => { _authToken = token; },
  getToken: () => _authToken,
  setUser:  (user) => { _currentUser = user; },
  getUser:  () => _currentUser,
  clear:    () => { _authToken = null; _currentUser = null; },
};

// ─── POST /auth/verify-firebase-token ─────────────────────────────────────────
// Sends the Firebase idToken to our backend for verification.
// Returns { user, token, isNewUser } (adjust field names to match your API).
export async function verifyFirebaseToken(idToken) {
  const res = await fetch(`${BASE_URL}/auth/verify-firebase-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${idToken}`,
    },
    body: JSON.stringify({ idToken }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || `Server error ${res.status}`);
  }

  // Cache the backend session token if the API returns one
  if (data?.token)      authStore.setToken(data.token);
  if (data?.accessToken) authStore.setToken(data.accessToken);
  if (data?.user)       authStore.setUser(data.user);

  return data;
}
