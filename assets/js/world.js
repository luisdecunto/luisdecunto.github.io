// The start page as a tree. Side by side: work, Luis, personal. Below work and personal: their projects, side by side.
// Below a project: its own page. So down is deeper, up is back, and sideways is the next one.
import { Sheet, Cut, Play, palette, tint, hand, ease, mix } from './sheet.js';
import { SHAPES, cards, five, six, picture } from './shapes.js';
import { TOYS, another } from './toys.js';

const root = document.documentElement, $ = s => document.querySelector(s), world = $('#world'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* ---------- places ---------- */
const places = [...document.querySelectorAll('.place')].map(el => {
  const d = el.dataset, input = el.querySelector('input'), o = { el, id: el.id, parent: d.up || '', name: d.name, project: d.project || '', shape: d.shape, href: d.href, stage: el.querySelector('.stage'), play: new Play(d.shape), input };
  if (d.p) o.play.p = o.lit = +d.p;
  if (input) { o.cut = new Cut(input); input.addEventListener('input', () => o.play.set(input.value / 1000)); }
  return o;
});
for (const d of document.querySelectorAll('.cv details')) d.addEventListener('toggle', () => { if (d.open) find('work').lit = +d.dataset.p; }); // the open line lights its step
const map = { el: $('#map'), id: 'map', name: 'Everything', project: '', shape: 'map', stage: $('#map'), play: new Play('map') };
const find = id => id === 'map' ? map : places.find(p => p.id === id), row = p => places.filter(q => q.parent === p.parent), seen = {}; // seen: the project last looked at in each branch
// sideways goes round and round; down at the very end leads back to the beginning
const next = (p, dx, dy) => { if (p === map) return null; const r = row(p); return dx ? r.length > 1 ? r[(r.indexOf(p) + dx + r.length) % r.length] : null : dy < 0 ? find(p.parent) ?? null : seen[p.id] ?? places.find(q => q.parent === p.id) ?? (p.href ? null : find('home')); };
const scenes = Object.fromEntries([...document.querySelectorAll('.scene')].map(e => [e.dataset.skin, e]));
let pals = {}; const colour = () => { pals = {}; for (const p of [...places, map]) p.pal = pals[p.project] ??= palette(p.project); for (const p of places) { for (const n of ['--title', '--title-weight', '--text']) p.el.style.setProperty(n, p.pal.v[n]); } layout(); paint(); };

let sheet;

/* ---------- state: from a to b, t of the way ---------- */
let a = places.find(p => p.id === 'home'), b = null, t = 0, v = 0, goal = 0, stiff = 60, dir = [0, 0], held = false, enter = 0, entering = false, last = a;
const quiet = () => !b && !held && !entering;
function settle() { if (!b) return; if (t > .5 || goal === 1 && !held) { a = b; } b = null; t = v = goal = 0; arrived(); }
function arrived() {
  if (a !== map && a.id !== 'home' && last.id === 'home') { const h = find('home'); h.shape = another(h.shape); layout(); } // the next time something else lies there
  for (const p of places) if (p !== a && p.id.startsWith('lab-') && p === last) TOYS[p.shape].reset();
  if (a !== map) { last = a; if (a.parent) seen[a.parent] = a; }
  for (const p of [...places, map]) p.el.inert = p !== a;
  try { history.replaceState(null, '', '#' + a.id); } catch {}
  $('#nav').setAttribute('aria-expanded', a === map); root.classList.toggle('mapped', a === map);
  ways(a); $('#said').textContent = a.name; paint();
}
function ways(p) { // the names of what lies up, down and to the sides
  for (const [k, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) {
    const e = $('#to-' + k), n = next(p, dx, dy), into = k === 'down' && p.href; e.hidden = !n && !into; if (e.hidden) continue;
    e.href = into || '#' + n.id; e.classList.toggle('enter', !!into); e.querySelector('span').textContent = into ? 'Open' : k !== 'down' ? n.name : p.id === 'lab' ? 'Materials' : n.id === 'home' ? 'Back to start' : p.id === 'home' ? n.name : 'Projects';
    if (k === 'up' && row(p).length > 1) e.querySelector('span').append(Object.assign(document.createElement('small'), { textContent: `${row(p).indexOf(p) + 1} of ${row(p).length}` }));
  }
}
function aim(to, dx, dy) { b = to; dir = [dx, dy]; t = v = 0; }
export function go(to, way = 0, spring = 45) {
  if (!to || to === a && !b) return; if (b) settle(); if (to === a) return;
  const flat = to === map || a === map, same = to.parent === a.parent; aim(to, flat || !same ? 0 : way || Math.sign(row(a).indexOf(to) - row(a).indexOf(a)), flat || same ? 0 : way || (to.parent ? 1 : -1)); goal = 1; stiff = spring;
  if (calm.matches) { t = 1; settle(); }
}

/* ---------- drawing the page ---------- */
let cur = null;
function paint() {
  if (!a.pal) return;
  tint(root, a.pal, (b ?? a).pal, ease(t));
  for (const p of [...places, map]) {
    const on = p === a || p === b; p.el.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue;
    const flat = a === map || b === map, k = p === a ? t : 1 - t, side = p === a ? -1 : 1;
    p.el.style.transform = flat ? `scale(${p === map ? 1 + .25 * k : 1 - .35 * k})` : `translate3d(${dir[0] * side * k * 45}%, ${dir[1] * side * k * 30}%, 0)`;
    p.el.style.opacity = p === a && enter ? 1 - ease(enter * 1.6) : 1 - ease(k * 1.7);
  }
  for (const n in scenes) { const o = (a.project === n ? 1 - ease(t) : 0) + (b?.project === n ? ease(t) : 0); scenes[n].style.opacity = o; scenes[n].style.visibility = o ? 'visible' : 'hidden'; }
  root.style.setProperty('--go', b || enter ? Math.min(1, Math.sin(t * Math.PI) * 1.6 + enter * 3).toFixed(3) : a === map ? 1 : 0);
}
const drawn = (p, wide) => { const first = { five: 'bloss', six: 'lab-dome' }[p.shape]; if (first) p = find(first); /* the two tables show one of their own */ const ok = !SHAPES[p.shape].load || sheet?.ready[p.shape], key = [p.shape, p.pal.v['--heat'], wide.toFixed(2), ok].join(); if (p.key !== key) { p.key = key; p.card = picture(ok ? p.shape : 'wave', p.shape === 'steps' ? 1 : SHAPES[p.shape].start ?? 0, p.pal.look, wide); } return p.card; };
function layout() { // the cards of the map, and their names
  const W = root.clientWidth, H = innerHeight, top = 70, wide = W > 820, n = row(places[0]).length, col = Math.min(W * (wide ? .2 : .215), 230), gap = wide ? 60 : (W - n * col) / (n + 1), rh = (H - top - 20) / 7, ch = rh - 32;
  for (const [list, parent, wide] of [[five, 'personal', 1.65], [six, 'lab', 1.65]]) { // the pictures on the two tables
    const own = places.filter(q => q.parent === parent), sign = own.map(q => q.pal.v['--heat'] + !!sheet?.ready[q.shape]).join(); if (list.sign === sign) continue;
    list.sign = sign; list.length = 0; own.forEach((q, i) => { const low = i > 2, n = low ? own.length - 3 : 3; list.push({ x: ((low ? i - 3 : i) - (n - 1) / 2) * wide, z: low ? .72 : -.72, w: 1.45, h: 1.15, name: q.name, id: q.id, picture: picture(!SHAPES[q.shape].load || sheet?.ready[q.shape] ? q.shape : 'steps', SHAPES[q.shape].start ?? 0, q.pal.look, 1.26, Math.floor(5760 / own.length)) }); });
  }
  cards.length = 0;
  const set = (p, c, r) => { const cx = W / 2 + (c - (n - 1) / 2) * (col + gap), cy = top + rh * r + ch / 2; cards.push({ x: (cx - W / 2) / 100, z: (cy - H / 2) / 100, w: col / 100, h: ch / 100, picture: drawn(p, col / ch) }); Object.assign($(`#map [data-to="${p.id}"]`).style, { left: cx - col / 2 + 'px', top: cy - ch / 2 + 'px', width: col + 'px', height: ch + 24 + 'px' }); };
  row(places[0]).forEach((p, c) => { set(p, c, 0); places.filter(q => q.parent === p.id).forEach((q, r) => set(q, c, r + 1)); });
}

/* ---------- hands ---------- */
const touch = new Map(); let start, axis, onSlider, poke, over, trail = [], pinch, waves = 0;
const span = () => { const [p, q] = [...touch.values()]; return Math.hypot(p.x - q.x, p.y - q.y); };
world.addEventListener('pointerdown', e => {
  if (entering || e.button) return; const slide = !!e.target.closest('input'); if (slide && touch.size) return; // a slider keeps its sideways moves, up and down belong to the page
  if (b && !held) settle();
  const toy = !calm.matches && sheet && TOYS[a.shape]; if (toy && !touch.size && !e.target.closest('a')) poke = toy.down(sheet.ray(e.clientX, e.clientY)) ? toy : null;
  touch.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touch.size === 2) { if (b && !pinch) { b = null; t = 0; } pinch = { from: span(), mid: [...touch.values()].reduce((m, q) => [m[0] + q.x / 2, m[1] + q.y / 2], [0, 0]) }; axis = null; held = true; }
  else if (touch.size === 1) { start = [e.clientX, e.clientY]; axis = null; trail = [[e.timeStamp, 0]]; onSlider = slide; }
});
addEventListener('pointermove', e => {
  const toy = !calm.matches && sheet && TOYS[a.shape]; if (toy && e.timeStamp - waves > 20) { waves = e.timeStamp; toy.move(sheet.ray(e.clientX, e.clientY), touch.size > 0); }
  if (e.pointerType === 'mouse' && !touch.size && !toy && !b && !calm.matches && a !== map && e.target.closest?.('.stage')) { if (!over) a.play.once(); over = true; } else if (e.pointerType === 'mouse') over = false; // passing over it is enough for a mouse
  const p = touch.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
  if (pinch) {
    if (touch.size < 2) return; const r = span() / pinch.from;
    if (a === map) { const near = pinch.near ??= places.map(q => { const c = $(`#map [data-to="${q.id}"]`).getBoundingClientRect(); return [Math.hypot(c.left + c.width / 2 - pinch.mid[0], c.top + c.height / 2 - pinch.mid[1]), q]; }).sort((m, n) => m[0] - n[0])[0][1]; if (r > 1) { if (!b) aim(near, 0, 0); t = clamp((r - 1) / .9); } }
    else if (r < 1) { enter = 0; if (!b) aim(map, 0, 0); t = clamp((1 - r) / .55); } else { if (b) { b = null; t = 0; } enter = a.href ? clamp((r - 1) / 1.1) : 0; }
    paint(); return;
  }
  const dx = e.clientX - start[0], dy = e.clientY - start[1];
  if (!axis) { if (Math.hypot(dx, dy) < 9 || a === map) return; axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (poke && poke !== TOYS.wave) { poke.up(); poke = null; } if (onSlider && axis === 'x') { touch.delete(e.pointerId); axis = null; return; } held = true; world.setPointerCapture(e.pointerId); world.classList.add('drag'); }
  const d = axis === 'x' ? dx : dy, size = axis === 'x' ? root.clientWidth : innerHeight, s = -Math.sign(d) || 1, to = next(a, axis === 'x' ? s : 0, axis === 'y' ? s : 0);
  trail.push([e.timeStamp, d]); if (trail.length > 5) trail.shift();
  if (axis === 'y' && s > 0 && a.href) { b = null; t = 0; enter = clamp(-d / 520); paint(); return; } // pulling a project up opens it
  if (!pinch) enter = 0;
  if (to) { if (b !== to) aim(to, axis === 'x' ? s : 0, axis === 'y' ? s : 0); t = clamp(Math.abs(d) / (Math.min(size, 620) * .85), 0, .98); root.style.setProperty('--slack', '0px'); }
  else { b = null; t = 0; root.style.setProperty('--slack', `${Math.sign(d) * Math.sqrt(Math.abs(d)) * 2}px`); root.dataset.axis = axis; } // the edge of the world gives way a little
  paint();
});
function up(e) {
  poke?.up(); poke = null;
  if (!touch.delete(e.pointerId)) return;
  if (pinch) { if (touch.size) return; pinch = null; held = false; touch.clear(); if (enter > .28) return walkIn(); enter = 0; if (b) { goal = t > .3 ? 1 : 0; stiff = 70; } paint(); return; }
  if (!axis) { if (e.type === 'pointerup' && !b && !TOYS[a.shape] && e.target.closest?.('.stage')) a.play.once(); return; } axis = null; held = false; world.classList.remove('drag'); root.style.setProperty('--slack', '0px');
  addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 60);
  if (enter) { const q = (trail.at(-1)[1] - trail[0][1]) / Math.max(1, trail.at(-1)[0] - trail[0][0]); if (e.type === 'pointerup' && (enter > .2 || q < -.35)) return walkIn(); enter = 0; paint(); return; }
  if (!b) return; const [t0, d0] = trail[0], [t1, d1] = trail.at(-1), speed = (d1 - d0) / Math.max(1, t1 - t0) * -(dir[0] || dir[1]);
  goal = e.type === 'pointerup' && (t > .3 || speed > .35) && speed > -.25 ? 1 : 0; stiff = 90; v = clamp(speed * 1000 / 500, 0, 5);
}
const stop = e => { e.preventDefault(); e.stopPropagation(); };
addEventListener('pointerup', up); addEventListener('pointercancel', up);
world.addEventListener('dragstart', e => e.preventDefault());

let roll = [0, 0, 0], lately = 0;
world.addEventListener('wheel', e => {
  e.preventDefault(); if (!quiet() || e.timeStamp - lately < 500) return; clearTimeout(roll.stop); roll.stop = setTimeout(() => { roll[0] = roll[1] = roll[2] = 0; }, 160);
  if (e.ctrlKey) { roll[2] += e.deltaY; if (Math.abs(roll[2]) > 14) { lately = e.timeStamp; zoom(roll[2] < 0); } return; } // two fingers on a trackpad
  roll[0] += e.deltaX; roll[1] += e.deltaY; const x = Math.abs(roll[0]) > Math.abs(roll[1]), d = x ? roll[0] : roll[1];
  if (Math.abs(d) > 50) { lately = e.timeStamp; !x && d > 0 && a.href ? walkIn() : go(next(a, x ? Math.sign(d) : 0, x ? 0 : Math.sign(d)), Math.sign(d)); roll[0] = roll[1] = 0; }
}, { passive: false });
for (const n of ['gesturestart', 'gesturechange', 'gestureend']) addEventListener(n, e => { e.preventDefault(); if (n === 'gestureend' && !touch.size && !pinch) { if (e.scale < .85) zoom(false); else if (e.scale > 1.15) zoom(true); } }, { passive: false }); // Safari
const zoom = closer => closer ? (a === map ? go(last) : a.href && walkIn()) : go(map);

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input') && e.key.startsWith('Arrow')) return;
  const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (m && a !== map) { e.preventDefault(); m[1] > 0 && a.href ? walkIn() : go(next(a, ...m), m[0] + m[1]); } else if (e.key === 'Escape' || e.key === 'm' || e.key === '-') go(a === map ? last : map); else if (e.key === '+') zoom(true);
});
document.addEventListener('click', e => {
  const l = e.target.closest('a'); if (!l || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if (l.matches('.enter')) { if (sheet && !calm.matches) { e.preventDefault(); walkIn(); } return; }
  const h = l.getAttribute('href'); if (!h?.startsWith('#')) return; const p = find(h.slice(1)); if (p) { e.preventDefault(); go(l.id === 'nav' && a === map ? last : p, { 'to-left': -1, 'to-right': 1, 'to-up': -1, 'to-down': 1 }[l.id] ?? 0); }
});

/* ---------- into a project: the sheet comes closer, then its page opens ---------- */
function walkIn() { if (entering || !a.href) return; entering = true; if (!sheet || calm.matches) location.href = a.href; }
addEventListener('pageshow', e => { if (e.persisted) { entering = false; enter = 0; hand.take(); paint(); } });
addEventListener('hashchange', () => { const p = find(location.hash.slice(1)); if (p && p !== a && !b) go(p); });

/* ---------- the loop ---------- */
let before = 0, came = 1, from, awake = 0; const wake = () => { awake = performance.now() + 1200; };
for (const n of ['pointermove', 'pointerdown', 'pointerup', 'keydown', 'wheel', 'resize', 'focusin']) addEventListener(n, wake, { passive: true });
const boxOf = p => p === map ? [root.clientWidth / 2, innerHeight / 2, root.clientWidth, innerHeight] : [p.el.offsetLeft + p.stage.offsetLeft + p.stage.offsetWidth / 2, p.stage.offsetTop + p.stage.offsetHeight / 2 + p.el.offsetTop, p.stage.offsetWidth, p.stage.offsetHeight];
const where = () => { const m = boxOf(a); if (!b) return m; const n = boxOf(b), e = ease(t), r = m.map((x, i) => mix(x, n[i], e)); const s = Math.sin(t * Math.PI); r[0] -= dir[0] * s * root.clientWidth * .1; r[1] -= dir[1] * s * innerHeight * .1; return r; };
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (ms - before) / 1000 || 0); before = ms; const still = calm.matches;
  if (!(b || held || entering || enter || came < 1 || poke || ms < awake || [a, b].some(p => p && (p.play.busy || TOYS[p.shape]?.busy || p.lit !== undefined && Math.abs(p.lit - p.play.p) > .002)))) return; // nothing moves, nothing is drawn
  if (b && !held) { v += (stiff * (goal - t) - 2 * Math.sqrt(stiff) * v) * dt; t = clamp(t + v * dt); if (Math.abs(goal - t) < .004) { t = goal; if (goal) settle(); else { b = null; t = v = 0; arrived(); } } paint(); }
  if (entering) { enter = Math.min(1, enter + dt / .6); paint(); if (enter === 1 && entering !== 'gone') { entering = 'gone'; const w = where(); hand.give({ slug: a.project, box: [w[0], w[1], w[2] * 1.45, w[3] * 1.45], p: a.play.p }); location.href = a.href; } }
  for (const p of [a, b]) if (p) { p.play.run(dt); if (p.lit !== undefined) p.play.p = still ? p.lit : mix(p.play.p, p.lit, .12); if (p.input) { if (!p.input.matches(':active')) p.input.value = p.play.p * 1000; p.cut.show(p.play.p); } }
  if (!sheet) return;
  if (!still) for (const p of [a, b]) if (p && TOYS[p.shape]) TOYS[p.shape].step(dt);
  let box = where(); if (came < 1) { came = Math.min(1, came + dt / .9); box = box.map((x, i) => mix(from[i], x, ease(came))); }
  const as = p => ({ shape: p.shape, p: p.play.p, pal: p.pal, quiet: p.id === 'home' });
  sheet.draw(as(a), b && as(b), t, box, 0, dt, { zoom: 1 + ease(enter) * .45 });
}

async function begin() {
  const h = { projects: 'work', experience: 'work' }[location.hash.slice(1)] ?? location.hash.slice(1); a = find(h) ?? a; if (a === map) last = places.find(p => p.id === 'home');
  if (!calm.matches) find('home').shape = another();
  try { sheet = new Sheet($('#gl')); } catch { root.classList.add('no-gl'); }
  colour(); arrived();
  const x = hand.take(); if (x && sheet && a.project === x.slug) { a.play.p = x.p; from = x.box; came = 0; }
  if (sheet) { await sheet.load(a.shape); Promise.all(places.map(p => sheet.load(p.shape))).then(() => { layout(); wake(); }); }
  root.classList.add('up'); document.addEventListener('theme', () => { colour(); wake(); }); new ResizeObserver(() => { sheet?.size(); layout(); paint(); wake(); }).observe(root); addEventListener('resize', () => { sheet?.size(); layout(); paint(); });
  wake(); requestAnimationFrame(frame);
}
begin();
