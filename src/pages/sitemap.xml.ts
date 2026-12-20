// The sitemap: every published page, at the address set by `site` in
// astro.config.mjs. Drafts, Resume and Bio while they are drafts, the Blog
// before its first post, and the unlinked style tile are left out.
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { tagCounts, tagPath } from '../lib/tags';
import { withBase } from '../lib/paths';
import { simpleSections } from '../lib/sections';

const live = <T extends { data: { draft?: boolean } }>(e: T) => !e.data.draft;

export async function GET(context: APIContext) {
  const paths = ['/', '/work/', '/research/', '/play/'];

  for (const section of simpleSections) {
    const entries = (await getCollection(section)).filter(live);
    paths.push(...entries.map((e) => `/${section}/${e.id}/`));
  }

  const posts = (await getCollection('blog')).filter(live);
  if (posts.length > 0) {
    paths.push('/blog/', '/blog/tags/', ...posts.map((p) => `/blog/${p.id}/`));
    paths.push(...tagCounts(posts).map(({ name }) => tagPath(name)));
  }

  const pages = (await getCollection('pages')).filter(live);
  for (const id of ['resume', 'bio']) if (pages.some((p) => p.id === id)) paths.push(`/${id}/`);

  const urls = paths.map((path) => `  <url><loc>${new URL(withBase(path), context.site).href}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
