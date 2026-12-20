// Turns hand-drawn text grids from src/art/ into SVG path data.
// One character per pixel; see src/art/README.md for the legend.

export const palette = {
  '#': 'var(--ink)',
  '+': 'var(--pixel-mid)',
  'o': 'var(--paper)',
  '*': 'var(--glint)',
  '~': 'var(--glint-soft)',
} as const;

export type PixelChar = keyof typeof palette;
export type Frame = string[];

const empty = '.';

// Parses a file into frames (separated by blank lines) and checks every row,
// so a typo fails the build with the file, line and column instead of
// silently drawing a broken icon. Icons pass a fixed square size; scene
// sprites pass nothing and take their size from their own first line.
export function parseArt(source: string, file: string, size?: number): Frame[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const frames: Frame[] = [];
  let current: Frame = [];

  lines.forEach((raw, index) => {
    const line = raw.trimEnd();
    const where = `Pixel art "${file}", line ${index + 1}`;
    if (line === '') {
      if (current.length) frames.push(current);
      current = [];
      return;
    }
    const width = size ?? frames[0]?.[0]?.length ?? current[0]?.length ?? line.length;
    if (line.length !== width) {
      throw new Error(`${where}: expected ${width} characters, found ${line.length}.`);
    }
    [...line].forEach((ch, col) => {
      if (ch !== empty && !(ch in palette)) {
        throw new Error(
          `${where}, column ${col + 1}: unknown character "${ch}". ` +
            `Use one of: . ${Object.keys(palette).join(' ')}`,
        );
      }
    });
    current.push(line);
  });
  if (current.length) frames.push(current);

  const height = size ?? frames[0]?.length;
  frames.forEach((frame, i) => {
    if (frame.length !== height) {
      throw new Error(
        `Pixel art "${file}", frame ${i + 1}: expected ${height} rows, found ${frame.length}.`,
      );
    }
  });
  if (!frames.length) throw new Error(`Pixel art "${file}" is empty.`);
  return frames;
}

// Merges each horizontal run of same-coloured pixels into one rectangle and
// groups them by colour: a few <path> elements instead of hundreds of <rect>s.
export function framePaths(frame: Frame): { fill: string; d: string }[] {
  const byChar = new Map<string, string[]>();
  frame.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x]!;
      let end = x + 1;
      while (end < row.length && row[end] === ch) end++;
      if (ch !== empty) {
        const parts = byChar.get(ch) ?? [];
        parts.push(`M${x} ${y}h${end - x}v1h${x - end}z`);
        byChar.set(ch, parts);
      }
      x = end;
    }
  });
  // Draw in palette order so outlines are consistent between icons.
  return (Object.keys(palette) as PixelChar[])
    .filter((ch) => byChar.has(ch))
    .map((ch) => ({ fill: palette[ch], d: byChar.get(ch)!.join('') }));
}

const sources = import.meta.glob(['../art/*.txt', '../art/scenes/**/*.txt'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

// `name` is a file in src/art/ without ".txt", such as "work" or
// "scenes/work/marble". Leave out `size` to accept any width and height.
export function loadArt(name: string, size?: number): Frame[] {
  const key = `../art/${name}.txt`;
  const source = sources[key];
  if (source === undefined) {
    const known = Object.keys(sources).map((k) => k.replace('../art/', '').replace(/\.txt$/, ''));
    throw new Error(`No pixel art named "${name}". Available: ${known.join(', ')}.`);
  }
  return parseArt(source, `${name}.txt`, size);
}
