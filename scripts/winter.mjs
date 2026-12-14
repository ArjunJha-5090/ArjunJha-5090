// Winter / Christmas pixel kit: snowfall, Santa's sleigh team, reindeer, snowman, tree, snow caps.
const px = (x, y, w, h, f, s) => `<rect x="${x * s}" y="${y * s}" width="${w * s}" height="${h * s}" fill="${f}"/>`;
const SNOW = "#eef4ff", SNOW2 = "#c9d8f2";

// ---------- sprites (facing right) ----------
function reindeerSprite(s, rudolph = false) {
  const b = "#8a5a3b", d = "#5e3a25", a = "#d9b38c", k = "#140b12";
  let o = px(12, 0, 1, 2, a, s) + px(11, 0, 1, 1, a, s) + px(14, 0, 1, 2, a, s) + px(15, 0, 1, 1, a, s) + px(13, 1, 1, 1, a, s);
  o += px(11, 1, 1, 1, d, s) + px(12, 2, 4, 3, b, s) + px(14, 2, 1, 1, k, s);
  o += rudolph ? `<g class="nose">${px(16, 3, 1, 1, "#ff2a3a", s)}<circle cx="${16.5 * s}" cy="${3.5 * s}" r="${2 * s}" fill="#ff2a3a" opacity=".35"/></g>` : px(16, 3, 1, 1, k, s);
  o += px(11, 3, 2, 3, b, s) + px(2, 5, 10, 4, b, s) + px(4, 8, 6, 1, "#c49a6c", s) + px(1, 5, 1, 1, "#fff", s);
  o += px(10, 5, 2, 1, "#d62b3a", s) + px(11, 6, 1, 1, "#ffd34d", s); // collar + bell
  const A = px(3, 9, 1, 3, d, s) + px(5, 9, 1, 2, d, s) + px(9, 9, 1, 3, d, s) + px(11, 9, 1, 2, d, s);
  const B = px(2, 9, 1, 2, d, s) + px(4, 9, 1, 3, d, s) + px(10, 9, 1, 2, d, s) + px(12, 8, 1, 3, d, s);
  return `${o}<g class="lA">${A}</g><g class="lB">${B}</g>`;
}

function sleighSprite(s) {
  const red = "#d62b3a", gold = "#ffd34d", k = "#140b12", w = "#ffffff";
  let o = px(0, 4, 5, 5, "#8a5a3b", s) + px(1, 3, 3, 1, "#8a5a3b", s) + px(2, 4, 1, 1, gold, s); // sack
  o += px(5, 4, 6, 5, red, s) + px(5, 7, 6, 1, k, s) + px(8, 7, 1, 1, gold, s); // Santa body + belt
  o += px(11, 3, 3, 2, "#ffd0b0", s) + px(10, 5, 4, 2, w, s) + px(13, 3, 1, 1, k, s); // face + beard
  o += px(10, 1, 4, 2, red, s) + px(9, 2, 1, 1, red, s) + px(8, 2, 1, 1, w, s) + px(10, 3, 4, 1, w, s); // hat
  o += px(12, 5, 3, 1, red, s) + px(15, 5, 1, 1, "#2a1838", s); // arm + mitten holding reins
  o += px(2, 9, 15, 4, red, s) + px(2, 9, 15, 1, gold, s) + px(16, 7, 2, 4, red, s) + px(17, 6, 1, 1, gold, s);
  o += px(4, 13, 1, 1, gold, s) + px(13, 13, 1, 1, gold, s) + px(1, 14, 18, 1, gold, s) + px(19, 13, 1, 1, gold, s) + px(20, 12, 1, 1, gold, s);
  return o;
}

// sleigh + 3 reindeer (Rudolph leading), ~ 80 units wide
function teamSprite(s) {
  let o = `<g class="bob">${sleighSprite(s)}</g>`;
  const deer = [24, 43, 62];
  o += `<rect x="${15 * s}" y="${5.5 * s}" width="${(deer[2] + 12 - 15) * s}" height="${0.5 * s}" fill="#ffd34d" opacity=".8"/>`; // reins
  deer.forEach((dx, i) => {
    o += `<g transform="translate(${dx * s},${0})"><g class="bob" style="animation-delay:${-i * 0.2}s">${reindeerSprite(s, i === 2)}</g></g>`;
  });
  return o;
}

const SPRITES = { reindeer: (s) => reindeerSprite(s), rudolph: (s) => reindeerSprite(s, true), team: teamSprite };
const WIDTH = { reindeer: 17, rudolph: 17, team: 80 };
const HEIGHT = { reindeer: 12, rudolph: 12, team: 15 };

// slide a sprite from (ax,ay) to (bx,by); flips when moving left
export function mover(kind, [ax, ay], [bx, by], dur, delay = 0, s = 2) {
  let sprite = SPRITES[kind](s);
  if (bx < ax) sprite = `<g transform="translate(${WIDTH[kind] * s},0) scale(-1,1)">${sprite}</g>`;
  return `<g class="walk" style="--ax:${ax}px;--ay:${ay}px;--bx:${bx}px;--by:${by}px;animation-duration:${dur}s;animation-delay:${delay}s">${sprite}</g>`;
}

// follow an SVG path (a light wire), tilting with it
export function pathMover(kind, d, dur, delay = 0, s = 2, reverse = false) {
  const w = WIDTH[kind] * s, h = HEIGHT[kind] * s;
  let sprite = SPRITES[kind](s);
  if (reverse) sprite = `<g transform="translate(${w},0) scale(-1,1)">${sprite}</g>`;
  return `<g class="pw" style="offset-path:path('${d}');animation-duration:${dur}s;animation-delay:${delay}s;animation-direction:${reverse ? "reverse" : "normal"}"><g transform="translate(${-w / 2},${-h + 1})">${sprite}</g></g>`;
}

// ---------- scenery ----------
export function snowfall(W, H, count = 70, seed = 3, big = true) {
  let sd = seed;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  let o = "";
  for (let i = 0; i < count; i++) {
    const x = Math.floor(rnd() * W), size = rnd() > 0.85 && big ? 3 : rnd() > 0.5 ? 2 : 1.5;
    const dur = (7 + rnd() * 9).toFixed(1), delay = (-rnd() * 16).toFixed(1), sway = Math.round(4 + rnd() * 10);
    const flake = size === 3
      ? `<rect x="${x - 1}" y="-4" width="3" height="3" fill="${SNOW}"/><rect x="${x}" y="-6" width="1" height="7" fill="${SNOW}" opacity=".7"/><rect x="${x - 3}" y="-3" width="7" height="1" fill="${SNOW}" opacity=".7"/>`
      : `<rect x="${x}" y="-4" width="${size}" height="${size}" fill="${SNOW}" opacity="${(0.55 + rnd() * 0.45).toFixed(2)}"/>`;
    o += `<g class="sn" style="--h:${H + 12}px;--s:${sway}px;animation-duration:${dur}s;animation-delay:${delay}s">${flake}</g>`;
  }
  return `<g class="snow">${o}</g>`;
}

// lumpy snow cap sitting on a surface at y (cap grows upward)
export function snowCap(x, y, w, h = 5, seed = 1) {
  let sd = seed;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  let o = `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${SNOW}"/><rect x="${x}" y="${y - 1}" width="${w}" height="1" fill="${SNOW2}"/>`;
  for (let i = x; i < x + w - 4; i += 6 + Math.floor(rnd() * 8)) {
    const bw = 4 + Math.floor(rnd() * 3) * 2;
    o += `<rect x="${i}" y="${y - h - 2}" width="${Math.min(bw, x + w - i)}" height="2" fill="${SNOW}"/>`;
    if (rnd() > 0.7) o += `<rect x="${i + 1}" y="${y}" width="2" height="${2 + Math.floor(rnd() * 3)}" fill="${SNOW}"/>`; // drip / icicle
  }
  return o;
}

export function snowman(x, base, s = 2) {
  const w = "#f4f8ff", sh = "#c9d8f2", k = "#140b12";
  let o = px(1, 12, 12, 8, w, s) + px(0, 14, 14, 5, w, s) + px(1, 18, 12, 1, sh, s); // bottom
  o += px(3, 6, 8, 6, w, s) + px(2, 7, 10, 4, w, s); // middle
  o += px(4, 1, 6, 5, w, s) + px(5, 0, 4, 1, k, s) + px(4, -3, 6, 3, k, s) + px(3, 0, 8, 1, k, s); // head + top hat
  o += px(5, 2, 1, 1, k, s) + px(8, 2, 1, 1, k, s) + px(9, 3, 3, 1, "#ff8a2a", s) + px(5, 4, 3, 1, k, s); // face + carrot
  o += px(3, 6, 8, 1, "#d62b3a", s) + px(3, 7, 2, 4, "#d62b3a", s) + px(3, 9, 2, 1, "#2ecc71", s); // scarf
  o += px(7, 8, 1, 1, k, s) + px(7, 10, 1, 1, k, s) + px(7, 14, 1, 1, k, s);
  o += px(-3, 6, 4, 1, "#6b3a1f", s) + px(-4, 5, 1, 1, "#6b3a1f", s) + px(11, 7, 4, 1, "#6b3a1f", s) + px(15, 6, 1, 1, "#6b3a1f", s); // stick arms
  return `<g transform="translate(${x},${base - 20 * s})">${o}</g>`;
}

export function xmasTree(x, base, s = 2) {
  const g = "#1f8a4c", g2 = "#2ecc71";
  let o = px(6, 0, 2, 2, "#ffd34d", s) + px(5, 1, 4, 1, "#ffd34d", s);
  [[5, 2, 4], [4, 4, 6], [3, 6, 8], [4, 8, 6], [2, 10, 10], [1, 12, 12], [0, 14, 14]].forEach(([xx, y, w], i) => {
    o += px(xx, y, w, 2, i % 2 ? g : g2, s) + px(xx, y, w, 1, "#eef4ff", s);
  });
  o += px(6, 16, 2, 2, "#6b3a1f", s);
  const bulbs = [[6, 4, "#ff3d4e"], [4, 7, "#ffd34d"], [9, 8, "#7aa8ff"], [5, 11, "#ff7ab0"], [10, 12, "#ffd34d"], [3, 14, "#7aa8ff"], [8, 15, "#ff3d4e"], [12, 14, "#5df2c4"]];
  bulbs.forEach(([bx, by, c], i) => (o += `<rect class="bulb" style="animation-delay:${(i % 3) * 0.4}s" x="${bx * s}" y="${by * s}" width="${s}" height="${s}" fill="${c}"/>`));
  // gifts
  o += px(-5, 13, 5, 5, "#d62b3a", s) + px(-3, 13, 1, 5, "#ffd34d", s) + px(14, 14, 5, 4, "#7aa8ff", s) + px(16, 14, 1, 4, "#fff1c4", s);
  return `<g transform="translate(${x},${base - 18 * s})">${o}</g>`;
}

export function santaHat(x, y, s = 2) {
  const o = px(2, 4, 12, 3, "#f4f8ff", s) + px(4, 1, 8, 3, "#d62b3a", s) + px(6, 0, 6, 1, "#d62b3a", s) + px(12, 1, 3, 2, "#d62b3a", s) + px(15, 2, 2, 2, "#f4f8ff", s);
  return `<g transform="translate(${x},${y})">${o}</g>`;
}

export const XMAS_LIGHTS = ["#ff3d4e", "#ffd34d", "#2ecc71", "#7aa8ff"];

export const WINTER_CSS = `
.walk{transform:translate(var(--ax),var(--ay));animation-name:walk;animation-timing-function:linear;animation-iteration-count:infinite;animation-fill-mode:both}
@keyframes walk{from{transform:translate(var(--ax),var(--ay))}to{transform:translate(var(--bx),var(--by))}}
.pw{offset-rotate:auto;offset-distance:0%;animation-name:pw;animation-timing-function:linear;animation-iteration-count:infinite;animation-fill-mode:both}
@keyframes pw{from{offset-distance:0%}to{offset-distance:100%}}
.lA{animation:lg .3s steps(1) infinite}.lB{animation:lg .3s steps(1) infinite reverse}
@keyframes lg{0%{opacity:1}50%{opacity:0}}
.bob{animation:bob .6s ease-in-out infinite alternate}@keyframes bob{to{transform:translateY(-3px)}}
.nose{animation:nose 1s steps(1) infinite}@keyframes nose{50%{opacity:.25}}
.sn{animation-name:sn;animation-timing-function:linear;animation-iteration-count:infinite}
@keyframes sn{0%{transform:translate(0,0)}25%{transform:translate(var(--s),calc(var(--h)*.25))}50%{transform:translate(0,calc(var(--h)*.5))}75%{transform:translate(calc(var(--s)*-1),calc(var(--h)*.75))}100%{transform:translate(0,var(--h))}}
@media (prefers-reduced-motion:reduce){.walk,.pw,.lA,.lB,.bob,.nose,.sn{animation:none!important}.sn{display:none}}`;
