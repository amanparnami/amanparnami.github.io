// Markdown authors write links like "/work/foo/". This prefixes them with the
// site's base path at build time, so content never needs to know about it.
// It is a plugin for Sätteri, Astro 7's default Markdown processor.
type Element = { tagName: string; properties?: Record<string, unknown> };
type Raw = { type: 'raw'; value: string };
type Context = {
  setProperty(node: Element, key: string, value: unknown): void;
  setField(node: Raw, key: 'value', value: string): void;
};

const linkAttrs: Record<string, string> = { a: 'href', img: 'src', source: 'src', video: 'src' };

export function baseLinksPlugin(base: string) {
  const prefix = base.replace(/\/$/, '');
  const needsPrefix = (value: unknown): value is string =>
    typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') && !value.startsWith(`${prefix}/`);

  return {
    name: 'base-links',
    // Links written in Markdown syntax.
    element: {
      filter: Object.keys(linkAttrs),
      visit(node: Element, ctx: Context) {
        const attr = linkAttrs[node.tagName]!;
        const value = node.properties?.[attr];
        if (prefix && needsPrefix(value)) ctx.setProperty(node, attr, `${prefix}${value}`);
      },
    },
    // HTML written inside Markdown (such as a <video>) arrives as raw text,
    // so its src, href and poster attributes are rewritten here.
    raw(node: Raw, ctx: Context) {
      if (!prefix) return;
      const value = node.value.replace(/\b(src|href|poster)="([^"]*)"/g, (match, attr, url) =>
        needsPrefix(url) ? `${attr}="${prefix}${url}"` : match,
      );
      if (value !== node.value) ctx.setField(node, 'value', value);
    },
  };
}
