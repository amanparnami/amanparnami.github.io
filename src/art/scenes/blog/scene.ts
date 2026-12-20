// Blog: the marble types at a typewriter seen side-on. Keys go down one at a
// time and the paper rises out of the platen, curving back as it grows; when
// it is done it springs free, folds into a paper plane and glides off to the
// open window.
// Times are seconds; positions are pixels in room.txt (96 by 32).
import type { Key, Scene } from '../../../lib/scene';

const duration = 4.6;
const hidden = (x: number, y: number) => ({ t: 0, x, y, show: false });

// Five heights of paper, each a few keystrokes apart.
const typing = { from: 0.25, step: 0.42 };
const paper: Key[] = [{ ...hidden(31, -1), f: 0 }];
for (let f = 0; f < 5; f++) paper.push({ t: typing.from + f * typing.step, show: true, f });
const typed = typing.from + 5 * typing.step;

// Each keystroke: the marble nods and one key goes down (typewriter frames
// 1 to 4 press different keys; frame 0 has none pressed).
const marble: Key[] = [{ t: 0, x: 8, y: 12, f: 0 }];
const keys: Key[] = [{ t: 0, x: 18, y: 10, f: 0 }];
for (let t = typing.from, n = 0; t < typed - 0.05; t += 0.12, n++) {
  marble.push({ t, y: 11 }, { t: t + 0.06, y: 12 });
  keys.push({ t, f: 1 + (n % 4) }, { t: t + 0.07, f: 0 });
}

// Done: the sheet springs up out of the platen, folds in two moves, then
// glides to the window, dipping once on the way.
paper.push({ t: typed, y: -4 }, { t: typed + 0.1, show: false });
const plane: Key[] = [{ ...hidden(29, 1), f: 0 }, { t: typed + 0.1, show: true }, { t: typed + 0.25, f: 1 }, { t: typed + 0.4, f: 2 }];
const flight: [number, number][] = [
  [33, 1], [38, 2], [43, 4], [48, 6], [53, 7], [58, 7], [63, 6], [68, 5], [73, 5], [77, 5], [80, 5],
];
flight.forEach(([x, y], i) => plane.push({ t: typed + 0.5 + i * 0.12, x, y }));

export const blog: Scene = {
  width: 96,
  height: 32,
  duration,
  backdrop: 'scenes/blog/room',
  actors: [
    { art: 'scenes/blog/paper', keys: paper },
    { art: 'scenes/blog/typewriter', keys },
    { art: 'marble', keys: marble },
    { art: 'scenes/blog/plane', keys: plane },
  ],
};
