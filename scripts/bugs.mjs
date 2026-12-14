// Tiny pixel insects that walk across the profile SVGs.
// Each walker is a <g> that slides from (ax,ay) to (bx,by); legs flicker between two frames.
const px = (x, y, w, h, f, s) => `<rect x="${x * s}" y="${y * s}" width="${w * s}" height="${h * s}" fill="${f}"/>`;

function antSprite(s, c = "#1a0f12") {
  const body = px(0, 2, 4, 3, c, s) + px(4, 3, 1, 1, c, s) + px(5, 2, 3, 3, c, s) + px(8, 1, 3, 3, c, s) + px(11, 0, 1, 1, c, s) + px(10, 0, 1, 1, c, s);
  const a = px(4, 5, 1, 2, c, s) + px(6, 5, 1, 1, c, s) + px(7, 6, 1, 1, c, s) + px(2, 5, 1, 1, c, s) + px(1, 6, 1, 1, c, s);
  const b = px(3, 5, 1, 1, c, s) + px(2, 6, 1, 1, c, s) + px(6, 5, 1, 2, c, s) + px(8, 5, 1, 1, c, s) + px(9, 6, 1, 1, c, s);
  return `${body}<g class="lA">${a}</g><g class="lB">${b}</g>`;
}

function ladybugSprite(s) {
  const k = "#140b12", red = "#ff3d4e";
  const shell = px(1, 0, 6, 1, red, s) + px(0, 1, 8, 4, red, s) + px(1, 5, 6, 1, red, s);
  const spots = px(4, 0, 1, 6, k, s) + px(1, 2, 1, 1, k, s) + px(2, 4, 1, 1, k, s) + px(6, 1, 1, 1, k, s) + px(6, 4, 1, 1, k, s);
  const head = px(8, 1, 2, 4, k, s) + px(9, 1, 1, 1, "#fff", s) + px(9, 4, 1, 1, "#fff", s) + px(10, 0, 1, 1, k, s) + px(10, 5, 1, 1, k, s);
  const shine = px(1, 1, 1, 1, "#ffb3b8", s);
  const a = px(2, 6, 1, 1, k, s) + px(6, 6, 1, 1, k, s);
  const b = px(3, 6, 1, 1, k, s) + px(5, 6, 1, 1, k, s);
  return `${shell}${spots}${shine}${head}<g class="lA">${a}</g><g class="lB">${b}</g>`;
}

function beetleSprite(s) {
  const g = "#2ec4b6", d = "#0f5f59", k = "#0a1a1a";
  const shell = px(0, 1, 7, 4, g, s) + px(1, 0, 5, 1, g, s) + px(1, 5, 5, 1, g, s) + px(3, 0, 1, 6, d, s) + px(1, 1, 1, 1, "#b6fff6", s);
  const head = px(7, 1, 2, 4, k, s) + px(9, 0, 1, 1, k, s) + px(9, 5, 1, 1, k, s);
  const a = px(1, 6, 1, 1, k, s) + px(5, 6, 1, 1, k, s) + px(3, 6, 1, 1, k, s);
  const b = px(2, 6, 1, 1, k, s) + px(4, 6, 1, 1, k, s) + px(6, 6, 1, 1, k, s);
  return `${shell}${head}<g class="lA">${a}</g><g class="lB">${b}</g>`;
}

const SPRITES = { ant: antSprite, ladybug: ladybugSprite, beetle: beetleSprite };

// kind, from [x,y], to [x,y], seconds, delay, scale
export function walker(kind, [ax, ay], [bx, by], dur, delay = 0, s = 2, color) {
  const left = bx < ax;
  const w = 12 * s;
  const sprite = SPRITES[kind](s, color);
  const inner = left ? `<g transform="translate(${w},0) scale(-1,1)">${sprite}</g>` : sprite;
  return `<g class="walk" style="--ax:${ax}px;--ay:${ay}px;--bx:${bx}px;--by:${by}px;animation-duration:${dur}s;animation-delay:${delay}s">${inner}</g>`;
}

// a line of ants marching one after another
export function antTrail(from, to, dur, count = 5, delay = 0, s = 2, color) {
  let out = "";
  for (let i = 0; i < count; i++) out += walker("ant", from, to, dur, delay + i * (dur / (count * 4)), s, color);
  return out;
}

// glowing firefly drifting on a small loop
export function firefly(x, y, delay = 0, cls = "") {
  return `<g class="ff ${cls}" style="animation-delay:${delay}s"><g class="ffm" style="animation-delay:${delay}s">
    <circle cx="${x}" cy="${y}" r="7" fill="#f3ff7a" opacity=".28"/><circle cx="${x}" cy="${y}" r="4" fill="#faffb0" opacity=".75"/><rect x="${x - 1}" y="${y - 1}" width="3" height="3" fill="#ffffe0"/></g></g>`;
}

export const BUG_CSS = `
.walk{transform:translate(var(--ax),var(--ay));animation-name:walk;animation-timing-function:linear;animation-iteration-count:infinite;animation-fill-mode:both}
@keyframes walk{from{transform:translate(var(--ax),var(--ay))}to{transform:translate(var(--bx),var(--by))}}
.lA{animation:lg .24s steps(1) infinite}.lB{animation:lg .24s steps(1) infinite reverse}
@keyframes lg{0%{opacity:1}50%{opacity:0}}
.ff{animation:ffb 2.2s ease-in-out infinite}@keyframes ffb{50%{opacity:.55}}
.ffm{animation:ffm 7s ease-in-out infinite}@keyframes ffm{25%{transform:translate(14px,-10px)}50%{transform:translate(4px,-22px)}75%{transform:translate(-12px,-8px)}}
@media (prefers-reduced-motion:reduce){.walk,.lA,.lB,.ff,.ffm{animation:none!important}}`;

// walker that follows an SVG path (e.g. a sagging wire), tilting with it
export function pathWalker(kind, d, dur, delay = 0, s = 2, reverse = false, color) {
  const w = 12 * s, h = 7 * s;
  let sprite = SPRITES[kind](s, color);
  if (reverse) sprite = `<g transform="translate(${w},0) scale(-1,1)">${sprite}</g>`;
  return `<g class="pw" style="offset-path:path('${d}');animation-duration:${dur}s;animation-delay:${delay}s;animation-direction:${reverse ? "reverse" : "normal"}"><g transform="translate(${-w / 2},${-h + 1})">${sprite}</g></g>`;
}
export const PATH_CSS = `.pw{offset-rotate:auto;offset-distance:0%;animation-name:pw;animation-timing-function:linear;animation-iteration-count:infinite;animation-fill-mode:both}
@keyframes pw{from{offset-distance:0%}to{offset-distance:100%}}
@media (prefers-reduced-motion:reduce){.pw{animation:none!important}}`;
