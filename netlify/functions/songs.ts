import { readConnection, requestTokens, saveConnection, spotifyApp, spotifyGet } from '../lib/spotify';

/** The song I'm playing now, then the ones I played last, from Spotify. */

/** Spotify allows at most 20 in a row. */
const LIMIT = 12;

type Track = {
  id: string | null;
  name: string;
  type: string;
  is_local?: boolean;
  artists: { name: string }[];
  album: { images: { url: string; width: number | null }[] };
  external_urls: { spotify?: string };
};

// Netlify keeps each answer for 15 seconds, so many visitors still make one request to Spotify.
const HEADERS = {
  'Cache-Control': 'public, max-age=0, must-revalidate',
  'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=15',
};

/** Reused while this function stays warm. */
let access: { token: string; from: string; expiresAt: number } | null = null;

/** Null when Spotify isn't connected, or its sign-in has run out. */
const getAccessToken = async (): Promise<string | null> => {
  const app = spotifyApp();
  const saved = app && (await readConnection());
  const refreshToken = saved?.connection.refreshToken;
  if (!app || !saved || !refreshToken) return null;
  if (access?.from === refreshToken && access.expiresAt > Date.now()) return access.token;

  const tokens = await requestTokens(app, { grant_type: 'refresh_token', refresh_token: refreshToken });
  if (!tokens) {
    console.error('songs: the Spotify sign-in ran out; open /api/spotify/connect to renew it');
    await saveConnection({ ownerId: saved.connection.ownerId }, saved.etag);
    return null;
  }

  // Spotify sometimes swaps the refresh token for a new one.
  const latest = tokens.refresh_token ?? refreshToken;
  if (latest !== refreshToken) await saveConnection({ ...saved.connection, refreshToken: latest }, saved.etag);
  access = { token: tokens.access_token, from: latest, expiresAt: Date.now() + (tokens.expires_in - 60) * 1000 };
  return access.token;
};

const toSong = (track: Track, playing: boolean) => ({
  id: track.id as string,
  title: track.name,
  artist: track.artists.map(({ name }) => name).join(', '),
  // the smallest cover that's still sharp at card size
  image: [...track.album.images].sort((a, b) => (a.width ?? 0) - (b.width ?? 0)).find(({ width }) => (width ?? 0) >= 300)?.url
    ?? track.album.images[0]?.url,
  url: track.external_urls.spotify as string,
  playing,
});

/** Leaves out podcasts, and files from my computer, which have no Spotify page to link to. */
const isSong = (track?: Track | null): track is Track =>
  !!track && track.type === 'track' && !track.is_local && !!track.id && !!track.external_urls.spotify;

export default async () => {
  try {
    const token = await getAccessToken();
    if (!token) return Response.json({ songs: [] }, { headers: HEADERS });

    const [now, recent] = await Promise.all([
      spotifyGet('/me/player/currently-playing', token),
      spotifyGet('/me/player/recently-played?limit=50', token),
    ]);
    if (now.status === 401 || recent.status === 401) access = null;
    if (!now.ok || !recent.ok) throw new Error(`Spotify answered ${now.status} and ${recent.status}`);

    // 204 means nothing is open; is_playing is false when a song is paused.
    const current = now.status === 204 ? null : await now.json();
    const played: { track: Track }[] = (await recent.json()).items ?? [];

    // Songs on repeat are shown once.
    const songs = new Map<string, ReturnType<typeof toSong>>();
    if (current?.is_playing && isSong(current.item)) songs.set(current.item.id as string, toSong(current.item, true));
    for (const { track } of played) {
      if (isSong(track) && !songs.has(track.id as string)) songs.set(track.id as string, toSong(track, false));
    }
    return Response.json({ songs: [...songs.values()].slice(0, LIMIT) }, { headers: HEADERS });
  } catch (error) {
    console.error('songs:', error instanceof Error ? error.message : 'unknown error');
    return new Response('Songs are unavailable', { status: 502, headers: HEADERS });
  }
};

export const config = { path: '/api/songs', method: 'GET' };
