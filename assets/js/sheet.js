// The 3D sheet. It draws one shape, or anything between two shapes, into a box of the page.
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, MeshStandardMaterial, Color, LineSegments, LineBasicMaterial, CylinderGeometry, HemisphereLight, DirectionalLight, DoubleSide, Vector2, Vector3, Raycaster, Plane } from './vendor/three.module.min.js';
import { N, NX, SHAPES, PILLAR, labels, look, use, step, mould } from './shapes.js';
import * as shapes from './shapes.js';

const DATA = new URL('../data/', import.meta.url).href;
export const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), mix = (a, b, t) => a + (b - a) * t;

/* ---------- colours of a place, read from the style sheet ---------- */
const root = document.documentElement;
const NAMES = ['--world', '--world-2', '--ink', '--muted', '--line', '--main', '--on-main', '--tint', '--bg', '--on-desk'];
const REST = ['--wire', '--pole', '--shade', '--heat', '--sign', '--kind', '--pale', '--title', '--title-weight', '--text'];
const numbers = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g).slice(0, 3).map(Number);
export function palette(project) {
  const was = root.dataset.project; if (project) root.dataset.project = project; else delete root.dataset.project;
  const css = getComputedStyle(root), v = {}; for (const n of [...NAMES, ...REST]) v[n] = css.getPropertyValue(n).trim();
  if (was) root.dataset.project = was; else delete root.dataset.project;
  return { v, rgb: NAMES.map(n => numbers(v[n])), look: look(v), wire: new Color(v['--wire']), pole: new Color(v['--pole']), shade: new Color(v['--shade']) };
}
export function tint(el, a, b, t) { NAMES.forEach((n, i) => el.style.setProperty(n, `rgb(${a.rgb[i].map((x, k) => Math.round(mix(x, b.rgb[i][k], t))).join(' ')})`)); }

export class Sheet {
  constructor(canvas) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true }); // throws without WebGL
    this.scene = new Scene(); this.camera = new PerspectiveCamera(30, 1, .1, 100); this.camera.position.z = 12; this.group = new Group(); this.scene.add(this.group);
    const g = new BufferGeometry(), index = new Uint32Array(N * 6);
    for (let i = 0; i < N; i++) index.set([0, 1, 2, 0, 2, 3].map(k => i * 4 + k), i * 6);
    this.pos = new Float32Array(N * 12); this.col = new Float32Array(N * 12);
    g.setAttribute('position', new BufferAttribute(this.pos, 3)); g.setAttribute('color', new BufferAttribute(this.col, 3)); g.setIndex(new BufferAttribute(index, 1)); this.geometry = g;
    const mesh = new Mesh(g, new MeshStandardMaterial({ vertexColors: true, flatShading: true, side: DoubleSide, metalness: .25, roughness: .55 })); mesh.frustumCulled = false; this.group.add(mesh);
    this.hemi = new HemisphereLight(0xffffff, 0x9fbbe0, 2.05); const sun = new DirectionalLight(0xffffff, 2); sun.position.set(-3, 6, 5); this.scene.add(this.hemi, sun);
    this.A = [new Float32Array(N * 12), new Float32Array(N * 3)]; this.B = [new Float32Array(N * 12), new Float32Array(N * 3)];
    this.extra = { bend: this.wires(mould()) }; this.ready = {}; this.rest = 0; this.words = document.querySelector('#labels');
    this.pillar = new Mesh(new CylinderGeometry(PILLAR[2], PILLAR[2], 1.1, 40), new MeshStandardMaterial({ metalness: .4, roughness: .5 })); this.pillar.position.set(PILLAR[0], 0, PILLAR[1]); this.group.add(this.pillar);
    for (const n in SHAPES) if (!SHAPES[n].load) this.ready[n] = true;
    this.size();
  }
  wires(array) { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(array, 3)); const l = new LineSegments(g, new LineBasicMaterial({ transparent: true })); l.frustumCulled = false; this.group.add(l); return l; }
  async load(name) {
    if (this.ready[name]) return;
    try { await SHAPES[name].load(DATA); const l = { graph: shapes.lines, denmark: shapes.route }[name]; if (l) this.extra[name] = this.wires(l); this.ready[name] = true; } catch {} // without its data the sheet stays a plain one
  }
  size() { this.W = root.clientWidth; this.H = innerHeight; this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); this.renderer.setSize(this.W, this.H, false); this.camera.aspect = this.W / this.H; }
  // a, b: { shape, p, pal }. t: from a to b. box: centre and size in pixels. still: no movement of its own
  draw(a, b, t, box, time, dt, { zoom = 1, turn = 0, still = false } = {}) {
    const [cx, cy, w, h] = box, name = x => this.ready[x.shape] ? x.shape : 'wave', na = name(a), nb = b && name(b), S = SHAPES;
    if (!still && (na === 'wave' || nb === 'wave')) for (this.rest += dt; this.rest > 1 / 60; this.rest -= 1 / 60) step();
    const [PA, CA] = this.A, [PB, CB] = this.B, { pos, col } = this;
    use(a.pal.look); S[na].write(PA, CA, time, a.p);
    if (!b || t <= 0) { pos.set(PA); for (let i = 0; i < N; i++) for (let q = 0; q < 3; q++) { const j = i * 12 + q; col[j] = col[j + 3] = col[j + 6] = col[j + 9] = CA[i * 3 + q]; } }
    else {
      use(b.pal.look); S[nb].write(PB, CB, time, b.p);
      for (let i = 0; i < N; i++) {
        const e = ease(t * 1.6 - (i % NX) / NX * .6), j = i * 12, c = i * 3, lift = Math.sin(e * Math.PI) * .5 * (((i * 7919) % 101) / 101);
        for (let q = 0; q < 12; q++) pos[j + q] = mix(PA[j + q], PB[j + q], e) + (q % 3 === 1 ? lift : 0);
        for (let q = 0; q < 3; q++) col[j + q] = col[j + 3 + q] = col[j + 6 + q] = col[j + 9 + q] = mix(CA[c + q], CB[c + q], e);
      }
    }
    this.geometry.attributes.position.needsUpdate = this.geometry.attributes.color.needsUpdate = true;
    const shown = n => Math.max(na === n ? 1 - 2 * t : 0, nb === n ? 2 * t - 1 : 0), of = n => nb === n && t > .5 ? b : a;
    for (const n in this.extra) { const l = this.extra[n], o = shown(n), x = of(n); l.visible = o > .01; l.material.opacity = o; l.material.color.copy(x.pal.wire); if (n === 'graph') l.geometry.setDrawRange(0, S.graph.edgesUntil(x.p) * 2); if (n === 'denmark') l.geometry.setDrawRange(0, Math.max(0, Math.floor(S.denmark.done(x.p)) - 1) * 2); }
    const o = shown('flow'); this.pillar.visible = o > .01; this.pillar.scale.y = Math.max(.01, o); this.pillar.material.color.copy(of('flow').pal.pole);
    this.hemi.groundColor.copy(a.pal.shade); if (b) this.hemi.groundColor.lerp(b.pal.shade, t);
    const up = n => S[n].upright || n === 'map' ? 0 : 1, tall = h > w * .95 ? mix(up(na), b ? up(nb) : up(na), ease(t)) : 0; // on an upright screen the shape turns to fill the height
    const fit = (x, n) => n === 'map' ? 100 : Math.min(w * (tall && up(n) ? 1.04 : .97) / S[n].view[2], h / 3.7), va = S[na].view, vb = b ? S[nb].view : va, e = ease(t), flat = Math.max(na === 'map' ? 1 - e : 0, nb === 'map' ? e : 0);
    const pixels = this.H / (2 * Math.tan(Math.PI / 12) * 12), scale = mix(fit(a, na), b ? fit(b, nb) : 0, b ? e : 0) / pixels * zoom;
    this.group.scale.setScalar(scale); this.group.rotation.set(mix(va[1], vb[1], e), 0, 0); this.group.rotateY(mix(va[0], vb[0], e) + (turn - tall * .3 + (still ? 0 : Math.sin(time * .25) * .08)) * (1 - flat));
    this.camera.setViewOffset(this.W, this.H, this.W / 2 - cx, this.H / 2 - cy, this.W, this.H);
    this.renderer.render(this.scene, this.camera);
    if (this.words) this.write(na !== 'wave' || a.shape === 'wave' ? [[labels(na, a.p), b ? 1 - 2.5 * t : 1], [b?.shape === nb ? labels(nb, b.p) : [], b ? 2.5 * t - 1.5 : 0]] : []);
  }
  hit(x, y) { // the point of the flat sheet under a finger, or null beside it
    const ray = new Raycaster(), p = new Vector3(), up = new Vector3(0, 1, 0).applyQuaternion(this.group.quaternion);
    ray.setFromCamera(new Vector2(x / this.W * 2 - 1, 1 - y / this.H * 2), this.camera);
    if (!ray.ray.intersectPlane(new Plane().setFromNormalAndCoplanarPoint(up, this.group.position), p)) return null;
    this.group.worldToLocal(p); return Math.abs(p.x) < 2.6 && Math.abs(p.z) < 1.65 ? p : null;
  }
  write(sets) { // the words of the scene, as elements over the canvas
    let n = 0; const v = new Vector3();
    for (const [list, o] of sets) if (o > 0) for (const [text, x, y, z, id] of list) {
      const e = this.words.children[n] ?? this.words.appendChild(document.createElement('a')); n++;
      v.set(x, y, z).applyMatrix4(this.group.matrixWorld).project(this.camera);
      if (e.textContent !== text) e.textContent = text; if (id) e.href = '#' + id; else e.removeAttribute('href');
      e.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2 * this.W).toFixed(1)}px, ${((1 - v.y) / 2 * this.H).toFixed(1)}px)`; e.style.opacity = Math.min(1, o);
    }
    while (this.words.children.length > n) this.words.lastChild.remove();
  }
}

/* ---------- the slider: a cut in a line that opens where you hold it ---------- */
export class Cut {
  constructor(input) {
    this.input = input; const s = this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('aria-hidden', 'true'); s.append(this.path = document.createElementNS(s.namespaceURI, 'path')); input.before(s);
    this.open = .55; this.held = false; const hold = on => () => { this.held = on; };
    input.addEventListener('pointerdown', hold(true)); for (const n of ['pointerup', 'pointercancel', 'blur']) input.addEventListener(n, hold(false));
  }
  show(p) {
    this.open = mix(this.open, this.held || this.input.matches(':focus-visible') ? 1 : .55, .2);
    const w = this.svg.clientWidth, x = 22 + (w - 44) * p, r = 22, k = 21 * this.open, y = 22; if (!w) return;
    this.path.setAttribute('d', `M0 ${y - .9}L${x - r} ${y - .9}Q${x} ${y - k} ${x + r} ${y - .9}L${w} ${y - .9}V${y + .9}L${x + r} ${y + .9}Q${x} ${y + k} ${x - r} ${y + .9}L0 ${y + .9}z`);
  }
}

/* ---------- what one page hands to the next ---------- */
export const hand = { give(x) { try { sessionStorage.setItem('sheet', JSON.stringify({ at: Date.now(), ...x })); } catch {} }, take() { try { const x = JSON.parse(sessionStorage.getItem('sheet')); sessionStorage.removeItem('sheet'); return x && Date.now() - x.at < 6000 ? x : null; } catch { return null; } } };

/* One value per shape: it plays by itself until somebody moves the slider. */
export class Play {
  constructor(shape, still) { this.shape = shape; this.auto = !still; this.p = SHAPES[shape].start ?? 0; this.phase = this.at(this.p); }
  at(x) { return SHAPES[this.shape].loop ? x : Math.acos(1 - 2 * x) / Math.PI / 2; }
  run(dt) { const s = SHAPES[this.shape]; if (!this.auto || !s.speed) return; this.phase += dt * s.speed * (s.loop ? 1 : .5); this.p = s.loop ? this.phase % 1 : .5 - .5 * Math.cos(this.phase * 2 * Math.PI); }
  set(p) { this.auto = false; this.p = p; }
}
