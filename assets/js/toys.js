// Things to touch in the lab. Solved here: membrane, drop, thread. Calculated before: cylinder. Drawn by simple rules, not simulated: ball, dome, cornstarch, sand. They rest until somebody touches them.
// Each toy has busy (does it move?), step(dt), down(ray), hold(ray, dt), up(), and say(): the words in the scene. A ray is [origin, direction] in the units of the shape.
import { Liquid } from './liquid.js';
import { SHAPES, HOOP, RIM, NX, NY, sheetOf, tubeOf, rest, push, deep, step as swing, shake, feel, flatten, resonance, PLANE } from './shapes.js';

const NW = NX + 1, NODES = NW * (NY + 1), PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), field = () => new Float32Array(NODES);
const smooth = x => x * x * (3 - 2 * x), flat = ([o, d], y = 0) => { const s = (y - o[1]) / d[1]; return s > 0 ? [o[0] + d[0] * s, o[2] + d[2] * s] : null; };
const bell = (d2, w) => Math.exp(-d2 / (w * w)); // the print of a finger

/* 1. A membrane: the wave equation with free edges. A tap sends a ring, a stroke leaves a wake. Held, it is shaken at that
   point, at one of its resonances and then at a higher one. The standing waves draw a figure that depends on the place. */
const BANDS = [[.085, .11], [.12, .15], [.16, .19], [.2, .24]];
const wave = {
  reset() { flatten(); this.at = null; this.time = this.rest = this.beat = this.most = 0; this.band = -1; this.busy = false; },
  step(dt) {
    if (!this.busy) return;
    if (this.at) this.time += dt;
    for (this.rest = Math.min(.05, this.rest + dt); this.rest > 1 / 60; this.rest -= 1 / 60) {
      if (this.at && this.time > .35) { const n = Math.floor((this.time - .35) / 3.4) % 4; if (n !== this.band) { this.band = n; this.tone = resonance(...this.at, ...BANDS[n])?.w ?? .2; this.fade = 30; } this.beat += this.tone; shake(...this.at, .006 * clamp(1.6 - this.most / .03) * Math.sin(this.beat)); }
      swing(this.band < 0 ? .99 : this.fade-- > 0 ? .93 : .998); this.most = feel(); if (--this.fresh < 0 && this.most < 4e-4 && !this.at) { this.reset(); return; }
    }
  },
  find(ray) { const p = flat(ray); return p && Math.abs(p[0]) < 2.5 && Math.abs(p[1]) < 1.55 ? p : null; },
  down(ray) { this.at = this.find(ray); this.time = this.beat = 0; this.band = -1; if (this.at) { push(...this.at, .17); this.busy = true; this.fresh = 60; } return !!this.at; },
  move(ray, pressed) { const p = this.find(ray); if (p && !(pressed && this.time > .35)) { push(...p, pressed ? .045 : .035); this.busy = true; this.fresh = 60; } },
  up() { this.at = null; this.band = -1; },
  say() { return this.at && this.time > .8 ? [['Standing waves', 0, 2.1, 0]] : []; },
};

/* 2. A ball. A part of the dent springs back at once, a part flows back slowly. After a while under load a third part grows that stays. */
const R = 1.35, dirs = new Float32Array(NODES * 3), soft = field(), slow = field(), stays = field();
for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) { const e = j / NY * PI, f = i / NX * 2 * PI; dirs.set([Math.sin(e) * Math.cos(f), Math.cos(e), Math.sin(e) * Math.sin(f)], k * 3); }
const ball = {
  view: [-.3, .35, 4.1],
  reset() { soft.fill(0); slow.fill(0); stays.fill(0); this.finger = null; this.time = 0; this.used = false; this.wobble = this.speed = this.live = 0; this.note = 0; this.most = 0; },
  find([o, d]) { const b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2], c = o[0] ** 2 + o[1] ** 2 + o[2] ** 2 - R * R, q = b * b - c; if (q < 0) return null; const s = -b - Math.sqrt(q); return [0, 1, 2].map(i => (o[i] + d[i] * s) / R); },
  down(ray) { this.finger = this.find(ray); if (this.finger) { this.time = 0; this.used = true; this.speed -= 1.1; } return !!this.finger; },
  move(ray, pressed) { if (this.finger && pressed) this.finger = this.find(ray) ?? this.finger; },
  up() { if (this.finger) { this.finger = null; this.speed += 1.6; this.note = this.most > .05 && this.time > 1.4 ? 3.5 : 0; } },
  get busy() { return !!this.finger || this.live > 0; },
  step(dt) {
    if (!this.busy) return; const g = this.finger; this.live = g ? 9 : this.live - dt; if (g) this.time += dt; this.note -= dt; this.most = 0;
    for (let k = 0; k < NODES; k++) {
      const x = g ? bell((dirs[k * 3] - g[0]) ** 2 + (dirs[k * 3 + 1] - g[1]) ** 2 + (dirs[k * 3 + 2] - g[2]) ** 2, .5) : 0;
      soft[k] += (.2 * x - soft[k]) * Math.min(1, dt * (g ? 14 : 9));
      slow[k] += (.24 * x - slow[k]) * Math.min(1, dt * (g ? 1.5 : .8));
      if (this.time > 1.4 && g) stays[k] += x * .16 * dt * clamp(1 - stays[k] / .34);
      if (stays[k] > this.most) this.most = stays[k];
    }
    this.speed += (-160 * this.wobble - 5 * this.speed) * dt; this.wobble += this.speed * dt; // it trembles after a touch
  },
  write(P, C, t) {
    let sum = 0; for (let k = 0; k < NODES; k += 7) sum += (soft[k] + slow[k] + stays[k]) * Math.sqrt(1 - dirs[k * 3 + 1] ** 2); const swell = sum / (NODES / 7) * 1.2, w = this.wobble; // what goes in comes out around
    sheetOf(P, C, (u, v, o, k) => { const dent = soft[k] + slow[k] + stays[k], y = dirs[k * 3 + 1], r = R * (1 - dent + swell + w * (1.5 * y * y - .5)); o[0] = dirs[k * 3] * r; o[1] = y * r; o[2] = dirs[k * 3 + 2] * r; o[3] = .12 + (soft[k] + slow[k]) * 1.1 + stays[k] * 2.4; });
  },
  say() { const y = R + .32, q = (s) => [[s, 0, y, 0]]; return this.finger ? q(this.time < .45 ? 'Elastic' : this.time < 1.4 ? 'Viscoelastic' : 'Plastic') : this.note > 0 ? q('It stays that way') : []; },
};

/* A disc on the same grid: rings from the middle to the edge. */
const disc = new Float32Array(NODES * 2);
for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) { const f = i / NX * 2 * PI; disc[k * 2] = j / NY * Math.cos(f); disc[k * 2 + 1] = j / NY * Math.sin(f); }
const check = (k, a, b) => (((k % NW % NX) / a | 0) + ((k / NW | 0) / b | 0)) % 2;

/* 3. A thin dome with two shapes at rest, up and down. Push far enough and it snaps to the other one. */
const A = 2, HIGH = .85;
const dome = {
  view: [-.3, .5, 4.7],
  reset() { this.live = this.t = 0; this.s = 1; this.v = 0; this.dent = 0; this.finger = null; this.ring = 0; this.snaps = 0; this.note = 0; },
  down(ray) { const p = flat(ray, .3 * this.s); this.finger = p && Math.hypot(...p) < A * 1.05 ? p : null; if (this.finger) this.last = this.finger; return !!this.finger; },
  get busy() { return !!this.finger || this.live > 0; },
  move() {}, up() { this.finger = null; },
  step(dt) {
    if (!this.busy) return; this.live = this.finger ? 3 : this.live - dt; this.t += dt; this.note -= dt; this.ring *= Math.exp(-dt * 3);
    this.dent += ((this.finger ? 1 : 0) - this.dent) * Math.min(1, dt * (this.finger ? 11 : 10));
    const side = Math.sign(this.s) || 1, was = this.s, n = 4;
    for (let i = 0; i < n; i++) { const F = this.finger && !this.done ? -this.way * 95 * this.dent : 0; this.v += (120 * (this.s - this.s ** 3) + F - 7 * this.v) * dt / n; this.s += this.v * dt / n; }
    if (this.finger && !this.way) { this.way = side; this.done = false; } if (!this.finger) { this.way = 0; this.done = false; }
    if (was * this.s < 0) { this.done = true; this.ring = 1; this.snaps++; this.note = 1.3; }
  },
  write(P, C, t) {
    const l = this.last ?? [0, 0], turn = this.way || Math.sign(this.s), local = this.done ? 0 : this.dent * .5;
    sheetOf(P, C, (u, v, o, k) => { const x = disc[k * 2], z = disc[k * 2 + 1], r2 = x * x + z * z, d = bell((x * A - l[0]) ** 2 + (z * A - l[1]) ** 2, .62) * local, ring = this.ring * .09 * Math.cos(Math.sqrt(r2) * 9 - this.t * 38) * (1 - r2); o[0] = x * A; o[1] = HIGH * this.s * (1 - r2) - turn * d * (1 - r2 * r2) + ring; o[2] = z * A; o[3] = .06 + .3 * check(k, 8, 10) + d * 1.2 + Math.abs(this.v) * .035 * (1 - r2) + this.ring * .3 * r2; });
  },
  say() { return this.note > 0 ? [['Snap!', 0, 1.25, 0]] : []; },
};

/* 4. Cornstarch in water. A fast hit finds a solid; under a slow finger it is a liquid. */
const low = field(), hard = field();
const pool = {
  view: [-.3, .7, 4.7],
  reset() { low.fill(0); hard.fill(0); this.finger = null; this.time = 0; this.known = 0; this.note = 0; this.shock = this.live = this.t = 0; },
  find(ray) { const p = flat(ray); return p && Math.hypot(...p) < A * .9 ? p : null; },
  down(ray) { this.finger = this.find(ray); if (!this.finger) return false; this.time = 0; this.hit = this.finger; this.shock = 1; for (let k = 0; k < NODES; k++) hard[k] += bell((disc[k * 2] * A - this.hit[0]) ** 2 + (disc[k * 2 + 1] * A - this.hit[1]) ** 2, .55); this.note = 1.5; this.known = Math.max(this.known, 1); return true; },
  move(ray, pressed) { if (this.finger && pressed) this.finger = this.find(ray); },
  up() { this.finger = null; },
  get busy() { return !!this.finger || this.live > 0; },
  step(dt) {
    if (!this.busy) return; this.live = this.finger ? 9 : this.live - dt; this.t += dt; this.note -= dt; this.shock *= Math.exp(-dt * 6); if (this.finger) this.time += dt; const sink = this.finger && this.time > .45; if (sink && this.time > .8) this.known = 2;
    for (let k = 0; k < NODES; k++) { hard[k] *= Math.exp(-dt * (sink ? 5 : 1.6)); if (sink) { const x = bell((disc[k * 2] * A - this.finger[0]) ** 2 + (disc[k * 2 + 1] * A - this.finger[1]) ** 2, .42); low[k] += (.8 * x - low[k]) * dt * 1.1; } else low[k] *= Math.exp(-dt * .55); }
  },
  write(P, C, t) {
    sheetOf(P, C, (u, v, o, k) => {
      const j = k / NW | 0, x = disc[k * 2], z = disc[k * 2 + 1], wall = Math.max(0, j - 50) / 10; // the last rings are the bowl: up, over the rim, and down outside
      if (j > 50) { const e = wall < .35 ? [.9 + wall * .2, wall / .35 * .32] : wall < .5 ? [.97 + (wall - .35) * .4, .32] : [1.03 - (wall - .5) * .7, .32 - (wall - .5) * 2.1], r = Math.hypot(x, z) || 1; o[0] = x / r * e[0] * A; o[2] = z / r * e[0] * A; o[1] = e[1]; o[3] = .72; return; }
      const f = 1.08; o[0] = x * A * f; o[2] = z * A * f; o[1] = -low[k] + .016 * Math.sin(x * 6) * Math.cos(z * 5) - hard[k] * .06 * this.shock; o[3] = .03 + .1 * (.5 + .5 * Math.sin(Math.hypot(x, z) * 16 + Math.atan2(z, x) * 2)) + low[k] * .8 + clamp(hard[k]) * .8;
    });
  },
  say() { const q = s => [[s, 0, .9, -A]]; return this.finger && this.time > .45 ? q('Slow: a liquid') : this.note > 0 ? q('Fast: a solid') : []; },
};

/* 5. A heap of sand. Where the slope gets too steep, it slides until it holds again. */
const sand = field(), grain = field(), W = 3.5, dx = W / NX, dz = W / NY, STEEP = .62, tmp = field();
const heap = {
  view: [-.45, .55, 4.6],
  reset() { for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) { sand[k] = Math.max(.04, 1.02 - .6 * Math.hypot(i * dx - W / 2, j * dz - W / 2)); grain[k] = Math.random(); } this.finger = null; this.live = 0; },
  find(ray) { for (let y = 1; y >= 0; y -= .05) { const p = flat(ray, y); if (!p || Math.abs(p[0]) > W / 2 || Math.abs(p[1]) > W / 2) continue; const k = Math.round((p[1] + W / 2) / dz) * NW + Math.round((p[0] + W / 2) / dx); if (sand[k] >= y - .03) return p; } return null; },
  down(ray) { this.finger = this.find(ray); if (this.finger) this.dig(.16); return !!this.finger; },
  move(ray, pressed) { if (this.finger && pressed) this.finger = this.find(ray) ?? this.finger; },
  up() { this.finger = null; },
  dig(much) { // what leaves the hole lands on its rim
    let out = 0, rim = 0; const [x, z] = this.finger, d2 = k => ((k % NW) * dx - W / 2 - x) ** 2 + ((k / NW | 0) * dz - W / 2 - z) ** 2;
    for (let k = 0; k < NODES; k++) { const q = Math.min(sand[k] - .02, much * bell(d2(k), .24)); sand[k] -= q; out += q; tmp[k] = Math.exp(-((Math.sqrt(d2(k)) - .42) ** 2) / .012); rim += tmp[k]; }
    for (let k = 0; k < NODES; k++) sand[k] += tmp[k] * out / rim;
  },
  get busy() { return !!this.finger || this.live > 0; },
  step(dt) {
    if (!this.busy) return; this.live = this.finger ? 4 : this.live - dt;
    if (this.finger) this.dig(dt * .75);
    for (let n = 0; n < 5; n++) for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) {
      if (i < NX) { const s = sand[k] - sand[k + 1], m = Math.abs(s) - STEEP * dx; if (m > 0) { const q = Math.sign(s) * m * .24; sand[k] -= q; sand[k + 1] += q; } }
      if (j < NY) { const s = sand[k] - sand[k + NW], m = Math.abs(s) - STEEP * dz; if (m > 0) { const q = Math.sign(s) * m * .24; sand[k] -= q; sand[k + NW] += q; } }
    }
  },
  write(P, C) { sheetOf(P, C, (u, v, o, k) => { o[0] = (u - .5) * W; o[2] = (v - .5) * W; o[1] = sand[k] - .35 + grain[k] * .018; o[3] = .08 + grain[k] * .14 + sand[k] * .32; }); },
  say: () => [],
};

const spot = ([o, d]) => { const s = -(o[0] * d[0] + o[2] * d[2]) / (d[0] ** 2 + d[2] ** 2); return [o[0] + d[0] * s, o[1] + d[1] * s]; }; // where a finger is beside an upright shape

/* 6. A drop between two plates, pulled apart: extensional flow, solved in liquid.js. One radius of the plate is the unit of length. */
const RP = .62, FLUIDS = [['Like water', { Oh: .03 }, 3], ['Like honey', { Oh: 2 }, 9], ['Polymer solution', { Oh: .4, poly: { G: .03, De: 4, L2: 4000 } }, 5]]; // name, liquid, capillary times per second
const stretched = (S, i) => S.poly ? Math.log(Math.max(1, S.Z[i])) / Math.log(S.poly.L2) * .85 : clamp(Math.abs(S.u[i]) * .3, 0, .6);
const thin = (S, i, m) => { let a = 0; for (let j = 0; j < m; j++) a += S.A[Math.min(S.n - 1, i * m + j)]; a = Math.sqrt(a / m); return a < S.floor * 1.6 ? 0 : a; }; // thinner than the limit of the calculation: broken
const thread = {
  view: [-.3, .16, 3.9], n: 144,
  reset() { this.kind = Math.random() * 3 | 0; this.fresh(); },
  fresh() { const [, l] = FLUIDS[this.kind]; this.S = new Liquid({ n: this.n, length: .68, walls: true, floor: .022, ...l }); this.S.fine = l.Oh > 1 ? .05 : .01; this.finger = this.live = this.going = false; this.wait = this.slid = 0; this.back = null; },
  down(ray) { const [x, y] = this.last = spot(ray); this.slid = 0; if (Math.abs(x) > 1.3 || Math.abs(y) > 1.9 || this.back) return false; this.finger = this.live = this.going = true; return true; },
  move(ray, pressed) { // a pressed finger that slides pulls the plates along, one that only passes stretches the drop a little
    const p = spot(ray), S = this.S, was = this.last, way = was ? Math.hypot(p[0] - was[0], p[1] - was[1]) : 0; this.last = p; if (this.back || S.broken || way > 1.5) return;
    if (pressed) { if (this.finger) this.slid += way; }
    else if (S.L < 1.75 && Math.abs(p[0]) < 1 && Math.abs(p[1]) < S.L * RP / 2 + .5) { this.slid = Math.min((1.75 - S.L) * RP, this.slid + way * .45); this.live = true; } // as far as it still holds
  },
  get busy() { return this.live; }, up() { this.finger = false; this.slid = 0; },
  step(dt) {
    if (!this.live) return; const S = this.S;
    if (this.back) { const b = this.back; b.t = Math.min(1, b.t + dt / .7); if (b.t === 1) { this.kind = (this.kind + 1) % 3; this.fresh(); } return; }
    const rate = FLUIDS[this.kind][2], more = Math.min(this.slid, dt * (this.finger ? 1.6 : .6)); this.slid -= more; const V = !S.broken && S.L < 4.2 ? ((this.finger ? .8 + S.L * .75 : 0) + more / RP / Math.max(dt, .001)) / rate : 0; S.run(dt * rate, V, 120); // rate: how fast its time runs here
    if (!isFinite(S.least)) return this.fresh();
    if (S.broken) { this.wait += dt; if (this.wait > 3) this.back = { t: 0, L: S.L }; }
    else if (!this.finger && !this.slid) { let u = 0; for (let i = 0; i < S.n; i++) u = Math.max(u, Math.abs(S.u[i])); if (u * rate < .004) this.live = false; } // short enough to hold: it stays
  },
  write(P, C) {
    const S = this.S, b = this.back ? smooth(this.back.t) : 0, H = (this.back ? this.back.L + (.68 - this.back.L) * b : S.L) * RP, m = S.n / 48;
    sheetOf(P, C, (u, v, o, k) => {
      const j = k / NW | 0, f = u * 2 * PI, rod = [[0, .42], [.74, .42], [.74, .36], [.74, .02], [.74, 0], [RP, 0]]; let r, y, tone;
      if (j < 6) { [r, y] = rod[j]; y = H / 2 + y; tone = .72; } else if (j > 54) { [r, y] = rod[60 - j]; y = -H / 2 - y; tone = .72; }
      else { const q = j - 6, i = Math.min(47, q); r = q === 0 || q === 48 ? 1 : (thin(S, i, m) + thin(S, i - 1, m)) / 2; if (q && q < 48 && !(thin(S, i, m) && thin(S, i - 1, m))) r = 0; r = (r + (1 - r) * b) * RP; y = H / 2 - q / 48 * H; tone = .16 + stretched(S, i * m) * (1 - b); }
      o[0] = r * Math.cos(f); o[1] = y; o[2] = r * Math.sin(f); o[3] = tone;
    });
  },
  say() { return this.going && !this.back ? [[FLUIDS[this.kind][0], 0, this.S.L * RP / 2 + .72, 0]] : []; },
};

/* 7. A long thread of liquid. It lies still, but not safely: any dent longer than its girth grows, and the thread falls into drops (Plateau, Rayleigh). */
const RJ = .175, LJ = 36, JN = 320, JX = 160, JY = 36;
const jet = {
  view: [-.22, .3, 5.2], n: JN,
  reset() { this.kind = 0; this.fresh(); },
  fresh() { this.S = new Liquid({ n: JN, length: LJ, floor: .055, ...[{ Oh: .05 }, { Oh: .5 }, { Oh: .6, poly: { G: .01, De: 30, L2: 900 } }][this.kind] }); this.S.fine = this.kind === 2 ? .02 : .04; this.live = this.pressed = false; this.time = 0; this.back = null; },
  find([o, d]) { const s = -(o[1] * d[1] + o[2] * d[2]) / (d[1] ** 2 + d[2] ** 2), x = o[0] + d[0] * s, r = Math.hypot(o[1] + d[1] * s, o[2] + d[2] * s); return r < .45 && Math.abs(x) < 3.1 ? (x / RJ / LJ + .5) * LJ : null; },
  dent(at, much) {
    const { S } = this, d = LJ / JN, first = !this.live, was = S.volume(); // the first touch also shakes the whole thread a little
    const waves = first ? Array.from({ length: 9 }, (_, i) => [(i + 1) * 2 * PI / LJ, .08 * Math.random() * Math.exp(-((i - 3.2) ** 2) / 8), Math.random() * 6]) : [];
    for (let i = 0; i < JN; i++) { let z = (i + .5) * d - at; z -= LJ * Math.round(z / LJ); let f = 1 - much * Math.exp(-z * z / 1.4); for (const [k, a, p] of waves) f += a * Math.cos(k * i * d + p); S.A[i] = Math.max(S.floor ** 2, S.A[i] * f); }
    const f = was / S.volume(); for (let i = 0; i < JN; i++) S.A[i] *= f; this.live = true;
  },
  down(ray) { const x = this.find(ray); if (x === null || this.back) return false; this.dent(x, .4); return true; },
  move(ray, pressed) { if (this.back || !pressed && this.live) return; const x = this.find(ray); if (x === null) { this.last = null; return; } if (this.last != null && Math.abs(x - this.last) < 3) return; this.last = x; this.dent(x, pressed ? .25 : .2); },
  up() { this.last = null; }, get busy() { return this.live; },
  step(dt) {
    if (!this.live) return; const S = this.S;
    if (this.back !== null) { this.back = Math.min(1, this.back + dt / .9); if (this.back === 1) { this.kind = (this.kind + 1) % 3; this.fresh(); } return; }
    S.run(dt * [2.4, 3.2, 3.2][this.kind], 0); if (!isFinite(S.least)) return this.fresh(); if ((this.time += dt) > 12) this.back = 0;
  },
  write(P, C) {
    const S = this.S, m = JN / JX, b = this.back === null ? 0 : smooth(this.back), rad = [], tone = [];
    for (let i = 0; i <= JX; i++) { const p = thin(S, i % JX, m), q = thin(S, (i + JX - 1) % JX, m); rad.push(((p && q ? (p + q) / 2 : 0) * (1 - b) + b) * RJ); tone.push(.2 + stretched(S, (i % JX) * m) * (1 - b)); }
    tubeOf(P, C, JX, JY, (i, j, o) => { const f = j / JY * 2 * PI; o[0] = (i / JX - .5) * LJ * RJ; o[1] = rad[i] * Math.cos(f); o[2] = rad[i] * Math.sin(f); }, i => tone[i]);
  },
  say() { return this.live && this.back === null ? [[FLUIDS[this.kind][0], 0, .75, 0]] : []; },
};

/* 8. A thin cylinder around a stiff core, pressed along its axis: it buckles into diamonds. Calculated before, with the shell equations
   of Donnell and contact with the core (tools/cylinder.py): 24 moments, the wall's way out or in, at the front. R/h = 150, gap 6 h. */
let press; const PX = 60, PY = 84, RC = .95, HC = 2.5, PD = [0, .56, .75, .85, .94, 1.03, 1.13, 1.22, 1.31, 1.41, 1.5, 1.6, 1.69, 1.88, 2.07, 2.25, 2.44, 2.63, 2.82, 3.1, 3.38, 3.66, 3.94, 4]; // end shortening, in h/R
const cylinder = {
  view: [0, .22, 4.2],
  async load(base) {
    const img = await createImageBitmap(await (await fetch(base + 'cylinder.png')).blob()), g = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, img.width, img.height).data;
    press = PD.map((_, n) => Float32Array.from({ length: 61 * 91 }, (_, k) => d[(((n / 6 | 0) * 91 + (k / 61 | 0)) * img.width + n % 6 * 61 + k % 61) * 4] / 255 * 12.2 - 7));
  },
  reset() { this.d = this.least = this.slid = 0; this.finger = false; this.last = null; },
  find(ray) { const p = spot(ray); return Math.abs(p[0]) < RC * 1.25 && Math.abs(p[1]) < 1.75 ? p : null; },
  down(ray) { this.last = this.find(ray); if (!this.last) return false; this.least = 1.3; return this.finger = true; }, // even a short touch is enough to buckle it
  move(ray, pressed) { // sliding presses it further
    const p = this.find(ray), was = this.last; this.last = p; if (!p || !was) return; const way = Math.hypot(p[0] - was[0], p[1] - was[1]);
    if (pressed) { if (this.finger) this.slid += way * 1.4; } else if (way) this.least = Math.min(2.2, Math.max(this.least, .9) + way * .5);
  },
  up() { this.finger = false; this.slid = 0; }, get busy() { return this.finger ? this.d < 4 : this.d > 0 || this.least > 0; },
  step(dt) {
    if (this.d >= this.least) this.least = 0; const on = this.finger || this.least > 0, more = Math.min(this.slid, dt * 6); this.slid -= more;
    this.d = clamp(this.d + (on ? dt * (this.d < .8 ? 3 : this.least ? 2 : .5 + .4 * this.d) + more : -dt * 3), 0, 4);
  },
  write(P, C) {
    let n = 0; while (n < 22 && PD[n + 1] < this.d) n++; const m = clamp((this.d - PD[n]) / (PD[n + 1] - PD[n])), a = press[n], b = press[n + 1], H = HC * (1 - this.d / 150);
    const w = (i, j) => { const y = j / PY * 90, q = Math.min(89, y | 0), f = y - q, at = (g, r) => g[r * 61 + i]; return (at(a, q) * (1 - f) + at(a, q + 1) * f) * (1 - m) + (at(b, q) * (1 - f) + at(b, q + 1) * f) * m; };
    let c = tubeOf(P, C, PY, PX, (j, i, o) => { const f = (i / PX * 230 - 115) / 180 * PI, r = RC * (1 + w(i, j) / 150); o[0] = r * Math.sin(f); o[1] = H / 2 - j / PY * H; o[2] = r * Math.cos(f); }, (j, i) => .1 + clamp(-w(Math.min(PX, i), j) / 7) * .55, 0, false);
    for (const s of [1, -1]) c = tubeOf(P, C, 6, 40, (j, i, o) => { const [r, y] = [[0, .3], [.7, .3], [1.14, .3], [1.14, .2], [1.14, .1], [1.14, 0], [.9, 0]][j], f = i / 40 * 2 * PI; o[0] = r * RC * Math.sin(f); o[1] = s * (H / 2 + y); o[2] = r * RC * Math.cos(f); }, () => .8, c, false);
    rest(P, C, c);
  },
  say: () => [],
};

/* Draft Five: hold to aim, let go to shoot. The dots show where the ball would come down. */
const hoop = {
  reset() { this.on = 0; this.spot = 1; this.aim = null; this.fly = null; this.streak = 0; this.word = ''; },
  down(ray) { const p = flat(ray); if (!p || p[0] < -1.7 || p[0] > 1.9 || Math.abs(p[1]) > 1.8 || this.fly) return false; this.on = 5; this.aim = 0; this.word = ''; return true; },
  move() {}, up() { if (this.aim === null) return; const c = this.power(); this.aim = null; this.fly = { c, t: 0, good: Math.abs(c - 1) < .085 }; },
  get busy() { return this.on > 0 || !!this.fly || this.aim !== null; },
  power() { return .72 + .56 * (.5 - .5 * Math.cos(this.aim * 2.1)); }, // 1 reaches the ring
  step(dt) {
    if (this.on > 0 && this.aim === null && !this.fly) this.on -= dt; if (this.aim !== null) this.aim += dt;
    if (this.fly) { const f = this.fly, was = f.t; f.t += dt / .95; if (was < 1 && f.t >= 1) { this.streak = f.good ? this.streak + 1 : 0; this.word = f.good ? this.streak > 1 ? this.streak + ' in a row' : 'In!' : f.c < 1 ? 'Short' : 'Long'; } if (f.t > 1.7) { if (f.good) this.spot = (this.spot + 1) % 5; this.fly = null; this.on = 5; } }
  },
};
HOOP.game = hoop;
SHAPES.court.say = () => hoop.on > 0 || hoop.fly || hoop.aim !== null ? [[hoop.word || (hoop.aim !== null ? Math.abs(hoop.power() - 1) < .085 ? 'Now!' : 'Wait' : ''), RIM[0] - .9, 1.55, 0]] : [];

/* Contact: the paper plane rolls over once. */
const flight = { reset() { PLANE.turn = 0; }, get busy() { return PLANE.turn > 0; }, down(ray) { const p = flat(ray); if (!p || Math.abs(p[0]) > 2.3 || Math.abs(p[1]) > 1.8) return false; if (!PLANE.turn) PLANE.turn = .001; return true; }, move(ray, pressed) { const p = flat(ray), on = !!p && Math.abs(p[0]) < 1.9 && Math.abs(p[1]) < 1.3; if (on && !this.on && !pressed && !PLANE.turn) PLANE.turn = .001; this.on = on; }, up() {}, step(dt) { if (PLANE.turn) { PLANE.turn += dt / 1.5; if (PLANE.turn >= 1) PLANE.turn = 0; } } };

const LAB = { thread, jet, cylinder, wave, ball, dome, pool, heap }, HOME = ['thread', 'jet', 'cylinder', 'kirigami']; // what may lie on the first page: things close to the work
export const TOYS = { ...LAB, court: hoop, plane: flight };
Object.assign(SHAPES, { ball, dome, pool, heap, thread, jet, cylinder }); Object.assign(SHAPES.wave, { say: () => wave.say() });
for (const n in TOYS) TOYS[n].reset();
let bag = [];
export function another(not) { // every one once, in a random order, before one comes again
  if (!bag.length) { bag = [...HOME].sort(() => Math.random() - .5); try { const last = localStorage.getItem('toy'); if (bag[0] === (not ?? last)) bag.push(bag.shift()); } catch {} }
  const n = bag.shift(); TOYS[n]?.reset(); try { localStorage.setItem('toy', n); } catch {} return n;
}
