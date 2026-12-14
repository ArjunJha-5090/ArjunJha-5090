// Builds assets/hero.svg (pixel-art rooftop at dusk, laptop scrolls latest commits)
// and assets/stats.svg (repo stats + language bar) from live GitHub data.
// Runs with plain Node 20+, no dependencies. Falls back to built-in data offline.
import { writeFileSync, mkdirSync } from "node:fs";

const USER = process.env.GH_USER || "ArjunJha-5090";
const NAME = "ARJUN JHA";
const TOKEN = process.env.GITHUB_TOKEN || "";

const FALLBACK_COMMITS = [
  "gns: Optimise the site for phones",
  "gns: Mandatory disclosure in CBSE format",
  "gns: Forms deliver via Web3Forms",
  "gns: Admin: password sign-in",
  "gns: Add 41st Foundation Day photos",
  "gns: Flashing CBSE disclosure link",
  "gns: Gyanis AI chat assistant",
  "gns: Campus tour + 40-years timeline",
];

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "profile-readme-builder",
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    },
  });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

async function loadData() {
  try {
    const repos = (await gh(`/users/${USER}/repos?per_page=100&sort=pushed&type=owner`))
      .filter((r) => !r.fork && r.name.toLowerCase() !== USER.toLowerCase() && r.name !== "my-profile");
    const commits = [];
    for (const r of repos.slice(0, 5)) {
      try {
        const list = await gh(`/repos/${USER}/${r.name}/commits?per_page=6&author=${USER}`);
        const own = list.length ? list : await gh(`/repos/${USER}/${r.name}/commits?per_page=6`);
        for (const c of own)
          commits.push({ t: c.commit.author.date, s: `${r.name}: ${c.commit.message.split("\n")[0]}` });
      } catch {}
    }
    commits.sort((a, b) => (a.t < b.t ? 1 : -1));
    const langs = {};
    for (const r of repos.slice(0, 30)) {
      try {
        for (const [k, v] of Object.entries(await gh(`/repos/${USER}/${r.name}/languages`)))
          langs[k] = (langs[k] || 0) + v;
      } catch {}
    }
    return {
      commits: commits.length ? commits.slice(0, 8).map((c) => c.s) : FALLBACK_COMMITS,
      repos: repos.length,
      stars: repos.reduce((a, r) => a + r.stargazers_count, 0),
      langs: Object.keys(langs).length ? langs : { TypeScript: 528437, CSS: 72226, JavaScript: 5790 },
      lastPush: repos[0]?.pushed_at?.slice(0, 10) || "",
    };
  } catch (e) {
    console.warn("GitHub API unavailable, using fallback data:", e.message);
    return {
      commits: FALLBACK_COMMITS, repos: 1, stars: 0,
      langs: { TypeScript: 528437, CSS: 72226, JavaScript: 5790 }, lastPush: "",
    };
  }
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
const r = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

// deterministic pseudo-random so the scene doesn't jitter between builds
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function hero({ commits }) {
  const W = 960, H = 360;
  const out = [];

  // --- sky: stepped dusk bands (pixel gradient)
  const bands = ["#1b1036", "#251447", "#331a58", "#4a2066", "#6a2a6e", "#8f3570", "#b8466c", "#d85d62", "#ee7f58", "#f7a35a"];
  bands.forEach((c, i) => out.push(r(0, i * 24, W, 24, c)));

  // stars in the upper bands
  let stars = "";
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(rnd() * W / 4) * 4, y = Math.floor(rnd() * 26) * 4;
    const d = (rnd() * 4).toFixed(1);
    stars += `<rect class="tw" style="animation-delay:${d}s" x="${x}" y="${y}" width="${rnd() > 0.85 ? 4 : 2}" height="${rnd() > 0.85 ? 4 : 2}" fill="#fff6d8"/>`;
  }
  out.push(stars);

  // moon (crescent) top-left
  out.push(`<circle cx="110" cy="52" r="16" fill="#fff1c4"/><circle cx="118" cy="46" r="14" fill="#1b1036"/>`);

  // setting sun with glow rings
  const sx = 700, sy = 222;
  out.push(`<g class="glow"><circle cx="${sx}" cy="${sy}" r="70" fill="#ffb36b" opacity=".18"/><circle cx="${sx}" cy="${sy}" r="52" fill="#ffc27a" opacity=".25"/></g>`);
  for (let dy = -40; dy <= 40; dy += 4) {
    const half = Math.floor(Math.sqrt(40 * 40 - dy * dy) / 4) * 4;
    out.push(r(sx - half, sy + dy, half * 2, 4, dy < -16 ? "#ffe08a" : dy < 8 ? "#ffc864" : "#ff9f4d"));
  }

  // clouds drifting
  const cloud = (x, y, c) =>
    `${r(x, y, 64, 8, c)}${r(x + 12, y - 8, 36, 8, c)}${r(x - 12, y + 8, 96, 8, c)}`;
  out.push(`<g class="drift">${cloud(180, 118, "#c25a78")}${cloud(520, 92, "#a9486f")}${cloud(860, 130, "#d16d6c")}</g>`);

  // birds
  const bird = (x, y) => `<path d="M${x} ${y}h4v4h4v-4h4v-4h4v4h-4v4h-8v-4h-4z" fill="#2a1638"/>`;
  out.push(`<g class="birds">${bird(0, 70)}${bird(26, 60)}${bird(50, 76)}</g>`);

  // kite with string, bobbing
  out.push(`<g class="kite">
    <path d="M858 40 L882 68 L858 96 L834 68 Z" fill="#ff3d6e"/>
    <path d="M858 40 L882 68 L858 68 Z" fill="#ffd34d"/>
    <path d="M834 68 L858 96 L858 68 Z" fill="#2ec4b6"/>
    ${r(856, 96, 4, 4, "#ffd34d")}${r(852, 104, 4, 4, "#ff3d6e")}${r(856, 112, 4, 4, "#2ec4b6")}
  </g>
  <path d="M858 96 Q 800 200 760 268" stroke="#f6e7c8" stroke-width="1" fill="none" opacity=".55"/>`);

  // --- skyline silhouettes (back row then front row) with blinking windows
  const skyline = (row, color, base, minH, maxH, winColor) => {
    let x = -8, s = "", w = "";
    while (x < W) {
      const bw = 28 + Math.floor(rnd() * 8) * 8, bh = minH + Math.floor(rnd() * ((maxH - minH) / 8)) * 8;
      s += r(x, base - bh, bw, bh + 40, color);
      if (rnd() > 0.6) s += r(x + bw / 2 - 2, base - bh - 16, 4, 16, color); // antenna / water tank
      if (rnd() > 0.7) s += r(x + 6, base - bh - 10, 16, 10, color);
      for (let wy = base - bh + 8; wy < base - 4; wy += 12)
        for (let wx = x + 6; wx < x + bw - 6; wx += 10)
          if (rnd() > 0.72)
            w += `<rect class="${rnd() > 0.7 ? "blink" : ""}" style="animation-delay:${(rnd() * 6).toFixed(1)}s" x="${wx}" y="${wy}" width="4" height="6" fill="${winColor}"/>`;
      x += bw + (row ? 0 : 4);
    }
    return s + w;
  };
  out.push(skyline(0, "#3a1f52", 262, 40, 112, "#ffcf6e"));
  out.push(skyline(1, "#24123a", 270, 24, 72, "#ffe39a"));

  // fairy lights string across the top
  let lights = `<path d="M0 18 Q 240 70 480 30 T 960 22" stroke="#2a1830" stroke-width="2" fill="none"/>`;
  const lc = ["#ff5d8f", "#ffd34d", "#5df2c4", "#7aa8ff"];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    // approximate points on the two quadratic halves
    const half = t < 0.5 ? t * 2 : (t - 0.5) * 2;
    const [p0, p1, p2] = t < 0.5 ? [[0, 18], [240, 70], [480, 30]] : [[480, 30], [720, -10], [960, 22]];
    const q = (a, b, c) => (1 - half) ** 2 * a + 2 * (1 - half) * half * b + half ** 2 * c;
    const x = Math.round(q(p0[0], p1[0], p2[0])), y = Math.round(q(p0[1], p1[1], p2[1]));
    lights += `${r(x - 1, y, 2, 4, "#2a1830")}<rect class="bulb" style="animation-delay:${(i % 4) * 0.4}s" x="${x - 3}" y="${y + 4}" width="6" height="8" fill="${lc[i % 4]}"/>`;
  }
  out.push(lights);

  // --- rooftop parapet (brick wall) + floor
  out.push(r(0, 262, W, 98, "#6b3326"));
  out.push(r(0, 256, W, 8, "#a5523b"));
  out.push(r(0, 254, W, 4, "#c76a4b"));
  let bricks = "";
  for (let y = 268; y < 360; y += 12)
    for (let x = ((y / 12) % 2) * 16 - 16; x < W; x += 32) bricks += r(x, y, 2, 12, "#55271c");
  for (let y = 276; y < 360; y += 12) bricks += r(0, y, W, 2, "#55271c");
  out.push(bricks);

  // --- neon sign (left), hanging on the wall
  const sgx = 20, sgy = 146;
  out.push(`<g>
    ${r(sgx + 30, sgy - 128, 2, 128, "#2a1830")}${r(sgx + 210, sgy - 112, 2, 112, "#2a1830")}
    ${r(sgx, sgy, 240, 64, "#140b22")}${r(sgx + 4, sgy + 4, 232, 56, "#1d1030")}
    <rect x="${sgx + 2}" y="${sgy + 2}" width="236" height="60" fill="none" stroke="#5df2c4" stroke-width="2" class="neonb"/>
    <text x="${sgx + 120}" y="${sgy + 42}" text-anchor="middle" class="neon" font-family="'Courier New',Courier,monospace" font-weight="700" font-size="28" letter-spacing="3" fill="#ff7ab0">${NAME}</text>
  </g>`);

  // --- low table + laptop (center)
  const tx = 330, ty = 300;
  out.push(r(tx - 20, ty, 340, 10, "#8a5a3b") + r(tx - 20, ty + 10, 340, 4, "#5e3a25") +
    r(tx - 8, ty + 14, 10, 46, "#5e3a25") + r(tx + 298, ty + 14, 10, 46, "#5e3a25"));

  const lx = 370, ly = 136, lw = 240, lh = 136; // screen
  out.push(r(lx - 8, ly - 8, lw + 16, lh + 16, "#2b2d3a") + r(lx - 4, ly - 4, lw + 8, lh + 8, "#11131c") + r(lx, ly, lw, lh, "#0b1410"));
  out.push(r(lx + lw / 2 - 2, ly - 6, 4, 2, "#5df2c4")); // camera light
  out.push(`<path d="M${lx - 20} ${ty} L${lx - 8} ${ly + lh + 8} H${lx + lw + 8} L${lx + lw + 20} ${ty} Z" fill="#3a3d4e"/>`);
  let keys = "";
  for (let ky = ly + lh + 12; ky < ty - 8; ky += 4) for (let kx = lx + 4 + (ky % 8); kx < lx + lw - 8; kx += 10) keys += r(kx, ky, 7, 2, "#2b2d3a");
  out.push(keys + r(lx + lw / 2 - 24, ty - 6, 48, 4, "#4a4e63"));
  // screen glow on wall
  out.push(`<ellipse cx="${lx + lw / 2}" cy="${ly + lh / 2}" rx="${lw * 0.9}" ry="${lh}" fill="#5df2c4" opacity=".05"/>`);

  // terminal contents
  const lineH = 13, chars = 37;
  const lines = commits.map((c) => esc(clip(c, chars)));
  const block = (off) =>
    lines.map((l, i) => {
      const [repo, ...rest] = l.split(": ");
      const msg = rest.join(": ");
      return `<text x="${lx + 10}" y="${off + i * lineH}"><tspan fill="#ffd34d">${msg ? repo + ":" : ""}</tspan>${msg ? " " + msg : repo}</text>`;
    }).join("");
  const top = ly + 46, total = lines.length * lineH;
  out.push(`<defs><clipPath id="scr"><rect x="${lx}" y="${ly + 35}" width="${lw}" height="${lh - 37}"/></clipPath></defs>`);
  out.push(`<g font-family="'Courier New',Courier,monospace" font-size="10.5" fill="#7dffa8">
    ${r(lx, ly, lw, 16, "#16241c")}
    ${r(lx + 6, ly + 5, 6, 6, "#ff5f56")}${r(lx + 16, ly + 5, 6, 6, "#ffbd2e")}${r(lx + 26, ly + 5, 6, 6, "#27c93f")}
    <text x="${lx + lw / 2}" y="${ly + 12}" text-anchor="middle" fill="#6b8f7a" font-size="9">~/arjun — zsh</text>
    <text x="${lx + 10}" y="${ly + 30}"><tspan fill="#ff7ab0">➜</tspan> <tspan fill="#5df2c4">~</tspan> git log --oneline<tspan class="cur" fill="#7dffa8">▌</tspan></text>
    <g clip-path="url(#scr)"><g class="scroll" style="--h:${-total}px">${block(top)}${block(top + total)}</g></g>
  </g>`);
  // scanlines over the screen
  let scan = "";
  for (let y = ly; y < ly + lh; y += 3) scan += r(lx, y, lw, 1, "#000");
  out.push(`<g opacity=".18">${scan}</g>`);

  // --- kulhad chai with steam (right of laptop)
  const cx = 622, cy = 270;
  out.push(r(cx, cy, 24, 30, "#b5562f") + r(cx - 2, cy - 4, 28, 6, "#d77546") + r(cx + 2, cy - 2, 20, 2, "#7a3e1f") + r(cx + 4, cy + 6, 4, 18, "#c96a3d"));
  out.push(`<g class="steam" fill="#fff" opacity=".55">${r(cx + 6, cy - 16, 4, 8, "#fff")}${r(cx + 10, cy - 26, 4, 10, "#fff")}${r(cx + 14, cy - 18, 4, 8, "#fff")}</g>`);

  // --- tulsi plant in a pot on the parapet (left of table)
  const px = 266, py = 222;
  out.push(r(px, py + 10, 36, 26, "#c4653d") + r(px - 4, py + 4, 44, 8, "#e07d50") + r(px + 4, py + 16, 6, 16, "#d7744a"));
  out.push(`<g class="sway">${r(px + 16, py - 40, 4, 46, "#2f7a3b")}${r(px + 4, py - 28, 12, 8, "#46a352")}${r(px + 20, py - 36, 14, 8, "#46a352")}${r(px + 2, py - 12, 14, 8, "#5cbf5f")}${r(px + 20, py - 18, 14, 8, "#5cbf5f")}${r(px + 12, py - 50, 12, 10, "#5cbf5f")}${r(px + 16, py - 56, 4, 6, "#9b4fb0")}</g>`);

  // --- pigeon on the parapet (right), bobbing head
  const gx = 800, gy = 236;
  out.push(`<g>
    ${r(gx, gy + 6, 34, 14, "#8d93a8")}${r(gx + 4, gy + 4, 22, 4, "#a3a9bd")}${r(gx - 8, gy + 8, 10, 6, "#6e7488")}
    ${r(gx + 10, gy + 20, 2, 4, "#ff8a5c")}${r(gx + 22, gy + 20, 2, 4, "#ff8a5c")}
    <g class="peck">${r(gx + 28, gy - 6, 12, 14, "#6e7488")}${r(gx + 30, gy + 4, 8, 4, "#5fb38a")}${r(gx + 34, gy - 2, 2, 2, "#111")}${r(gx + 40, gy, 4, 2, "#e0b48a")}</g>
  </g>`);

  // little speaker with music notes (far right)
  out.push(r(880, 270, 40, 52, "#2b2d3a") + `<circle cx="900" cy="284" r="7" fill="#11131c"/><circle cx="900" cy="306" r="10" fill="#11131c"/><circle cx="900" cy="306" r="4" fill="#3a3d4e"/>`);
  out.push(`<g class="note" fill="#ffd34d">${r(908, 248, 4, 12, "#ffd34d")}${r(902, 256, 8, 6, "#ffd34d")}${r(912, 248, 6, 4, "#ffd34d")}</g>`);
  out.push(`<g class="note n2" fill="#5df2c4">${r(884, 244, 4, 10, "#5df2c4")}${r(878, 252, 8, 5, "#5df2c4")}</g>`);

  const css = `
  .tw{animation:tw 3s steps(2) infinite}
  @keyframes tw{0%,100%{opacity:1}50%{opacity:.15}}
  .blink{animation:bl 7s steps(1) infinite}
  @keyframes bl{0%,60%{opacity:1}61%,100%{opacity:.08}}
  .bulb{animation:bu 1.6s steps(1) infinite}
  @keyframes bu{0%,49%{opacity:1}50%,100%{opacity:.35}}
  .neon{filter:drop-shadow(0 0 6px #ff3d8f);animation:fl 6s infinite}
  .neonb{filter:drop-shadow(0 0 4px #5df2c4)}
  @keyframes fl{0%,19%,23%,60%,64%,100%{opacity:1}20%,22%,62%{opacity:.35}}
  .scroll{animation:sc 16s linear infinite}
  @keyframes sc{to{transform:translateY(var(--h))}}
  .cur{animation:cu 1s steps(1) infinite}
  @keyframes cu{50%{opacity:0}}
  .steam{animation:st 2.4s ease-in-out infinite}
  @keyframes st{0%{transform:translateY(4px);opacity:0}40%{opacity:.6}100%{transform:translateY(-10px);opacity:0}}
  .kite{animation:ki 4s ease-in-out infinite;transform-origin:858px 96px}
  @keyframes ki{0%,100%{transform:rotate(-6deg) translateY(0)}50%{transform:rotate(6deg) translateY(-6px)}}
  .drift{animation:dr 60s linear infinite alternate}
  @keyframes dr{to{transform:translateX(-60px)}}
  .birds{animation:bd 22s linear infinite}
  @keyframes bd{from{transform:translate(-80px,0)}to{transform:translate(1040px,-30px)}}
  .sway{animation:sw 3.5s ease-in-out infinite;transform-origin:284px 228px}
  @keyframes sw{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
  .peck{animation:pk 3s steps(1) infinite}
  @keyframes pk{0%,70%{transform:translate(0,0)}71%,85%{transform:translate(4px,8px)}86%,100%{transform:translate(0,0)}}
  .note{animation:nt 2.8s ease-out infinite}
  .n2{animation-delay:1.4s}
  @keyframes nt{0%{transform:translateY(8px);opacity:0}30%{opacity:1}100%{transform:translateY(-24px);opacity:0}}
  .glow{animation:gl 5s ease-in-out infinite}
  @keyframes gl{50%{opacity:.6}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" shape-rendering="crispEdges" role="img" aria-label="Pixel-art rooftop at dusk: a neon ${NAME} sign, a laptop scrolling recent commits, chai, a kite and the city skyline">
<style>${css}</style>
<clipPath id="frame"><rect width="${W}" height="${H}" rx="14"/></clipPath>
<g clip-path="url(#frame)">${out.join("\n")}</g>
</svg>`;
}

const LANG_COLORS = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", CSS: "#a970ff", HTML: "#e34c26", Python: "#3572A5",
  Java: "#b07219", "C++": "#f34b7d", C: "#7c8a99", Dart: "#00B4AB", Kotlin: "#A97BFF", Go: "#00ADD8",
  Rust: "#dea584", Shell: "#89e051", SCSS: "#c6538c", Vue: "#41b883",
};

function stats({ repos, stars, langs, lastPush, commits }) {
  const W = 960, H = 170;
  const total = Object.values(langs).reduce((a, b) => a + b, 0);
  const top = Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const tiles = [
    [String(repos), "PUBLIC REPOS"],
    [String(stars), "STARS EARNED"],
    [String(top.length ? top[0][0] : "-"), "MAIN LANGUAGE"],
    [lastPush || "today", "LAST PUSH"],
  ];
  let s = "";
  tiles.forEach(([v, l], i) => {
    const x = 24 + i * 232;
    s += `<g>${r(x, 20, 216, 72, "#1d1030")}${r(x, 20, 216, 4, ["#ff7ab0", "#ffd34d", "#5df2c4", "#7aa8ff"][i])}
      <text x="${x + 16}" y="62" font-size="${v.length > 8 ? 20 : 26}" font-weight="700" fill="#fff1c4">${esc(v)}</text>
      <text x="${x + 16}" y="82" font-size="10" letter-spacing="2" fill="#a98fc4">${l}</text></g>`;
  });
  // language bar
  let x = 24;
  const barW = W - 48;
  s += r(24, 110, barW, 14, "#1d1030");
  top.forEach(([k, v], i) => {
    const w = i === top.length - 1 ? 24 + barW - x : Math.max(4, Math.round((v / total) * barW / 4) * 4);
    s += `<rect class="grow" style="animation-delay:${i * 0.15}s" x="${x}" y="110" width="${w}" height="14" fill="${LANG_COLORS[k] || "#8d93a8"}"/>`;
    x += w;
  });
  let lx = 24;
  top.forEach(([k, v]) => {
    const label = `${k} ${((v / total) * 100).toFixed(1)}%`;
    s += `${r(lx, 140, 10, 10, LANG_COLORS[k] || "#8d93a8")}<text x="${lx + 16}" y="149" font-size="11" fill="#d9c9ec">${esc(label)}</text>`;
    lx += 26 + label.length * 7.2;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Courier New',Courier,monospace" shape-rendering="crispEdges" role="img" aria-label="GitHub stats: ${repos} public repos, ${stars} stars, main language ${top[0]?.[0] || ""}">
<style>.grow{transform-box:fill-box;transform-origin:left;animation:g 1.2s steps(12) both}@keyframes g{from{transform:scaleX(0)}}@media (prefers-reduced-motion:reduce){.grow{animation:none}}</style>
<rect width="${W}" height="${H}" rx="14" fill="#140b22"/>${s}
</svg>`;
}

const data = await loadData();
mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });
writeFileSync(new URL("../assets/hero.svg", import.meta.url), hero(data));
writeFileSync(new URL("../assets/stats.svg", import.meta.url), stats(data));
console.log(`hero.svg + stats.svg built (${data.commits.length} commits, ${data.repos} repos)`);
