import { isPaused, pauseFor, readConnection, requestTokens, saveConnection, spotifyApp, spotifyGet } from '../lib/spotify';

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

// Netlify keeps each answer for 20 seconds, as often as the page asks, so many visitors still make one request to Spotify.
const HEADERS = {
  'Cache-Control': 'public, max-age=0, must-revalidate',
  'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=20',
};

/** Reused while this function stays warm. */
let access: { token: string; from: string; expiresAt: number } | null = null;

/** Reused until the song changes, since what I played last only changes then. Never kept for long. */
const RECENT_MS = 2 * 60_000;
let recent: { tracks: Track[]; during: string | null; fetchedAt: number } | null = null;

const ask = async (path: string, token: string) => {
  const res = await spotifyGet(path, token);
  if (res.ok) return res;
  if (res.status === 401) access = null;
  if (res.status === 429) await pauseFor(res);
  const hint = res.status === 403 ? ' (is the app owner on Premium, and on the app\'s user list?)' : '';
  throw new Error(`Spotify answered ${res.status}${hint}`);
};

const getRecent = async (token: string, during: string | null) => {
  if (!recent || recent.during !== during || Date.now() - recent.fetchedAt > RECENT_MS) {
    const { items = [] } = await (await ask('/me/player/recently-played?limit=50', token)).json();
    recent = { tracks: items.map((item: { track: Track }) => item.track), during, fetchedAt: Date.now() };
  }
  return recent.tracks;
};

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

export default async (req: Request) => {
  try {
    if (await isPaused()) return new Response('Songs are unavailable', { status: 503, headers: HEADERS });
    const token = await getAccessToken();
    if (!token) return Response.json({ songs: [] }, { headers: HEADERS });

    // 204 means nothing is open; is_playing is false when a song is paused.
    const now = await ask('/me/player/currently-playing', token);
    const current = now.status === 204 ? null : await now.json();
    // TEMPORARY: timings for working out why "playing now" sticks, on the test version only
    if (new URL(req.url).hostname.startsWith('deploy-preview') && new URL(req.url).searchParams.has('timing')) {
      const last = await (await ask('/me/player/recently-played?limit=5', token)).json();
      return Response.json({
        now: Date.now(), status: now.status, is_playing: current?.is_playing, timestamp: current?.timestamp,
        progress_ms: current?.progress_ms, duration_ms: current?.item?.duration_ms, name: current?.item?.name,
        type: current?.currently_playing_type, spotifyDate: now.headers.get('date'), cache: now.headers.get('cache-control'), age: now.headers.get('age'),
        last: last.items.map((i: { played_at: string; track: { name: string; duration_ms: number } }) => [i.track.name, i.played_at, i.track.duration_ms]),
      }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const playing: Track | null = current?.is_playing && isSong(current.item) ? current.item : null;

    // Songs on repeat are shown once.
    const songs = new Map<string, ReturnType<typeof toSong>>();
    if (playing) songs.set(playing.id as string, toSong(playing, true));
    for (const track of await getRecent(token, playing?.id ?? null)) {
      if (isSong(track) && !songs.has(track.id as string)) songs.set(track.id as string, toSong(track, false));
    }
    return Response.json({ songs: [...songs.values()].slice(0, LIMIT) }, { headers: HEADERS });
  } catch (error) {
    console.error('songs:', error instanceof Error ? error.message : 'unknown error');
    return new Response('Songs are unavailable', { status: 502, headers: HEADERS });
  }
};

export const config = { path: '/api/songs', method: 'GET' };
