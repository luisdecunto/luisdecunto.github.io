// The start page as a space. Places lie on a plane: work to the left, own projects to the right, experience below, contact above.
import { Sheet, Cut, Play, palette, tint, hand, ease, mix } from './sheet.js';
import { SHAPES, cards, picture, push, step } from './shapes.js';

const root = document.documentElement, $ = s => document.querySelector(s), world = $('#world'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* ---------- places ---------- */
const places = [...document.querySelectorAll('.place')].map(el => {
  const d = el.dataset, input = el.querySelector('input'), o = { el, id: el.id, x: +d.x, y: +d.y, name: d.name, project: d.project || '', shape: d.shape, stage: el.querySelector('.stage'), play: new Play(d.shape, calm.matches), input };
  if (d.p) o.play.p = +d.p;
  if (input) { o.cut = new Cut(input); input.addEventListener('input', () => o.play.set(input.value / 1000)); }
  o.enter = el.querySelector('.enter'); return o;
});
const map = { el: $('#map'), id: 'map', name: 'Map', project: '', shape: 'map', stage: $('#map'), play: new Play('map', true) };
const find = id => id === 'map' ? map : places.find(p => p.id === id), at = (x, y) => places.find(p => p.x === x && p.y === y);
// down and up always lead to the middle of the next row, so that nobody gets lost
const next = (p, dx, dy) => p === map ? null : dx ? at(p.x + dx, p.y) : p.y + dy === 0 ? at(0, 0) : at(0, p.y + dy);
let pals = {}; const colour = () => { pals = {}; for (const p of [...places, map]) p.pal = pals[p.project] ??= palette(p.project); for (const p of places) { for (const n of ['--title', '--title-weight', '--text']) p.el.style.setProperty(n, p.pal.v[n]); } layout(); paint(); };

let sheet;

/* ---------- state: from a to b, t of the way ---------- */
let a = places.find(p => p.id === 'home'), b = null, t = 0, v = 0, goal = 0, stiff = 60, dir = [0, 0], held = false, enter = 0, entering = false, last = a;
const quiet = () => !b && !held && !entering;
function settle() { if (!b) return; if (t > .5 || goal === 1 && !held) { a = b; } b = null; t = v = goal = 0; arrived(); }
function arrived() {
  if (a !== map) last = a;
  for (const p of [...places, map]) { p.el.inert = p !== a; p.el.classList.toggle('here', p === a); }
  try { history.replaceState(null, '', '#' + a.id); } catch {}
  for (const [k, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) { const n = next(a, dx, dy), e = $('#to-' + k); e.hidden = !n; if (n) { e.href = '#' + n.id; e.querySelector('span').textContent = n.name; } }
  document.querySelectorAll('#where i').forEach(i => i.classList.toggle('open', i.dataset.id === last.id));
  $('#where').setAttribute('aria-label', a === map ? `Close the map, back to ${last.name}` : `You are at ${a.name}. Open the map`); $('#said').textContent = a.name;
  paint();
}
function aim(to, dx, dy) { b = to; dir = [dx, dy]; t = v = 0; }
export function go(to, spring = 45) {
  if (!to || to === a && !b) return; if (b) settle(); if (to === a) return;
  const s = (q, w) => Math.sign(q - w); aim(to, to === map || a === map ? 0 : to.y === a.y ? s(to.x, a.x) : 0, to === map || a === map ? 0 : s(to.y, a.y)); goal = 1; stiff = spring;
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
    p.el.style.transform = flat ? `scale(${p === map ? 1 + .25 * k : 1 - .35 * k})` : `translate3d(${dir[0] * side * k * 100}%, ${dir[1] * side * k * 100}%, 0)`;
    p.el.style.opacity = p === a && enter ? 1 - ease(enter * 1.6) : 1 - ease(k * (flat ? 1.8 : 1.3));
  }
  root.style.setProperty('--go', b ? Math.sin(t * Math.PI).toFixed(3) : 0);
  for (const [k, on] of [['left', dir[0] < 0], ['right', dir[0] > 0], ['up', dir[1] < 0], ['down', dir[1] > 0]]) root.style.setProperty('--' + k, b && on && b !== map && a !== map ? Math.sin(t * Math.PI).toFixed(3) : 0);
}
const drawn = (p, wide) => { const ok = !SHAPES[p.shape].load || sheet?.ready[p.shape], key = [p.pal.v['--heat'], wide.toFixed(2), ok].join(); if (p.key !== key) { p.key = key; p.card = picture(ok ? p.shape : 'wave', p.shape === 'steps' ? p.play.p : SHAPES[p.shape].start ?? 0, p.pal.look, wide); } return p.card; };
function layout() { // the cards of the map, and their names
  const W = root.clientWidth, H = innerHeight, top = 84, foot = 40, wide = W > 820, col = Math.min(wide ? 250 : W * .3, 250), gapX = wide ? 70 : (W - 3 * col) / 4, rows = 7, rh = (H - top - foot) / rows, ch = rh - (wide ? 34 : 30);
  cards.length = 0; const box = $('#map');
  const set = (p, cx, cy, w, h) => { cards.push({ x: (cx - W / 2) / 100, z: (cy - H / 2) / 100, w: w / 100, h: h / 100, picture: drawn(p, w / h) }); Object.assign(box.querySelector(`[data-to="${p.id}"]`).style, { left: cx - w / 2 + 'px', top: cy - h / 2 + 'px', width: w + 'px', height: h + 24 + 'px' }); };
  const X = s => W / 2 + s * (col + gapX), Y = r => top + rh * r + ch / 2;
  for (const p of places) if (p.y === 0) p.x === 0 ? set(p, X(0), Y(3), col, ch) : set(p, X(Math.sign(p.x)), Y(Math.abs(p.x)), col, ch); else if (p.y < 0) set(p, X(0), Y(0), col, ch);
  const e = places.filter(p => p.y > 0).sort((p, q) => p.x - q.x), full = 3 * col + 2 * gapX, ew = full / e.length; e.forEach((p, i) => set(p, W / 2 - full / 2 + ew * (i + .5), Y(6), ew - 10, ch));
}

/* ---------- hands ---------- */
const touch = new Map(); let start, axis, trail = [], pinch, waves = 0;
const span = () => { const [p, q] = [...touch.values()]; return Math.hypot(p.x - q.x, p.y - q.y); };
world.addEventListener('pointerdown', e => {
  if (e.target.closest('input') || entering || e.button) return;
  if (b && !held) settle();
  touch.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (touch.size === 2) { if (b && !pinch) { b = null; t = 0; } pinch = { from: span(), mid: [...touch.values()].reduce((m, q) => [m[0] + q.x / 2, m[1] + q.y / 2], [0, 0]) }; axis = null; held = true; }
  else if (touch.size === 1) { start = [e.clientX, e.clientY]; axis = null; trail = [[e.timeStamp, 0]]; }
});
addEventListener('pointermove', e => {
  if (a.shape === 'wave' && !calm.matches && e.timeStamp - waves > 24 && sheet) { waves = e.timeStamp; const [cx, cy, w] = where(); const x = (e.clientX - cx) / w * 6.4, z = (e.clientY - cy) / w * 9; if (Math.abs(x) < 2.5 && Math.abs(z) < 1.5) push(x * .9 + z * .4, z - x * .3, .02); }
  const p = touch.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
  if (pinch) {
    if (touch.size < 2) return; const r = span() / pinch.from;
    if (a === map) { const near = pinch.near ??= places.map(q => { const c = $(`#map [data-to="${q.id}"]`).getBoundingClientRect(); return [Math.hypot(c.left + c.width / 2 - pinch.mid[0], c.top + c.height / 2 - pinch.mid[1]), q]; }).sort((m, n) => m[0] - n[0])[0][1]; if (r > 1) { if (!b) aim(near, 0, 0); t = clamp((r - 1) / .9); } }
    else if (r < 1) { enter = 0; if (!b) aim(map, 0, 0); t = clamp((1 - r) / .55); } else { if (b) { b = null; t = 0; } enter = a.enter ? clamp((r - 1) / 1.1) : 0; }
    paint(); return;
  }
  const dx = e.clientX - start[0], dy = e.clientY - start[1];
  if (!axis) { if (Math.hypot(dx, dy) < 9 || a === map) return; axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; held = true; world.setPointerCapture(e.pointerId); world.classList.add('drag'); }
  const d = axis === 'x' ? dx : dy, size = axis === 'x' ? root.clientWidth : innerHeight, s = -Math.sign(d) || 1, to = next(a, axis === 'x' ? s : 0, axis === 'y' ? s : 0);
  trail.push([e.timeStamp, d]); if (trail.length > 5) trail.shift();
  if (to) { if (b !== to) aim(to, axis === 'x' ? s : 0, axis === 'y' ? s : 0); t = clamp(Math.abs(d) / (Math.min(size, 620) * .85), 0, .98); root.style.setProperty('--slack', '0px'); }
  else { b = null; t = 0; root.style.setProperty('--slack', `${Math.sign(d) * Math.sqrt(Math.abs(d)) * 2}px`); root.dataset.axis = axis; } // the edge of the world gives way a little
  paint();
});
function up(e) {
  if (!touch.delete(e.pointerId)) return;
  if (pinch) { if (touch.size) return; pinch = null; held = false; touch.clear(); if (enter > .28) return walkIn(); enter = 0; if (b) { goal = t > .3 ? 1 : 0; stiff = 70; } paint(); return; }
  if (!axis) return; axis = null; held = false; world.classList.remove('drag'); root.style.setProperty('--slack', '0px');
  addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 60);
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
  if (Math.abs(d) > 50) { lately = e.timeStamp; go(next(a, x ? Math.sign(d) : 0, x ? 0 : Math.sign(d))); roll[0] = roll[1] = 0; }
}, { passive: false });
for (const n of ['gesturestart', 'gesturechange', 'gestureend']) addEventListener(n, e => { e.preventDefault(); if (n === 'gestureend' && !touch.size && !pinch) { if (e.scale < .85) zoom(false); else if (e.scale > 1.15) zoom(true); } }, { passive: false }); // Safari
const zoom = closer => closer ? (a === map ? go(last) : a.enter && walkIn()) : go(map);

addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input') && e.key.startsWith('Arrow')) return;
  const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (m && a !== map) { e.preventDefault(); go(next(a, ...m)); } else if (e.key === 'Escape' || e.key === 'm' || e.key === '-') go(a === map ? last : map); else if (e.key === '+') zoom(true);
});
document.addEventListener('click', e => {
  const l = e.target.closest('a'); if (!l || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if (l.matches('.enter')) { if (sheet && !calm.matches) { e.preventDefault(); walkIn(); } return; }
  const h = l.getAttribute('href'); if (!h?.startsWith('#')) return; const p = find(h.slice(1)); if (p) { e.preventDefault(); go(l.id === 'where' && a === map ? last : p); }
});

/* ---------- into a project: the sheet comes closer, then its page opens ---------- */
function walkIn() { if (entering || !a.enter) return; entering = true; if (!sheet || calm.matches) location.href = a.enter.href; }
addEventListener('pageshow', e => { if (e.persisted) { entering = false; enter = 0; hand.take(); paint(); } });
addEventListener('hashchange', () => { const p = find(location.hash.slice(1)); if (p && p !== a && !b) go(p); });

/* ---------- the loop ---------- */
let before = 0, time = 0, drop = 0, came = 1, from;
const boxOf = p => p === map ? [root.clientWidth / 2, innerHeight / 2, root.clientWidth, innerHeight] : [p.el.offsetLeft + p.stage.offsetLeft + p.stage.offsetWidth / 2, p.stage.offsetTop + p.stage.offsetHeight / 2 + p.el.offsetTop, p.stage.offsetWidth, p.stage.offsetHeight];
const where = () => { const m = boxOf(a); if (!b) return m; const n = boxOf(b), e = ease(t), r = m.map((x, i) => mix(x, n[i], e)); const s = Math.sin(t * Math.PI); r[0] -= dir[0] * s * root.clientWidth * .1; r[1] -= dir[1] * s * innerHeight * .1; return r; };
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (ms - before) / 1000 || 0); before = ms; const still = calm.matches; if (!still) time += dt;
  if (b && !held) { v += (stiff * (goal - t) - 2 * Math.sqrt(stiff) * v) * dt; t = clamp(t + v * dt); if (Math.abs(goal - t) < .004) { t = goal; if (goal) settle(); else { b = null; t = v = 0; arrived(); } } paint(); }
  if (entering) { enter = Math.min(1, enter + dt / .6); paint(); if (enter === 1 && entering !== 'gone') { entering = 'gone'; const w = where(); hand.give({ slug: a.project, box: [w[0], w[1], w[2] * 1.45, w[3] * 1.45], p: a.play.p, phase: a.play.phase, auto: a.play.auto }); location.href = a.enter.href; } }
  for (const p of [a, b]) if (p) { if (!still && !p.input?.matches(':active')) p.play.run(dt); if (p.input) { if (p.play.auto) p.input.value = p.play.p * 1000; p.cut.show(p.play.p); } }
  if (!sheet) return;
  if (!still && (a.shape === 'wave' || b?.shape === 'wave')) { drop -= dt; if (drop < 0) { drop = 1.9; push((Math.random() - .5) * 4.4, (Math.random() - .5) * 2.6, .085); } }
  let box = where(); if (came < 1) { came = Math.min(1, came + dt / .9); box = box.map((x, i) => mix(from[i], x, ease(came))); }
  const as = p => ({ shape: p.shape, p: p.play.p, pal: p.pal });
  sheet.draw(as(a), b && as(b), t, box, time, dt, { zoom: 1 + ease(enter) * .45, still });
}

async function begin() {
  const h = { work: 'kirigami', projects: 'kirigami', personal: 'bloss' }[location.hash.slice(1)] ?? location.hash.slice(1); a = find(h) ?? a; if (a === map) last = places.find(p => p.id === 'home');
  try { sheet = new Sheet($('#gl')); } catch { root.classList.add('no-gl'); }
  colour(); arrived();
  const x = hand.take(); if (x && sheet && a.project === x.slug) { Object.assign(a.play, { p: x.p, phase: x.phase, auto: x.auto }); from = x.box; came = 0; }
  if (sheet) { await sheet.load(a.shape); Promise.all(places.map(p => sheet.load(p.shape))).then(layout); if (calm.matches) { push(.6, .2, .3); for (let i = 0; i < 45; i++) step(); } else push(.6, .2, .1); }
  root.classList.add('up'); document.addEventListener('theme', colour); new ResizeObserver(() => { sheet?.size(); layout(); paint(); }).observe(root); addEventListener('resize', () => { sheet?.size(); layout(); paint(); });
  requestAnimationFrame(frame);
}
begin();
