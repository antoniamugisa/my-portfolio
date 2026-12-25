/**
 * After `vite build`, writes one HTML file per page with its own title and link preview,
 * because the sites that show previews don't run the app's JavaScript.
 * Files are flat (dist/projects/anidojo.html) so Netlify serves /projects/anidojo without a redirect.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const SITE = 'https://antoniamugisa.com';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

/** Skips vite.config.ts: its dependency pre-bundling would share a cache with a running dev server. */
async function loadSiteData() {
  const server = await createServer({
    root,
    configFile: false,
    logLevel: 'error',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    resolve: { alias: { '@': path.join(root, 'src') } },
  });
  try {
    const [{ projects }, { companies }, { blogPosts }, { listPages, pageTitle }] = await Promise.all([
      server.ssrLoadModule('/src/data/projects/index.ts'),
      server.ssrLoadModule('/src/data/experience.ts'),
      server.ssrLoadModule('/src/data/blog/index.ts'),
      server.ssrLoadModule('/src/lib/pageMeta.ts'),
    ]);
    return { projects, companies, blogPosts, listPages, pageTitle };
  } finally {
    await server.close();
  }
}

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function previewImage(id) {
  const image = `/images/og/${id}.jpg`;
  return fs.existsSync(path.join(dist, image)) ? image : undefined;
}

function replaceText(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`dist/index.html has no match for ${pattern}`);
  return html.replace(pattern, (_, before, after) => before + escapeHtml(value) + after);
}

function renderPage(template, { path: pagePath, title, description, image, type = 'website' }) {
  const metas = {
    'name="description"': description,
    'property="og:title"': title,
    'property="og:description"': description,
    'property="og:type"': type,
    'property="og:url"': SITE + pagePath,
    'name="twitter:title"': title,
    'name="twitter:description"': description,
    ...(image && {
      'property="og:image"': SITE + image,
      'property="og:image:width"': '1200',
      'property="og:image:height"': '630',
      'name="twitter:image"': SITE + image,
    }),
  };
  return Object.entries(metas).reduce(
    (html, [attr, value]) => replaceText(html, new RegExp(`(<meta ${attr} content=")[^"]*(")`), value),
    replaceText(template, /(<title>)[^<]*(<\/title>)/, title),
  );
}

const { projects, companies, blogPosts, listPages, pageTitle } = await loadSiteData();

/** @type {import('../src/lib/pageMeta').PageMeta[]} */
const pages = [
  ...listPages,
  ...companies.map(({ id, name, intro }) => ({
    path: `/experience/${id}`,
    title: pageTitle(name),
    description: intro,
    image: previewImage(`experience-${id}`),
  })),
  ...projects.map(({ id, title, description }) => ({
    path: `/projects/${id}`,
    title: pageTitle(title),
    description,
    image: previewImage(id),
  })),
  ...blogPosts.map(({ id, title, description }) => ({
    path: `/blog/${id}`,
    title: pageTitle(title),
    description,
    image: previewImage(id),
    type: 'article',
  })),
];

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
for (const page of pages) {
  const file = path.join(dist, `${page.path}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, renderPage(template, page));
}
console.log(`Wrote ${pages.length} pages with their own link previews`);
