// Words for scenes, set in the 3x5 alphabet in src/art/font-3x5.txt, plus
// "shuffle" frames between words: the old word's pixels scatter and a few
// stray glints flicker before the new word settles.
import fontSource from '../art/font-3x5.txt?raw';
import type { Frame } from './pixel-grid';

const glyphs = new Map<string, string[]>();
{
  const lines = fontSource.split('\n').filter((l) => !l.startsWith('#') || /^[#.]{3}$/.test(l));
  for (let i = 0; i < lines.length; i++) {
    const name = lines[i]!.trim();
    if (/^[A-Z]$/.test(name)) glyphs.set(name, lines.slice(i + 1, i + 6));
  }
}

const height = 5;

// A word centred in a box `width` pixels wide, one pixel between letters.
function setWord(word: string, width: number): string[] {
  const rows = Array.from({ length: height }, () => '');
  [...word.toUpperCase()].forEach((ch, i) => {
    const glyph = glyphs.get(ch);
    if (!glyph) throw new Error(`font-3x5.txt has no letter "${ch}" (in "${word}").`);
    rows.forEach((_, r) => (rows[r] += (i ? '.' : '') + glyph[r]));
  });
  const used = rows[0]!.length;
  if (used > width) throw new Error(`"${word}" is ${used} pixels wide; the space is ${width}.`);
  const left = Math.floor((width - used) / 2);
  return rows.map((row) => '.'.repeat(left) + row + '.'.repeat(width - used - left));
}

// Same pseudo-random sequence on every build, so the shuffle never changes.
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Frames: word, two shuffle frames, next word, and so on. `wordAt[i]` is the
// frame index of word i, for the timeline.
export function wordFrames(words: string[], width: number): { frames: Frame[]; wordAt: number[] } {
  const set = words.map((w) => setWord(w, width));
  const rand = random(7);
  const frames: Frame[] = [];
  const wordAt: number[] = [];
  set.forEach((word, w) => {
    const before = set[w - 1];
    if (before) {
      // First the two words mixed at random, then mostly the new word.
      for (const keep of [0.5, 0.8]) {
        frames.push(
          word.map((row, y) =>
            [...row]
              .map((ch, x) => {
                const lit = keep === 0.5 ? (rand() < 0.5 ? before[y]![x] : ch) : rand() < keep ? ch : '.';
                if (lit === '#') return '#';
                return rand() < 0.08 ? '~' : '.';
              })
              .join(''),
          ),
        );
      }
    }
    wordAt.push(frames.length);
    frames.push(word);
  });
  return { frames, wordAt };
}
