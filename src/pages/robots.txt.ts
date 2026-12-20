// Tells search engines where the sitemap is, at the site's one address.
import type { APIContext } from 'astro';
import { withBase } from '../lib/paths';

export function GET(context: APIContext) {
  const sitemap = new URL(withBase('/sitemap.xml'), context.site).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
