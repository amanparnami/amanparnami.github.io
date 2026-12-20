// One place decides what is published, so listings, entry pages, tag pages
// and the RSS feed always agree about drafts and order.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type EntryCollection = 'work' | 'research' | 'play' | 'blog';
export type Entry = CollectionEntry<EntryCollection>;

// Drafts show while you preview with `npm run dev` and never in a build.
export const showDrafts = import.meta.env.DEV;

// Newest first. Work pieces may have years ("2022 to 2025") instead of a
// date: their last year counts, and "present" counts as newest of all.
function sortTime(data: { date?: Date; years?: string }) {
  if (data.date) return data.date.getTime();
  if (!data.years) return 0;
  if (/present/i.test(data.years)) return Number.MAX_SAFE_INTEGER;
  const last = data.years.match(/\d{4}/g)?.at(-1);
  return last ? Date.UTC(Number(last), 11, 31) : 0;
}

export async function publishedEntries<C extends EntryCollection>(collection: C) {
  const all = await getCollection(collection, ({ data }) => showDrafts || !data.draft);
  return all.sort((a, b) => sortTime(b.data) - sortTime(a.data));
}

// Resume and Bio are drafts until Aman writes them: built while previewing,
// left out of the published site, its links, sitemap and feed.
export async function pageIsLive(id: string) {
  const page = await getPage(id);
  return showDrafts || !page.data.draft;
}

// The Blog joins the nav, footer and sitemap with its first published post.
export async function blogIsLive() {
  return (await getCollection('blog', ({ data }) => !data.draft)).length > 0;
}

export async function getPage(id: string) {
  const page = await getEntry('pages', id);
  if (!page) throw new Error(`Missing src/content/pages/${id}.md`);
  return page;
}

export async function getSite() {
  const site = await getEntry('site', 'settings');
  if (!site) throw new Error('Missing the "settings" entry in src/content/site.yaml');
  return site.data;
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export function formatDate(date: Date) {
  return dateFormat.format(date);
}

// Roles, current first, then by start date, newest first.
export async function experience() {
  const all = await getCollection('experience', ({ data }) => showDrafts || !data.draft);
  return all.sort((a, b) => (b.data.end ? 0 : 1) - (a.data.end ? 0 : 1) || b.data.start.getTime() - a.data.start.getTime());
}

const yearMonth = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' });

// "Mar 2022 – Present", for roles.
export function formatSpan(start: Date, end: Date | undefined, present: string) {
  return `${yearMonth.format(start)} – ${end ? yearMonth.format(end) : present}`;
}

// A local link (starting with /) gets the site's base path; others stay as they are.
export function resolveLink(href: string, withBase: (path: string) => string) {
  return href.startsWith('/') ? withBase(href) : href;
}

// Minutes to read a post's Markdown body, at a calm 200 words a minute.
export function readingMinutes(body = '') {
  const words = body.replace(/<[^>]+>|[#*_`>\[\]()!-]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
