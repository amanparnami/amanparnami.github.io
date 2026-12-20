// Turns Markdown images with a title into captioned figures:
//   ![](./images/boss.webp "A boss fight played with the webcam")
// becomes a figure whose visible caption is the title. The alt text stays
// what the author wrote: empty when the caption already says what the image
// shows, so a screen reader never reads the same words twice. The title
// attribute is dropped for the same reason.
// Images written on consecutive lines (one paragraph) become a gallery.
// It is a hast plugin for Sätteri, Astro 7's Markdown processor.
type Node = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};
type Context = { replaceNode(node: Node, newNode: Node): void };

const isBlank = (n: Node) => n.type === 'text' && !n.value?.trim();
const isBreak = (n: Node) => n.type === 'element' && n.tagName === 'br';
const isImage = (n: Node) => n.type === 'element' && n.tagName === 'img';

function figure(img: Node): Node {
  const { title, ...properties } = img.properties ?? {};
  return {
    type: 'element',
    tagName: 'figure',
    properties: {},
    children: [
      { ...img, properties },
      { type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: String(title) }] },
    ],
  };
}

export const figurePlugin = {
  name: 'captioned-figures',
  element: {
    filter: ['p'],
    visit(node: Node, ctx: Context) {
      const parts = (node.children ?? []).filter((n) => !isBlank(n) && !isBreak(n));
      if (parts.length === 0 || !parts.every(isImage)) return;
      if (!parts.every((img) => typeof img.properties?.title === 'string' && img.properties.title)) return;
      const figures = parts.map(figure);
      ctx.replaceNode(
        node,
        figures.length === 1
          ? figures[0]!
          : { type: 'element', tagName: 'div', properties: { className: ['gallery'] }, children: figures },
      );
    },
  },
};
