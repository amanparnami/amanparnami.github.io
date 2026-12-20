// The favicon is the small marble from src/art/about.txt. Browsers do not
// pass page CSS into favicons, so the Noon and Night values are repeated
// here; keep them in step with src/styles/tokens.css.
import { framePaths, loadArt } from '../lib/pixel-grid';

export function GET() {
  const [frame] = loadArt('about', 16);
  const paths = framePaths(frame!)
    .map((p) => `<path d="${p.d}" style="fill:${p.fill}"/>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">
<style>
:root{--paper:#eaf7f8;--ink:#0e2a5c;--glint:#12a3a8;--pixel-mid:#879bb2;--glint-soft:#9edadc}
@media (prefers-color-scheme:dark){:root{--paper:#0e1030;--ink:#e8ecff;--glint:#5fe0c6;--pixel-mid:#70738d;--glint-soft:#2a5964}}
</style>${paths}</svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
}
