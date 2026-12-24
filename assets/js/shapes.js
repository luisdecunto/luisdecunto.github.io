// One sheet of NX x NY cells. Each shape writes the four corners (P) and the colour (C) of every cell.
// p is the value of the slider, 0 to 1. t is the time in seconds.
export const NX = 96, NY = 60, N = NX * NY;
const L = 5, W = 3.1, PI = Math.PI, NW = NX + 1;
const node = new Float32Array(NW * (NY + 1) * 3), val = new Float32Array(NW * (NY + 1));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// The colours come from the style sheet (--heat, --sign, --kind, --pale), so that each place has its own.
// HEAT goes from little to much, SIGN from negative to positive, KIND holds groups.
const rgb = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const ramp = stops => { const s = stops.map(rgb), out = new Float32Array(768);
  for (let i = 0; i < 256; i++) { const x = i / 255 * (s.length - 1), k = Math.min(s.length - 2, x | 0); for (let c = 0; c < 3; c++) out[i * 3 + c] = mix(s[k][c], s[k + 1][c], x - k); }
  return out; };
let HEAT, SIGN, KIND, PALE; // PALE: the place of a light tone in HEAT, for lines and walls
export const look = v => { const list = name => v[name].split(/[\s,]+/).filter(Boolean); return { HEAT: ramp(list('--heat')), SIGN: ramp(list('--sign')), KIND: list('--kind').map(rgb), PALE: +v['--pale'] }; };
export const use = l => { ({ HEAT, SIGN, KIND, PALE } = l); };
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
export const sheetOf = (P, C, fn) => surface(P, C, HEAT, fn);
const corner = (P, c, m, x, y, z) => { const k = c * 12 + m * 3; P[k] = x; P[k + 1] = y; P[k + 2] = z; };
const collapse = (P, C, c, x = 0, y = 0, z = 0) => { for (let m = 0; m < 4; m++) corner(P, c, m, x, y, z); paint(C, c, HEAT, 0); };

/* The sheet of the start page: a damped wave equation, solved on the nodes. */
const h = new Float32Array(NW * (NY + 1)), vel = new Float32Array(h.length);
export function push(x, z, depth) {
  const ci = (x / L + .5) * NX, cj = (z / W + .5) * NY, r = 4;
  for (let j = Math.max(0, cj - 9 | 0); j <= Math.min(NY, cj + 9); j++) for (let i = Math.max(0, ci - 9 | 0); i <= Math.min(NX, ci + 9); i++)
    vel[j * NW + i] -= depth * Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / (r * r));
}
export const deep = (x, z) => -h[Math.round((z / W + .5) * NY) * NW + Math.round((x / L + .5) * NX)] || 0;
export function step(damp = .99) {
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const k = j * NW + i, c = h[k];
    vel[k] = (vel[k] + .16 * ((i ? h[k - 1] : c) + (i < NX ? h[k + 1] : c) + (j ? h[k - NW] : c) + (j < NY ? h[k + NW] : c) - 4 * c) - .0025 * c) * damp;
  }
  for (let k = 0; k < h.length; k++) h[k] += vel[k];
}
const felt = new Float32Array(h.length); // how much each point has moved lately: it draws the figure of the vibration
export function shake(x, z, much) { const ci = (x / L + .5) * NX, cj = (z / W + .5) * NY; for (let j = Math.max(0, cj - 9 | 0); j <= Math.min(NY, cj + 9); j++) for (let i = Math.max(0, ci - 9 | 0); i <= Math.min(NX, ci + 9); i++) vel[j * NW + i] += much * Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / 16); }
let mean = 0;
export function feel() { let sum = 0; for (let k = 0; k < h.length; k++) { felt[k] += (h[k] * h[k] - felt[k]) * .035; sum += felt[k]; } mean = sum / h.length; return Math.sqrt(mean); } // the average swing
export function flatten() { h.fill(0); vel.fill(0); felt.fill(0); mean = 0; }
/* The resonances of the plate: beat (radians per step) and strength at a point. A held finger can only wake the ones that move under it. */
export function resonance(x, z, lo, hi) {
  const i = Math.round((x / L + .5) * NX), j = Math.round((z / W + .5) * NY); let best = null;
  for (let m = 0; m < 24; m++) for (let n = 0; n < 16; n++) { const w = Math.sqrt(.16 * (4 - 2 * Math.cos(PI * m / NW) - 2 * Math.cos(PI * n / (NY + 1))) + .0025); if (w < lo || w > hi || !m || !n) continue; const much = Math.abs(Math.cos(PI * m * (i + .5) / NW) * Math.cos(PI * n * (j + .5) / (NY + 1))); if (!best || much > best.much) best = { w, much }; }
  return best;
}
const wave = { write: (P, C) => surface(P, C, HEAT, (u, v, o, k) => { o[0] = (u - .5) * L; o[1] = h[k]; o[2] = (v - .5) * W; o[3] = mean > 1e-10 ? Math.min(.85, Math.sqrt(felt[k] / mean) / 2.6) * Math.min(1, Math.sqrt(mean) / .014) : 0; }) };

/* Whirls behind a pillar: vorticity from an OpenFOAM run of BLOSS, 24 moments of one cycle. */
let frames;
const flow = {
  async load(base) {
    const img = await createImageBitmap(await (await fetch(base + 'vortices.png')).blob());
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
let papers; export let lines;
const graph = {
  async load(base) {
    papers = await (await fetch(base + 'citations.json')).json();
    for (const n of papers.nodes) { n.x = n[0] * 2.2; n.z = n[1] * 1.9; n.y = (clamp(n[2], 2008, 2025) - 2017) * .11; n.r = .025 + .07 * n[4] ** 1.6; }
    papers.edges.sort((a, b) => Math.max(papers.nodes[a[0]][2], papers.nodes[a[1]][2]) - Math.max(papers.nodes[b[0]][2], papers.nodes[b[1]][2]));
    lines = Float32Array.from(papers.edges.flatMap(e => e.flatMap(i => { const n = papers.nodes[i]; return [n.x, n.y, n.z]; })));
  },
  year: p => 2005 + p * 20,
  edgesUntil(p) { const y = this.year(p); let n = 0; for (const [a, b] of papers.edges) { if (Math.max(papers.nodes[a][2], papers.nodes[b][2]) > y) break; n++; } return n; },
  write(P, C, t, p) {
    const y = this.year(p); let c = 0;
    for (const n of papers.nodes) {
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
      for (const side of w.kind ? [0] : [-1, 1]) for (let j = 0; j < m; j++) for (let i = 0; i < n && c < N; i++, c++) { at(i / n, side, Y(j), 0); at((i + 1) / n, side, Y(j), 1); at((i + 1) / n, side, Y(j + 1), 2); at(i / n, side, Y(j + 1), 3); w.kind ? paintKind(C, c, 4) : paint(C, c, HEAT, PALE); }
      if (w.y1 === 1 || w.y1 === .38) for (let i = 0; i < n && c < N; i++, c++) { at(i / n, -1, w.y1 * up, 0); at(i / n, 1, w.y1 * up, 1); at((i + 1) / n, 1, w.y1 * up, 2); at((i + 1) / n, -1, w.y1 * up, 3); paint(C, c, HEAT, PALE ? 1 : .5); }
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

/* Two strips with staggered slits, one slit wide, pulled along their length. Around each slit the sheet folds into flat
   panels. The geometry is that of the two-half kirigami cell: lengths in units of the slit length, nx and ny are the slit
   length over the distance between slits, across and along the strip. A half cell runs from the uncut bridge C C' over the
   panels C A N and C N M to the slit N N'. Its place follows from the stretch and from u, the way along its arc (0 is flat).
   Symmetric: the two halves of a cell are mirror images. Antisymmetric: one of them is turned over. */
const cell = (() => {
  const nx = 2.4, ny = 2.6, lx = 1 / nx, ly = 1 / ny, phi = Math.atan2(2 * nx, ny), le = Math.hypot(lx / 2, ly), lu = 2 * ly / Math.sin(phi);
  const R = Math.sqrt(lu * lu + 1 - 2 * lu * Math.cos(phi)), bs = Math.atan2(lu * Math.sin(phi), 1 - lu * Math.cos(phi)), most = R / 2 - ly;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, add = (a, b, s = 1) => a.map((x, i) => x + s * b[i]);
  const turn = (k, t, v) => { k = unit(k); const c = cross(k, v), d = dot(k, v); return v.map((x, i) => x * Math.cos(t) + c[i] * Math.sin(t) + k[i] * d * (1 - Math.cos(t))); };
  return (dt, u) => { // the points of one half, seen from the middle of its slit: x along the slit, y along the strip, z up
    const w0 = Math.asin(Math.min(1, 2 * (ly + dt) / R)) - bs, w = w0 * (1 - u * u), s2 = Math.sin(phi) ** 2, b1 = lu * Math.sin(w) - Math.sin(phi + w), a0 = (lu * Math.cos(w) - Math.cos(phi + w)) * Math.sin(phi);
    const xi = Math.sqrt(Math.max(0, a0 * a0 + b1 * b1 * s2 - 4 * s2 * (ly + dt) ** 2)), al = Math.abs(u) < 1e-6 ? 0 : Math.sign(u) * Math.acos(clamp((a0 * Math.cos(phi) + xi) / (-b1 * s2), -1, 1));
    const m = [-Math.cos(phi), Math.sin(phi), 0], a = turn(m, al, [1, 0, 0]), n = unit(cross(a, m)), r = v => turn(n, w, v);
    const C = [lx / 2, 0, 0], A = add(C, r(a), .5), Np = add(A, r(m), le), E = add(Np, turn(r(m), -al, r(a)), lx / 2), M = [0, ly, 0];
    const L = Math.hypot(Np[1], Np[2]), yh = [0, -Np[1] / L, -Np[2] / L], zh = cross([1, 0, 0], yh), see = v => { const d = [v[0], v[1] - Np[1], v[2] - Np[2]]; return [d[0], dot(d, yh), dot(d, zh)]; };
    return { C: see(C), A: see(A), N: see(Np), E: see(E), M: see(M), step: 2 * (ly + dt), most };
  };
})();
const kirigami = {
  write(P, C, t, p) {
    const most = cell(0, 0).most, dt = most * (.03 + .5 * p), u = .8 * Math.sqrt(clamp((p - .12) / .88)), k = .98, rows = 5, n = 6; let c = 0;
    const flip = v => [-v[0], v[1], v[2]];
    for (const strip of [1, -1]) for (let r = 0; r < rows; r++) for (const half of [1, -1]) {
      const h = cell(dt, half < 0 && strip < 0 ? -u : u), at = v => [(half * v[1] + (r - (rows - 1) / 2) * h.step) * k * 1.12, v[2] * k * 1.12, v[0] * k + strip * .84];
      const panels = [[h.C, flip(h.C), h.M, .12]]; for (const f of [v => v, flip]) panels.push([f(h.C), f(h.A), f(h.N), .3], [f(h.C), f(h.N), f(h.M), .56], [f(h.A), f(h.E), f(h.N), .78]);
      for (const [a, b, d, tone] of panels) { const [x, y, z] = [at(a), at(b), at(d)];
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++, c++) { [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].forEach(([e, f], m) => { const g = e / n, q = f / n; corner(P, c, m, ...x.map((_, o) => x[o] + g * (y[o] + q * (z[o] - y[o]) - x[o]))); }); paint(C, c, HEAT, tone); } }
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

/* IndfødsRigtig: the regions of Denmark rise one by one along the journey of 41 stops. */
let dk; export let route;
const FIRST = [0, 5, 12, 18, 25, 28, 21, 31]; // the stop at which each region begins, in the order of the grid
const denmark = {
  async load(base) {
    dk = await (await fetch(base + 'denmark.json')).json(); dk.w = 4; dk.h = 3.16;
    const land = (i, j) => i >= 0 && i < NX && j >= 0 && j < NY && dk.grid[j * NX + i] !== '.';
    dk.cells = []; dk.sides = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (land(i, j)) {
      const r = +dk.grid[j * NX + i]; dk.cells.push([i, j, r]);
      for (const [a, b, x1, z1, x2, z2] of [[0, 1, i, j + 1, i + 1, j + 1], [1, 0, i + 1, j + 1, i + 1, j], [0, -1, i + 1, j, i, j], [-1, 0, i, j, i, j + 1]]) if (!land(i + a, j + b) || dk.grid[(j + b) * NX + i + a] !== dk.grid[j * NX + i]) dk.sides.push([x1, z1, x2, z2, r]);
    }
    dk.at = dk.stops.map(([x, y]) => [(x - .5) * dk.w, (y - .5) * dk.h]);
    route = new Float32Array(dk.at.slice(1).flatMap((b, i) => [dk.at[i][0], .36, dk.at[i][1], b[0], .36, b[1]]));
  },
  done: p => p * 41,
  write(P, C, t, p) {
    const at = this.done(p), X = i => (i / NX - .5) * dk.w, Z = j => (j / NY - .5) * dk.h, up = FIRST.map(f => .06 + .22 * smooth((at - f) / 1.5)), tint = FIRST.map(f => .04 + .5 * smooth((at - f) / 1.5) * (.55 + f / 70)); let c = 0;
    for (const [i, j, r] of dk.cells) { corner(P, c, 0, X(i), up[r], Z(j)); corner(P, c, 1, X(i), up[r], Z(j + 1)); corner(P, c, 2, X(i + 1), up[r], Z(j + 1)); corner(P, c, 3, X(i + 1), up[r], Z(j)); paint(C, c++, HEAT, tint[r]); }
    dk.at.forEach(([x, z], n) => { c = ball(P, C, c, x, .36, z, .034 * smooth(at - n), 4, 6, () => 1); });
    for (const [a, b, d, e, r] of dk.sides) { if (c >= N) break; corner(P, c, 0, X(a), 0, Z(b)); corner(P, c, 1, X(d), 0, Z(e)); corner(P, c, 2, X(d), up[r], Z(e)); corner(P, c, 3, X(a), up[r], Z(b)); paint(C, c++, HEAT, tint[r]); }
    for (; c < N; c++) collapse(P, C, c);
  },
};
function ball(P, C, c, x, y, z, r, lat, lon, heat) {
  const put = (m, a, b) => { const s = Math.sin(a / lat * PI) * r, f = b / lon * 2 * PI; corner(P, c, m, x + s * Math.cos(f), y + Math.cos(a / lat * PI) * r, z + s * Math.sin(f)); };
  for (let a = 0; a < lat; a++) for (let b = 0; b < lon; b++, c++) { put(0, a, b); put(1, a + 1, b); put(2, a + 1, b + 1); put(3, a, b + 1); paint(C, c, HEAT, heat((a + .5) / lat * PI, (b + .5) / lon * 2 * PI)); }
  return c;
}

/* Draft Five: half a court with the five positions, and a shot. Metres times .23, only the ball and the ring are larger. */
export const M = .23, RIM = [1.35, 3.05 * M], BR = .13;
export const HOOP = { game: null }; // the game in toys.js, while somebody plays
const SPOTS = [[-8.4, 0], [-5.4, 5.2], [-1.5, -6.1], [-2.6, 3], [-1.2, -1.6]]; // PG SG SF PF C, metres from the ring
const court = {
  write(P, C, t, p) {
    let c = 0; const G = 58, x0 = RIM[0] - 12.4 * M, x1 = RIM[0] + 1.6 * M, zw = 15 * M;
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++, c++) {
      const X = u => mix(x0, x1, u / G), Z = v => (v / G - .5) * zw;
      corner(P, c, 0, X(i), 0, Z(j)); corner(P, c, 1, X(i), 0, Z(j + 1)); corner(P, c, 2, X(i + 1), 0, Z(j + 1)); corner(P, c, 3, X(i + 1), 0, Z(j));
      const x = (X(i + .5) - RIM[0]) / M, z = Z(j + .5) / M, w = .14, r = Math.hypot(x, z), key = x > -4.2 && Math.abs(z) < 2.45;
      const line = i === 0 || i === G - 1 || j === 0 || j === G - 1 || (x < 0 ? Math.abs(r - 6.75) < w : Math.abs(Math.abs(z) - 6.7) < w) || (x > -4.35 && Math.abs(Math.abs(z) - 2.45) < w) || (Math.abs(x + 4.2) < w && Math.abs(z) < 2.5) || (x < -4.2 && Math.abs(Math.hypot(x + 4.2, z) - 1.8) < w) || Math.hypot(x + 12.4, z) < 1.9 && Math.hypot(x + 12.4, z) > 1.6;
      const spot = SPOTS.findIndex(([a, b]) => Math.hypot(x - a, z - b) < .62);
      if (spot >= 0) paintKind(C, c, spot); else paint(C, c, HEAT, line ? PALE : key ? .42 : .27);
    }
    const g = HOOP.game?.on > 0 || HOOP.game?.fly || HOOP.game?.aim != null ? HOOP.game : null, s = SPOTS[g ? g.spot : 1], a = [RIM[0] + s[0] * M, .45, s[1] * M], fly = clamp(p / .62), fall = clamp((p - .62) / .16), hop = clamp((p - .78) / .22);
    const far = g ? g.fly ? g.fly.c : g.aim !== null ? g.power() : 1 : 1, end = [mix(a[0], RIM[0], far), mix(a[2], 0, far)];
    const path = f => [mix(a[0], end[0], f), mix(a[1], RIM[1] + .04, f) + 4 * .62 * f * (1 - f), mix(a[2], end[1], f)];
    let [x, y, z] = path(fly); if (fall > 0) y = mix(RIM[1] + .04, BR, fall * fall); if (hop > 0) { y = BR + .26 * 4 * hop * (1 - hop) * (1 - hop); x -= hop * .25; }
    if (g) { const q = g.fly ? g.fly.t : 0; [x, y, z] = path(Math.min(1, q)); if (q > 1) { const e = q - 1; if (g.fly.good) y = Math.max(BR, RIM[1] - 2.6 * e * e); else { const out = g.fly.c < 1 ? -1 : .5; x += out * e * .9; y = Math.max(BR, RIM[1] + .5 * e - 2.6 * e * e); z += (s[1] > 0 ? .5 : -.5) * e; } } }
    const roll = p * 14; c = ball(P, C, c, x, y, z, BR, 20, 40, (e, f) => { f += roll; return Math.abs(Math.cos(e)) < .09 || Math.abs(Math.sin(f)) < .1 || Math.abs(Math.abs(Math.cos(e)) - .62 - .25 * Math.abs(Math.sin(f))) < .05 ? (PALE ? .1 : .95) : (PALE ? 1 : .55); });
    for (let k = 1; k <= 14; k++) { const f = k / 15 * .97, q = path(f); c = ball(P, C, c, ...q, (g ? g.aim !== null || g.fly?.t > f : f < fly) ? .024 : 0, 4, 6, () => PALE ? 1 : .75); } // where the ball has been
    for (let i = 0; i < 28; i++) for (let j = 0; j < 5; j++, c++) [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].forEach(([u, v], m) => { const f = u / 14 * PI, g = v / 2.5 * PI, d = .165 + .014 * Math.cos(g); corner(P, c, m, RIM[0] + d * Math.cos(f), RIM[1] + .014 * Math.sin(g), d * Math.sin(f)); paint(C, c, HEAT, .62); });
    const slab = (x, y0, y1, z0, z1, n, m, h) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++, c++) { const Y = v => mix(y0, y1, v / m), Q = u => mix(z0, z1, u / n); corner(P, c, 0, x, Y(j), Q(i)); corner(P, c, 1, x, Y(j), Q(i + 1)); corner(P, c, 2, x, Y(j + 1), Q(i + 1)); corner(P, c, 3, x, Y(j + 1), Q(i)); paint(C, c, HEAT, h); } };
    slab(RIM[0] + .2, 2.9 * M, 4 * M, -.9 * M, .9 * M, 10, 6, PALE); slab(RIM[0] + .22, 0, 2.95 * M, -.03, .03, 1, 10, PALE);
    for (; c < N; c++) collapse(P, C, c);
  },
};

/* Experience: five steps up to today. p says which one is lit, from the oldest (0) to the newest (1); 2 lights all. */
const steps = {
  write(P, C, t, p) {
    const n = 5, wide = 4.6 / n; let c = 0;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++, c++) {
      const k = i * n / NX | 0, a = Math.ceil(k * NX / n), b = Math.ceil((k + 1) * NX / n), near = p > 1.5 ? 1 : smooth(1 - Math.abs(p * (n - 1) - k)), up = .16 + k * .3 + near * .3;
      const x = u => (k + (u - a) / (b - a) * .94 - n / 2) * wide, top = j < 40;
      if (top) { const z = v => (v / 40 - .5) * 2; corner(P, c, 0, x(i), up, z(j)); corner(P, c, 1, x(i), up, z(j + 1)); corner(P, c, 2, x(i + 1), up, z(j + 1)); corner(P, c, 3, x(i + 1), up, z(j)); }
      else if (j < 52) { const y = v => up * (1 - (v - 40) / 12); corner(P, c, 0, x(i), y(j), 1); corner(P, c, 1, x(i), y(j + 1), 1); corner(P, c, 2, x(i + 1), y(j + 1), 1); corner(P, c, 3, x(i + 1), y(j), 1); }
      else { const q = (i - a) / (b - a), q2 = (i + 1 - a) / (b - a), e = v => (v - 52) / 8, z = u => u * 2 - 1, X = (k - n / 2) * wide; corner(P, c, 0, X, up * e(j), z(q)); corner(P, c, 1, X, up * e(j), z(q2)); corner(P, c, 2, X, up * e(j + 1), z(q2)); corner(P, c, 3, X, up * e(j + 1), z(q)); }
      paint(C, c, HEAT, (top ? .06 : .16) + near * .55);
    }
  },
};

/* Contact: a paper plane. A touch sends it through a roll. */
export const PLANE = { turn: 0 };
const plane = {
  write(P, C, t) {
    const nose = [2.1, .1, 0], w = PLANE.turn, bob = .5 * Math.sin(w * PI) ** 2, roll = 2 * PI * smooth(w); let c = 0;
    for (const s of [-1, 1]) for (const [m, a, b, tone] of [[20, [-1.7, .34, 1.55 * s], [-1.7, .3, .13 * s], .1], [10, [-1.7, .3, .13 * s], [-1.7, -.62, 0], .5]])
      for (let j = 0; j < m; j++) for (let i = 0; i < NX; i++, c++) {
        [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].forEach(([u, v], k) => {
          const f = u / NX, g = v / m, q = [0, 1, 2].map(d => mix(nose[d], mix(a[d], b[d], g), f)); // from the nose to the tail
          corner(P, c, k, q[0], q[1] * Math.cos(roll) - q[2] * Math.sin(roll) + bob, q[1] * Math.sin(roll) + q[2] * Math.cos(roll));
        });
        paint(C, c, HEAT, tone + .22 * i / NX);
      }
  },
};

/* The map: one card per place, a small picture of its shape seen from above, made of the same cells. */
export const cards = [];
export const CARD = 270; // cells of one card: 21 pages on the map, 5760 cells in the sheet
export function picture(name, p, look, wide, cells = CARD) { // wide: width through height of the card
  const m = Math.max(4, Math.floor(Math.sqrt(cells / wide))), n = Math.floor(cells / m), P = new Float32Array(N * 12), C = new Float32Array(N * 3), out = { n, m, colour: new Float32Array(n * m * 3), high: new Float32Array(n * m).fill(-9) };
  use(look); SHAPES[name].write(P, C, 0, p);
  let x0 = 9, x1 = -9, z0 = 9, z1 = -9; const q = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const k = i * 12; for (let d = 0; d < 3; d++) q[i * 3 + d] = (P[k + d] + P[k + 6 + d]) / 2; if (SHAPES[name].side) { const y = q[i * 3 + 1]; q[i * 3 + 1] = q[i * 3 + 2]; q[i * 3 + 2] = -y; } if (Math.abs(P[k] - P[k + 6]) + Math.abs(P[k + 2] - P[k + 8]) + Math.abs(P[k + 1] - P[k + 7]) < 1e-5) { q[i * 3 + 1] = -99; continue; } x0 = Math.min(x0, q[i * 3]); x1 = Math.max(x1, q[i * 3]); z0 = Math.min(z0, q[i * 3 + 2]); z1 = Math.max(z1, q[i * 3 + 2]); }
  const size = Math.max((x1 - x0) / n, (z1 - z0) / m) * 1.001, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (let i = 0; i < N; i++) {
    const y = q[i * 3 + 1]; if (y < -50) continue; const u = Math.floor((q[i * 3] - cx) / size + n / 2), v = Math.floor((q[i * 3 + 2] - cz) / size + m / 2); if (u < 0 || v < 0 || u >= n || v >= m) continue;
    const c = v * n + u; if (y > out.high[c]) { out.high[c] = y; for (let d = 0; d < 3; d++) out.colour[c * 3 + d] = C[i * 3 + d]; }
  }
  if (SHAPES[name].side) for (let u = 0; u < n; u++) { // seen from the side the rows lie apart: close the gaps
    let last = -1; for (let v = 0; v < m; v++) { const c = v * n + u; if (out.high[c] < -8) continue; if (last >= 0) for (let w = last + 1; w < v; w++) { out.high[w * n + u] = out.high[c]; for (let d = 0; d < 3; d++) out.colour[(w * n + u) * 3 + d] = out.colour[c * 3 + d]; } last = v; }
  }
  return out;
}
const lay = (P, C, t, list, high) => {
  let c = 0;
  for (const [k, a] of list.entries()) {
    const { n, m, colour, high: h } = a.picture, d = Math.min(a.w / n, a.h / m), s = d * .47;
    for (let v = 0; v < m; v++) for (let u = 0; u < n; u++, c++) {
      const i = v * n + u, x = a.x + (u + .5 - n / 2) * d, z = a.z + (v + .5 - m / 2) * d, r = h[i] < -5 ? 0 : s, y = Math.max(-.2, h[i] * .12) * high + .03 * Math.sin(u * .4 + v * .3 + k);
      corner(P, c, 0, x - r, y, z - r); corner(P, c, 1, x - r, y, z + r); corner(P, c, 2, x + r, y, z + r); corner(P, c, 3, x + r, y, z - r);
      for (let q = 0; q < 3; q++) C[c * 3 + q] = colour[i * 3 + q];
    }
  }
  for (; c < N; c++) collapse(P, C, c);
};
const map = { write: (P, C, t) => lay(P, C, t, cards, 1) };
/* Personal: the pictures of its projects, laid out on a table. The page fills the list. */
export const five = [];
const table = { write: (P, C, t) => lay(P, C, t, five, 2.2) };
export const six = []; // the same for the materials of the lab
const bench = { write: (P, C, t) => lay(P, C, t, six, 2.2) };

/* Words in the scene: [text, x, y, z] in the units of the shape. They move with it. */
const LABELS = {
  flow: () => [['Stream', -2.75, .5, 0], ['Whirls', 1.7, .75, 0]],
  graph: p => [[String(Math.round(graph.year(p))), -1.9, 1.3, -1.2]],
  denmark: p => { if (!dk) return []; const i = Math.min(40, Math.max(0, Math.floor(denmark.done(p)))); return [[dk.names[i], dk.at[i][0], .62, dk.at[i][1]]]; },
  bend: p => { const a = place(formed(1), 0, 0), b = place(formed(1 - .4 * p), NX - 6, NY); return [['Mould', a[0] + .5, a[1] + .2, a[2]], ['Panel', b[0], b[1] - .3, b[2]]]; },
  kirigami: () => [['Symmetric', 1.5, -.3, 1.8], ['Antisymmetric', -.9, .45, -1.8]],
  cone: p => [['Push', 0, -.75 * (.08 + .5 * p) * 1.95 - .25, .1]],
  crack: p => [['Highest stress', mix(-1.7, 1.3, p) + .1, .3, -.55]],
  tube: p => { const b = Math.max(.02, p * PI), R = 5.4 / b, mid = R * (1 - Math.cos(b / 2)) / 2; return p < .15 ? [] : [['Stretched', 0, -.1, mid + .75], ['Compressed', 0, .1, mid - .95]]; },
  court: () => ['PG', 'SG', 'SF', 'PF', 'C'].map((n, i) => [n, RIM[0] + SPOTS[i][0] * M, .2, SPOTS[i][1] * M]),
  six: () => six.map(q => [q.name, q.x, .1, q.z + .66, q.id]),
  five: () => five.map(q => [q.name, q.x, .1, q.z + .72, q.id]),
};
export const labels = (name, p) => (SHAPES[name].say ? SHAPES[name].say() : LABELS[name]?.(p)) ?? [];

// view: turn around the vertical, tilt, and the width of the shape in the units used here. upright: does not turn on a tall screen
export const SHAPES = {
  wave: { ...wave, view: [-.45, .62, 5.9] },
  flow: { ...flow, view: [-.35, .72, 5.6], speed: .22, loop: true },
  graph: { ...graph, start: 0.72, view: [-.4, .5, 4.9], speed: .1 },
  home: { ...home, start: 0.6, view: [-.5, .78, 5.2], speed: .16 },
  bend: { ...bend, upright: true, start: 0.35, view: [-.5, .42, 5.2], speed: .16 },
  kirigami: { ...kirigami, start: .6, view: [-.5, .7, 5.7], speed: .14 },
  cone: { ...cone, start: 0.45, view: [1.2, .62, 4.6], speed: .16 },
  crack: { ...crack, upright: true, start: 0.35, view: [-.25, .86, 5.2], speed: .14 },
  denmark: { ...denmark, upright: true, start: .3, view: [-.2, .8, 4.6], speed: .1 },
  court: { ...court, start: .1, view: [-.55, .5, 4.7], speed: .26, loop: true },
  steps: { ...steps, upright: true, start: 1, view: [-.55, .55, 5.6] },
  plane: { ...plane, view: [-.7, .5, 4.6] },
  six: { ...bench, upright: true, view: [-.2, .85, 5.5] },
  five: { ...table, upright: true, view: [-.2, .85, 5.5] },
  map: { ...map, view: [0, Math.PI / 2, 1] },
  tube: { ...tube, start: 0.55, view: [-.4, .75, 5.6], speed: .16 },
};
