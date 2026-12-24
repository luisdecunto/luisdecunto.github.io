import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, MeshStandardMaterial, Color, LineSegments, LineBasicMaterial, CylinderGeometry, HemisphereLight, DirectionalLight, Raycaster, Vector2, Vector3, Plane, DoubleSide } from './vendor/three.module.min.js';
import { N, SHAPES, PILLAR, colours, push, step, mould } from './shapes.js';
import * as shapes from './shapes.js';

const $ = s => document.querySelector(s), DATA = new URL('../data/', import.meta.url).href;
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), canvas = $('#gl'), heroBox = $('#hero-box');
const css = name => getComputedStyle(root).getPropertyValue(name).trim();

/* ---------- the lists of projects: two on the start page, one entry on the page of a project ---------- */
let shape = 'wave', dirty = true, here = null; // here: the list whose stage holds the sheet, null on the start page
const phaseOf = (name, x) => SHAPES[name].loop ? x : Math.acos(1 - 2 * x) / Math.PI / 2;

class Show {
  constructor(el) {
    const $ = s => el.querySelector(s);
    Object.assign(this, { el, stage: $('.stage'), tabs: $('.tabs'), slider: $('input'), play: $('.play'), label: $('label'), note: $('.note'), panels: [...el.querySelectorAll('.panel')], active: 0, auto: true, p: 0, phase: 0, turn: [0, 0] });
    el.classList.add('live');
    this.buttons = this.panels.map((panel, i) => {
      const b = Object.assign(document.createElement('button'), { type: 'button' });
      b.append(Object.assign(document.createElement('span'), { textContent: panel.dataset.short }), Object.assign(document.createElement('small'), { textContent: panel.dataset.period }));
      b.addEventListener('click', () => this.choose(i)); this.tabs.append(b); return b;
    });
    this.tabs.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const i = (this.active + d + this.panels.length) % this.panels.length; this.choose(i); this.buttons[i].focus();
    });
    this.slider.addEventListener('input', () => { this.auto = false; this.p = this.slider.value / 1000; this.showAuto(); dirty = true; });
    this.play.addEventListener('click', () => { this.auto = !this.auto; if (this.auto) this.phase = phaseOf(this.shape, this.p); this.showAuto(); });
    let grab; const stage = this.stage;
    stage.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY, ...this.turn]; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', e => { if (!grab) return; this.turn = [grab[2] + (e.clientX - grab[0]) * .008, Math.max(-.7, Math.min(.7, grab[3] + (e.clientY - grab[1]) * .006))]; dirty = true; });
    for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { grab = null; });
    this.choose(0);
  }
  get shape() { return this.panels[this.active].dataset.shape; }
  restart() { this.p = SHAPES[this.shape].start ?? 0; this.phase = phaseOf(this.shape, this.p); } // start where the shape already shows something
  showAuto() { this.play.setAttribute('aria-label', this.auto ? 'Pause' : 'Play'); this.play.dataset.on = this.auto; }
  choose(i) {
    this.active = i; this.turn = [0, 0]; this.auto = !calm.matches;
    this.panels.forEach((el, j) => { el.hidden = j !== i; });
    this.buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const b = this.buttons[i]; if (this.tabs.scrollWidth > this.tabs.clientWidth) this.tabs.scrollTo({ left: b.offsetLeft - 20, behavior: calm.matches ? 'auto' : 'smooth' });
    this.label.textContent = this.panels[i].dataset.control; this.note.textContent = this.panels[i].dataset.note;
    this.restart(); this.showAuto(); if (here === this) morph(this.shape); dirty = true;
  }
}

/* ---------- the scene ---------- */
let k = 1, renderer; try { renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { document.documentElement.classList.add('no-gl'); }
const scene = new Scene(), camera = new PerspectiveCamera(30, 1, .1, 100), group = new Group(); camera.position.z = 12; scene.add(group);
const P = new Float32Array(N * 12), C = new Float32Array(N * 3), from = new Float32Array(N * 12), fromC = new Float32Array(N * 3), now = new Float32Array(N * 12), nowC = new Float32Array(N * 3), colour = new Float32Array(N * 12);
const geometry = new BufferGeometry(), index = new Uint32Array(N * 6);
for (let i = 0; i < N; i++) index.set([0, 1, 2, 0, 2, 3].map(k => i * 4 + k), i * 6);
geometry.setAttribute('position', new BufferAttribute(now, 3)); geometry.setAttribute('color', new BufferAttribute(colour, 3)); geometry.setIndex(new BufferAttribute(index, 1));
const sheet = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, flatShading: true, side: DoubleSide, metalness: .25, roughness: .55 })); sheet.frustumCulled = false; group.add(sheet);
const hemi = new HemisphereLight(0xffffff, 0x9fbbe0, 1.6), sun = new DirectionalLight(0xffffff, 2.2); sun.position.set(-3, 6, 5); scene.add(hemi, sun);
const wires = (array, name) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(array, 3)); const l = new LineSegments(g, new LineBasicMaterial({ transparent: true, opacity: 0 })); l.frustumCulled = false; l.name = name; group.add(l); return l; };
const extra = { bend: wires(mould(), 'bend') };
const pillar = new Mesh(new CylinderGeometry(PILLAR[2], PILLAR[2], 1.1, 40), new MeshStandardMaterial({ metalness: .4, roughness: .5 })); pillar.position.set(PILLAR[0], 0, PILLAR[1]); pillar.scale.y = .001; group.add(pillar);

const wire = new Color(), ink = new Color(); let soft = false, painted = false;
function recolour() {
  const dark = root.dataset.theme === 'dark'; colours(css);
  hemi.intensity = dark ? 2 : 2.1; sun.intensity = 2; hemi.groundColor.set(css('--shade'));
  wire.set(css('--wire')); ink.set(css('--pole'));
  if (painted && k === 1 && !calm.matches) { from.set(now); fromC.set(nowC); k = 0; soft = true; } // the same shape, from the old colours to the new ones
  dirty = true;
}
document.addEventListener('theme', recolour);

const loads = {}; let view = [...SHAPES.wave.view], wanted = '';
const load = name => loads[name] ??= Promise.resolve(SHAPES[name].load?.(DATA)).then(() => { const l = { graph: shapes.lines, denmark: shapes.route }[name]; if (l) { extra[name] = wires(l, name); extra[name].material.color.set(css('--wire')); } });
async function morph(name) {
  wanted = name; if (name === shape) return;
  try { await load(name); } catch { return; } // without its data the sheet keeps the last shape
  if (wanted !== name) return;
  from.set(now); fromC.set(nowC); shape = name; soft = false; k = calm.matches ? 1 : 0; if (here?.auto) here.restart(); dirty = true;
}

/* ---------- pointer: waves on the start page ---------- */
const ray = new Raycaster(), plane = new Plane(), hit = new Vector3(), mouse = new Vector2();
let last = 0;
addEventListener('pointermove', e => {
  if (shape !== 'wave' || here || calm.matches || e.timeStamp - last < 24) return; last = e.timeStamp;
  mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); camera.updateMatrixWorld(); ray.setFromCamera(mouse, camera);
  plane.setFromNormalAndCoplanarPoint(new Vector3(0, 1, 0).applyQuaternion(group.quaternion), group.position);
  if (ray.ray.intersectPlane(plane, hit)) { group.worldToLocal(hit); if (Math.abs(hit.x) < 2.6 && Math.abs(hit.z) < 1.65) push(hit.x, hit.z, .02); }
}, { passive: true });

/* ---------- drawing ---------- */
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), mix = (a, b, t) => a + (b - a) * t;
let W = 0, H = 0, time = 0, before = 0, rest = 0, drop = 0, seen = 1e9, held = 0;
function size() { W = document.documentElement.clientWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false); camera.aspect = W / H; dirty = true; }
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (ms - before) / 1000 || 0); before = ms;
  // the sheet goes from the start page to the first stage while the page scrolls; the second stage takes it over once the first is far away
  const far = r => Math.abs(r.top + r.height / 2 - H / 2), boxes = shows.map(x => x.stage.getBoundingClientRect()), n = boxes[1] && far(boxes[1]) < far(boxes[0]) ? 1 : 0;
  const b = boxes[n], a = heroBox ? heroBox.getBoundingClientRect() : b, m = n || !heroBox ? 1 : ease((H * .9 - b.top) / (H * .55));
  const out = m === 1 && (b.bottom < -80 || b.top > H + 80); canvas.style.visibility = out ? 'hidden' : ''; if (out) return;
  const next = came < 1 ? here : m > .35 ? shows[n] : null;
  if (next !== here) { here = next; morph(here ? here.shape : 'wave'); }
  let p = here?.shape === shape ? held = here.p : held; const turn = here ? here.turn : [0, 0];
  if (seen !== a.top + b.top) { seen = a.top + b.top; dirty = true; }
  if (calm.matches && !dirty) return;
  dirty = false;

  if (!calm.matches) {
    time += dt; k = Math.min(1, k + dt / 1.5);
    if (shape === 'wave') {
      drop -= dt; if (drop < 0) { drop = 1.7; push((Math.random() - .5) * 4.4, (Math.random() - .5) * 2.6, .085); }
      for (rest += dt; rest > 1 / 60; rest -= 1 / 60) step();
    } else if (here?.auto && k > .7 && here.shape === shape) { const s = SHAPES[shape]; here.phase += dt * s.speed * (s.loop ? 1 : .5); p = held = here.p = s.loop ? here.phase % 1 : .5 - .5 * Math.cos(here.phase * 2 * Math.PI); }
  }
  if (here?.shape === shape && (here.auto || document.activeElement !== here.slider)) here.slider.value = p * 1000;

  SHAPES[shape].write(P, C, time, p);
  for (let i = 0; i < N; i++) {
    const e = k === 1 ? 1 : ease(soft ? k * 1.6 : k * 1.6 - (i % 96) / 96 * .6), j = i * 12, c = i * 3, lift = k === 1 || soft ? 0 : Math.sin(e * Math.PI) * .5 * (((i * 7919) % 101) / 101);
    for (let q = 0; q < 12; q++) now[j + q] = e === 1 ? P[j + q] : mix(from[j + q], P[j + q], e) + (q % 3 === 1 ? lift : 0);
    for (let q = 0; q < 3; q++) { const v = nowC[c + q] = mix(fromC[c + q], C[c + q], e); colour[j + q] = colour[j + 3 + q] = colour[j + 6 + q] = colour[j + 9 + q] = v; }
  }
  geometry.attributes.position.needsUpdate = geometry.attributes.color.needsUpdate = true;
  for (const [name, l] of Object.entries(extra)) { const goal = name === shape ? (soft ? 1 : ease(k * 2 - 1)) : 0; l.material.color.lerp(wire, calm.matches ? 1 : .08); l.material.opacity = calm.matches ? goal : mix(l.material.opacity, goal, .12); l.visible = l.material.opacity > .01; }
  if (shape === 'graph') extra.graph.geometry.setDrawRange(0, SHAPES.graph.edgesUntil(p) * 2);
  if (shape === 'denmark') extra.denmark.geometry.setDrawRange(0, Math.max(0, Math.floor(SHAPES.denmark.done(p)) - 1) * 2);
  pillar.material.color.lerp(ink, calm.matches ? 1 : .08); const tall = shape === 'flow' ? (soft ? 1 : ease(k * 2 - 1)) : 0; pillar.scale.y = Math.max(.001, calm.matches ? tall : mix(pillar.scale.y, tall, .15)); pillar.visible = pillar.scale.y > .02;

  // put the sheet in the box of the start page or of the stage, and keep it there while the page scrolls
  let cx = mix(a.left + a.width / 2, b.left + b.width / 2, m), cy = mix(a.top + a.height / 2, b.top + b.height / 2, m), w = mix(a.width, b.width, m), h = mix(a.height, b.height, m);
  if (came < 1) { came = Math.min(1, came + dt / .9); const e = ease(came), o = arrival.box; cx = mix(o[0], cx, e); cy = mix(o[1], cy, e); w = mix(o[2], w, e); h = mix(o[3], h, e); } // from where the last page left it
  place = [cx, cy, w, h];
  const goal = SHAPES[shape].view, slow = calm.matches ? 1 : 1 - Math.exp(-dt * 4); for (let i = 0; i < 3; i++) view[i] = mix(view[i], goal[i], slow);
  const pixels = H / (2 * Math.tan(Math.PI / 12) * camera.position.z), scale = Math.min(w / view[2], h / mix(3.3, 3.95, m)) / pixels;
  group.scale.setScalar(scale); group.rotation.set(view[1] + turn[1], 0, 0); group.rotateY(view[0] + turn[0] + (calm.matches ? 0 : Math.sin(time * .25) * .08));
  camera.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
  renderer.render(scene, camera); painted = true;
}

/* ---------- from page to page: the colours blend and the sheet stays ---------- */
let arrival, came = 1, place;
try { arrival = JSON.parse(sessionStorage.getItem('sheet')); sessionStorage.removeItem('sheet'); } catch {}
if (arrival && Date.now() - arrival.at > 6000) arrival = null;
const own = root.dataset.project; // the project of this page, if any
function leave(e) {
  const a = e.target.closest('a'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || calm.matches || !painted || a.origin !== location.origin) return;
  const slug = a.pathname.match(/\/projects\/([\w-]+)\//)?.[1], home = own && a.classList.contains('home');
  if (slug === own || !(slug || home)) return;
  const show = here ?? shows[0], from = show.panels[show.active].dataset.slug;
  if (slug && canvas.style.visibility === 'hidden') return;
  e.preventDefault();
  if (slug) root.dataset.project = slug; else delete root.dataset.project;
  root.classList.add('leaving'); document.dispatchEvent(new Event('theme'));
  setTimeout(() => {
    if (slug ? from === slug : canvas.style.visibility !== 'hidden') try { sessionStorage.setItem('sheet', JSON.stringify({ at: Date.now(), slug: slug ?? own, box: place, p: show.p, phase: show.phase, auto: show.auto, turn: show.turn })); } catch {}
    location.href = a.href;
  }, 650);
}
document.addEventListener('click', leave);
addEventListener('pageshow', e => { if (!e.persisted) return; if (own) root.dataset.project = own; else delete root.dataset.project; root.classList.remove('leaving'); document.dispatchEvent(new Event('theme')); });

const shows = [...document.querySelectorAll('.show')].map(el => new Show(el));
async function start() {
  recolour(); size();
  const show = arrival && shows.find(x => x.panels.some(el => el.dataset.slug === arrival.slug)), first = show ?? (heroBox ? null : shows[0]);
  if (show) { show.choose(show.panels.findIndex(el => el.dataset.slug === arrival.slug)); Object.assign(show, { p: arrival.p, phase: arrival.phase, turn: arrival.turn, auto: arrival.auto }); show.showAuto(); came = 0; if (heroBox) (location.hash.length > 1 && document.getElementById(location.hash.slice(1)) || show.el).scrollIntoView({ behavior: 'instant' }); }
  if (first) try { await load(first.shape); shape = wanted = first.shape; here = first; view = [...SHAPES[shape].view]; held = first.p; for (const l of Object.values(extra)) l.material.opacity = l.name === shape ? 1 : 0; pillar.scale.y = shape === 'flow' ? 1 : .001; } catch { came = 1; }
  if (calm.matches) { push(.6, .2, .3); for (let i = 0; i < 45; i++) step(); } else push(.6, .2, .16);
  SHAPES[shape].write(P, C, 0, held); now.set(P); nowC.set(C); wire.set(css('--wire')); ink.set(css('--pole')); pillar.material.color.copy(ink); for (const l of Object.values(extra)) l.material.color.copy(wire);
  new ResizeObserver(size).observe(root); addEventListener('resize', size);
  requestAnimationFrame(frame);
}
if (renderer) start();
