# Personal website: standing rules

A static personal site with About, Work, Research, Play and Blog.
It should feel like holding a glass marble to the light, drawn in pixels:
playful and calm, with the content always easy to read.

## Stack
- Astro (latest stable), static output, deployed to GitHub Pages with GitHub Actions
- Plain CSS with custom properties, and small vanilla TypeScript or JavaScript
- No UI framework, CSS framework or new dependency without asking me first
- Use the current content collections API (`src/content.config.ts` with loaders).
  Check the official docs instead of relying on memory.

## Commands
Node 22.23+ (developed on Node 26). Astro 7 uses Sätteri for Markdown:
Markdown plugins go in `markdown.processor: satteri({ hastPlugins })`, not
`rehypePlugins`.
- Install: `npm install` (clean: `npm ci`)
- Dev server with drafts: `npm run dev` (http://localhost:4321)
- Production build: `npm run build` (output in `dist/`)
- Preview the production build: `npm run preview`
- Type and template check: `npm run check`
- Link check: `npm run check:links` (builds at "/" and at "/base-test/", checks every internal link)
- After adding a new content folder or changing `src/content.config.ts`, restart `npm run dev`
- Test a theme: add `?theme=dawn`, `?theme=noon` or `?theme=night` to any URL

## Structure
- Content: Markdown only, in `src/content/`. No page copy hard-coded in components.
- Styles: `src/styles/`. All colours and spacing are tokens in one file.
- Behaviour: `src/scripts/`
- Layout and markup: `src/pages/`, `src/layouts/`, `src/components/`
- Pixel art: `src/art/`, one small file per icon, editable by hand

## Conventions
- File names, folders and CSS classes: kebab-case
- Astro components: PascalCase. Variables and functions: camelCase.
- Aim for under 200 lines per file. Split by responsibility when longer.
- Comments explain why, in plain English. Do not narrate obvious code.
- Internal links and assets must respect Astro's `base` path, so they work
  both locally and on GitHub Pages.

## Quality bar
- Works from 360px to 1440px wide with no horizontal scroll
- Text contrast meets WCAG AA in all three themes. The glint colour is for
  decoration only, never for text or for the only sign of a link or focus.
- Keyboard navigable with visible focus
- Animations are subtle and stop under `prefers-reduced-motion`
- Readable font for body text. Pixel font only for headings and labels.

## Way of working
- Plan before changing several files. Work in small milestones.
- After each milestone, run the build, look at the result, report what you
  checked and what you could not check, then wait for my review.
- Commit after each approved milestone. Ask before pushing.
