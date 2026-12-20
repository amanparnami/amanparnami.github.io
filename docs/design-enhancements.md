---
tags: [website, design]
created: 2026-12-18
status: v1
---

# Design enhancements (additive)

Public-safe. These notes **add to** the existing concept. Where the concept has a choice (pages, pixel-art style, fonts, palette), keep it. Where a note would change a choice, list it as a question for Aman and leave the choice as it is.

## 1. What 18 portfolio sites showed
Aman collected the sites. We opened each at 1440 × 900 and read the fonts, colours, animation and cursor from the live pages. Patterns across the ones he liked:
- **A warm paper background rather than pure white.** (Pek, Chan, Yap, Kotadia, Sinjary; his own earlier site used #F9F6F0.)
- **Three type voices:** a serif or characterful display, a plain sans for reading, a mono for small labels.
- **One accent colour, used sparingly.** Orange on three of them.
- **Pixel and dot textures** on five (Malota, Kruszakin, Luft, Kotadia, Pek). The pixel-art direction fits this.
- **A fixed set of facts per project:** Luft's Product / Year / Team, Yap's three stats, Chan's mono meta line, Maretto's Starting point / Actions / Outcomes, Salam's summary, role and proof.
- **Captioned visuals instead of long explanation.**
- **Left-side or sticky section navigation** (Kotadia, Yap) that shows where you are.

## 2. Things to avoid (found only by looking)
- **A hidden or replaced system cursor.** Five of the sites do it, four of them liked. Aman's rule: no.
- **Links that look like text.** Underline links in body text. One site set links one shade from the body text with no underline.
- **Navigation behind a hamburger on desktop.**
- **Interruptions on load:** consent banners, surveys, intro animations.
- **Body text at 12px.**
- **Sound, and many things moving at once.** Neither site had reduced-motion rules.
- **Novel navigation without a visible focus ring or a clear keyboard path.**

## 3. Usability checks (Krug, *Don't Make Me Think*)
1. Self-evident, not clever. Plain labels. No mystery navigation.
2. Design for scanning: clear hierarchy, clearly separated areas, little noise.
3. Obvious what's clickable.
4. Use conventions: name top left links home, nav in the usual place, contact reachable in one click.
5. Every click is an easy, unambiguous choice.
6. Cut half the words, then half of what's left. No welcome text, no instructions.
7. **Trunk test** on every page: a visitor can tell whose site it is, which page they are on, what the sections are, and where they can go.
8. Don't spend the visitor's goodwill: no pop-ups, banners or forced steps.
9. Nothing hides behind hover. Touch targets are large.

Beyond Krug: the system cursor stays, every control works by keyboard with a visible focus ring, pages zoom freely, and motion stops under reduced-motion settings.

## 4. Page patterns to use
- **Meta line** under each piece, in the mono voice: `role · years · facets`.
- **Three-part summary** of a piece: what it was, his role, the proof.
- **Case-study frame:** Starting point, Actions, Outcomes, a few lines each.
- **Captions** on every visual, written for people who can't see it as well as people who can.
- **Facet labels:** each facet has a small pixel glyph so it is told by shape, not colour alone. Placeholder glyphs are fine until Aman draws his own.

## 5. Pixel art and animation (enhancing the existing style)
- **Grid.** Draw and place art on an 8px base grid, with art made at a small native size and scaled by whole numbers only (×2, ×3, ×4). This keeps the pixels square and lets Aman's later art drop in without a redesign.
- **Rendering.** For raster pixel art set `image-rendering: pixelated`, which scales by nearest neighbour to an integer multiple. MDN lists it as widely available since January 2020. For SVG pixel art use `shape-rendering: crispEdges`. It has no effect on an image that isn't scaled, so test at 100%, at browser zoom, and on high-density screens. (Source: MDN, `image-rendering`.)
- **Animation.** Prefer sprite sheets or SVG steps driven by CSS `steps()`, 2 to 6 frames, at a slow, stepped pace. No smooth tweens on pixel art.
- **Budget.** At most one animated pixel element in view at a time. No ambient background animation. No sound. No animation on first load.
- **Stop rules.**
  - Under `prefers-reduced-motion: reduce`, show a still frame.
  - Pause when the element is off screen or the tab is hidden.
  - WCAG 2.2 SC 2.2.2 (Level A): moving content that starts automatically, lasts more than five seconds and sits beside other content needs a way to pause, stop or hide it. Either keep loops to five seconds or less, or start them on hover, focus or tap, or provide a pause button. (Source: W3C, Understanding SC 2.2.2.)
- **Accessibility.** Decorative pixels get empty alt text. Meaningful ones get real alt text. Never put readable text inside an image.
- **Files.** Keep source art in one folder, such as `assets/pixel/`, named by subject, with the native size in the name or metadata. Keep Aman's originals unedited.
- **Favicon and mark.** One small pixel mark on the same grid, shown beside the name and as the favicon. A monogram or a small figure in motion is Aman's choice. Replace the placeholder when his art arrives.

## 6. Type (enhancing, not replacing)
Aman has chosen his fonts. Keep them. Check, and report:
- Each font has a role: display, body, labels. Name the role of each.
- Self-hosted, with a licence that allows it. Preload only what the first screen needs. At most two weights per family. `font-display: swap`.
- Body text at 16px or larger, line length about 60 to 75 characters, line height 1.5 or more.
- If a **pixel font** is in use, keep it to the name and large headings (about 24px and up). Don't use it for body text, labels or long strings. The real text stays text.

## 7. Colour (only if the concept has no palette yet)
Check every text and background pair against WCAG AA (4.5 : 1 for body text). The tokens below are one validated set. Use them only as a fallback.

| Role | Light | Ratio | Dark | Ratio |
|---|---|---|---|---|
| Background | `#F6F2EA` | | `#171614` | |
| Text | `#1F1D1A` | 15.1 : 1 | `#ECE6DA` | 14.6 : 1 |
| Secondary text | `#5E5850` | 6.3 : 1 | `#A39C90` | 6.6 : 1 |
| Links and accent | `#B83A20` | 5.1 : 1 | `#F0714F` | 6.2 : 1 |

An orange `#D9482B` is 3.8 : 1 on the light background, so use it for large shapes and pixels only, never for text or links.

## 8. Motion and loading
- Hover and focus: thicken the underline, nothing more.
- A theme switch, if any, fades.
- No loading screen and no intro animation. The first view appears at once.
- Report numbers, don't guess: Lighthouse Performance and Accessibility on a mobile profile. Proposed targets: Performance 90 or more, Accessibility 100.
