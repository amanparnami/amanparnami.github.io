// Field rules shared by src/content.config.ts. Each one fails with a
// plain-English message that names the field and shows a correct example.
import { z } from 'astro/zod';

export const text = (field: string, example: string) =>
  z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? `"${field}" is missing. Add a line like: ${field}: ${example}`
          : `"${field}" must be text, like: ${field}: ${example}`,
    })
    .trim()
    .min(1, { error: `"${field}" is empty. Write something, like: ${field}: ${example}` });

// Text dates are turned into dates first, so a missing date and a
// misspelled one get different messages.
export const dateField = (field: string, example: string) =>
  z.preprocess(
    (value) => (typeof value === 'string' || typeof value === 'number' ? new Date(String(value)) : value),
    z.date({
      error: (issue) =>
        issue.input === undefined
          ? `"${field}" is missing. Add a line like: ${field}: ${example}`
          : `"${field}" is not a date. Write it as year-month-day or year-month, like: ${field}: ${example}`,
    }),
  );

export const date = dateField('date', '2026-12-14');

// strictObject rejects fields it does not know, so a typo such as "tittle"
// fails loudly instead of being silently ignored.
export const strict = <T extends z.ZodRawShape>(shape: T) =>
  z.strictObject(shape, {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? `Unknown field ${issue.keys.map((k) => `"${k}"`).join(', ')}. Check the spelling. ` +
          `Allowed fields: ${Object.keys(shape).join(', ')}`
        : undefined,
  });

export const list = (field: string, example: string) =>
  z.array(text(field, example), {
    error: (issue) =>
      issue.input === undefined
        ? `"${field}" is missing. Add a line like: ${field}: [${example}]`
        : `"${field}" must be a list in square brackets, like: ${field}: [${example}]`,
  });

export const tags = list('tags', 'design, research');

// The three facets from the stance. Each piece carries one to three.
export const facetNames = ['agency', 'creativity', 'body'] as const;
export type Facet = (typeof facetNames)[number];
export const facets = z
  .array(z.enum(facetNames, { error: 'Each facet must be agency, creativity or body, in lowercase' }), {
    error: '"facets" must be a list in square brackets, like: facets: [body, creativity]',
  })
  .min(1, { error: '"facets" needs at least one of agency, creativity, body' })
  .max(3, { error: '"facets" can hold at most the three: agency, creativity, body' });

export const draft = z.boolean({
  error: (issue) =>
    issue.input === undefined
      ? '"draft" is missing. Add: draft: false to publish, or draft: true to hide it'
      : '"draft" must be true or false, without quotes',
});

export const url = (field: string) =>
  z.url({ error: `"${field}" must be a full web address, like: ${field}: https://example.com` });

// A page on this site (starting with /) or a full web address.
export const link = (field: string, example = '/play/my-toy/') =>
  z.string().regex(/^(\/|https?:\/\/)/, {
    error: `"${field}" must start with / for something on this site, or https:// for anywhere else, like: ${field}: ${example}`,
  });

// Every label in site.yaml is required text; the value here is the example.
export const labels = <K extends string>(examples: Record<K, string>) =>
  Object.fromEntries(Object.entries<string>(examples).map(([key, ex]) => [key, text(key, `"${ex}"`)])) as Record<
    K,
    ReturnType<typeof text>
  >;
