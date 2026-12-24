import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute, MeshStandardMaterial, LineSegments, LineBasicMaterial, CylinderGeometry, HemisphereLight, DirectionalLight, Raycaster, Vector2, Vector3, Plane, DoubleSide } from './vendor/three.module.min.js';
import { N, SHAPES, PILLAR, colours, push, step, mould } from './shapes.js';
import * as shapes from './shapes.js';

const $ = s => document.querySelector(s), DATA = new URL('../data/', import.meta.url).href;
const calm = matchMedia('(prefers-reduced-motion: reduce)'), canvas = $('#gl'), heroBox = $('#hero-box'), stage = $('#stage');
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/* ---------- the list of projects ---------- */
const panels = [...document.querySelectorAll('.panel')], tabs = $('#tabs'), slider = $('#slider'), play = $('#play');
let active = -1, shape = 'wave', auto = true, p = .5, phase = 0;
$('#projects').classList.add('live');
panels.forEach((el, i) => {
  if (el.dataset.group !== panels[i - 1]?.dataset.group) tabs.append(Object.assign(document.createElement('p'), { className: 'group', textContent: el.dataset.group }));
  const b = Object.assign(document.createElement('button'), { type: 'button', id: 'tab' + i });
  b.append(Object.assign(document.createElement('span'), { textContent: el.dataset.short }), Object.assign(document.createElement('small'), { textContent: el.dataset.period }));
  b.addEventListener('click', () => choose(i));
  tabs.append(b); el.id = 'panel' + i;
});
const buttons = [...tabs.querySelectorAll('button')];
tabs.addEventListener('keydown', e => {
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
  e.preventDefault(); const i = (active + d + panels.length) % panels.length; choose(i); buttons[i].focus();
});
function choose(i) {
  active = i;
  panels.forEach((el, j) => { el.hidden = j !== i; });
  buttons.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  const b = buttons[i]; if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: b.offsetLeft - 20, behavior: calm.matches ? 'auto' : 'smooth' });
  $('#control-name').textContent = panels[i].dataset.control; $('#note').textContent = panels[i].dataset.note;
  auto = !calm.matches; restart(panels[i].dataset.shape); showAuto();
  if (onStage) morph(panels[i].dataset.shape);
  dirty = true;
}
// start where the shape already shows something
const phaseOf = (name, x) => SHAPES[name].loop ? x : Math.acos(1 - 2 * x) / Math.PI / 2;
const restart = name => { p = SHAPES[name].start ?? 0; phase = phaseOf(name, p); };
const showAuto = () => { play.setAttribute('aria-label', auto ? 'Pause' : 'Play'); play.dataset.on = auto; };
slider.addEventListener('input', () => { auto = false; p = slider.value / 1000; showAuto(); dirty = true; });
play.addEventListener('click', () => { auto = !auto; if (auto) phase = phaseOf(shape, p); showAuto(); });

/* ---------- the scene ---------- */
let renderer; try { renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { document.documentElement.classList.add('no-gl'); }
const scene = new Scene(), camera = new PerspectiveCamera(30, 1, .1, 100), group = new Group(); camera.position.z = 12; scene.add(group);
const P = new Float32Array(N * 12), C = new Float32Array(N * 3), from = new Float32Array(N * 12), fromC = new Float32Array(N * 3), now = new Float32Array(N * 12), nowC = new Float32Array(N * 3), colour = new Float32Array(N * 12);
const geometry = new BufferGeometry(), index = new Uint32Array(N * 6);
for (let i = 0; i < N; i++) index.set([0, 1, 2, 0, 2, 3].map(k => i * 4 + k), i * 6);
geometry.setAttribute('position', new BufferAttribute(now, 3)); geometry.setAttribute('color', new BufferAttribute(colour, 3)); geometry.setIndex(new BufferAttribute(index, 1));
const sheet = new Mesh(geometry, new MeshStandardMaterial({ vertexColors: true, flatShading: true, side: DoubleSide, metalness: .25, roughness: .55 })); sheet.frustumCulled = false; group.add(sheet);
const hemi = new HemisphereLight(0xffffff, 0x8890a0, 1.6), sun = new DirectionalLight(0xffffff, 2.2); sun.position.set(-3, 6, 5); scene.add(hemi, sun);
const wires = (array, name) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(array, 3)); const l = new LineSegments(g, new LineBasicMaterial({ transparent: true, opacity: 0 })); l.frustumCulled = false; l.name = name; group.add(l); return l; };
const extra = { bend: wires(mould(), 'bend') };
const pillar = new Mesh(new CylinderGeometry(PILLAR[2], PILLAR[2], 1.1, 40), new MeshStandardMaterial({ metalness: .4, roughness: .5 })); pillar.position.set(PILLAR[0], 0, PILLAR[1]); pillar.scale.y = .001; group.add(pillar);

function recolour() {
  const dark = document.documentElement.dataset.theme === 'dark'; colours(dark);
  hemi.intensity = dark ? 1.1 : 1.9; sun.intensity = dark ? 2 : 2.1;
  for (const l of Object.values(extra)) l.material.color.set(css('--wire'));
  pillar.material.color.set(css('--ink')); dirty = true;
}
document.addEventListener('theme', recolour);

const loads = {}; let k = 1, turn = [0, 0], view = [...SHAPES.wave.view], dirty = true, onStage = false, wanted = '';
const load = name => loads[name] ??= Promise.resolve(SHAPES[name].load?.(DATA)).then(() => { const l = { graph: shapes.lines, denmark: shapes.route }[name]; if (l) { extra[name] = wires(l, name); recolour(); } });
async function morph(name) {
  wanted = name; if (name === shape) return;
  try { await load(name); } catch { return; } // without its data the sheet keeps the last shape
  if (wanted !== name) return;
  from.set(now); fromC.set(nowC); shape = name; k = calm.matches ? 1 : 0; if (auto) restart(name); turn = [0, 0]; dirty = true;
}

/* ---------- pointer: waves on the start page, turning on the stage ---------- */
const ray = new Raycaster(), plane = new Plane(), hit = new Vector3(), mouse = new Vector2();
let last = 0;
addEventListener('pointermove', e => {
  if (shape !== 'wave' || onStage || calm.matches || e.timeStamp - last < 24) return; last = e.timeStamp;
  mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); camera.updateMatrixWorld(); ray.setFromCamera(mouse, camera);
  plane.setFromNormalAndCoplanarPoint(new Vector3(0, 1, 0).applyQuaternion(group.quaternion), group.position);
  if (ray.ray.intersectPlane(plane, hit)) { group.worldToLocal(hit); if (Math.abs(hit.x) < 2.6 && Math.abs(hit.z) < 1.65) push(hit.x, hit.z, .02); }
}, { passive: true });
let grab;
stage.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY, ...turn]; stage.setPointerCapture(e.pointerId); });
stage.addEventListener('pointermove', e => { if (!grab) return; turn = [grab[2] + (e.clientX - grab[0]) * .008, Math.max(-.7, Math.min(.7, grab[3] + (e.clientY - grab[1]) * .006))]; dirty = true; });
for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { grab = null; });

/* ---------- drawing ---------- */
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), mix = (a, b, t) => a + (b - a) * t;
let W = 0, H = 0, time = 0, before = 0, rest = 0, drop = 0, seen = 1e9;
function size() { W = document.documentElement.clientWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false); camera.aspect = W / H; dirty = true; }
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (ms - before) / 1000 || 0); before = ms;
  const a = heroBox.getBoundingClientRect(), b = stage.getBoundingClientRect();
  const m = ease((H * .9 - b.top) / (H * .55)), on = m > .35;
  if (on !== onStage) { onStage = on; morph(on ? panels[active].dataset.shape : 'wave'); }
  if (b.bottom < -80) { if (canvas.style.visibility !== 'hidden') canvas.style.visibility = 'hidden'; return; } // past the projects
  canvas.style.visibility = '';
  if (seen !== a.top) { seen = a.top; dirty = true; }
  if (calm.matches && !dirty) return;
  dirty = false;

  if (!calm.matches) {
    time += dt; k = Math.min(1, k + dt / 1.5);
    if (shape === 'wave') {
      drop -= dt; if (drop < 0) { drop = 1.7; push((Math.random() - .5) * 4.4, (Math.random() - .5) * 2.6, .085); }
      for (rest += dt; rest > 1 / 60; rest -= 1 / 60) step();
    } else if (auto && k > .7) { const s = SHAPES[shape]; phase += dt * s.speed * (s.loop ? 1 : .5); p = s.loop ? phase % 1 : .5 - .5 * Math.cos(phase * 2 * Math.PI); }
  }
  if (document.activeElement !== slider || auto) slider.value = p * 1000;

  SHAPES[shape].write(P, C, time, p);
  for (let i = 0; i < N; i++) {
    const e = k === 1 ? 1 : ease(k * 1.6 - (i % 96) / 96 * .6), j = i * 12, c = i * 3, lift = k === 1 ? 0 : Math.sin(e * Math.PI) * .5 * (((i * 7919) % 101) / 101);
    for (let q = 0; q < 12; q++) now[j + q] = e === 1 ? P[j + q] : mix(from[j + q], P[j + q], e) + (q % 3 === 1 ? lift : 0);
    for (let q = 0; q < 3; q++) { const v = nowC[c + q] = mix(fromC[c + q], C[c + q], e); colour[j + q] = colour[j + 3 + q] = colour[j + 6 + q] = colour[j + 9 + q] = v; }
  }
  geometry.attributes.position.needsUpdate = geometry.attributes.color.needsUpdate = true;
  for (const [name, l] of Object.entries(extra)) { const goal = name === shape ? ease(k * 2 - 1) : 0; l.material.opacity = calm.matches ? goal : mix(l.material.opacity, goal, .12); l.visible = l.material.opacity > .01; }
  if (shape === 'graph') extra.graph.geometry.setDrawRange(0, SHAPES.graph.edgesUntil(p) * 2);
  if (shape === 'denmark') extra.denmark.geometry.setDrawRange(0, Math.max(0, Math.floor(SHAPES.denmark.done(p)) - 1) * 2);
  const tall = shape === 'flow' ? ease(k * 2 - 1) : 0; pillar.scale.y = Math.max(.001, calm.matches ? tall : mix(pillar.scale.y, tall, .15)); pillar.visible = pillar.scale.y > .02;

  // put the sheet in the box of the start page or of the stage, and keep it there while the page scrolls
  const cx = mix(a.left + a.width / 2, b.left + b.width / 2, m), cy = mix(a.top + a.height / 2, b.top + b.height / 2, m), w = mix(a.width, b.width, m), h = mix(a.height, b.height, m);
  const goal = SHAPES[shape].view, slow = calm.matches ? 1 : 1 - Math.exp(-dt * 4); for (let i = 0; i < 3; i++) view[i] = mix(view[i], goal[i], slow);
  const pixels = H / (2 * Math.tan(Math.PI / 12) * camera.position.z), scale = Math.min(w / view[2], h / mix(3.3, 3.95, m)) / pixels;
  group.scale.setScalar(scale); group.rotation.set(view[1] + turn[1], 0, 0); group.rotateY(view[0] + turn[0] + (calm.matches ? 0 : Math.sin(time * .25) * .08));
  camera.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
  renderer.render(scene, camera);
}
choose(0);
if (renderer) {
  recolour(); size(); SHAPES.wave.write(P, C, 0, 0); now.set(P); nowC.set(C); if (!calm.matches) push(.6, .2, .16); else { push(.6, .2, .3); for (let i = 0; i < 45; i++) step(); }
  new ResizeObserver(size).observe(document.documentElement); addEventListener('resize', size);
  requestAnimationFrame(frame);
}
