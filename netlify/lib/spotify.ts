import { getStore } from '@netlify/blobs';

/** Must match the redirect URI in the Spotify app's settings exactly. */
export const REDIRECT_URI = 'https://antoniamugisa.com/api/spotify/callback';

/** The Spotify account the site shows. `refreshToken` is missing once its sign-in has run out. */
export type Connection = { ownerId: string; refreshToken?: string };

const KEY = 'connection';
const PAUSE_KEY = 'paused-until';
const store = () => getStore({ name: 'spotify', consistency: 'strong' });

export const readConnection = async () => {
  const saved = await store().getWithMetadata(KEY, { type: 'json' });
  return saved ? { connection: saved.data as Connection, etag: saved.etag } : null;
};

/** With an etag, saves only if nothing else has changed the connection since it was read. */
export const saveConnection = (connection: Connection, etag?: string) =>
  store().setJSON(KEY, connection, etag ? { onlyIfMatch: etag } : {});

/** True while Spotify has told us to stop asking. Saved, so every copy of the functions waits. */
export const isPaused = async () => {
  const until = await store().get(PAUSE_KEY, { type: 'json' });
  return typeof until === 'number' && until > Date.now();
};

/** After a 429, waits as long as Spotify says: seconds for a burst, much longer for a used-up quota. */
export const pauseFor = async (res: Response) => {
  const seconds = Number(res.headers.get('retry-after')) || 60;
  await store().setJSON(PAUSE_KEY, Date.now() + seconds * 1000);
  const { error } = await res.json().catch(() => ({ error: undefined }));
  console.error(`spotify: ${error?.reason ?? 'rate limited'}, waiting ${seconds} seconds`);
};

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

/**
 * Spotify sometimes freezes on a song and says it's playing long after it ended. `changedAt` is when it last
 * updated what's playing, so if a different song has finished since then, that answer is out of date.
 */
export const isStuck = (songId: string | null, changedAt: number, plays: { track: { id: string | null }; played_at: string }[]) =>
  plays.some(({ track, played_at }) => track.id !== songId && Date.parse(played_at) > changedAt + 15_000);
