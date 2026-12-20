// Lets Markdown embed a YouTube video with one line:
//   ::youtube[Title of the video]{url="https://www.youtube.com/watch?v=VIDEO_ID"}
// It becomes YouTube's privacy-enhanced player (youtube-nocookie.com) inside
// a captioned figure. A bad or missing link stops the build with a message.
type Text = { type: string; value?: string; children?: Text[] };
type Directive = { name: string; attributes?: Record<string, string | null | undefined> | null; children: Text[] };
type Context = {
  fileURL?: URL;
  replaceNode(node: Directive, newNode: { type: 'html'; value: string }): void;
};

const textOf = (nodes: Text[]): string => nodes.map((n) => n.value ?? textOf(n.children ?? [])).join('');

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Accepts every common form of YouTube link, or a bare video id.
function parseVideo(input: string) {
  const idPattern = /^[\w-]{11}$/;
  if (idPattern.test(input)) return { id: input, start: 0 };
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, '');
  let id: string | null = null;
  if (host === 'youtu.be') id = url.pathname.slice(1);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]{11})/)?.[1] ?? null;
  }
  if (!id || !idPattern.test(id)) return null;
  const start = Number.parseInt((url.searchParams.get('t') ?? url.searchParams.get('start') ?? '0').replace(/s$/, ''), 10);
  return { id, start: Number.isFinite(start) ? start : 0 };
}

export const youtubePlugin = {
  name: 'youtube-embed',
  leafDirective(node: Directive, ctx: Context) {
    if (node.name !== 'youtube') return;
    const where = ctx.fileURL ? ctx.fileURL.pathname.split('/src/').pop() : 'a Markdown file';
    const title = textOf(node.children).trim();
    const link = node.attributes?.url ?? node.attributes?.id ?? '';
    const video = parseVideo(link);
    if (!title) {
      throw new Error(`YouTube embed in ${where} needs a title in square brackets: ::youtube[My demo]{url="..."}`);
    }
    if (!video) {
      throw new Error(
        `YouTube embed "${title}" in ${where} has a link I can't read: "${link}". ` +
          'Paste the full address from YouTube, like url="https://www.youtube.com/watch?v=VIDEO_ID"',
      );
    }
    const start = video.start ? `?start=${video.start}` : '';
    const safeTitle = escapeHtml(title);
    ctx.replaceNode(node, {
      type: 'html',
      value:
        `<figure class="video-embed">` +
        `<iframe src="https://www.youtube-nocookie.com/embed/${video.id}${start}" title="${safeTitle}" ` +
        `loading="lazy" referrerpolicy="strict-origin-when-cross-origin" ` +
        `allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>` +
        `<figcaption><a href="https://www.youtube.com/watch?v=${video.id}">${safeTitle}</a></figcaption>` +
        `</figure>`,
    });
  },
};
