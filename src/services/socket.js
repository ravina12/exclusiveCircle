// src/services/socket.js
// Realtime chat over socket.io. The server authenticates on connect
// (handshake.auth.token) and joins the socket to every circle room the user
// belongs to *at connection time* — so after joining or creating a circle,
// call reconnectSocket() to pick up the new room.
import { io } from 'socket.io-client';
import { SERVER_URL, authStore, refreshAccessToken } from './api';

let socket = null;

export function getSocket() {
  if (socket) return socket;

  socket = io(SERVER_URL, {
    transports: ['websocket'],
    // Called on every (re)connect, so a refreshed access token is always used.
    auth: cb => cb({ token: authStore.getToken() }),
  });

  // The server emits 'exception' then disconnects when the token is rejected
  // (access tokens expire after 15 min). Refresh once and reconnect.
  socket.on('exception', async err => {
    if (err?.message !== 'Unauthorized') return;
    try {
      await refreshAccessToken();
      socket?.connect();
    } catch {}
  });

  return socket;
}

export function reconnectSocket() {
  if (!socket) return getSocket();
  socket.disconnect();
  socket.connect();
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}

export function sendMessage(circleId, text) {
  getSocket().emit('message:send', { circleId, type: 'TEXT', text });
}

export function sendPhotoMessage(circleId, photoUrl) {
  getSocket().emit('message:send', { circleId, type: 'PHOTO', photoUrl });
}

// Subscribe to new messages; returns an unsubscribe function.
export function onMessage(handler) {
  const s = getSocket();
  s.on('message:new', handler);
  return () => s.off('message:new', handler);
}
