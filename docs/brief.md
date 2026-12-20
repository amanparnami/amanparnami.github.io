---
tags: [website, brief]
created: 2026-12-18
status: v1
---

# Brief: Aman Parnami's personal site

Public-safe by design: this file is meant to be committed. It adds to the existing concept. It doesn't replace the pages, the pixel-art style, or the fonts already chosen.

## Purpose
One home that every other channel points to. It shows one person, with work, research and play together, and it is a place to share what he makes.

## Voice
Plain, warm, a little playful, never hype. Only true things, and only the parts that help. Doubt appears only once it has become a lesson. Omit needless words (Strunk and White, Krug).

## The stance (final, approved by Aman)
"I design technology that strengthens our agency, creativity and bodies instead of eroding them."

## Facets
**Agency, creativity, body.** Three words from the stance. Every piece of work, research and play carries one to three of them as small labels. They are not a menu or a separate page in v0. In v0 they are labels only, with no filtering. Later they can link pieces across pages.

## Pages
Names and order are Aman's, and stay as they are in the repo. Expected set: About, Work, Research, Play, Blog.

| Page | Job | v0 content (see `content-seed.md`) |
|---|---|---|
| **About** | Who this is, in his words | The rhyme, three facet cards, a short career list |
| **Work** | Things he built or led | Ohilo Games as one piece among others, shown with the case-study frame |
| **Research** | Years of HCI research | Weave Lab, links to Google Scholar and DBLP, education |
| **Play** | Making for its own sake | Short intro, practices, room for his pixel art as it arrives |
| **Blog** | Writing, canonical on this site | The page and feed exist; posts are written by Aman |

Home: keep whatever the concept has. The first screen shows the name, the stance and the nav, and nothing that competes with them.

## Content rules (public-safe)
- The only approved content is `content-seed.md`. Anything not in it isn't approved. Ask rather than fill the gap.
- No invented facts, numbers, quotes or testimonials. No placeholder text that looks real. Mark gaps `TODO(content)` in a comment, never in visible text.
- Keep Aman's words as he wrote them, including the rhyme.
- Credit Ezaz Shaikh as Ohilo's lead game designer on Ohilo's own page, next to the notes adapted from his write-ups. Summary cards that link to that page don't repeat the credit.
- Link and name other people's work only to credit it. Don't criticise named sites or people.

## Principles
- **Calm.** Nothing built to hold attention. No trackers, ads, pop-ups, cookie banners, sound, or autoplay.
- **Self-evident.** After Krug's *Don't Make Me Think*: obvious labels, obvious clicks, conventions kept.
- **Accessible and fast.** See `acceptance-checklist.md`.
- **Plain content.** Pages are built from Markdown and YAML that Aman can edit in Obsidian, kept apart from templates. Static output.
- **Host-agnostic.** The base URL is a setting. It launches at `amanparnami.github.io`, so canonical links, the sitemap and social tags must read the base URL from config, not hard-code it.

## Elsewhere and the blog
- **Elsewhere** lists LinkedIn and GitHub now. Later: a hand-kept list of posts (date, platform, one line, link) in a YAML file. No scraping, no embeds, no API keys.
- **Blog** follows POSSE: publish on the site first, then share the link on social channels. Provide an RSS feed. Posts are Markdown. Aman writes them.

## Repo and hosting
- The repo is public on GitHub Pages. It holds only what Aman would print on a poster: no planning notes or private lists.
- Before the first push, check the commit history and the working tree for anything that shouldn't be public, and tell Aman what you find.
- Deploy, DNS, domain purchase and push are Aman's actions. Prepare them and give exact steps.
- Keep `docs/DEVLOG.md`: date, what changed, decisions, open questions.

## Open items (Aman decides)
Display name, contact address, whether Blog shows in the nav before the first post, which publications to feature on Research.
