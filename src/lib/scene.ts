// Turns a scene timeline (src/art/scenes/<name>/scene.ts) into SVG layers and
// CSS keyframes. Every move is a whole-pixel jump with step-end timing, so the
// scene stays crisp like the icons. The resting style of each layer is the
// scene's final pose: with reduced motion (animations off) that is all a
// visitor sees, a finished picture rather than a blank first frame.
import { framePaths, loadArt, palette, type Frame, type PixelChar } from './pixel-grid';

// One moment in an actor's life. Missing values carry over from the key before.
export interface Key {
  t: number; // seconds from the start
  x?: number;
  y?: number;
  f?: number; // which frame of the sprite file to show
  show?: boolean;
}

export interface Actor {
  art?: string; // file in src/art/ without ".txt"
  frames?: Frame[]; // or frames made in code, such as a word
  keys: Key[];
  behind?: boolean; // draw under the backdrop, e.g. a light glow
}

// Pixels that appear one by one, like a pen drawing: [x, y, seconds].
export interface Stroke {
  points: [number, number, number][];
  ink?: PixelChar;
}

export interface Scene {
  width: number;
  height: number;
  duration: number; // seconds; keep under 5 so no pause control is needed
  backdrop: string;
  actors: Actor[];
  strokes?: Stroke[]; // drawn above the backdrop, below the actors
}

interface State {
  t: number;
  x: number;
  y: number;
  f: number;
  show: boolean;
}

export interface Layer {
  paths: { fill: string; d: string }[];
  rest: string; // inline style for the final pose
  name: string; // keyframes name
  behind: boolean;
}

// Moves from one point to another one pixel (or `step` pixels) at a time.
// `hop` lifts every other step by a pixel, which reads as rolling.
export function roll(
  from: [number, number],
  to: [number, number],
  t0: number,
  t1: number,
  { step = 1, hop = false } = {},
): Key[] {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n;
    const lift = hop && i % 2 === 1 && i < n ? 1 : 0;
    return {
      t: t0 + (t1 - t0) * k,
      x: Math.round(x0 + (x1 - x0) * k),
      y: Math.round(y0 + (y1 - y0) * k) - lift,
    };
  });
}

function states(keys: Key[]): State[] {
  const sorted = [...keys].sort((a, b) => a.t - b.t);
  let last: State = { t: 0, x: 0, y: 0, f: 0, show: true };
  const out = sorted.map((k) => (last = { ...last, ...k }));
  // Before the first key the actor already sits where that key says.
  if (out[0] && out[0].t > 0) out.unshift({ ...out[0], t: 0 });
  return out;
}

const pose = (s: State, frame: number) =>
  `transform: translate(${s.x}px, ${s.y}px); opacity: ${s.show && s.f === frame ? 1 : 0}`;

export function buildScene(id: string, scene: Scene): { backdrop: Layer['paths']; layers: Layer[]; css: string } {
  const layers: Layer[] = [];
  const css: string[] = [];
  scene.actors.forEach((actor, a) => {
    const frames = actor.frames ?? (actor.art ? loadArt(actor.art) : []);
    if (!frames.length) throw new Error(`Scene "${id}", actor ${a + 1}: give it art or frames.`);
    const timeline = states(actor.keys);
    frames.forEach((frame, f) => {
      const name = `${id}-${a}-${f}`;
      const steps = timeline
        .map((s) => `${((Math.min(s.t, scene.duration) / scene.duration) * 100).toFixed(2)}% { ${pose(s, f)} }`)
        .join(' ');
      css.push(`@keyframes ${name} { ${steps} }`);
      layers.push({
        paths: framePaths(frame),
        rest: pose(timeline.at(-1)!, f),
        name,
        behind: actor.behind ?? false,
      });
    });
  });
  // Each stroke pixel is its own tiny layer that switches on at its time.
  const strokeLayers: Layer[] = [];
  (scene.strokes ?? []).forEach((stroke, s) =>
    stroke.points.forEach(([x, y, t], p) => {
      const name = `${id}-s${s}-${p}`;
      const at = ((Math.min(t, scene.duration) / scene.duration) * 100).toFixed(2);
      css.push(`@keyframes ${name} { 0% { opacity: 0 } ${at}% { opacity: 1 } }`);
      strokeLayers.push({
        paths: [{ fill: palette[stroke.ink ?? '+'], d: `M${x} ${y}h1v1h-1z` }],
        rest: 'opacity: 1',
        name,
        behind: false,
      });
    }),
  );
  layers.unshift(...strokeLayers);
  const [backdrop] = loadArt(scene.backdrop);
  return { backdrop: framePaths(backdrop!), layers, css: css.join('\n') };
}
