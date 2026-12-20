// Research: a makerspace. Tools hang on a pegboard above a rolling tool cart,
// a word on the wall cycles through research venues,
// a cable runs from a wall socket up to the bench. The 3D printer builds a
// part layer by layer, a toy robot rolls along the bench and hops at each end,
// and the marble floats with a VR headset it slides down and up. Times are
// seconds; positions are pixels in makerspace.txt.
import type { Key, Scene } from '../../../lib/scene';
import { wordFrames } from '../../../lib/pixel-font';

// The nozzle sweeps across each layer, rising one pixel per layer.
const nozzle: Key[] = [{ t: 0, x: 35, y: 12 }];
for (let layer = 0; layer < 5; layer++) {
  const t = 0.4 + layer * 0.5;
  const y = 12 - layer;
  nozzle.push({ t, x: 35, y }, { t: t + 0.12, x: 37 }, { t: t + 0.24, x: 39 }, { t: t + 0.36, x: 41 });
}
// When done it glides along its rail to the side, one pixel at a time.
nozzle.push({ t: 2.9, x: 42 }, { t: 3.0, x: 43 }, { t: 3.1, x: 44 });

// The rail the nozzle hangs from rides up with it, layer by layer.
const rail: Key[] = nozzle.filter((k) => k.y !== undefined).map((k) => ({ t: k.t, x: 32, y: k.y! + 1 }));

const layers = [1, 2, 3, 4, 5].map((n) => ({
  art: `scenes/research/layer-${n}`,
  keys: [{ t: 0, x: 36, y: 16 - n, show: false }, { t: 0.4 + (n - 1) * 0.5 + 0.4, show: true }],
}));

// The robot rolls one pixel at a time, its wheels switching frames as it
// goes (frames 0-1 face right, 2-3 face left), and hops at each end.
const robot: Key[] = [];
const left = 50;
const right = 68;
let t = 0;
for (let lap = 0; lap < 4; lap++) {
  const goingRight = lap % 2 === 0;
  for (let i = 0; i <= right - left; i++) {
    const x = goingRight ? left + i : right - i;
    robot.push({ t, x, y: 8, f: (goingRight ? 0 : 2) + (i % 2) });
    t += 0.045;
  }
  robot.push({ t, y: 7 }, { t: t + 0.12, y: 6 }, { t: t + 0.24, y: 8 });
  t += 0.3;
}

// The marble floats on the right with a VR headset pushed up on its head.
// Twice: the headset slides down, a pixel hologram appears on the wall, the
// marble looks around (drifting left and back), then the headset slides up
// and the hologram fades. The second time it stays on, for the final picture. Headset y is relative to the marble's top edge.
const home = { x: 94, y: 13 };
const up = -1; // resting on top of the head
const down = 3; // over the eyes
const drift: [number, number][] = [[-3, -1], [-7, 0], [-4, 1], [0, 0], [3, -1], [0, 0]];

const marble: Key[] = [{ t: 0, ...home, f: 0 }];
const headset: Key[] = [{ t: 0, x: home.x - 2, y: home.y + up }];
const shadow: Key[] = [{ t: 0, x: home.x + 2, y: 29 }];
const hologram: Key[] = [{ t: 0, x: 84, y: 1, show: false }];

function lookAround(t0: number, stayDown = false) {
  headset.push({ t: t0, y: home.y + 1 }, { t: t0 + 0.12, y: home.y + down });
  const until = stayDown ? 4.8 : t0 + 1.6;
  for (let t = t0 + 0.2, f = 0; t < until; t += 0.15, f++) hologram.push({ t, show: true, f: f % 2 });
  drift.forEach(([dx, dy], i) => {
    const t = t0 + 0.4 + i * 0.2;
    const x = home.x + dx;
    const y = home.y + dy;
    marble.push({ t, x, y });
    headset.push({ t, x: x - 2, y: y + down });
    shadow.push({ t, x: x + 2 });
  });
  if (stayDown) return; // the final picture: headset on, hologram up
  const off = t0 + 1.7;
  hologram.push({ t: off, show: false, f: 0 });
  headset.push({ t: off, y: home.y + 1 }, { t: off + 0.12, y: home.y + up });
}
lookAround(0.3);
lookAround(2.6, true);

// A word on the wall above the robot that changes, pixels shuffling between
// words. A placeholder for research themes; up to five letters fit.
const themes = wordFrames(['HCI', 'CHI', 'UIST', 'TEI', 'HRI'], 19);
const word: Key[] = [{ t: 0, x: 59, y: 1, f: themes.wordAt[0]! }];
themes.wordAt.slice(1).forEach((frame, i) => {
  const t = 0.9 * (i + 1);
  word.push({ t, f: frame - 2 }, { t: t + 0.08, f: frame - 1 }, { t: t + 0.16, f: frame });
});

export const research: Scene = {
  width: 112,
  height: 32,
  duration: 4.8,
  backdrop: 'scenes/research/makerspace',
  actors: [
    ...layers,
    { art: 'scenes/research/rail', keys: rail },
    { art: 'scenes/research/nozzle', keys: nozzle },
    { frames: themes.frames, keys: word },
    { art: 'scenes/research/robot', keys: robot },
    { art: 'scenes/research/hologram', keys: hologram },
    { art: 'scenes/research/shadow', keys: shadow },
    { art: 'marble', keys: marble },
    { art: 'scenes/research/headset', keys: headset },
  ],
};
