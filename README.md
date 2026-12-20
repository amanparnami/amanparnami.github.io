# Aman Parnami: personal site

A small personal website with About, Work, Research, Play and Blog pages.
It looks like a glass marble held to the light, drawn in pixels, in three
colour themes (Dawn, Noon and Night) that follow the visitor's clock.

Everything you write lives in plain text files in `src/content/`. You do not
need to touch any code to add a post, a project or a paper.

## 1. Set up on a Mac (once)

1. Install **Node.js 22.23 or newer**. The easiest way is the installer from
   [nodejs.org](https://nodejs.org) (choose the "LTS" version). To check,
   open Terminal and run `node -v`; it should say `v22.23` or higher.
2. Open Terminal in this folder (in Finder: right-click the folder,
   *New Terminal at Folder*).
3. Run:

   ```bash
   npm install
   ```

   This downloads the site's tools into a `node_modules` folder. It takes a
   minute and only needs doing once (and again if you move to a new computer).

## 2. Preview the site on your computer

```bash
npm run dev
```

Then open <http://localhost:4321> in your browser. Pages update as you save
files. Drafts show here, but never on the published site. Press `Ctrl` + `C`
in Terminal to stop.

To see a theme at any time of day, add `?theme=dawn`, `?theme=noon` or
`?theme=night` to the address, for example
<http://localhost:4321/blog/?theme=night>.

If you add a new folder in `src/content/`, stop the preview and start it again.

## 3. Add a blog post

1. Go to `src/content/blog/`.
2. Copy `_template.md` and rename the copy, using lowercase words joined by
   dashes, for example `my-first-post.md`. The file name becomes the address:
   `/blog/my-first-post/`.
3. Fill in the lines at the top between the `---` lines:

   ```yaml
   title: "My first post"
   date: 2026-12-20
   summary: "One sentence that makes someone want to read it."
   tags: [design, building]
   draft: true
   ```

4. Write the post below the second `---` in Markdown (`## Heading`,
   `*italic*`, `**bold**`, `[a link](https://example.com)`).
5. Optional: add a small picture for the card. Put it in
   `src/content/blog/images/` and add `thumbnail: ./images/my-picture.png`.
6. When it is ready to go live, change `draft: true` to `draft: false`.
   Your first published post also adds Blog to the menu and the RSS link to
   the footer, on its own.

If a line is missing or wrong, the preview shows an error that names the file
and says what to add.

## 4. Other things you can change

| What | Where |
|------|-------|
| Name, now line, stance, contact email | `src/content/site.yaml` |
| About: the rhyme, "One self", facet cards, career | `src/content/pages/about.md` |
| Work pieces | `src/content/work/` (copy `_template.md`) |
| Research text, education, patents, awards | `src/content/pages/research.md` |
| Research papers (when you add them) | `src/content/research/` (copy `_template.md`) |
| Play text | `src/content/pages/play.md` |
| Resume and Bio | `src/content/pages/resume.md` and `bio.md`. Hidden until you set `draft: false` |
| Elsewhere links (About icons and every footer) | `socials:` in `src/content/site.yaml` |
| Every small label and button word | `src/content/site.yaml` |
| Pixel art icons and scenes | `src/art/` (text grids: one character per pixel, see `src/art/README.md`) |

Facets (`agency`, `creativity`, `body`) go in a piece's `facets:` line, one to
three of them. They show as small labels with a pixel glyph.

Gaps waiting for your words are marked `TODO(content)` in comments, which
never show on the site.

## 5. Check before publishing

```bash
npm run check        # type and template check
npm run build        # builds the real site into dist/
npm run check:links  # builds twice and checks every internal link
```

## 6. Publishing

The site lives at https://amanparnami.github.io. GitHub publishes it from the
`master` branch, using the workflow in `.github/workflows/publish.yml`. The
workflow runs the checks from section 5 first. If one fails, the live site
stays as it was.

### The first time

Do these in order. Changing the setting before merging matters: without it,
GitHub would try to serve the source files and the live site would break.

1. Push the branch: `git push -u origin new-site`
2. Check that the old site has its release, **v1.0.0**, so it can be found
   again. The tag `v1.0.0` points at the last commit of the old site.
3. On GitHub, open the repository, then **Settings → Pages**. Under **Build
   and deployment**, set **Source** to **GitHub Actions**. The current site
   stays up until the next publish.
4. Open a pull request from `new-site` into `master`. Wait for the
   **Publish site / build** check to turn green.
5. Merge the pull request. This publishes the new site.
6. Open the **Actions** tab and wait for **Publish site** to finish, then
   visit the site.

### After that

1. Commit your change and push it to `master`:

   ```bash
   git switch master
   git pull
   git add -A
   git commit -m "Add a post about marbles"
   git push
   ```

2. The **Actions** tab shows progress. A red cross means a check failed; click
   it to read why.

To publish again without a change, open **Actions → Publish site → Run
workflow**.

### Version numbers

Releases follow semantic versioning, `vMAJOR.MINOR.PATCH`. For this site:

- **Major:** a redesign. The old site is `v1.0.0`; this one goes live as
  `v2.0.0`.
- **Minor:** a new page, section or feature, such as `v2.1.0`.
- **Patch:** a fix or small wording change, such as `v2.1.1`.

New posts and projects don't need a release of their own.

### Going back

- **Undo a later change:** on GitHub, open its pull request and click
  **Revert**, or run `git revert <commit>` and push. The earlier version is
  published again.
- **Look at the old site's files:** open the `v1.0.0` release.
- **Bring back the old site:** revert the first pull request, then set
  **Settings → Pages → Source** to **Deploy from a branch**, with `master` and
  `/ (root)`.
