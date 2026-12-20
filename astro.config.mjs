import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { baseLinksPlugin } from './src/lib/base-links-plugin.ts';
import { figurePlugin } from './src/lib/figure-plugin.ts';
import { youtubePlugin } from './src/lib/youtube-plugin.ts';

// The site's address, in one place: canonical links, the sitemap, social
// tags and the RSS feed all read it. Set SITE_URL to publish elsewhere.
const site = process.env.SITE_URL ?? 'https://amanparnami.github.io';

// The site is a GitHub user site, so it lives at the root ("/").
// SITE_BASE lets the link checker rebuild under a throwaway sub-path to prove
// every link is base-safe, in case the site ever moves to a project repo.
const base = process.env.SITE_BASE ?? '/';

export default defineConfig({
  site,
  base,
  // The link checker builds the base-path test into its own folder.
  outDir: process.env.SITE_OUT_DIR ?? './dist',
  trailingSlash: 'ignore',
  // Images in Markdown get several sizes (srcset), so a phone or a gallery
  // column downloads a small file instead of the full-size original.
  image: { layout: 'constrained' },
  markdown: {
    // Directives power the one-line YouTube embed: ::youtube[Title]{url="..."}
    processor: satteri({
      features: { directive: true },
      mdastPlugins: [youtubePlugin],
      hastPlugins: [figurePlugin, baseLinksPlugin(base)],
    }),
  },
});
