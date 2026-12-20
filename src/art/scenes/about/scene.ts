// About: a person stands with a marble in cupped hands, lifts it to one eye
// and peeks inside. The camera zooms in on the marble until it fills the
// middle of the scene: the big marble the About page has always had.
// Times are seconds; positions are pixels in a 56 by 40 picture.
import type { Key, Scene } from '../../../lib/scene';
import { loadArt } from '../../../lib/pixel-grid';
import { marbleAtSize, swirlFrames } from '../../../lib/marble-roll';
import { stamp, zoomFrames } from '../../../lib/scene-zoom';

const duration = 4.8;
const hidden = (x: number, y: number) => ({ t: 0, x, y, show: false });

// Person frames: 0 hands cupped, 1 hand raised, marble over one eye.
const at = { x: 20, y: 4 };
const eye = { x: at.x + 6.5, y: at.y + 4.5 }; // centre of the left eye
const small = 5; // the marble's size in the hand

const lift = 0.7;
const peek = lift + 0.2;
const zoomFrom = 1.6;
const person: Key[] = [{ t: 0, ...at, f: 0 }, { t: peek, f: 1 }];
// Held in the hands, raised in one step, then over the eye; a glint winks.
const marble: Key[] = [
  { t: 0, x: 25, y: 14, f: 0 },
  { t: lift, x: 25, y: 10 },
  { t: peek, x: Math.round(eye.x - small / 2), y: Math.round(eye.y - small / 2) },
];

// The zoom: the peeking picture (floor, person, marble) redrawn larger.
const [floor] = loadArt('scenes/about/floor');
const picture = floor!.map((row) => [...row]);
stamp(picture, loadArt('scenes/about/person')[1]!, at.x, at.y);
const scales = [1, 1.15, 1.35, 1.6, 1.9, 2.3, 2.8, 3.4, 4.1, 4.9, 5.7, 6.4];
const shots = zoomFrames(
  picture.map((r) => r.join('')),
  { ...eye, size: small, draw: marbleAtSize },
  scales,
);
const step = 0.13;
const zoom: Key[] = [{ ...hidden(0, 0), f: 0 }, { t: zoomFrom, show: true }];
shots.forEach((_, i) => zoom.push({ t: zoomFrom + i * step, f: i }));
const arrive = zoomFrom + shots.length * step;
zoom.push({ t: arrive, show: false });
// The wide-shot actors give way to the zoom.
person.push({ t: zoomFrom, show: false });
marble.push({ t: zoomFrom, show: false });

// Up close, the swirl turns a last few steps and settles in the hero pose.
const big = swirlFrames('marble-hero');
const settle: Key[] = [{ ...hidden(12, 4), f: big.length - 5 }, { t: arrive, show: true }];
let t = arrive;
[0.1, 0.12, 0.15, 0.2, 0.25].forEach((gap, i) => {
  t += gap;
  settle.push({ t, f: (big.length - 4 + i) % big.length });
});

export const about: Scene = {
  width: 56,
  height: 40,
  duration,
  backdrop: 'scenes/about/blank',
  actors: [
    { art: 'scenes/about/floor', keys: [{ t: 0, x: 0, y: 0 }, { t: zoomFrom, show: false }] },
    { art: 'scenes/about/person', keys: person },
    { frames: [marbleAtSize(small)], keys: marble },
    { frames: shots, keys: zoom },
    { frames: big, keys: settle },
  ],
};
