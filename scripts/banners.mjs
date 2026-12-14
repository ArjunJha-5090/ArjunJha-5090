// Pixel-art project banners in the same dusk style as hero.svg.
// node scripts/banners.mjs  ->  assets/projects/<slug>.svg (wide banner) and <slug>-card.svg (profile card)
import { writeFileSync, mkdirSync } from "node:fs";
import { snowfall, snowCap, WINTER_CSS } from "./winter.mjs";

export const PROJECTS = [
  {
    slug: "gns", repo: "gns", title: "GYAN NIKETAN", tagline: "School website · Gyanis AI · no-code admin",
    tags: ["Next.js", "TypeScript", "Claude API"], accent: "#ffd34d", accent2: "#ff7ab0", dark: "#e9dcc4", light: "#4a6fd8",
    icon: [
      ".....ab.....",
      ".....aa.....",
      ".....c......",
      "....cccc....",
      "...cddddc...",
      "..cddddddc..",
      ".cccccccccc.",
      ".cdcdcdcdcc.",
      ".cdcdcdcdcc.",
      ".cccc..cccc.",
      ".cccc..cccc.",
      "cccccccccccc",
    ],
  },
  {
    slug: "nutjee", repo: "Nutjee", title: "NUTJEE", tagline: "Dry-fruit store · Razorpay · seller dashboard",
    tags: ["Next.js", "Postgres", "Drizzle"], accent: "#e9a15b", accent2: "#5df2c4",
    icon: [
      "....cc......",
      "...cbbc.....",
      "..cbaabc....",
      "..cbaaabc...",
      ".cbaaaabc...",
      ".cbaadaabc..",
      ".cbaadaabc..",
      "..cbaaaabc..",
      "..cbaaabc...",
      "...cbaabc...",
      "....cbbc....",
      ".....cc.....",
    ],
  },
  {
    slug: "sodality", repo: "sodality", title: "SODALITY", tagline: "Studio site · dotted-sun canvas · हिंदी / EN",
    tags: ["Next.js", "Framer Motion", "Canvas"], accent: "#ffb84d", accent2: "#ff7ab0",
    icon: [
      ".....a......",
      ".a...a...a..",
      "..a.bbb.a...",
      "...bdddbb...",
      "..bddddbbb..",
      "aabddbbbbbaa",
      "..bdbbbbbb..",
      "..bbbbbbbb..",
      "...bbbbbb...",
      "..a.bbb.a...",
      ".a...a...a..",
      ".....a......",
    ],
  },
  {
    slug: "stealthscrub", repo: "gemma-hackathon", title: "STEALTHSCRUB", tagline: "Local PII redaction · OCR · Gemma 2 on Ollama",
    tags: ["Node.js", "Tesseract", "Gemma 2"], accent: "#5df2c4", accent2: "#7aa8ff",
    icon: [
      "cccccccccccc",
      "caaaaaaaaaac",
      "caaaabbaaaac",
      "caaabaabaaac",
      "caaabaabaaac",
      "caabbbbbbaac",
      "caabbddbbaac",
      ".cabbddbbac.",
      ".caabbbbaac.",
      "..caaaaaac..",
      "...caaaac...",
      "....cccc....",
    ],
  },
  {
    slug: "afraa", repo: "afraa-restaurant-patna", title: "AFRAA", tagline: "Restaurant & lounge, Patna · menu · reservations",
    tags: ["Next.js", "Tailwind", "Motion"], accent: "#ff7ab0", accent2: "#ffd34d",
    icon: [
      "..........b.",
      ".........bb.",
      "cccccccccccc",
      ".caaaaaaaac.",
      "..caadaaac..",
      "...caaaac...",
      "....caac....",
      ".....cc.....",
      ".....cc.....",
      ".....cc.....",
      "....cccc....",
      "..cccccccc..",
    ],
  },
  {
    slug: "exospend", repo: "ExoSpend", title: "EXOSPEND", tagline: "Desktop finance suite · natural-language logging",
    tags: ["Python", "CustomTkinter", "SQLite"], accent: "#7aa8ff", accent2: "#ffd34d",
    icon: [
      "...cccccc...",
      "..cbbbbbbc..",
      ".cbbaaaabbc.",
      "cbbaabbaabbc",
      "cbaabaabaabc",
      "cbaaabbbaabc",
      "cbaaaaabaabc",
      "cbaabbbaaabc",
      "cbbaabaaabbc",
      ".cbbaaaabbc.",
      "..cbbbbbbc..",
      "...cccccc...",
    ],
  },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const r = (x, y, w, h, f, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${extra}/>`;

function banner(p, { W, H, card }) {
  let seed = [...p.slug].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483647 || 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const o = [];
  const bands = ["#1b1036", "#251447", "#331a58", "#4a2066", "#6a2a6e", "#8f3570", "#b8466c", "#d85d62"];
  const bh = Math.ceil(H / bands.length);
  bands.forEach((c, i) => o.push(r(0, i * bh, W, bh, c)));
  for (let i = 0; i < W / 18; i++)
    o.push(`<rect class="tw" style="animation-delay:${(rnd() * 4).toFixed(1)}s" x="${Math.floor(rnd() * W / 4) * 4}" y="${Math.floor(rnd() * H * 0.45 / 4) * 4}" width="2" height="2" fill="#fff6d8"/>`);

  // skyline at the bottom
  let x = -6;
  const base = H - 18;
  while (x < W) {
    const w = 24 + Math.floor(rnd() * 6) * 8, h = card ? 10 + Math.floor(rnd() * 3) * 6 : 14 + Math.floor(rnd() * 4) * 6;
    o.push(r(x, base - h, w, h + 20, "#24123a") + snowCap(x, base - h, w, 3, Math.floor(rnd() * 1e6) + 1));
    for (let wy = base - h + 6; wy < base - 4; wy += 10)
      for (let wx = x + 5; wx < x + w - 5; wx += 9)
        if (rnd() > 0.75) o.push(`<rect class="${rnd() > 0.6 ? "bl" : ""}" style="animation-delay:${(rnd() * 6).toFixed(1)}s" x="${wx}" y="${wy}" width="3" height="5" fill="#ffd98a"/>`);
    x += w;
  }
  o.push(r(0, base, W, 18, "#6b3326") + r(0, base, W, 4, "#c76a4b") + snowCap(0, base + 2, W, 4, 77));

  // icon
  const px = card ? 7 : 10, ix = card ? 24 : 64, iy = card ? 30 : (H - 12 * px) / 2 - 10;
  const pal = { a: p.accent, b: p.accent2, c: p.dark || "#140b22", d: p.light || "#fff1c4" };
  let icon = "";
  p.icon.forEach((row, y) => [...row].forEach((ch, xx) => { if (pal[ch]) icon += r(ix + xx * px, iy + y * px, px, px, pal[ch]); }));
  o.push(`<g class="bob">${r(ix - 6, iy - 6, 12 * px + 12, 12 * px + 12, "#140b22", ' opacity=".35"')}${icon}</g>`);

  // text
  const tx = card ? ix + 12 * px + 22 : ix + 12 * px + 48;
  const ts = card ? Math.min(30, Math.floor((W - tx - 20) / (p.title.length * 0.68))) : 54;
  const ty = card ? 62 : iy + 56;
  o.push(`<text x="${tx + 3}" y="${ty + 3}" font-size="${ts}" font-weight="700" letter-spacing="${card ? 2 : 6}" fill="#140b22">${esc(p.title)}</text>`);
  o.push(`<text x="${tx}" y="${ty}" font-size="${ts}" font-weight="700" letter-spacing="${card ? 2 : 6}" fill="#fff1c4">${esc(p.title)}</text>`);
  o.push(r(tx, ty + 10, card ? 40 : 80, 4, p.accent) + `<rect class="cur" x="${tx + (card ? 44 : 86)}" y="${ty + 10}" width="${card ? 8 : 12}" height="4" fill="${p.accent}"/>`);

  // tagline (wraps to two lines on cards)
  const max = card ? Math.floor((W - tx - 16) / 7.2) : 80;
  const words = p.tagline.split(" "), lines = [""];
  for (const w of words) ((lines.at(-1) + " " + w).trim().length > max ? lines.push(w) : (lines[lines.length - 1] = (lines.at(-1) + " " + w).trim()));
  lines.forEach((l, i) => o.push(`<text x="${tx}" y="${ty + (card ? 36 : 44) + i * 16}" font-size="${card ? 12 : 16}" fill="#e6d4f5">${esc(l)}</text>`));

  // tech chips
  let cx = tx;
  const cy = ty + (card ? 36 + lines.length * 16 + 2 : 66);
  for (const t of p.tags) {
    const w = t.length * (card ? 6.6 : 7.8) + 16;
    o.push(r(cx, cy, w, card ? 18 : 22, "#140b22", ' opacity=".75"') + r(cx, cy, 3, card ? 18 : 22, p.accent) +
      `<text x="${cx + 9}" y="${cy + (card ? 13 : 15)}" font-size="${card ? 11 : 13}" fill="#fff1c4">${esc(t)}</text>`);
    cx += w + 8;
  }

  const css = WINTER_CSS + `.tw{animation:tw 3s steps(2) infinite}@keyframes tw{50%{opacity:.15}}
.bl{animation:bl 7s steps(1) infinite}@keyframes bl{60%{opacity:1}61%,100%{opacity:.1}}
.bob{animation:bo 3s steps(3) infinite}@keyframes bo{50%{transform:translateY(-4px)}}
.cur{animation:cu 1s steps(1) infinite}@keyframes cu{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Courier New',Courier,monospace" shape-rendering="crispEdges" role="img" aria-label="${esc(p.title)}: ${esc(p.tagline)}">
<style>${css}</style><clipPath id="c"><rect width="${W}" height="${H}" rx="12"/></clipPath>
<g clip-path="url(#c)">${o.join("")}${snowfall(W, H, card ? 45 : 80, 5, false)}</g></svg>`;
}

const dir = new URL("../assets/projects/", import.meta.url);
mkdirSync(dir, { recursive: true });
for (const p of PROJECTS) {
  writeFileSync(new URL(`${p.slug}.svg`, dir), banner(p, { W: 960, H: 240, card: false }));
  writeFileSync(new URL(`${p.slug}-card.svg`, dir), banner(p, { W: 460, H: 200, card: true }));
}
console.log(`built ${PROJECTS.length * 2} banners`);
