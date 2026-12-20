// A marble you can throw at the Play heading. Simple physics: gravity, walls,
// the floor under the heading, and each letter as a box to bounce off.
// Positions are snapped to the marble's own pixel grid so it moves in steps,
// like the art. Under reduced motion a throw just places the marble.

const gravity = 2400; // px per second squared
const bounce = 0.62; // speed kept after hitting something
const rollFriction = 0.985; // per frame while on the floor
const maxSpeed = 2200;
const bobStep = 90; // ms the eyes spend up, then down, after a landing

const reduced = matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll<HTMLElement>('[data-flick]').forEach((stage) => {
  const marble = stage.querySelector<SVGSVGElement>('[data-flick-marble]')!;
  const title = stage.querySelector<HTMLElement>('.flick-title')!;
  const letters = [...stage.querySelectorAll<HTMLElement>('.flick-letter')];
  const button = stage.querySelector<HTMLButtonElement>('[data-flick-button]')!;
  const frames = [...marble.querySelectorAll<SVGGElement>('.roll-frame')];
  const rollSteps = Number(marble.dataset.rollSteps);
  const eyeShifts = Number(marble.dataset.eyeShifts); // up, level, down

  let size = 0;
  let floor = 0;
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let running = false;
  let last = 0;
  let angle = 0; // how far the marble has turned, in radians
  let bobStart = -Infinity; // when the eyes started their landing bob
  let shown = -1;
  let boxes: { el: HTMLElement; l: number; t: number; r: number; b: number }[] = [];

  function measure() {
    const base = stage.getBoundingClientRect();
    size = marble.getBoundingClientRect().width;
    floor = title.offsetTop + title.offsetHeight;
    boxes = letters
      .filter((el) => el.textContent!.trim() !== '')
      .map((el) => {
        const r = el.getBoundingClientRect();
        // Trim the empty space above the glyphs so bounces look like contact.
        const inset = r.height * 0.18;
        return { el, l: r.left - base.left, t: r.top - base.top + inset, r: r.right - base.left, b: r.bottom - base.top };
      });
  }

  function draw() {
    const unit = size / 10;
    const sx = Math.round(x / unit) * unit;
    const sy = Math.round(y / unit) * unit;
    marble.style.transform = `translate(${sx}px, ${sy}px)`;

    // Pick the frame for the current turn, and the eye height for the bob:
    // a step up, a step down, then level.
    const turn = ((Math.round(angle / ((Math.PI * 2) / rollSteps)) % rollSteps) + rollSteps) % rollSteps;
    const since = performance.now() - bobStart;
    const eye = since < bobStep ? 0 : since < bobStep * 2 ? 2 : 1;
    const index = turn * eyeShifts + eye;
    if (index !== shown) {
      frames[shown]?.classList.remove('is-on');
      frames[index]?.classList.add('is-on');
      shown = index;
    }
  }

  function rest() {
    measure();
    const textRight = Math.max(...boxes.map((b) => b.r), 0);
    x = Math.min(textRight + size * 0.6, stage.clientWidth - size);
    y = floor - size;
    draw();
  }

  function hit(el: HTMLElement, speed: number) {
    if (speed < 250) return;
    el.classList.add('is-hit');
    setTimeout(() => el.classList.remove('is-hit'), 140);
  }

  function step(now: number) {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    const wasAirborne = y < floor - size - 0.5;
    vy += gravity * dt;
    x += vx * dt;
    // Rolling without slipping: distance travelled over the radius.
    angle += (vx * dt) / (size / 2);
    y += vy * dt;
    const width = stage.clientWidth;
    const r = size / 2;

    if (x < 0) { x = 0; vx = Math.abs(vx) * bounce; }
    if (x > width - size) { x = width - size; vx = -Math.abs(vx) * bounce; }
    // The ceiling sits above the stage, so a big throw can arc over the intro.
    const ceiling = -size * 3;
    if (y < ceiling) { y = ceiling; vy = Math.abs(vy) * bounce; }

    // Letters: push the marble out along the shortest way, then reflect.
    for (const box of boxes) {
      const cx = x + r;
      const cy = y + r;
      const nx = Math.max(box.l, Math.min(cx, box.r));
      const ny = Math.max(box.t, Math.min(cy, box.b));
      const dx = cx - nx;
      const dy = cy - ny;
      const d = Math.hypot(dx, dy);
      if (d >= r || d === 0) continue;
      const ux = dx / d;
      const uy = dy / d;
      x += ux * (r - d);
      y += uy * (r - d);
      const along = vx * ux + vy * uy;
      if (along < 0) {
        vx -= (1 + bounce) * along * ux;
        vy -= (1 + bounce) * along * uy;
        hit(box.el, -along);
      }
    }

    if (y > floor - size) {
      y = floor - size;
      if (wasAirborne && vy > 150) bobStart = now;
      vy = Math.abs(vy) < 120 ? 0 : -Math.abs(vy) * bounce;
      vx *= rollFriction;
    }

    draw();
    const bobbing = now - bobStart < bobStep * 2;
    const still = vy === 0 && y >= floor - size && Math.abs(vx) < 15 && !bobbing;
    if (still) running = false;
    else requestAnimationFrame(step);
  }

  function launch(nvx: number, nvy: number) {
    measure();
    if (reduced.matches) {
      // No flight: hop to rest on top of a random letter instead.
      const box = boxes[Math.floor(Math.random() * boxes.length)];
      if (box) {
        x = (box.l + box.r) / 2 - size / 2;
        y = box.t - size;
        draw();
      }
      return;
    }
    vx = Math.max(-maxSpeed, Math.min(maxSpeed, nvx));
    vy = Math.max(-maxSpeed, Math.min(maxSpeed, nvy));
    if (!running) {
      running = true;
      last = performance.now();
      requestAnimationFrame(step);
    }
  }

  // Throw toward the heading with a little randomness, so each press differs.
  button.addEventListener('click', () => {
    const centre = boxes.length ? (boxes[0]!.l + boxes.at(-1)!.r) / 2 : stage.clientWidth / 2;
    const toward = centre < x ? -1 : 1;
    launch(toward * (400 + Math.random() * 600), -(1100 + Math.random() * 500));
  });

  // Drag to aim: the release speed becomes the throw.
  let trail: { x: number; y: number; t: number }[] = [];
  let grab = { dx: 0, dy: 0 };
  marble.addEventListener('pointerdown', (event) => {
    measure();
    running = false;
    marble.setPointerCapture(event.pointerId);
    marble.classList.add('is-held');
    const base = stage.getBoundingClientRect();
    grab = { dx: event.clientX - base.left - x, dy: event.clientY - base.top - y };
    trail = [{ x, y, t: event.timeStamp }];
  });
  marble.addEventListener('pointermove', (event) => {
    if (!marble.hasPointerCapture(event.pointerId)) return;
    const base = stage.getBoundingClientRect();
    const before = x;
    x = Math.max(0, Math.min(stage.clientWidth - size, event.clientX - base.left - grab.dx));
    angle += (x - before) / (size / 2);
    y = Math.max(0, Math.min(floor - size, event.clientY - base.top - grab.dy));
    trail.push({ x, y, t: event.timeStamp });
    trail = trail.filter((p) => event.timeStamp - p.t < 90);
    draw();
  });
  marble.addEventListener('pointerup', (event) => {
    marble.classList.remove('is-held');
    if (reduced.matches) {
      y = floor - size; // let go: it simply sits down, no flight
      draw();
      return;
    }
    const first = trail[0];
    const dt = first ? (event.timeStamp - first.t) / 1000 : 0;
    if (first && dt > 0.01) launch((x - first.x) / dt, (y - first.y) / dt);
    else launch(0, 0); // just a drop
  });

  addEventListener('resize', rest);
  document.fonts.ready.then(rest);
  rest();
});
