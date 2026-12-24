// One sheet of NX x NY cells. Each shape writes the four corners (P) and the colour (C) of every cell.
// p is the value of the slider, 0 to 1. t is the time in seconds.
export const NX = 96, NY = 60, N = NX * NY;
const L = 5, W = 3.1, PI = Math.PI, NW = NX + 1;
const node = new Float32Array(NW * (NY + 1) * 3), val = new Float32Array(NW * (NY + 1));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// Steel that takes heat tints: grey, straw, bronze, purple, blue. A second map is for values with a sign.
const rgb = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const ramp = stops => { const s = stops.map(rgb), out = new Float32Array(768);
  for (let i = 0; i < 256; i++) { const x = i / 255 * (s.length - 1), k = Math.min(s.length - 2, x | 0); for (let c = 0; c < 3; c++) out[i * 3 + c] = mix(s[k][c], s[k + 1][c], x - k); }
  return out; };
let HEAT, SIGN, KIND;
export function colours(dark) {
  const steel = dark ? '#8792a3' : '#c3cad4';
  HEAT = ramp([steel, '#e9c877', '#cf7f3f', '#94467f', '#3a5fc0']);
  SIGN = ramp(['#2c4fb0', '#6f8fd6', steel, '#e0a45a', '#b4552c']);
  KIND = [rgb('#3a5fc0'), rgb('#e0b04c'), rgb('#94467f'), rgb('#c9692f'), rgb('#5fa7b5'), rgb(steel)];
}
const paint = (C, i, map, x) => { const k = (clamp(x) * 255 | 0) * 3; C[i * 3] = map[k]; C[i * 3 + 1] = map[k + 1]; C[i * 3 + 2] = map[k + 2]; };
const paintKind = (C, i, k) => { C[i * 3] = KIND[k][0]; C[i * 3 + 1] = KIND[k][1]; C[i * 3 + 2] = KIND[k][2]; };

// A continuous surface: fn(u, v, out) gives x, y, z and the value for the colour at a node.
const o = [0, 0, 0, 0];
function surface(P, C, map, fn) {
  for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) { fn(i / NX, j / NY, o, k); node[k * 3] = o[0]; node[k * 3 + 1] = o[1]; node[k * 3 + 2] = o[2]; val[k] = o[3]; }
  for (let j = 0, c = 0; j < NY; j++) for (let i = 0; i < NX; i++, c++) {
    const a = j * NW + i, q = [a, a + NW, a + NW + 1, a + 1];
    for (let m = 0; m < 4; m++) for (let x = 0; x < 3; x++) P[c * 12 + m * 3 + x] = node[q[m] * 3 + x];
    paint(C, c, map, (val[a] + val[a + 1] + val[a + NW] + val[a + NW + 1]) / 4);
  }
}
const corner = (P, c, m, x, y, z) => { const k = c * 12 + m * 3; P[k] = x; P[k + 1] = y; P[k + 2] = z; };
const collapse = (P, C, c, x = 0, y = 0, z = 0) => { for (let m = 0; m < 4; m++) corner(P, c, m, x, y, z); paint(C, c, HEAT, 0); };

/* The sheet of the start page: a damped wave equation, solved on the nodes. */
const h = new Float32Array(NW * (NY + 1)), vel = new Float32Array(h.length);
export function push(x, z, depth) {
  const ci = (x / L + .5) * NX, cj = (z / W + .5) * NY, r = 4;
  for (let j = Math.max(0, cj - 9 | 0); j <= Math.min(NY, cj + 9); j++) for (let i = Math.max(0, ci - 9 | 0); i <= Math.min(NX, ci + 9); i++)
    vel[j * NW + i] -= depth * Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / (r * r));
}
export function step() {
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const k = j * NW + i, c = h[k];
    vel[k] = (vel[k] + .16 * ((i ? h[k - 1] : c) + (i < NX ? h[k + 1] : c) + (j ? h[k - NW] : c) + (j < NY ? h[k + NW] : c) - 4 * c) - .0006 * c) * .99;
  }
  for (let k = 0; k < h.length; k++) h[k] += vel[k];
}
const wave = { write: (P, C) => surface(P, C, HEAT, (u, v, o, k) => { o[0] = (u - .5) * L; o[1] = h[k]; o[2] = (v - .5) * W; o[3] = Math.abs(h[k]) * 3.4; }) };

/* Whirls behind a pillar: vorticity from an OpenFOAM run of BLOSS, 24 moments of one cycle. */
let frames;
const flow = {
  async load(base) {
    const img = new Image(); img.src = base + 'vortices.png'; await img.decode();
    const g = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, img.width, img.height).data;
    frames = Array.from({ length: 24 }, (_, n) => Float32Array.from({ length: NW * (NY + 1) }, (_, k) => d[(((n / 6 | 0) * 61 + (k / NW | 0)) * img.width + n % 6 * 97 + k % NW) * 4] / 255 - .53));
  },
  write(P, C, t, p) {
    const f = p * 24 % 24, a = frames[f | 0], b = frames[((f | 0) + 1) % 24], m = f % 1;
    surface(P, C, SIGN, (u, v, o, k) => { const x = mix(a[k], b[k], m); o[0] = (u - .5) * 5.6; o[1] = x * .8; o[2] = (v - .5) * 1.92; o[3] = .5 + x; });
    for (let j = 0, c = 0; j < NY; j++) for (let i = 0; i < NX; i++, c++) { // the hole of the pillar
      const x = (i + .5) / NX * 1.2 + .05 - .2, y = .41 - (j + .5) / NY * .41 - .2;
      if (x * x + y * y < .0026) collapse(P, C, c, PILLAR[0], 0, PILLAR[1]);
    }
  },
};
export const PILLAR = [(.15 / 1.2 - .5) * 5.6, ((.41 - .2) / .41 - .5) * 1.92, .05 / 1.2 * 5.6];

/* The demo map of Grapheum: one ball per paper, height by year. */
let map; export let lines;
const graph = {
  async load(base) {
    map = await (await fetch(base + 'citations.json')).json();
    for (const n of map.nodes) { n.x = n[0] * 2.2; n.z = n[1] * 1.9; n.y = (clamp(n[2], 2008, 2025) - 2017) * .11; n.r = .025 + .07 * n[4] ** 1.6; }
    map.edges.sort((a, b) => Math.max(map.nodes[a[0]][2], map.nodes[a[1]][2]) - Math.max(map.nodes[b[0]][2], map.nodes[b[1]][2]));
    lines = Float32Array.from(map.edges.flatMap(e => e.flatMap(i => { const n = map.nodes[i]; return [n.x, n.y, n.z]; })));
  },
  year: p => 2005 + p * 20,
  edgesUntil(p) { const y = this.year(p); let n = 0; for (const [a, b] of map.edges) { if (Math.max(map.nodes[a][2], map.nodes[b][2]) > y) break; n++; } return n; },
  write(P, C, t, p) {
    const y = this.year(p); let c = 0;
    for (const n of map.nodes) {
      const r = n.r * smooth(y - n[2] + 1);
      for (let a = 0; a < 4; a++) for (let b = 0; b < 6; b++, c++) {
        [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]].forEach(([i, j], m) => { const s = Math.sin(i / 4 * PI) * r; corner(P, c, m, n.x + s * Math.cos(j / 3 * PI), n.y + Math.cos(i / 4 * PI) * r, n.z + s * Math.sin(j / 3 * PI)); });
        paintKind(C, c, n[3] < 0 ? 5 : Math.min(5, n[3]));
      }
    }
    for (; c < N; c++) collapse(P, C, c);
  },
};

/* A small home: floor, walls with doors and windows. The slider raises the walls. */
const HX = 2.2, HZ = 1.45, WH = .8;
const walls = (() => {
  const out = [], wall = (x1, z1, x2, z2, gaps = []) => { // gaps: [from, to, kind] along the wall, 'd' door, 'w' window
    const len = Math.hypot(x2 - x1, z2 - z1), at = s => [x1 + (x2 - x1) * s / len, z1 + (z2 - z1) * s / len];
    const piece = (a, b, y0, y1, kind) => b > a && out.push({ a: at(a), b: at(b), y0, y1, kind, len: b - a });
    let s = 0;
    for (const [a, b, k] of gaps) { piece(s, a, 0, 1); if (k === 'w') { piece(a, b, 0, .38); piece(a, b, .38, .82, 'w'); } piece(a, b, .82, 1); s = b; }
    piece(s, len, 0, 1);
  };
  wall(-HX, -HZ, HX, -HZ, [[.5, 1.2, 'w'], [2.1, 2.6, 'w'], [3.3, 4, 'w']]); wall(-HX, HZ, HX, HZ, [[.4, 1.4, 'w'], [2, 2.4, 'd'], [2.9, 4, 'w']]);
  wall(-HX, -HZ, -HX, HZ, [[.9, 1.7, 'w']]); wall(HX, -HZ, HX, HZ, [[.4, 1, 'w'], [1.8, 2.5, 'w']]);
  wall(-.5, -HZ, -.5, HZ, [[1.55, 1.95, 'd']]); wall(-HX, -.1, -.5, -.1, [[1.1, 1.5, 'd']]); wall(-.5, -.1, HX, -.1, [[.2, .6, 'd'], [1.75, 2.15, 'd']]); wall(1, -HZ, 1, -.1);
  return out;
})();
const home = {
  write(P, C, t, p) {
    const up = mix(.03, 1, p) * WH, T = .045; let c = 0;
    for (let j = 0; j < 30; j++) for (let i = 0; i < 44; i++, c++) {
      const x = u => (u / 44 - .5) * 2 * HX, z = v => (v / 30 - .5) * 2 * HZ, cx = x(i + .5), cz = z(j + .5);
      corner(P, c, 0, x(i), 0, z(j)); corner(P, c, 1, x(i), 0, z(j + 1)); corner(P, c, 2, x(i + 1), 0, z(j + 1)); corner(P, c, 3, x(i + 1), 0, z(j));
      paint(C, c, HEAT, cx < -.5 ? (cz < -.1 ? .2 : .06) : cz > -.1 ? .3 : cx < 1 ? .12 : .02);
    }
    for (const w of walls) {
      const dx = (w.b[1] - w.a[1]) / w.len * T, dz = -(w.b[0] - w.a[0]) / w.len * T, n = Math.max(1, Math.round(w.len / .12)), m = Math.max(1, Math.round((w.y1 - w.y0) * 7));
      const at = (s, side, y, k) => corner(P, c, k, mix(w.a[0], w.b[0], s) + dx * side, y, mix(w.a[1], w.b[1], s) + dz * side), Y = j => mix(w.y0, w.y1, j / m) * up;
      for (const side of w.kind ? [0] : [-1, 1]) for (let j = 0; j < m; j++) for (let i = 0; i < n && c < N; i++, c++) { at(i / n, side, Y(j), 0); at((i + 1) / n, side, Y(j), 1); at((i + 1) / n, side, Y(j + 1), 2); at(i / n, side, Y(j + 1), 3); w.kind ? paintKind(C, c, 4) : paint(C, c, HEAT, 0); }
      if (w.y1 === 1 || w.y1 === .38) for (let i = 0; i < n && c < N; i++, c++) { at(i / n, -1, w.y1 * up, 0); at(i / n, 1, w.y1 * up, 1); at((i + 1) / n, 1, w.y1 * up, 2); at((i + 1) / n, -1, w.y1 * up, 3); paint(C, c, HEAT, .5); }
    }
    for (; c < N; c++) collapse(P, C, c);
  },
};

/* A bent panel. The curvature is given along the sheet and integrated to the shape; springback opens the bend. */
function panel(relax, fn) {
  const n = NX, x = new Float32Array(n + 1), y = new Float32Array(n + 1), k = new Float32Array(n + 1);
  return v => {
    const wide = mix(.07, .15, v), total = 1.35 * relax; let a = -total / 2, sum = 0;
    for (let i = 0; i <= n; i++) sum += k[i] = Math.exp(-(((i / n - .5) / wide) ** 2));
    x[0] = y[0] = 0;
    for (let i = 0; i <= n; i++) { const d = k[i] / sum * total; a += d; if (i < n) { x[i + 1] = x[i] + Math.cos(a) * L / n; y[i + 1] = y[i] + Math.sin(a) * L / n; } k[i] = d * n; }
    fn(v, x, y, k);
  };
}
const formed = relax => { const out = []; const run = panel(relax, (v, x, y, k) => out.push({ x: x.slice(), y: y.slice(), k: k.slice() })); for (let j = 0; j <= NY; j++) run(j / NY); return out; };
const place = (rows, i, j) => { const r = rows[j]; return [r.x[i] - r.x[NX / 2], r.y[i] - r.y[NX / 2] - .6, (j / NY - .5) * W]; };
export function mould() {
  const rows = formed(1), out = [], seg = (a, b) => out.push(...a, ...b);
  for (let j = 0; j <= NY; j += 10) for (let i = 0; i < NX; i += 2) seg(place(rows, i, j), place(rows, i + 2, j));
  for (let i = 0; i <= NX; i += 8) for (let j = 0; j < NY; j += 2) seg(place(rows, i, j), place(rows, i, j + 2));
  return Float32Array.from(out, (x, i) => i % 3 === 1 ? x - .04 : x);
}
const bend = { write(P, C, t, p) { const rows = formed(1 - .4 * p); surface(P, C, HEAT, (u, v, o) => { const i = Math.round(u * NX), j = Math.round(v * NY), q = place(rows, i, j); o[0] = q[0]; o[1] = q[1]; o[2] = q[2]; o[3] = rows[j].k[i] / 11; }); } };

/* Cuts along the diagonals of 8 x 5 squares: four flaps in each one fold up. */
const kirigami = {
  write(P, C, t, p) {
    const s = L / 8, half = s / 2, rim = .035; let c = 0;
    for (let r = 0; r < 5; r++) for (let q = 0; q < 8; q++) {
      const cx = (q - 3.5) * s, cz = (r - 2) * s, fold = 1.35 * smooth(p * 1.9 - Math.hypot(q - 3.5, (r - 2) * 1.3) * .2);
      for (let e = 0; e < 4; e++) {
        const nx = [0, 1, 0, -1][e], nz = [1, 0, -1, 0][e], put = (m, along, inward, y) => corner(P, c, m, cx - nx * (half - inward) - nz * along, y, cz - nz * (half - inward) + nx * along);
        for (let i = 0; i < 11; i++, c++) { const a = i / 5.5 - 1, b = (i + 1) / 5.5 - 1; put(0, a * half, 0, 0); put(1, a * (half - rim), rim, 0); put(2, b * (half - rim), rim, 0); put(3, b * half, 0, 0); paint(C, c, HEAT, 0); }
        const reach = half - rim;
        for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++, c++) {
          [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].forEach(([a, b], m) => { const d = b / 5; put(m, (a / 2.5 - 1) * reach * (1 - d) * .97, rim + d * reach * Math.cos(fold), d * reach * Math.sin(fold)); });
          paint(C, c, HEAT, fold / 1.35 * .62 * (.4 + .6 * (4 - j) / 4));
        }
      }
    }
    for (; c < N; c++) collapse(P, C, c);
  },
};

/* A disc pushed into a ring: a developable cone with one part lifted. */
const cone = {
  write(P, C, t, p) {
    const R = 1.95, e = .08 + .5 * p, f0 = 1.25;
    surface(P, C, HEAT, (u, v, o) => {
      const a = u * 2 - 1, b = v * 2 - 1; let r, f;
      if (Math.abs(a) > Math.abs(b)) { r = a; f = PI / 4 * b / a; } else { r = b; f = b ? PI / 2 - PI / 4 * a / b : 0; }
      if (r < 0) { r = -r; f += PI; } f = Math.atan2(Math.sin(f), Math.cos(f));
      const q = Math.abs(f), k = PI / f0, lift = q < f0 ? e * .75 * (1 + Math.cos(k * f)) : 0, curv = q < f0 ? e * .75 * (1 + (1 - k * k) * Math.cos(k * f)) : 0;
      const w = e + lift, c = Math.sqrt(Math.max(.2, 1 - w * w * .55));
      o[0] = R * r * c * Math.cos(f); o[1] = R * r * w - .75 * e * R; o[2] = R * r * c * Math.sin(f); o[3] = Math.abs(curv + e * .2) / (r + .16) * .24;
    });
  },
};

/* A plate with a crack: displacement and von Mises stress of the exact elastic field near the tip (mode I). */
const crack = {
  write(P, C, t, p) {
    const lx = 4.6, tip = mix(-1.7, 1.3, p), s = .115, ka = 2;
    for (let j = 0, c = 0; j < NY; j++) for (let i = 0; i < NX; i++, c++) {
      const upper = j >= NY / 2 ? 1 : -1;
      [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].forEach(([a, b], m) => {
        const x = (a / NX - .5) * lx, z = (b / NY - .5) * W, r = Math.hypot(x - tip, z), f = Math.atan2(Math.abs(z), x - tip), q = s * Math.sqrt(r), S2 = Math.sin(f / 2), C2 = Math.cos(f / 2);
        corner(P, c, m, x + q * C2 * (ka - 1 + 2 * S2 * S2) * .5, 0, z + upper * q * S2 * (ka + 1 - 2 * C2 * C2));
      });
      const x = ((i + .5) / NX - .5) * lx - tip, z = ((j + .5) / NY - .5) * W, r = Math.hypot(x, z), f = Math.atan2(z, x), S2 = Math.sin(f / 2);
      paint(C, c, HEAT, .3 / Math.sqrt(r) * Math.cos(f / 2) * Math.sqrt(1 + 3 * S2 * S2) - .1);
    }
  },
};

/* A tube, bent to a U. Colour: strain of the outer and inner side. */
const tube = {
  write(P, C, t, p) {
    const len = 5.4, r = .42, b = Math.max(.02, p * PI), R = len / b, mid = R * (1 - Math.cos(b / 2)) / 2;
    surface(P, C, SIGN, (u, v, o) => {
      const a = (u - .5) * b, f = v * 2 * PI, d = R + r * Math.cos(f);
      o[0] = d * Math.sin(a); o[1] = r * Math.sin(f); o[2] = d * Math.cos(a) - R + mid; o[3] = .5 + Math.cos(f) * r / R * 1.9;
    });
  },
};

// view: turn around the vertical, tilt, and the width of the shape in the units used here
export const SHAPES = {
  wave: { ...wave, view: [-.45, .62, 5.9] },
  flow: { ...flow, view: [-.35, .72, 5.6], speed: .22, loop: true },
  graph: { ...graph, start: 0.72, view: [-.4, .5, 4.9], speed: .1 },
  home: { ...home, start: 0.6, view: [-.5, .78, 5.2], speed: .16 },
  bend: { ...bend, start: 0.35, view: [-.5, .42, 5.2], speed: .16 },
  kirigami: { ...kirigami, start: 0.6, view: [-.4, .72, 5.6], speed: .14 },
  cone: { ...cone, start: 0.45, view: [1.2, .62, 4.6], speed: .16 },
  crack: { ...crack, start: 0.35, view: [-.25, .86, 5.2], speed: .14 },
  tube: { ...tube, start: 0.55, view: [-.4, .75, 5.6], speed: .16 },
};
