import { getStore } from '@netlify/blobs';
import { blogPosts } from '../../src/data/blog';

/** Google Analytics views from October 2025 to December 25, 2026, before this counter existed. */
const STARTING_VIEWS: Record<string, number> = {
  'molochs-bargain-ai-misalignment': 145,
  'first-post': 102,
  'will-ai-change-the-whole-world': 101,
};

const MAX_ATTEMPTS = 8;
const BOT = /bot|crawl|spider|slurp|headless|preview/i;

type Context = { params: { id: string }; deploy?: { context?: string } };

/** GET returns an essay's views. POST adds one first. Nothing about the reader is stored. */
export default async (req: Request, context: Context) => {
  const { id } = context.params;
  if (!blogPosts.some((post) => post.id === id)) return new Response('Not found', { status: 404 });

  // Deploy previews and local runs count separately, so testing never changes the real numbers.
  const isLive = context.deploy?.context === 'production';
  const store = getStore({ name: isLive ? 'essay-views' : 'essay-views-test', consistency: 'strong' });
  const shouldCount = req.method === 'POST' && !BOT.test(req.headers.get('user-agent') ?? '');

  // The write only goes through if nobody else counted a view since the read; otherwise read again and retry.
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const saved = await store.getWithMetadata(id, { type: 'json' });
    const counted = typeof saved?.data === 'number' ? saved.data : 0;
    const total = (STARTING_VIEWS[id] ?? 0) + counted;

    if (!shouldCount) return Response.json({ views: total }, { headers: { 'Cache-Control': 'no-store' } });

    const { modified } = await store.setJSON(
      id,
      counted + 1,
      saved?.etag ? { onlyIfMatch: saved.etag } : { onlyIfNew: true },
    );
    if (modified) return Response.json({ views: total + 1 }, { headers: { 'Cache-Control': 'no-store' } });
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 50 * (attempt + 1)));
  }

  return new Response('Busy, try again', { status: 503 });
};

export const config = {
  path: '/api/views/:id',
  method: ['GET', 'POST'],
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
