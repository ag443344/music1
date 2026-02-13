const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/authorize';
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SCOPES = 'user-read-private user-read-email';

// Your Spotify Client ID — set this or use env var
const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID || '';

function getRedirectUri() {
  return window.location.origin + '/callback';
}

async function generatePKCE() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  const verifier = btoa(String.fromCharCode(...array))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const challenge = btoa(String.fromCharCode(...new Uint8Array(hash)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return { verifier, challenge };
}

export async function startLogin(clientId) {
  const cid = clientId || CLIENT_ID;
  if (!cid) throw new Error('No Client ID');

  const { verifier, challenge } = await generatePKCE();
  sessionStorage.setItem('pkce_verifier', verifier);
  sessionStorage.setItem('spotify_client_id', cid);

  const params = new URLSearchParams({
    client_id: cid,
    response_type: 'code',
    redirect_uri: getRedirectUri(),
    scope: SCOPES,
    code_challenge_method: 'S256',
    code_challenge: challenge,
  });

  window.location.href = `${SPOTIFY_AUTH_URL}?${params}`;
}

export async function handleCallback() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const error = params.get('error');

  if (error) throw new Error(error);
  if (!code) return null;

  const verifier = sessionStorage.getItem('pkce_verifier');
  const clientId = sessionStorage.getItem('spotify_client_id');

  if (!verifier || !clientId) throw new Error('Missing PKCE data');

  const res = await fetch(SPOTIFY_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: getRedirectUri(),
      client_id: clientId,
      code_verifier: verifier,
    }),
  });

  const data = await res.json();
  if (data.error) throw new Error(data.error_description || data.error);

  sessionStorage.removeItem('pkce_verifier');

  // Store tokens
  sessionStorage.setItem('spotify_token', data.access_token);
  if (data.refresh_token) sessionStorage.setItem('spotify_refresh', data.refresh_token);
  sessionStorage.setItem('spotify_expires', String(Date.now() + data.expires_in * 1000));

  return data.access_token;
}

export function getToken() {
  const token = sessionStorage.getItem('spotify_token');
  const expires = sessionStorage.getItem('spotify_expires');
  if (!token || !expires) return null;
  if (Date.now() > Number(expires)) {
    sessionStorage.removeItem('spotify_token');
    return null;
  }
  return token;
}

export function logout() {
  sessionStorage.removeItem('spotify_token');
  sessionStorage.removeItem('spotify_refresh');
  sessionStorage.removeItem('spotify_expires');
  sessionStorage.removeItem('spotify_client_id');
}

export async function fetchMe(token) {
  const res = await fetch('https://api.spotify.com/v1/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

export async function searchTrack(token, query) {
  const res = await fetch(
    `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=10`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const data = await res.json();
  if (!data.tracks?.items?.length) return null;

  // Prefer track with preview_url
  const withPreview = data.tracks.items.find(t => t.preview_url);
  return withPreview || data.tracks.items[0];
}
