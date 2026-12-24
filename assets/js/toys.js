// The first shape of the start page: a material to touch. Another one comes up at every visit, and after every trip to another page.
// Each toy has step(dt), down(ray), hold(ray, dt), up(), and say(): the words in the scene. A ray is [origin, direction] in the units of the shape.
import { SHAPES, NX, NY, sheetOf, push, deep, step as swing } from './shapes.js';

const NW = NX + 1, NODES = NW * (NY + 1), PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), field = () => new Float32Array(NODES);
const flat = ([o, d], y = 0) => { const s = (y - o[1]) / d[1]; return s > 0 ? [o[0] + d[0] * s, o[2] + d[2] * s] : null; };
const bell = (d2, w) => Math.exp(-d2 / (w * w)); // the print of a finger

/* 1. A drumhead: the wave equation. */
let drop = 0, at = null, touched = false;
const wave = {
  rest: 0,
  reset() { touched = false; at = null; },
  step(dt) {
    drop -= dt; if (drop < 0) { drop = 1.9; push((Math.random() - .5) * 4.4, (Math.random() - .5) * 2.6, .085); }
    if (at) push(at[0], at[1], .03 * clamp(1 - deep(...at) / .55)); // held down: it gives way up to a point
    for (this.rest += dt; this.rest > 1 / 60; this.rest -= 1 / 60) swing();
  },
  find(ray) { const p = flat(ray); return p && Math.abs(p[0]) < 2.6 && Math.abs(p[1]) < 1.65 ? p : null; },
  down(ray) { at = this.find(ray); if (at) { push(...at, .17); touched = true; drop = 5; } return !!at; },
  move(ray, pressed) { const p = this.find(ray); if (p) push(...p, pressed ? .045 : .018); if (at) at = p; },
  up() { at = null; },
  say: () => touched ? [] : [['Poke it', 0, .3, 0]],
};

/* 2. A ball. A part of the dent springs back at once, a part flows back slowly. After a while under load a third part grows that stays. */
const R = 1.35, dirs = new Float32Array(NODES * 3), soft = field(), slow = field(), stays = field();
for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) { const e = j / NY * PI, f = i / NX * 2 * PI; dirs.set([Math.sin(e) * Math.cos(f), Math.cos(e), Math.sin(e) * Math.sin(f)], k * 3); }
const ball = {
  view: [-.3, .35, 4.1],
  reset() { soft.fill(0); slow.fill(0); stays.fill(0); this.finger = null; this.time = 0; this.used = false; this.wobble = this.speed = 0; this.note = 0; this.most = 0; },
  find([o, d]) { const b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2], c = o[0] ** 2 + o[1] ** 2 + o[2] ** 2 - R * R, q = b * b - c; if (q < 0) return null; const s = -b - Math.sqrt(q); return [0, 1, 2].map(i => (o[i] + d[i] * s) / R); },
  down(ray) { this.finger = this.find(ray); if (this.finger) { this.time = 0; this.used = true; this.speed -= 1.1; } return !!this.finger; },
  move(ray, pressed) { if (this.finger && pressed) this.finger = this.find(ray) ?? this.finger; },
  up() { if (this.finger) { this.finger = null; this.speed += 1.6; this.note = this.most > .05 && this.time > 1.4 ? 3.5 : 0; } },
  step(dt) {
    const g = this.finger; if (g) this.time += dt; this.note -= dt; this.most = 0;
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
    let sum = 0; for (let k = 0; k < NODES; k += 7) sum += (soft[k] + slow[k] + stays[k]) * Math.sqrt(1 - dirs[k * 3 + 1] ** 2); const swell = sum / (NODES / 7) * 1.2, w = this.wobble + Math.sin(t * 1.7) * .006; // what goes in comes out around
    sheetOf(P, C, (u, v, o, k) => { const dent = soft[k] + slow[k] + stays[k], y = dirs[k * 3 + 1], r = R * (1 - dent + swell + w * (1.5 * y * y - .5)); o[0] = dirs[k * 3] * r; o[1] = y * r; o[2] = dirs[k * 3 + 2] * r; o[3] = .12 + (soft[k] + slow[k]) * 1.1 + stays[k] * 2.4; });
  },
  say() { const y = R + .32, q = (s) => [[s, 0, y, 0]]; return this.finger ? q(this.time < .45 ? 'Elastic' : this.time < 1.4 ? 'Viscoelastic' : 'Plastic') : this.note > 0 ? q('It stays that way') : this.used ? [] : q('Press the ball'); },
};

/* A disc on the same grid: rings from the middle to the edge. */
const disc = new Float32Array(NODES * 2);
for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) { const f = i / NX * 2 * PI; disc[k * 2] = j / NY * Math.cos(f); disc[k * 2 + 1] = j / NY * Math.sin(f); }
const check = (k, a, b) => (((k % NW % NX) / a | 0) + ((k / NW | 0) / b | 0)) % 2;

/* 3. A thin dome with two shapes at rest, up and down. Push far enough and it snaps to the other one. */
const A = 2, HIGH = .85;
const dome = {
  view: [-.3, .5, 4.7],
  reset() { this.s = 1; this.v = 0; this.dent = 0; this.finger = null; this.ring = 0; this.snaps = 0; this.note = 0; },
  down(ray) { const p = flat(ray, .3 * this.s); this.finger = p && Math.hypot(...p) < A * 1.05 ? p : null; if (this.finger) this.last = this.finger; return !!this.finger; },
  move() {}, up() { this.finger = null; },
  step(dt) {
    this.note -= dt; this.ring *= Math.exp(-dt * 3);
    this.dent += ((this.finger ? 1 : 0) - this.dent) * Math.min(1, dt * (this.finger ? 11 : 10));
    const side = Math.sign(this.s) || 1, was = this.s, n = 4;
    for (let i = 0; i < n; i++) { const F = this.finger && !this.done ? -this.way * 95 * this.dent : 0; this.v += (120 * (this.s - this.s ** 3) + F - 7 * this.v) * dt / n; this.s += this.v * dt / n; }
    if (this.finger && !this.way) { this.way = side; this.done = false; } if (!this.finger) { this.way = 0; this.done = false; }
    if (was * this.s < 0) { this.done = true; this.ring = 1; this.snaps++; this.note = 1.3; }
  },
  write(P, C, t) {
    const l = this.last ?? [0, 0], turn = this.way || Math.sign(this.s), local = this.done ? 0 : this.dent * .5;
    sheetOf(P, C, (u, v, o, k) => { const x = disc[k * 2], z = disc[k * 2 + 1], r2 = x * x + z * z, d = bell((x * A - l[0]) ** 2 + (z * A - l[1]) ** 2, .62) * local, ring = this.ring * .09 * Math.cos(Math.sqrt(r2) * 9 - t * 38) * (1 - r2); o[0] = x * A; o[1] = HIGH * this.s * (1 - r2) - turn * d * (1 - r2 * r2) + ring; o[2] = z * A; o[3] = .06 + .3 * check(k, 8, 10) + d * 1.2 + Math.abs(this.v) * .035 * (1 - r2) + this.ring * .3 * r2; });
  },
  say() { return this.note > 0 ? [['Snap!', 0, 1.25, 0]] : this.snaps === 0 ? [['Press the top', 0, 1.25, 0]] : this.snaps === 1 && !this.finger ? [['And back', 0, .55, 0]] : []; },
};

/* 4. Cornstarch in water. A fast hit finds a solid; under a slow finger it is a liquid. */
const low = field(), hard = field();
const pool = {
  view: [-.3, .7, 4.7],
  reset() { low.fill(0); hard.fill(0); this.finger = null; this.time = 0; this.known = 0; this.note = 0; this.shock = 0; },
  find(ray) { const p = flat(ray); return p && Math.hypot(...p) < A * .9 ? p : null; },
  down(ray) { this.finger = this.find(ray); if (!this.finger) return false; this.time = 0; this.hit = this.finger; this.shock = 1; for (let k = 0; k < NODES; k++) hard[k] += bell((disc[k * 2] * A - this.hit[0]) ** 2 + (disc[k * 2 + 1] * A - this.hit[1]) ** 2, .55); this.note = 1.5; this.known = Math.max(this.known, 1); return true; },
  move(ray, pressed) { if (this.finger && pressed) this.finger = this.find(ray); },
  up() { this.finger = null; },
  step(dt) {
    this.note -= dt; this.shock *= Math.exp(-dt * 6); if (this.finger) this.time += dt; const sink = this.finger && this.time > .45; if (sink && this.time > .8) this.known = 2;
    for (let k = 0; k < NODES; k++) { hard[k] *= Math.exp(-dt * (sink ? 5 : 1.6)); if (sink) { const x = bell((disc[k * 2] * A - this.finger[0]) ** 2 + (disc[k * 2 + 1] * A - this.finger[1]) ** 2, .42); low[k] += (.8 * x - low[k]) * dt * 1.1; } else low[k] *= Math.exp(-dt * .55); }
  },
  write(P, C, t) {
    sheetOf(P, C, (u, v, o, k) => {
      const j = k / NW | 0, x = disc[k * 2], z = disc[k * 2 + 1], wall = Math.max(0, j - 50) / 10; // the last rings are the bowl: up, over the rim, and down outside
      if (j > 50) { const e = wall < .35 ? [.9 + wall * .2, wall / .35 * .32] : wall < .5 ? [.97 + (wall - .35) * .4, .32] : [1.03 - (wall - .5) * .7, .32 - (wall - .5) * 2.1], r = Math.hypot(x, z) || 1; o[0] = x / r * e[0] * A; o[2] = z / r * e[0] * A; o[1] = e[1]; o[3] = .72; return; }
      const f = 1.08; o[0] = x * A * f; o[2] = z * A * f; o[1] = -low[k] + .016 * Math.sin(x * 6 + t) * Math.cos(z * 5 - t * .7) - hard[k] * .06 * this.shock; o[3] = .03 + .1 * (.5 + .5 * Math.sin(Math.hypot(x, z) * 16 + Math.atan2(z, x) * 2 - t * .25)) + low[k] * .8 + clamp(hard[k]) * .8;
    });
  },
  say() { const q = s => [[s, 0, .9, -A]]; return this.finger && this.time > .45 ? q('Slow: a liquid') : this.note > 0 ? q('Fast: a solid') : this.known === 0 ? q('Hit it') : this.known === 1 ? q('Now press slowly') : []; },
};

/* 5. A heap of sand. Where the slope gets too steep, it slides until it holds again. */
const sand = field(), grain = field(), W = 3.5, dx = W / NX, dz = W / NY, STEEP = .62, tmp = field();
const heap = {
  view: [-.45, .55, 4.6],
  reset() { for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) { sand[k] = Math.max(.04, 1.02 - .6 * Math.hypot(i * dx - W / 2, j * dz - W / 2)); grain[k] = Math.random(); } this.finger = null; this.used = false; },
  find(ray) { for (let y = 1; y >= 0; y -= .05) { const p = flat(ray, y); if (!p || Math.abs(p[0]) > W / 2 || Math.abs(p[1]) > W / 2) continue; const k = Math.round((p[1] + W / 2) / dz) * NW + Math.round((p[0] + W / 2) / dx); if (sand[k] >= y - .03) return p; } return null; },
  down(ray) { this.finger = this.find(ray); if (this.finger) { this.used = true; this.dig(.16); } return !!this.finger; },
  move(ray, pressed) { if (this.finger && pressed) this.finger = this.find(ray) ?? this.finger; },
  up() { this.finger = null; },
  dig(much) { // what leaves the hole lands on its rim
    let out = 0, rim = 0; const [x, z] = this.finger, d2 = k => ((k % NW) * dx - W / 2 - x) ** 2 + ((k / NW | 0) * dz - W / 2 - z) ** 2;
    for (let k = 0; k < NODES; k++) { const q = Math.min(sand[k] - .02, much * bell(d2(k), .24)); sand[k] -= q; out += q; tmp[k] = Math.exp(-((Math.sqrt(d2(k)) - .42) ** 2) / .012); rim += tmp[k]; }
    for (let k = 0; k < NODES; k++) sand[k] += tmp[k] * out / rim;
  },
  step(dt) {
    if (this.finger) this.dig(dt * .75);
    for (let n = 0; n < 5; n++) for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) {
      if (i < NX) { const s = sand[k] - sand[k + 1], m = Math.abs(s) - STEEP * dx; if (m > 0) { const q = Math.sign(s) * m * .24; sand[k] -= q; sand[k + 1] += q; } }
      if (j < NY) { const s = sand[k] - sand[k + NW], m = Math.abs(s) - STEEP * dz; if (m > 0) { const q = Math.sign(s) * m * .24; sand[k] -= q; sand[k + NW] += q; } }
    }
  },
  write(P, C) { sheetOf(P, C, (u, v, o, k) => { o[0] = (u - .5) * W; o[2] = (v - .5) * W; o[1] = sand[k] - .35 + grain[k] * .018; o[3] = .08 + grain[k] * .14 + sand[k] * .32; }); },
  say() { return this.used ? [] : [['Dig in', 0, .95, 0]]; },
};

export const TOYS = { wave, ball, dome, pool, heap };
Object.assign(SHAPES, { ball, dome, pool, heap }); Object.assign(SHAPES.wave, { say: wave.say });
for (const n in TOYS) TOYS[n].reset();
let bag = [];
export function another(not) { // every toy once, in a random order, before one comes again
  if (!bag.length) { bag = Object.keys(TOYS).sort(() => Math.random() - .5); try { const last = localStorage.getItem('toy'); if (bag[0] === (not ?? last)) bag.push(bag.shift()); } catch {} }
  const n = bag.shift(); TOYS[n].reset(); try { localStorage.setItem('toy', n); } catch {} return n;
}
