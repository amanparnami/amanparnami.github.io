// Content rules. Every Markdown file is checked against these at build time,
// and a missing, misspelled or wrong field stops the build with a message
// that says which file and which field, and how to fix it. The field rules
// themselves live in src/lib/content-fields.ts.
import { defineCollection, reference, type SchemaContext } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { date, dateField, draft, facets, labels, link, list, strict, tags, text, url } from './lib/content-fields';

// Every entry needs a title, a one-sentence summary and a draft flag. Posts,
// papers and toys also need a date and tags; Work pieces give years instead.
const entryFields = {
  title: text('title', '"My first post"'),
  summary: text('summary', '"One sentence about it."'),
  draft,
};
const dated = { date, tags };

// Files starting with "_" (like _template.md) are skipped. `extra` adds the
// section's own fields; it is generic so pages see those fields' types.
const entries = <E extends z.ZodRawShape = {}>(folder: string, extra: (ctx: SchemaContext) => E = () => ({}) as E) =>
  defineCollection({
    loader: glob({ pattern: '**/[^_]*.md', base: `./src/content/${folder}` }),
    schema: (ctx) => strict({ ...entryFields, ...extra(ctx) }),
  });

export const collections = {
  // Pieces of work. The meta line under each reads "role · years · facets".
  // Without a date, pieces are ordered by the last year in `years`
  // ("to present" counts as newest).
  work: entries('work', ({ image }) => ({
    role: text('role', '"Head of Design"').optional(),
    years: text('years', '"2022 to 2025"').optional(),
    facets: facets.optional(),
    date: date.optional(),
    tags: tags.optional(),
    outcome: text('outcome', '"Four games shipped."').optional(),
    // Shown on the piece's card and page, for work made with others.
    credit: text('credit', '"Adapted from the write-ups by Sam Lee, lead designer."').optional(),
    creditLink: url('creditLink').optional(),
    thumbnail: image().optional(),
    link: url('link').optional(),
  })),

  // Papers, with the venue and authors; kind: note for informal writing.
  research: entries('research', ({ image }) => ({
    ...dated,
    facets: facets.optional(),
    venue: text('venue', '"CHI 2026"'),
    authors: list('authors', 'Aman Parnami, Ada Lovelace'),
    kind: z.enum(['paper', 'note'], { error: '"kind" must be paper or note' }).default('paper'),
    thumbnail: image().optional(),
    pdf: link('pdf', 'https://example.com/paper.pdf').optional(),
    doi: url('doi').optional(),
    video: url('video').optional(),
    slides: link('slides', 'https://example.com/slides').optional(),
  })),

  // Toys: every one has a demo to try; embed shows it right on the page.
  play: entries('play', ({ image }) => ({
    ...dated,
    facets: facets.optional(),
    demo: link('demo'),
    embed: link('embed').optional(),
    thumbnail: image().optional(),
  })),

  blog: entries('blog', ({ image }) => ({ ...dated, thumbnail: image().optional() })),

  // Roles for the Work page and the resume, newest first.
  experience: defineCollection({
    loader: glob({ pattern: '**/[^_]*.md', base: './src/content/experience' }),
    schema: strict({
      role: text('role', '"Head of design"'),
      organisation: text('organisation', '"Acme"'),
      start: dateField('start', '2022-03'),
      end: dateField('end', '2024-06').optional(), // leave out while it is your current role
      summary: text('summary', '"One line on what you did there."'),
      location: text('location', '"London"').optional(),
      draft,
    }),
  }),

  // About, the intro of each section, the resume and the bio page.
  pages: defineCollection({
    loader: glob({ pattern: '**/[^_]*.md', base: './src/content/pages' }),
    schema: ({ image }) =>
      strict({
        title: text('title', '"Work"'),
        nav: text('nav', 'Work').optional(),
        summary: text('summary', '"One sentence about this page."').optional(),
        // Resume and Bio stay out of the published site while this is true.
        draft: draft.optional(),
        facets: facets.optional(),
        // About only: the three facet cards and the short career list.
        facetCards: z
          .array(strict({ facet: facets.element, text: text('text', '"Technology that leaves people in charge."') }))
          .optional(),
        career: list('career', '"Founder, Ohilo Games, 2022 to 2025"').optional(),
        featured: reference('work').optional(),
        scene: text('scene', '"What the animation shows, for screen readers."').optional(),
        pdf: link('pdf', '/files/resume.pdf').optional(),
        photo: image().optional(),
        photoAlt: text('photoAlt', '"Aman smiling, in front of a whiteboard."').optional(),
        photoCredit: text('photoCredit', '"Photo by Sam Lee"').optional(),
        shortBio: text('shortBio', '"Aman is a design and product leader who likes to build."').optional(),
      }),
  }),

  // The "Now" section on About: what Aman is reading, listening to and
  // building. Every block is optional, so leaving one out hides it.
  now: defineCollection({
    loader: glob({ pattern: 'now.md', base: './src/content/now' }),
    schema: ({ image }) =>
      strict({
        title: text('title', '"Now"'),
        updated: dateField('updated', '2026-12-16'),
        reading: strict({
          title: text('title', '"Walden"'),
          author: text('author', '"Henry David Thoreau"'),
          cover: image().optional(),
          excerpt: text('excerpt', '"A sentence or two you liked."').optional(),
          link: url('link').optional(),
        }).optional(),
        listening: strict({
          title: text('title', '"Album or playlist name"'),
          artist: text('artist', '"Artist name"'),
          link: z.url({ error: '"link" must be the Spotify address, like: link: https://open.spotify.com/album/...' }),
        }).optional(),
        building: strict({
          title: text('title', '"What you are building"'),
          summary: text('summary', '"One sentence about it."'),
          link: link('link', '/play/pixel-marbles/').optional(),
        }).optional(),
      }),
  }),

  // Site-wide words: name, description, footer, and every small label.
  site: defineCollection({
    loader: file('./src/content/site.yaml'),
    schema: strict({
      id: z.string(),
      ...labels({
        name: 'Aman Parnami',
        nowLine: 'Designer, HCI researcher and educator.',
        stance: 'I design technology that strengthens our agency.',
        emptyList: 'Nothing here yet.',
        backLink: 'Back to',
        featuredLabel: 'Start here',
        taggedLabel: 'Tagged',
        allTagsLabel: 'All tags',
        newerLabel: 'Newer',
        olderLabel: 'Older',
        feedLabel: 'RSS feed',
        postCountOne: '1 post',
        postCountMany: '{count} posts',
        readingLabel: 'Reading',
        listeningLabel: 'Listening to',
        buildingLabel: 'Building',
        updatedLabel: 'Updated',
        spotifyLabel: 'Open in Spotify',
        replayLabel: 'Replay',
        flickLabel: 'Flick the marble',
        flickHint: 'or drag it and let go',
        experienceLabel: 'Experience',
        projectsLabel: 'Roles and ventures',
        outcomeLabel: 'Outcome',
        presentLabel: 'Present',
        noteLabel: 'Note',
        tryLabel: 'Try it',
        playHereLabel: 'Play here',
        pdfLabel: 'PDF',
        doiLabel: 'DOI',
        videoLabel: 'Video',
        slidesLabel: 'Slides',
        downloadPdfLabel: 'Download PDF',
        copyLabel: 'Copy',
        copiedLabel: 'Copied',
        shortBioLabel: 'Short bio',
        longBioLabel: 'Long bio',
        downloadPhotoLabel: 'Download photo',
        breadcrumbLabel: 'Breadcrumb',
        currentRoleLabel: 'Now',
        rolesLabel: 'Roles I have played',
        fullResumeLabel: 'Full resume',
        readingTime: '{minutes} min read',
        socialLabel: 'Elsewhere',
        themeLabel: 'Theme',
        facetsLabel: 'Facets',
        careerLabel: 'Career',
        enlargeLabel: 'Enlarge image {n} of {total}',
        actualSizeLabel: 'Actual size',
        fitSizeLabel: 'Fit to screen',
        previousLabel: 'Previous',
        nextLabel: 'Next',
        closeLabel: 'Close',
      }),
      // Optional extra words after the copyright line in the footer.
      footer: text('footer', '"Built with Astro."').optional(),
      // The contact address, shown as a plain mailto: link wherever contact
      // appears. Leave it out to show no address at all.
      email: z.email({ error: '"email" must be an email address, like: email: hello@example.com' }).optional(),
      // Profile links on About. Add or remove lines freely; `icon` names a
      // file in src/art/ (github, linkedin, twitter, instagram, ...).
      socials: z
        .array(z.strictObject({ name: z.string(), url: url('url'), icon: z.string() }))
        .default([]),
    }),
  }),
};
