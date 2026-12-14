// Builds assets/hero.svg (pixel-art rooftop at dusk, laptop scrolls latest commits)
// and assets/stats.svg (repo stats + language bar) from live GitHub data.
// Runs with plain Node 20+, no dependencies. Falls back to built-in data offline.
import { writeFileSync, mkdirSync } from "node:fs";
import { walker, antTrail, firefly, pathWalker, BUG_CSS, PATH_CSS } from "./bugs.mjs";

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

// Weekly contribution counts for the last year: GraphQL calendar first, commit history as a fallback.
async function loadWeeks(repos) {
  if (TOKEN) {
    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json", "User-Agent": "profile-readme-builder" },
        body: JSON.stringify({ query: `{user(login:"${USER}"){contributionsCollection{contributionCalendar{totalContributions weeks{firstDay contributionDays{contributionCount}}}}}}` }),
      });
      const j = await res.json();
      const cal = j.data.user.contributionsCollection.contributionCalendar;
      return { kind: "contributions", list: cal.weeks.map((w) => ({ start: w.firstDay, n: w.contributionDays.reduce((a, d) => a + d.contributionCount, 0) })) };
    } catch (e) { console.warn("GraphQL calendar unavailable:", e.message); }
  }
  const now = Date.now(), WEEK = 7 * 864e5, list = [];
  for (let i = 52; i >= 0; i--) list.push({ start: new Date(now - i * WEEK).toISOString().slice(0, 10), n: 0 });
  const since = new Date(now - 53 * WEEK).toISOString();
  for (const r of repos.slice(0, 20)) {
    for (let page = 1; page <= 3; page++) {
      let cs = [];
      try { cs = await gh(`/repos/${USER}/${r.name}/commits?per_page=100&page=${page}&since=${since}`); } catch { break; }
      for (const c of cs) {
        const i = 52 - Math.floor((now - Date.parse(c.commit.author.date)) / WEEK);
        if (i >= 0 && i <= 52) list[i].n++;
      }
      if (cs.length < 100) break;
    }
  }
  return { kind: "commits", list };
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
    const weeks = await loadWeeks(repos);
    return {
      weeks,
      commits: commits.length ? commits.slice(0, 8).map((c) => c.s) : FALLBACK_COMMITS,
      repos: repos.length,
      stars: repos.reduce((a, r) => a + r.stargazers_count, 0),
      langs: Object.keys(langs).length ? langs : { TypeScript: 528437, CSS: 72226, JavaScript: 5790 },
      lastPush: repos[0]?.pushed_at?.slice(0, 10) || "",
    };
  } catch (e) {
    console.warn("GitHub API unavailable, using fallback data:", e.message);
    return {
      weeks: null, commits: FALLBACK_COMMITS, repos: 1, stars: 0,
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

  // moon (crescent) top-left
  const moon = `<g class="moon"><circle cx="110" cy="52" r="22" fill="#fff1c4" opacity=".12"/><circle cx="110" cy="52" r="16" fill="#fff1c4"/><circle cx="118" cy="46" r="14" fill="#140c2c"/></g>`;

  // setting sun with glow rings
  const sx = 700, sy = 222;
  out.push(`<g class="sunset"><g class="glow"><circle cx="${sx}" cy="${sy}" r="70" fill="#ffb36b" opacity=".18"/><circle cx="${sx}" cy="${sy}" r="52" fill="#ffc27a" opacity=".25"/></g>`);
  for (let dy = -40; dy <= 40; dy += 4) {
    const half = Math.floor(Math.sqrt(40 * 40 - dy * dy) / 4) * 4;
    out.push(r(sx - half, sy + dy, half * 2, 4, dy < -16 ? "#ffe08a" : dy < 8 ? "#ffc864" : "#ff9f4d"));
  }
  out.push(`</g>`);

  // clouds drifting
  const cloud = (x, y, c) =>
    `${r(x, y, 64, 8, c)}${r(x + 12, y - 8, 36, 8, c)}${r(x - 12, y + 8, 96, 8, c)}`;
  out.push(`<g class="drift">${cloud(180, 118, "#c25a78")}${cloud(520, 92, "#a9486f")}${cloud(860, 130, "#d16d6c")}</g>`);

  // birds
  const bird = (x, y) => `<path d="M${x} ${y}h4v4h4v-4h4v-4h4v4h-4v4h-8v-4h-4z" fill="#2a1638"/>`;
  out.push(`<g class="birds">${bird(0, 70)}${bird(26, 60)}${bird(50, 76)}</g>`);
  out.push(r(0, 0, W, 270, "#0a0620", ' class="night"'));
  out.push(`<g class="nightOnly">${stars}${moon}</g>`);
  const shoot = (x, y, cls) => `<g class="shoot ${cls}"><path d="M${x} ${y} l-60 30" stroke="#fff6d8" stroke-width="2" opacity=".9"/><path d="M${x} ${y} l-110 55" stroke="#fff6d8" stroke-width="1" opacity=".35"/></g>`;
  out.push(shoot(620, 30, "s1") + shoot(380, 20, "s2"));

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
    return s + `<g class="lit">${w}</g>`;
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
  out.push(r(0, 254, W, 106, "#0a0620", ' class="night" style="--n:.45"'));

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
  out.push(`<defs><radialGradient id="sg"><stop offset="0" stop-color="#5df2c4" stop-opacity=".22"/><stop offset="1" stop-color="#5df2c4" stop-opacity="0"/></radialGradient></defs><ellipse cx="${lx + lw / 2}" cy="${ly + lh / 2 + 20}" rx="${lw * 0.85}" ry="${lh * 0.9}" fill="url(#sg)" class="nightOnly"/>`);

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

  // --- bugs: ant trail on the parapet, ladybug on the wall, beetle on the table, fireflies at night
  out.push(antTrail([-60, 341], [1000, 341], 34, 6, 0, 2, "#1a0a08"));
  out.push(walker("ladybug", [1000, 318], [-40, 318], 46, 6));
  out.push(walker("beetle", [300, 285], [640, 285], 26, 12, 2));
  out.push(`<g class="nightOnly0">${[[180, 200], [300, 150], [560, 120], [760, 180], [860, 230], [120, 230], [450, 90]].map(([x, y], i) => firefly(x, y, i * 0.9)).join("")}</g>`);

  const css = BUG_CSS + `
  .night{opacity:0;animation:ng 36s ease-in-out infinite}
  @keyframes ng{0%,28%{opacity:0}46%,80%{opacity:var(--n,.78)}96%,100%{opacity:0}}
  .nightOnly0{animation:n0 36s ease-in-out infinite}
  @keyframes n0{0%,32%{opacity:0}48%,80%{opacity:1}94%,100%{opacity:0}}
  .nightOnly{animation:no 36s ease-in-out infinite}
  @keyframes no{0%,28%{opacity:.25}46%,80%{opacity:1}96%,100%{opacity:.25}}
  .sunset{animation:ss 36s ease-in-out infinite}
  @keyframes ss{0%,20%{transform:translateY(0)}44%,84%{transform:translateY(150px)}100%{transform:translateY(0)}}
  .lit{animation:li 36s steps(6) infinite}
  @keyframes li{0%,30%{opacity:.35}46%,80%{opacity:1}96%,100%{opacity:.35}}
  .shoot{opacity:0;animation:sh 36s linear infinite}
  .s2{animation-delay:5s}
  @keyframes sh{0%,52%{opacity:0;transform:translate(0,0)}53%{opacity:1}57%{opacity:0;transform:translate(-160px,80px)}100%{opacity:0}}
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
  s += antTrail([-40, 97], [W + 20, 97], 28, 4, 1, 2, "#e6d4f5");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Courier New',Courier,monospace" shape-rendering="crispEdges" role="img" aria-label="GitHub stats: ${repos} public repos, ${stars} stars, main language ${top[0]?.[0] || ""}">
<style>${BUG_CSS}.grow{transform-box:fill-box;transform-origin:left;animation:g 1.2s steps(12) both}@keyframes g{from{transform:scaleX(0)}}@media (prefers-reduced-motion:reduce){.grow{animation:none}}</style>
<rect width="${W}" height="${H}" rx="14" fill="#140b22"/>${s}
</svg>`;
}

function city({ weeks }) {
  const W = 960, H = 280;
  const list = weeks?.list?.length ? weeks.list.slice(-53) : null;
  const o = [];
  const bands = ["#0c0820", "#120c2c", "#1a1038", "#221446", "#2c1852", "#3a1f5e"];
  o.push(r(0, 0, W, H, "#140b22")); bands.forEach((c, i) => o.push(r(0, i * 40, W, 40, c)));
  let sd = 11; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 60; i++) o.push(`<rect class="tw" style="animation-delay:${(rnd() * 4).toFixed(1)}s" x="${Math.floor(rnd() * 240) * 4}" y="${Math.floor(rnd() * 22) * 4}" width="2" height="2" fill="#fff6d8"/>`);
  const ground = 230;
  if (!list) {
    o.push(`<text x="${W / 2}" y="140" text-anchor="middle" font-size="16" fill="#e6d4f5">the city is being built… check back soon</text>`);
  } else {
    const max = Math.max(1, ...list.map((w) => w.n));
    const total = list.reduce((a, w) => a + w.n, 0);
    const best = list.reduce((a, w) => (w.n > a.n ? w : a), list[0]);
    let streak = 0; for (let i = list.length - 1; i >= 0 && list[i].n > 0; i--) streak++;
    const bw = 14, gap = 3, x0 = Math.round((W - list.length * (bw + gap)) / 2);
    const shades = ["#3b2a5c", "#6a2f7a", "#b8466c", "#ff7ab0"];
    const top = [...list].sort((a, b) => b.n - a.n).slice(0, 4).filter((w) => w.n > 0);
    list.forEach((w, i) => {
      const x = x0 + i * (bw + gap);
      const h = w.n ? 12 + Math.round(((w.n / max) * 130) / 4) * 4 : 6;
      const shade = shades[w.n === 0 ? 0 : Math.min(3, Math.ceil((w.n / max) * 3))];
      let b = r(x, ground - h, bw, h, shade) + r(x, ground - h, bw, 2, "#ffffff", ' opacity=".12"');
      for (let wy = ground - h + 6; wy < ground - 4; wy += 8)
        for (const wx of [x + 3, x + 8])
          if (rnd() < Math.min(0.9, 0.15 + w.n / max)) b += `<rect class="${rnd() > 0.8 ? "bl" : ""}" style="animation-delay:${(rnd() * 6).toFixed(1)}s" x="${wx}" y="${wy}" width="3" height="4" fill="#ffd98a"/>`;
      if (top.includes(w)) b += r(x + 6, ground - h - 10, 2, 10, shade) + `<rect class="beacon" x="${x + 5}" y="${ground - h - 13}" width="4" height="4" fill="#ff3d6e"/>`;
      o.push(`<g class="rise" style="animation-delay:${(i * 0.03).toFixed(2)}s"><title>week of ${w.start}: ${w.n} ${weeks.kind}</title>${b}</g>`);
    });
    // month labels
    let last = "";
    list.forEach((w, i) => {
      const m = new Date(w.start + "T00:00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" });
      if (m !== last && i < list.length - 2) { o.push(`<text x="${x0 + i * (bw + gap)}" y="${ground + 40}" font-size="10" fill="#8d7aa8">${m}</text>`); last = m; }
    });
    // header
    o.push(`<text x="24" y="34" font-size="13" letter-spacing="3" fill="#a98fc4">MY YEAR IN CODE · EACH BUILDING IS A WEEK</text>`);
    const stat = (x, v, l, c) => `<text x="${x}" y="68" font-size="26" font-weight="700" fill="${c}">${v}</text><text x="${x}" y="84" font-size="10" letter-spacing="2" fill="#a98fc4">${l}</text>`;
    o.push(stat(24, total, weeks.kind.toUpperCase(), "#fff1c4") + stat(220, best.n, "BEST WEEK", "#ff7ab0") + stat(380, streak, "WEEK STREAK", "#5df2c4"));
  }
  // rail + train
  o.push(r(0, ground, W, 4, "#55271c") + r(0, ground + 4, W, 22, "#1a0f24"));
  let ties = ""; for (let x = 0; x < W; x += 12) ties += r(x, ground + 20, 8, 3, "#3a2433");
  o.push(ties + r(0, ground + 18, W, 2, "#8d93a8"));
  let train = "";
  for (let c = 0; c < 4; c++) {
    const cx = c * 50;
    train += r(cx, ground + 2, 46, 16, c === 3 ? "#ff7ab0" : "#7aa8ff") + r(cx, ground + 2, 46, 3, "#fff1c4", ' opacity=".5"');
    for (let wx = cx + 5; wx < cx + 40; wx += 10) train += r(wx, ground + 6, 6, 5, "#ffd98a");
    train += r(cx + 6, ground + 18, 6, 2, "#140b22") + r(cx + 34, ground + 18, 6, 2, "#140b22");
  }
  train += r(200, ground + 8, 10, 10, "#ff7ab0") + `<rect class="beacon" x="208" y="${ground + 10}" width="3" height="3" fill="#fff6d8"/>`;
  o.push(`<g class="train">${train}</g>`);
  o.push(antTrail([-40, ground - 13], [W + 20, ground - 13], 40, 5, 3, 2, "#cdb8e6"));
  o.push(walker("ladybug", [W + 20, ground + 26], [-40, ground + 26], 30, 0));
  o.push([[120, 170], [400, 150], [620, 170], [880, 140]].map(([x, y], i) => firefly(x, y, i * 1.3)).join(""));
  const css = BUG_CSS + `.tw{animation:tw 3s steps(2) infinite}@keyframes tw{50%{opacity:.15}}
.bl{animation:bl 7s steps(1) infinite}@keyframes bl{60%{opacity:1}61%,100%{opacity:.1}}
.beacon{animation:be 1.4s steps(1) infinite}@keyframes be{50%{opacity:.15}}
.rise{transform-box:fill-box;transform-origin:bottom;animation:ri .8s steps(8) both}@keyframes ri{from{transform:scaleY(0)}}
.train{animation:tr 14s linear infinite}@keyframes tr{from{transform:translateX(-230px)}to{transform:translateX(${W + 20}px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Courier New',Courier,monospace" shape-rendering="crispEdges" role="img" aria-label="My last year of GitHub activity drawn as a pixel city: one building per week">
<style>${css}</style><clipPath id="c"><rect width="${W}" height="${H}" rx="14"/></clipPath><g clip-path="url(#c)">${o.join("")}</g></svg>`;
}

function whoami() {
  const W = 960, H = 312, CH = 8.4; // char width for 14px Courier
  const steps = [
    ["whoami", ["Arjun Jha · full-stack developer · Patna, India"]],
    ["cat stack.txt", ["TypeScript  Next.js  React  Postgres  Node  Python"]],
    ["ls ~/shipped", ["gns/  nutjee/  sodality/  stealthscrub/  afraa/  exospend/"]],
    ["cat now.txt", ["building client sites & local-first AI tools"]],
    ["echo $OPEN_TO", ["freelance · internships · hackathon teams"]],
  ];
  const o = [r(0, 0, W, H, "#120b1e"), r(0, 0, W, 30, "#1d1030"), r(16, 11, 10, 10, "#ff5f56"), r(32, 11, 10, 10, "#ffbd2e"), r(48, 11, 10, 10, "#27c93f"),
    `<text x="${W / 2}" y="20" text-anchor="middle" font-size="12" fill="#8d7aa8">arjun@patna: ~</text>`];
  let t = 0.4, y = 58;
  const colors = ["#fff1c4", "#7dffa8", "#ffd34d", "#5df2c4", "#ff7ab0"];
  steps.forEach(([cmd, outs], i) => {
    const len = cmd.length, dur = len * 0.06;
    const prompt = `<tspan fill="#ff7ab0">➜</tspan> <tspan fill="#5df2c4">~</tspan> `;
    const px = 24 + 4 * CH;
    o.push(`<g class="show" style="animation-delay:${t.toFixed(2)}s"><text x="24" y="${y}" font-size="14" fill="#e6d4f5">${prompt}${esc(cmd)}</text>
      <rect class="type" style="--w:${(len * CH + 4).toFixed(1)}px;animation-delay:${t.toFixed(2)}s;animation-duration:${dur.toFixed(2)}s;animation-timing-function:steps(${len})" x="${px}" y="${y - 14}" width="${len * CH + 12}" height="19" fill="#120b1e"/></g>`);
    t += dur + 0.25;
    outs.forEach((line) => {
      y += 20;
      o.push(`<text class="show" style="animation-delay:${t.toFixed(2)}s" x="24" y="${y}" font-size="14" fill="${colors[i]}">${esc(line)}</text>`);
    });
    t += 0.35; y += 26;
  });
  o.push(`<text class="show" style="animation-delay:${t.toFixed(2)}s" x="24" y="${y}" font-size="14" fill="#e6d4f5"><tspan fill="#ff7ab0">➜</tspan> <tspan fill="#5df2c4">~</tspan> <tspan class="cur">█</tspan></text>`);
  o.push(walker("beetle", [W + 20, H - 22], [-40, H - 22], 22, 4));
  o.push(antTrail([-40, 12], [W + 20, 12], 30, 3, 8, 1.5, "#2a1838"));
  let scan = ""; for (let yy = 30; yy < H; yy += 3) scan += r(0, yy, W, 1, "#000");
  o.push(`<g opacity=".12">${scan}</g>`);
  const css = BUG_CSS + `.show{opacity:0;animation:sh .01s linear both}@keyframes sh{to{opacity:1}}
.type{animation-name:ty;animation-fill-mode:both}@keyframes ty{to{transform:translateX(var(--w))}}
.cur{animation:cu 1s steps(1) infinite}@keyframes cu{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.show{opacity:1;animation:none}.type{display:none}}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'Courier New',Courier,monospace" role="img" aria-label="Terminal: Arjun Jha, full-stack developer in Patna. Stack: TypeScript, Next.js, React, Postgres, Node, Python. Open to freelance, internships and hackathon teams.">
<style>${css}</style><clipPath id="c"><rect width="${W}" height="${H}" rx="12"/></clipPath><g clip-path="url(#c)">${o.join("")}</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="none" stroke="#3a1f5e" stroke-width="2"/></svg>`;
}

function divider(variant = 0) {
  const W = 960, H = 52, Y = 16; // wire shifted down so bugs walking on top have room
  const d = `M0 ${6 + Y} Q 240 ${34 + Y} 480 ${10 + Y} T 960 ${6 + Y}`;
  let s = `<path d="${d}" stroke="#3a1f5e" stroke-width="2" fill="none"/>`;
  const lc = ["#ff5d8f", "#ffd34d", "#5df2c4", "#7aa8ff"];
  for (let i = 1; i < 32; i++) {
    const t = i / 32, half = t < 0.5 ? t * 2 : (t - 0.5) * 2;
    const [p0, p1, p2] = t < 0.5 ? [[0, 6], [240, 34], [480, 10]] : [[480, 10], [720, -14], [960, 6]];
    const q = (a, b, c) => (1 - half) ** 2 * a + 2 * (1 - half) * half * b + half ** 2 * c;
    const x = Math.round(q(p0[0], p1[0], p2[0])), y = Math.round(q(p0[1], p1[1], p2[1])) + Y;
    s += `<rect class="bulb" style="animation-delay:${((i % 4) * 0.35).toFixed(2)}s" x="${x - 3}" y="${y + 2}" width="6" height="8" fill="${lc[i % 4]}"/>`;
  }
  const walkers = [
    () => [0, 1, 2, 3, 4].map((i) => pathWalker("ant", d, 30, -i * 0.9 - 4, 1.5, false, "#e6d4f5")).join(""),
    () => pathWalker("ladybug", d, 38, -10, 1.6, true) + [0, 1, 2].map((i) => pathWalker("ant", d, 26, -i * 0.8 - 14, 1.5, false, "#ffb3c7")).join(""),
    () => pathWalker("beetle", d, 34, -20, 1.6) + [[200, 14], [520, 8], [800, 12]].map(([x, y], i) => firefly(x, y + 6, i)).join(""),
  ];
  s += walkers[variant % walkers.length]();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" shape-rendering="crispEdges" role="img" aria-label="string of fairy lights with little bugs walking along it">
<style>${BUG_CSS}${PATH_CSS}.bulb{animation:bu 1.4s steps(1) infinite}@keyframes bu{50%{opacity:.3}}@media (prefers-reduced-motion:reduce){.bulb{animation:none}}</style>${s}</svg>`;
}

const data = await loadData();
mkdirSync(new URL("../assets/", import.meta.url), { recursive: true });
writeFileSync(new URL("../assets/hero.svg", import.meta.url), hero(data));
writeFileSync(new URL("../assets/stats.svg", import.meta.url), stats(data));
writeFileSync(new URL("../assets/city.svg", import.meta.url), city(data));
writeFileSync(new URL("../assets/whoami.svg", import.meta.url), whoami());
[0, 1, 2].forEach((v) => writeFileSync(new URL(`../assets/divider${v ? "-" + (v + 1) : ""}.svg`, import.meta.url), divider(v)));
console.log(`hero.svg + stats.svg built (${data.commits.length} commits, ${data.repos} repos)`);
