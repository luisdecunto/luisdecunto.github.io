// The page of a project: the inside of a place. Its parts lie side by side; pinch out to leave.
import { Sheet, Cut, Play, palette, hand, ease, mix } from './sheet.js';
import { TOYS } from './toys.js';

const root = document.documentElement, $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)'), strip = $('.frames'), out = $('.out');

/* ---------- parts: the first one holds the sheet, then one for each heading ---------- */
const text = $('.prose'); let part = null;
for (const g of text.querySelectorAll('.pair')) while (g.children.length > 2) { const h = g.cloneNode(false); h.append(...[...g.children].slice(-2)); g.after(h); } // two pictures at a time
const add = () => { part = Object.assign(document.createElement('section'), { className: 'frame' }); part.append(Object.assign(document.createElement('div'), { className: 'prose' })); strip.append(part); part = part.firstChild; };
for (const n of [...text.childNodes]) {
  if (n.nodeType === 1 && (n.matches('h2') || n.matches('.film'))) { add(); if (n.matches('.film')) { part.parentNode.classList.add('wide'); part.append(n); part = null; continue; } }
  if (part && n.nodeType === 1 && n.matches('figure, .pair, .big') && part.querySelector('p, li, figure')) add(); // a picture gets its own part
  if (!part) { if (!n.textContent.trim() && n.nodeType !== 1) continue; add(); }
  part.append(n);
}
add(); part.append($('.first .facts'), ...document.querySelectorAll('.first > .links, .first > .about')); // the last part: when, where, how
text.remove(); root.classList.add('framed');
const films = new IntersectionObserver(l => l.forEach(e => { const v = e.target; if (!e.isIntersecting) { v.pause(); v.seen = false; } else if (!calm.matches && !v.seen) { v.seen = true; v.currentTime = 0; v.play().catch(() => {}); } }), { threshold: .5 }); // a film runs once when its part comes up, and again at a touch
document.querySelectorAll('video').forEach(v => { films.observe(v); v.addEventListener('click', () => { if (v.ended) v.currentTime = 0; v.paused ? v.play() : v.pause(); }); });
const frames = [...strip.children], dots = $('.dots');
frames.forEach((f, i) => { f.id = 'part-' + (i + 1); const b = Object.assign(document.createElement('button'), { type: 'button', className: 'dot' }); b.setAttribute('aria-label', `Part ${i + 1} of ${frames.length}` + (f.querySelector('h1, h2') ? ': ' + f.querySelector('h1, h2').textContent : '')); b.append(document.createElement('i')); b.addEventListener('click', () => to(i)); dots.append(b); });
const now = () => frames.reduce((m, f, i) => Math.abs(f.offsetLeft + f.offsetWidth / 2 - strip.scrollLeft - strip.clientWidth / 2) < Math.abs(frames[m].offsetLeft + frames[m].offsetWidth / 2 - strip.scrollLeft - strip.clientWidth / 2) ? i : m, 0);
const to = i => frames[Math.max(0, Math.min(frames.length - 1, i))].scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
let seen = -1; const mark = () => { const i = now(); if (i === seen) return; seen = i; [...dots.children].forEach((d, k) => { d.classList.toggle('open', k === i); d.setAttribute('aria-current', k === i); }); }; strip.addEventListener('scroll', mark, { passive: true }); mark();
addEventListener('keydown', e => { if (e.target.matches('input, video')) return; if (e.key === 'ArrowRight') { e.preventDefault(); to(now() + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); to(now() - 1); } else if (e.key === 'Escape' || e.key === '-' || e.key === 'ArrowUp') leave(); });
let pushed; // a mouse can pull the strip too
strip.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button && !e.target.closest('a, button, input, video, p, li, h1, h2, dd, figcaption')) { pushed = [e.clientX, strip.scrollLeft]; strip.setPointerCapture(e.pointerId); strip.classList.add('drag'); } });
strip.addEventListener('pointermove', e => { if (pushed) strip.scrollLeft = pushed[1] - (e.clientX - pushed[0]); });
for (const n of ['pointerup', 'pointercancel']) strip.addEventListener(n, e => { if (!pushed) return; const d = e.clientX - pushed[0], i = now(); pushed = null; strip.classList.remove('drag'); to(Math.abs(d) > 60 && frames[i].offsetLeft <= strip.scrollLeft === d < 0 ? i + (d < 0 ? 1 : 0) : i); });

/* ---------- pinch out, or pull down: back up ---------- */
let far = 0, away = false, grip; const gap = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
let pull; // [x, y, was the part at its top]
addEventListener('touchstart', e => { pull = e.touches.length === 1 && !e.target.closest('input, video') ? [e.touches[0].clientX, e.touches[0].clientY, (e.target.closest('.frame')?.scrollTop ?? 0) < 2] : null; grip = e.touches.length === 2 && (visualViewport?.scale ?? 1) < 1.05 ? gap(e) : 0; }, { passive: true });
addEventListener('touchmove', e => { if (pull && e.touches.length === 1) { const x = e.touches[0].clientX - pull[0], y = e.touches[0].clientY - pull[1]; if (!pull[3] && Math.hypot(x, y) > 9) pull[3] = Math.abs(y) < Math.abs(x) * 1.3 ? 'x' : y > 0 && pull[2] ? 'y' : y < 0 && end(e) ? 'up' : 'x'; if (pull[3] === 'y') { e.preventDefault(); far = Math.max(0, Math.min(1, y / 420)); shade(); } else if (pull[3] === 'up') { e.preventDefault(); strip.style.transform = `translateY(${y * .4}px)`; strip.style.opacity = 1 + y / 500; pull[4] = y; } return; }
  if (!grip || e.touches.length !== 2) return; const r = gap(e) / grip; if (r < 1 || far) { e.preventDefault(); far = Math.max(0, Math.min(1, (1 - r) / .55)); shade(); } }, { passive: false });
const end = e => { const f = e.target.closest('.frame'); return !f || f.scrollTop + f.clientHeight > f.scrollHeight - 2; };
addEventListener('touchend', () => { if (pull?.[3] === 'up') { const y = pull[4]; pull = null; if (y < -110) { hand.take(); location.href = $('#nav').href.replace('#map', '#home'); } else shade(); return; } if (pull?.[3] === 'y') { pull = null; if (far > .2) leave(); else { far = 0; shade(); } return; } if (!grip) return; grip = 0; if (far > .3) leave(); else { far = 0; shade(); } });
addEventListener('wheel', e => { if (e.ctrlKey && e.deltaY > 0) { e.preventDefault(); far += e.deltaY / 60; if (far > .5) leave(); else shade(); clearTimeout(grip); grip = setTimeout(() => { if (!away) { far = 0; shade(); } grip = 0; }, 200); } }, { passive: false });
function shade() { strip.style.opacity = 1 - ease(far * 1.3); strip.style.transform = pull ? `translateY(${far * 30}%)` : `scale(${1 - .2 * far})`; }
function leave() { if (away) return; away = true; if (!sheet || calm.matches || now() > 0) { if (now() > 0) hand.take(); location.href = out.href; } }
out.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || !sheet || calm.matches || now() > 0) return; e.preventDefault(); leave(); });
addEventListener('pageshow', e => { if (e.persisted) { away = false; far = 0; shade(); hand.take(); } });

/* ---------- the sheet ---------- */
const box = $('.stage'), input = $('.control input'), cut = new Cut(input), play = new Play(box.dataset.shape);
input.addEventListener('input', () => play.set(input.value / 1000));
let sheet, pal, before = 0, came = 1, from, poke;
const toy = calm.matches ? null : TOYS[play.shape];
let pull2; // a hand on the shape plays with it: the slider follows, and the page stays. Beside it the parts can be pulled as everywhere
const over = (x, y) => sheet && now() === 0 && sheet.over(x, y);
box.addEventListener('touchstart', e => { if (e.touches.length === 1 && over(e.touches[0].clientX, e.touches[0].clientY)) { e.preventDefault(); e.stopPropagation(); pull = null; } }, { passive: false });
box.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary || !over(e.clientX, e.clientY)) return; box.setPointerCapture(e.pointerId); e.stopPropagation(); if (toy) { poke = toy.down(sheet.ray(e.clientX, e.clientY)); if (poke) return; } pull2 = [e.clientX, play.p]; });
box.addEventListener('pointermove', e => { if (poke) toy.move(sheet.ray(e.clientX, e.clientY), true); else if (pull2) { const d = e.clientX - pull2[0]; if (Math.abs(d) > 5) pull2[2] = true; if (pull2[2]) play.pull(pull2[1], d / (box.offsetWidth * .8)); } else if (e.pointerType === 'mouse') box.style.cursor = over(e.clientX, e.clientY) ? 'grab' : ''; });
for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, () => { if (poke) toy.up(); else if (pull2 && !pull2[2] && !toy) play.once(); poke = false; pull2 = null; });
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (ms - before) / 1000 || 0); before = ms; play.run(dt); toy?.step(dt);
  if (!input.matches(':active')) input.value = play.p * 1000; cut.show(play.p);
  if (away && far < 1) { far = Math.min(1, far + dt / .45); shade(); }
  if (!sheet) return; const r = box.getBoundingClientRect(), hide = r.right < 0 || r.left > innerWidth; sheet.renderer.domElement.style.visibility = hide ? 'hidden' : ''; if (sheet.words) sheet.words.style.visibility = hide ? 'hidden' : ''; if (hide) return;
  let b = [r.left + r.width / 2, r.top + r.height / 2, box.offsetWidth, box.offsetHeight]; if (came < 1) { came = Math.min(1, came + dt / .7); if (came === 1 && now() === 0 && !pull2 && !poke && !away) to(1); /* its first part is what one just came from: go on to what is new */ b = b.map((x, i) => mix(from[i], x, ease(came))); }
  sheet.draw({ shape: play.shape, p: play.p, pal }, null, 0, b, 0, dt);
  if (away === true && far === 1) { away = 'gone'; hand.give({ slug: root.dataset.project, box: b, p: play.p }); location.href = out.href; }
}
(async () => {
  try { sheet = new Sheet($('#gl')); } catch { root.classList.add('no-gl'); }
  const x = hand.take(); if (x?.slug === root.dataset.project) { play.p = x.p; from = x.box; came = 0; }
  const colour = () => { root.style.transition = 'none'; pal = palette(root.dataset.project); root.style.transition = ''; }; colour(); document.addEventListener('theme', colour);
  if (sheet) { await sheet.load(play.shape); new ResizeObserver(() => sheet.size()).observe(root); addEventListener('resize', () => sheet.size()); }
  requestAnimationFrame(frame);
})();
