import { REDIRECT_URI, readConnection, requestTokens, saveConnection, spotifyApp, spotifyGet } from '../lib/spotify';

/**
 * Connects my Spotify to the Songs row on Recs. I open /api/spotify/connect and approve it.
 * Spotify ends the sign-in after 6 months, and opening the same address again renews it.
 *
 * The address is public, but only I can use it: Spotify refuses accounts that aren't on the app's list,
 * and once my account is connected no other account can replace it.
 */

const COOKIE = '__Host-spotify-state';
const SCOPES = 'user-read-currently-playing user-read-recently-played';

const cookie = (value: string, maxAge: number) =>
  `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

const redirect = (location: string, setCookie: string) =>
  new Response(null, { status: 302, headers: { Location: location, 'Set-Cookie': setCookie, 'Cache-Control': 'no-store' } });

const problem = (message: string, status: number) =>
  new Response(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

export default async (req: Request) => {
  const app = spotifyApp();
  if (!app) return problem('Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in Netlify, then redeploy.', 503);

  const url = new URL(req.url);
  if (url.pathname === '/api/spotify/connect') {
    const state = crypto.randomUUID();
    const query = new URLSearchParams({
      client_id: app.id,
      response_type: 'code',
      redirect_uri: REDIRECT_URI,
      scope: SCOPES,
      state,
    });
    return redirect(`https://accounts.spotify.com/authorize?${query}`, cookie(state, 600));
  }

  const state = url.searchParams.get('state');
  const code = url.searchParams.get('code');
  const startedHere = !!state && (req.headers.get('cookie') ?? '').split('; ').includes(`${COOKIE}=${state}`);
  if (!startedHere || !code) return problem('Spotify was not connected. Open /api/spotify/connect to try again.', 400);

  try {
    const tokens = await requestTokens(app, { grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI });
    if (!tokens?.refresh_token) return problem('That sign-in ran out. Open /api/spotify/connect to try again.', 400);

    const me = await spotifyGet('/me', tokens.access_token);
    if (me.status === 403) {
      return problem(
        'Spotify refused this account. The app owner needs Premium, and only the owner and people on the app\'s User Management page can connect.',
        403,
      );
    }
    if (!me.ok) throw new Error(`Spotify answered ${me.status}`);
    const { id } = await me.json();
    const saved = await readConnection();
    if (!id || (saved && saved.connection.ownerId !== id)) {
      return problem('This Spotify account is not allowed to connect.', 403);
    }

    await saveConnection({ ownerId: id, refreshToken: tokens.refresh_token });
    return redirect('/interests', cookie('', 0));
  } catch (error) {
    console.error('spotify-connect:', error instanceof Error ? error.message : 'unknown error');
    return problem('Spotify could not be reached. Open /api/spotify/connect to try again.', 502);
  }
};

export const config = {
  path: ['/api/spotify/connect', '/api/spotify/callback'],
  method: 'GET',
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
