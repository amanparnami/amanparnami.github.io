// Tags are written freely in frontmatter ("Pixel art", "pixel-art"), so they
// are turned into one URL-safe form for links and tag pages.
import type { Entry } from './content';

export function tagSlug(tag: string) {
  return tag
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function tagPath(tag: string) {
  return `/blog/tags/${tagSlug(tag)}/`;
}

// Every tag used by the given posts, with a display name and a count,
// most used first.
export function tagCounts(posts: Entry[]) {
  const counts = new Map<string, { name: string; slug: string; count: number }>();
  for (const post of posts) {
    for (const name of post.data.tags ?? []) {
      const slug = tagSlug(name);
      const found = counts.get(slug) ?? { name, slug, count: 0 };
      found.count++;
      counts.set(slug, found);
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
