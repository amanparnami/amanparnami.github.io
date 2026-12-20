// Pen drawing for scenes: simple shapes as ordered pixel paths, and a tracer
// that turns paths into strokes (pixels appearing one by one) plus the keys
// for a pen sprite whose tip follows them.
import type { Key, Stroke } from './scene';

type Point = [number, number];

// Clockwise around the edge, starting at the top-left corner.
export function rectPath(x: number, y: number, w: number, h: number): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < w; i++) pts.push([x + i, y]);
  for (let j = 1; j < h; j++) pts.push([x + w - 1, y + j]);
  for (let i = w - 2; i >= 0; i--) pts.push([x + i, y + h - 1]);
  for (let j = h - 2; j > 0; j--) pts.push([x, y + j]);
  return pts;
}

// A pixel ring, in order around the centre, starting at the top.
export function circlePath(cx: number, cy: number, r: number): Point[] {
  const pts: { p: Point; a: number }[] = [];
  for (let y = cy - r - 1; y <= cy + r + 1; y++) {
    for (let x = cx - r - 1; x <= cx + r + 1; x++) {
      if (Math.abs(Math.hypot(x - cx, y - cy) - r) < 0.5) {
        pts.push({ p: [x, y], a: (Math.atan2(x - cx, cy - y) + Math.PI * 2) % (Math.PI * 2) });
      }
    }
  }
  return pts.sort((a, b) => a.a - b.a).map((q) => q.p);
}

export function linePath(x0: number, y: number, x1: number): Point[] {
  return Array.from({ length: x1 - x0 + 1 }, (_, i): Point => [x0 + i, y]);
}

// Draws each path in turn from `start`, `perPixel` seconds a pixel, lifting
// the pen for `lift` seconds between paths. `tip` is where the pen's point is
// inside its sprite, so the sprite can be placed with the point on the line.
export function trace(
  paths: Point[][],
  start: number,
  { perPixel = 0.02, lift = 0.12, tip = [0, 4] as Point } = {},
): { strokes: Stroke[]; pen: Key[]; starts: number[]; end: number } {
  let t = start;
  const pen: Key[] = [];
  const starts: number[] = [];
  const strokes = paths.map((path) => {
    starts.push(t);
    const points = path.map(([x, y]): [number, number, number] => {
      pen.push({ t, x: x - tip[0], y: y - tip[1] });
      const at = t;
      t += perPixel;
      return [x, y, at];
    });
    t += lift;
    return { points };
  });
  return { strokes, pen, starts, end: t };
}
