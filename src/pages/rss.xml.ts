// The blog's RSS feed. It uses the same published list as the blog pages,
// so drafts never leak into feed readers.
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPage, getSite, publishedEntries } from '../lib/content';
import { withBase } from '../lib/paths';

export async function GET(context: APIContext) {
  const site = await getSite();
  const blog = await getPage('blog');
  const posts = await publishedEntries('blog');

  return rss({
    title: `${blog.data.title} · ${site.name}`,
    description: blog.data.summary ?? site.stance,
    // `site` comes from astro.config.mjs and must be the real address once
    // published, or feed readers will follow links to the wrong place.
    // The base path is included so the channel link points at the site's home.
    site: new URL(withBase('/'), context.site!).href,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.summary,
      pubDate: post.data.date,
      categories: post.data.tags,
      link: withBase(`/blog/${post.id}/`),
    })),
    customData: '<language>en</language>',
  });
}
