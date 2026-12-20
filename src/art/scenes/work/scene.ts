// Work: the marble stands at the whiteboard while a marker draws a box, a
// circle, notes and an underline; a sticky note goes up. Then the marble hops
// onto the stool in front of the desk and turns to the computer: the lamp,
// tipped toward it, lights the marble, a paper draft with a video inset fills
// the screen. All along, the coffee steams and flies buzz over the bonsai;
// headphones hang on the wall.
// Times are seconds; positions are pixels in room.txt.
// Marble frames: 0 faces right, 1 is seen from behind (facing the board or PC).
import type { Key, Scene } from '../../../lib/scene';
import { circlePath, linePath, rectPath, trace } from '../../../lib/scene-draw';

const at = (t: number, show = true) => ({ t, show });
const hidden = (x: number, y: number) => ({ t: 0, x, y, show: false });

const drawing = trace(
  [
    rectPath(4, 6, 9, 7), // a wireframe
    circlePath(18, 9, 3), // an idea
    linePath(24, 6, 29), // notes
    linePath(24, 8, 28),
    linePath(24, 10, 29),
    linePath(5, 15, 19), // an underline beneath it all
  ],
  0.25,
  { perPixel: 0.022 },
);
const done = drawing.end; // about 2.5 s
const seat = done + 0.75; // on the stool, facing the screen

// The marble follows the marker along the bottom of the board with a small
// hop each time a new shape starts.
const marble: Key[] = [{ t: 0, x: 4, y: 20, f: 1 }];
const follow = [4, 13, 20, 20, 20, 8];
drawing.starts.forEach((t, i) => {
  marble.push({ t, x: follow[i]!, y: 19 }, { t: t + 0.1, y: 20 });
});

const duration = 4.9;

// Four frames of a wisp rising out of the cup, played in a loop.
const steam: Key[] = [];
for (let t = 0, f = 0; t < duration; t += 0.2, f++) steam.push({ t, x: 41, y: 7, f: f % 4 });

// Each fly loops on its own small, uneven path above the bonsai.
const flies = [
  { x: 87, y: 6, a: 7, b: 11, p: 0 },
  { x: 91, y: 5, a: 9, b: 6, p: 2 },
  { x: 84, y: 8, a: 5, b: 9, p: 4 },
].map(({ x, y, a, b, p }) => {
  const keys: Key[] = [];
  for (let t = 0; t < duration; t += 0.1) {
    keys.push({ t, x: x + Math.round(2 * Math.sin(t * a + p)), y: y + Math.round(1.5 * Math.sin(t * b + p)) });
  }
  return { art: 'scenes/work/fly', keys };
});

export const work: Scene = {
  width: 96,
  height: 32,
  duration,
  backdrop: 'scenes/work/room',
  strokes: drawing.strokes,
  actors: [
    // The note drops a pixel as it sticks, a tiny bit of weight.
    { art: 'scenes/work/note', keys: [hidden(23, 11), at(done), { t: done + 0.15, y: 12 }] },
    // Laid down on the tray once the drawing is done (frame 1).
    {
      art: 'scenes/work/marker',
      keys: [{ ...drawing.pen[0]!, show: false }, at(drawing.starts[0]!), ...drawing.pen, { t: done, x: 4, y: 14, f: 1 }],
    },
    { art: 'scenes/work/screen', keys: [hidden(49, 6), at(seat)] },
    { art: 'scenes/work/bulb', keys: [hidden(72, 8), at(seat + 0.2)] },
    // On screen: a paper draft takes shape, with a video playing top right.
    { art: 'scenes/work/doc-page', keys: [hidden(50, 6), at(seat + 0.3)] },
    { art: 'scenes/work/doc-title', keys: [hidden(52, 7), at(seat + 0.5)] },
    { art: 'scenes/work/doc-line-1', keys: [hidden(52, 9), at(seat + 0.7)] },
    { art: 'scenes/work/doc-line-2', keys: [hidden(52, 11), at(seat + 0.9)] },
    { art: 'scenes/work/doc-line-3', keys: [hidden(52, 13), at(seat + 1.1)] },
    {
      art: 'scenes/work/video',
      keys: [{ ...hidden(57, 8), f: 0 }, at(seat + 0.6), { t: seat + 0.9, f: 1 }, { t: seat + 1.2, f: 0 }, { t: seat + 1.5, f: 1 }],
    },
    // Flies drifting over the bonsai for the whole scene.
    ...flies,
    // Steam keeps rising from the coffee from start to end.
    { art: 'scenes/work/steam', keys: steam },
    {
      art: 'marble',
      keys: [
        ...marble,
        // Turn round, then across to the stool in a long arc, then face the screen.
        { t: done + 0.2, f: 0 },
        { t: seat - 0.4, x: 24, y: 13 },
        { t: seat - 0.3, x: 31, y: 9 },
        { t: seat - 0.2, x: 38, y: 6 },
        { t: seat - 0.1, x: 45, y: 9 },
        { t: seat - 0.05, x: 51, y: 15 },
        { t: seat + 0.1, f: 1 },
      ],
    },
    // In front of the marble: light.txt skips the outlines of the room and of
    // the seated marble, so the glow tints paper and glass but no edges.
    { art: 'scenes/work/light', keys: [hidden(56, 11), at(seat + 0.2)] },
  ],
};
