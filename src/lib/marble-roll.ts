// Frames for the Play marble rolling. Built from the two drawings in
// src/art/marble.txt: the eyes are the pixels frame 0 has and frame 1 (no
// eyes) lacks. Rolling turns the eyes and the soft swirl around the centre;
// the outline, shading and highlight stay put, because the light does not
// move. Each angle also has eyes nudged a pixel up and down, for the little
// bob when the marble lands.
import { loadArt, type Frame } from './pixel-grid';

export const rollSteps = 8; // angles: 0, 45, 90 ... degrees
export const eyeShifts = [-1, 0, 1]; // up, level, down

export function marbleRollFrames(): Frame[] {
  const [front, body] = loadArt('marble');
  if (!front || !body) throw new Error('marble.txt needs two frames: with eyes, then without.');
  const size = body.length;
  const centre = size / 2;
  const grid = body.map((row) => [...row]);
  const inside = (x: number, y: number) => grid[y]?.[x] !== undefined && !'#.'.includes(body[y]![x]!);

  const eyes: [number, number][] = [];
  const swirl: [number, number][] = [];
  body.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (front[y]![x] === '#' && ch !== '#') eyes.push([x, y]);
      if (ch === '~') swirl.push([x, y]);
    }),
  );
  // The swirl's own pixels become plain glass; turned copies are drawn on top.
  const plain = grid.map((row) => row.map((ch) => (ch === '~' ? 'o' : ch)));

  const turn = ([x, y]: [number, number], angle: number, dy = 0): [number, number] => {
    const px = x + 0.5 - centre;
    const py = y + 0.5 - centre;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return [Math.floor(centre + px * c - py * s), Math.floor(centre + px * s + py * c) + dy];
  };

  const frames: Frame[] = [];
  for (let step = 0; step < rollSteps; step++) {
    const angle = (step / rollSteps) * Math.PI * 2;
    for (const dy of eyeShifts) {
      const out = plain.map((row) => [...row]);
      for (const p of swirl) {
        const [x, y] = turn(p, angle);
        if (inside(x, y)) out[y]![x] = '~';
      }
      for (const p of eyes) {
        const [x, y] = turn(p, angle, dy);
        if (inside(x, y)) out[y]![x] = '#';
      }
      frames.push(out.map((row) => row.join('')));
    }
  }
  return frames;
}

// Frames for any marble drawing turning as it rolls: only the soft swirl
// ('~') turns; outline, shading and highlight stay, because the light is
// fixed. Used for the big marble rolling into the About scene.
export function swirlFrames(art: string, steps = 16): Frame[] {
  const [frame] = loadArt(art);
  if (!frame) throw new Error(`${art}.txt is empty.`);
  const size = frame.length;
  const centre = size / 2;
  const inside = (x: number, y: number) => !'#.*'.includes(frame[y]?.[x] ?? '#');
  const swirl: [number, number][] = [];
  frame.forEach((row, y) => [...row].forEach((ch, x) => ch === '~' && swirl.push([x, y])));
  const plain = frame.map((row) => row.replace(/~/g, 'o'));
  return Array.from({ length: steps }, (_, step) => {
    const angle = (step / steps) * Math.PI * 2;
    const out = plain.map((row) => [...row]);
    for (const [x, y] of swirl) {
      const px = x + 0.5 - centre;
      const py = y + 0.5 - centre;
      const tx = Math.floor(centre + px * Math.cos(angle) - py * Math.sin(angle));
      const ty = Math.floor(centre + px * Math.sin(angle) + py * Math.cos(angle));
      // Shading stays shading; the swirl shows on clear glass only.
      if (inside(tx, ty) && out[ty]![tx] === 'o') out[ty]![tx] = '~';
    }
    return out.map((row) => row.join(''));
  });
}

// The big marble drawn smaller, for a marble rolling toward the viewer and
// growing as it comes. Inside pixels are sampled from marble-hero.txt; the
// rim is redrawn at each size so the outline stays one clean pixel. The
// tiniest sizes are drawn by hand, where sampling would lose the glass.
const tiny: Record<number, Frame> = {
  3: ['.#.', '#~#', '.#.'],
  4: ['.##.', '#*~#', '#~+#', '.##.'],
  5: ['.###.', '#*o~#', '#o~+#', '#~++#', '.###.'],
};

export function marbleAtSize(size: number): Frame {
  if (tiny[size]) return tiny[size];
  const [hero] = loadArt('marble-hero');
  const full = hero!.length;
  const r = size / 2;
  const inDisc = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < size && y < size && Math.hypot(x + 0.5 - r, y + 0.5 - r) <= r - 0.1;
  return Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => {
      if (!inDisc(x, y)) return '.';
      const rim = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !inDisc(x + dx!, y + dy!));
      if (rim) return '#';
      const ch = hero![Math.floor(((y + 0.5) * full) / size)]![Math.floor(((x + 0.5) * full) / size)]!;
      return ch === '#' || ch === '.' ? 'o' : ch;
    }).join(''),
  );
}
