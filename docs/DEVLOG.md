# Dev log

Newest first. Each entry: what changed, decisions, open questions, and
evidence for the acceptance checklist.

## 2026-12-20 · branch and release on GitHub

- The `new-site` branch is on GitHub. Pushing to it publishes nothing.
- The old site is released as v1.0.0.
- Still to do before going live: content updates, the Pages setting, the pull
  request and the merge.

## 2026-12-20 · publishing workflow

### What changed
- `.github/workflows/publish.yml`: a pull request into `master` runs the type
  check, the build and the link check. A push or merge to `master` runs the
  same checks, then publishes to GitHub Pages. A failed check leaves the live
  site as it was.
- README section 6: first-time steps, publishing a change, and going back.

### Decisions
- Only GitHub's own actions, at their current major versions. Node 26.
- Set the Pages source to GitHub Actions before merging, or the live site
  would break.
- The new site is not live yet: content updates come first. Before the merge,
  the old site on `master` gets a release so it can be found again.
- Releases use semantic versioning: the old site is v1.0.0, the new one goes
  live as v2.0.0.

### Checks
The workflow's commands pass in a clean copy on Node 26. A broken link and a
wrong facet each stop it. Linux packages for every native dependency install
from the lockfile. Not checked: a real run on GitHub, which needs a push.

## 2026-12-20 · review round 3

### What changed
- Captioned images on entry pages open large (`ImageViewer.astro`,
  `image-viewer.ts`): a native dialog with the caption, Previous and Next
  within a gallery, Actual size for detailed sheets, and Close. A plus in
  each image's corner shows that it opens. Without JavaScript the images
  stay as they were. No new dependency.

- Ohilo: each game now links to its video; Core Trials also to the creator
  playthroughs and Move Match 3D to its web version. Added to the seed too.

### Decisions
- Videos are plain links, not embedded players, so no YouTube code loads.
- The App Store and Google Play pages return "not found", so they are left out.

### Checks
Type check 0 errors; 255 links at `/` and `/base-test/`, 0 broken. Viewer
tried at 360 px (Night), 1280 px (Dawn) and 1440 px (Noon): opens by click
and Enter, arrow keys move, Escape and the empty space close it, focus
returns to the image, no horizontal page scroll.

## 2026-12-18 · review round 2

### What changed
- About: the featured Ohilo card no longer shows the credit. Credit now
  appears on the Ohilo page only, beside the notes it credits.
- Stance is final; its placeholder note is gone.
- Ohilo: the Proof line names the Tokyo Game Show 2025 Selected Indie 80
  nomination and the India GDC Game Awards 2025 nomination (PC/Console Game
  of the Year). Core Trials gains a business-model bullet. The third lesson
  gives the mobile version's Google Play figures.
- GeoServe: two bullets, the AI-first workflow pilot and the five-week
  flagship redesign.
- Research: Weave Lab is described as the group that pioneered technical HCI
  research in India.

### Decisions
- Credit rule reworded in the brief, the seed and the checklist: Ohilo's lead
  game designer is credited on Ohilo's own page; summary cards that link
  there don't repeat it.

### Checks
Type check 0 errors; links 255 checked at `/` and `/base-test/`, 0 broken;
every seed sentence found in the content; no unapproved claims found; no
horizontal scroll on About; GeoServe page viewed at 360 px in Night.

## 2026-12-18 · review round 1

### What changed
- Meta line and facet labels are back in the pixel font, like the other
  labels. The mono voice is removed.
- Work: the list heading is now "Roles and ventures", because each card covers
  a whole role, not a single project. Cards no longer show the Ohilo credit;
  it stays on the Ohilo page, next to the notes it credits. Card text has the
  same padding on every side.
- Style tile: the hero marble plays once (4.5 s), rests on its last frame, and
  has Replay, like the section scenes. It scales by whole numbers too.
- Replay is one shared component (`ReplayButton.astro`).
- Seed re-read: every approved line is already on the site, and nothing
  unapproved is.

### Decisions
- Pixel font on all labels (nav, buttons, tags, meta lines, facets).
- Scenes scale by whole numbers with no x4 cap.
- Hover lift stays on cards and social icons.
- Scenes keep playing once on load.
- No contact details on the site; they will be in the resume.

### Checks
Type check 0 errors; links 255 checked at `/` and `/base-test/`, 0 broken;
no horizontal scroll at 360 and 1440 px; all pixel art at whole-number
scale; style-tile marble at rest under reduced motion (headless Chrome).

## 2026-12-18 · v0 content and structure

### What changed
- **Content.** Every page now holds only approved content from
  `docs/content-seed.md`. About: name, now line, stance, the rhyme, "One
  self", three facet cards, career list, Elsewhere links. Work: GeoServe,
  Ohilo Games (case-study frame, four games, 24 captioned images, lessons,
  status, credit) and Tweek Labs. Research: Weave Lab, Google Scholar,
  education, patents, awards. Play: intro and "What I do". Gaps are
  `TODO(content)` comments only.
- **Sample content deleted.** Sample projects, roles, papers, toys, posts,
  the Now section, the resume PDF and the bio photo.
- **Facets and meta line.** Work, Research and Play pieces can carry
  `facets` (agency, creativity, body), shown as a pixel glyph and the word.
  Work pieces show a meta line, `role · years · facets`, in the mono voice
  (the system monospace; nothing downloads).
- **Captions.** A Markdown image with a title becomes a figure with a visible
  caption. Alt is empty when the caption says what the image shows, so
  nothing is read twice. Images on consecutive lines form a gallery.
  Markdown images get several sizes (`image.layout: 'constrained'`).
- **Credit.** Work pieces have `credit` and `creditLink`, shown on the card
  and the page. Ohilo's credit names Ezaz Shaikh, its lead game designer.
- **Hidden until written.** Resume and Bio are `draft: true` and are not
  built for production: not in the nav, footer, sitemap or feed.
- **Blog.** Page, feed and post template exist. Blog joins the nav, the
  footer's feed link and the sitemap on its own once the first post has
  `draft: false`. No manual nav edit is needed with that post.
- **Contact.** No address shown. Set `email` in `site.yaml` and it appears as
  a plain `mailto:` link in every footer. Until then the footer's LinkedIn
  and GitHub links are the way to reach Aman, one click from every page.
- **Head tags.** One setting for the site address (`site` in
  `astro.config.mjs`, default `https://amanparnami.github.io`). Canonical
  link, Open Graph tags, `sitemap.xml` and `robots.txt` read it. The 404 page
  is noindex.
- **Pixel art scales by whole numbers only.** Icons snap to x1 to x4 of their
  16px grid; scenes snap to the largest whole multiple that fits (CSS
  `round()`); the Play marble is 40px (x4).
- **Scenes.** Still play once on load, under five seconds, then rest. Under
  reduced motion the still final picture shows and Replay stays available;
  Replay then plays the scene once, because the visitor asked.
- **Theme switcher.** A visible word, "Theme", before the icons. The group's
  accessible name is the same word.

### Decisions
- Meta line in the mono voice, not the pixel font.
- Research scene keeps its words (HCI, CHI, UIST, TEI, HRI).
- Scenes keep autoplaying once (see the checklist note below).
- Lighthouse runs through `npx`, not added to `package.json`.

### Open questions
- Display name, stance wording, contact address.
- Style tile's looping marble and the hover lifts: report given, no change yet.
- Pixel font on small labels (nav, buttons, tags, small headings) versus
  "pixel fonts only on the name and large headings".
- Facet cards could link to evidence (for example Body to Ohilo Games).
- Ohilo page Performance is 86, under the proposed 90.

### Checklist evidence
| Item | Result |
|---|---|
| Claims only from the seed | Source and built site searched for sample words and old titles: none left outside the style tile's own sample card |
| Rhyme verbatim | `diff` against the seed: identical |
| Credit wherever Ohilo appears (rule later reworded to Ohilo's own page) | Work card, About featured card, Ohilo page |
| Images: caption, alt, size | 24 figures, 24 captions, all `alt=""`, all with width and height, no title attribute |
| "Not approved" items | `ct-reddit.webp` not copied |
| Outbound links | 200: 80.lv, Steam, Google Scholar, GitHub, ezazshaikh.vercel.app. LinkedIn answers 404 to automated checks; needs a manual click |
| Internal links | `npm run check:links`: 158 checked at `/` and at `/base-test/`, 0 broken |
| Nav | About, Work, Research, Play; current page underlined; name links home |
| Contact one click away | Footer on every page: LinkedIn, GitHub |
| System cursor | Untouched |
| Keyboard | Skip link first; theme radios and cards show a 3px focus ring |
| Contrast (Dawn / Noon / Night) | Ink on paper 12.4 / 12.7 / 15.7; muted text and mono meta line 6.5 / 6.7 / 9.8; muted on card tint 5.8 / 6.0 / 8.6; paper on ink 12.4 / 12.7 / 15.7; UI edges 3.8 / 3.9 / 6.2 |
| No horizontal scroll | 13 pages at 360, 768 and 1440 px: 0 px overflow |
| Body text | 17 to 19 px, line height 1.6, measure 66ch |
| Reduced motion | Headless Chrome with forced reduced motion at 0.5 s shows the final still frame and Replay; without it, the scene is mid-play |
| Whole-number pixel scaling | Every pixel-art SVG on 13 pages at 3 widths: scale is a whole number (x1 to x7) |
| No autoplay | **Not met by choice**: scenes play once on load, under five seconds (longest 4.9 s), one iteration |
| Lighthouse, mobile, simulated throttling | Home: Performance 97, Accessibility 100. Ohilo Games: Performance 86, Accessibility 100 (was 83 before responsive images) |
| Third parties | None: no scripts, trackers, CDN fonts or banners |
| RSS and post template | Feed and sitemap are well-formed XML. A draft test post rendered in preview, stayed out of the build and the feed, then was deleted |
| Base URL | One setting; canonical, `og:url`, sitemap, robots and feed use it |

Not checked yet: a real screen reader, a printed page, 200% zoom on a real
browser (360 px stands in for it), a touch drag on the Play marble, the
LinkedIn link by hand, the W3C feed validator (needs the live site).

Command used for Lighthouse, once per page, against `npx astro preview`:
`npx --yes lighthouse@12 <url> --only-categories=performance,accessibility --chrome-flags="--headless=new" --output=json`
