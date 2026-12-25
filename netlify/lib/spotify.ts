import { getStore } from '@netlify/blobs';

/** Must match the redirect URI in the Spotify app's settings exactly. */
export const REDIRECT_URI = 'https://antoniamugisa.com/api/spotify/callback';

/** The Spotify account the site shows. `refreshToken` is missing once its sign-in has run out. */
export type Connection = { ownerId: string; refreshToken?: string };

const KEY = 'connection';
const store = () => getStore({ name: 'spotify', consistency: 'strong' });

export const readConnection = async () => {
  const saved = await store().getWithMetadata(KEY, { type: 'json' });
  return saved ? { connection: saved.data as Connection, etag: saved.etag } : null;
};

/** With an etag, saves only if nothing else has changed the connection since it was read. */
export const saveConnection = (connection: Connection, etag?: string) =>
  store().setJSON(KEY, connection, etag ? { onlyIfMatch: etag } : {});

export const spotifyApp = () => {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  return id && secret ? { id, secret } : null;
};

export type Tokens = { access_token: string; expires_in: number; refresh_token?: string };

/** Asks Spotify for tokens. Returns null if the sign-in is no longer good, and throws for anything else. */
export const requestTokens = async (
  app: { id: string; secret: string },
  body: Record<string, string>,
): Promise<Tokens | null> => {
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${app.id}:${app.secret}`).toString('base64')}` },
    body: new URLSearchParams(body),
    signal: AbortSignal.timeout(5000),
  });
  if (res.ok) return res.json();
  const { error } = await res.json().catch(() => ({ error: undefined }));
  if (error === 'invalid_grant') return null;
  throw new Error(`Spotify sign-in answered ${res.status}`);
};

export const spotifyGet = (path: string, accessToken: string) =>
  fetch(`https://api.spotify.com/v1${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(5000),
  });
