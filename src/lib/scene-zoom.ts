// A pixel "camera zoom" for scenes: the whole picture is redrawn larger,
// step by step, around a point that drifts to the centre. Background pixels
// simply grow chunky, while one sprite (the thing we zoom into) is redrawn
// crisp at its new size each step, so it stays sharp as everything else
// blows up around it.
import type { Frame } from './pixel-grid';

// Draws `art` onto a picture at (x, y); empty pixels let the picture show.
export function stamp(picture: string[][], art: Frame, x: number, y: number) {
  art.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch !== '.' && picture[y + j]?.[x + i] !== undefined) picture[y + j]![x + i] = ch;
    }),
  );
}

export interface ZoomTarget {
  x: number; // centre of the sprite in the picture
  y: number;
  size: number; // its size before zooming
  draw: (size: number) => Frame; // the sprite, drawn crisp at any size
}

// `scales` are zoom factors, one frame each. On screen the target glides
// steadily from where it is to the middle, so it never leaves the frame.
export function zoomFrames(base: Frame, target: ZoomTarget, scales: number[]): Frame[] {
  const h = base.length;
  const w = base[0]!.length;
  const first = scales[0]!;
  const last = scales.at(-1)!;
  return scales.map((s) => {
    const k = last === first ? 1 : (s - first) / (last - first);
    // Where the target appears this step, then the picture point that puts
    // it there at this scale.
    const px = target.x + (w / 2 - target.x) * k;
    const py = target.y + (h / 2 - target.y) * k;
    const fx = target.x - (px - w / 2) / s;
    const fy = target.y - (py - h / 2) / s;
    const out = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) => {
        const sx = Math.floor(fx + (x + 0.5 - w / 2) / s);
        const sy = Math.floor(fy + (y + 0.5 - h / 2) / s);
        return base[sy]?.[sx] ?? '.';
      }),
    );
    const size = Math.max(3, Math.round(target.size * s));
    const cx = w / 2 + (target.x - fx) * s;
    const cy = h / 2 + (target.y - fy) * s;
    stamp(out, target.draw(size), Math.round(cx - size / 2), Math.round(cy - size / 2));
    return out.map((row) => row.join(''));
  });
}
