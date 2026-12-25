// Checks assets/js/liquid.js: node tools/check_liquid.mjs
import { Liquid } from '../assets/js/liquid.js';
// 1. Growth of a small wave on a thread, against theory for slender threads: w² + 3 Oh k² w = k²(1 - k²)/2
for (const Oh of [.05, .3, 3]) for (const k of [.4, .7, .9]) {
  const n = 128, L = 2 * Math.PI / k, S = new Liquid({ n, length: L, Oh }), T = 8 * (1 + 3 * Oh), wave = i => Math.cos(k * (i + .5) * L / n); for (let i = 0; i < n; i++) S.A[i] = 1 + 2e-4 * wave(i);
  const size = () => { let c = 0; for (let i = 0; i < n; i++) c += S.A[i] * wave(i); return c; }; let half; for (let s = 1; s <= 4000; s++) { S.step(T / 4000); if (s === 2000) half = size(); }
  const b = 3 * Oh * k * k; console.log(`Oh ${Oh}, k ${k}: grows at ${(Math.log(size() / half) / T * 2).toFixed(4)}, theory ${(-b / 2 + Math.sqrt(b * b / 4 + k * k * (1 - k * k) / 2)).toFixed(4)}`);
}
// 2. Anna and McKinley (2001): plates pulled apart at 1 1/s for 1 s, then held. Diameter in the middle over the one at the stop, with gravity. BLOSS has the same case with finite elements
const run = (name, R, eta, unit, poly, others) => {
  const g = .0378, tc = Math.sqrt(1026 * R ** 3 / g), S = new Liquid({ n: 200, length: 1, Oh: eta / Math.sqrt(1026 * g * R), floor: .01, walls: true, poly: poly && { G: poly.G * R / g, De: poly.lam / tc, L2: poly.L ** 2 } }); S.fine = .02; S.fall = -9.81 * tc * tc / R;
  for (let i = 0; i < 100; i++) S.run(.01 / tc, S.L * (Math.exp(.01) - 1) / (.01 / tc), 1e5); const D = S.least, t0 = S.t, out = [];
  while (!S.broken) { S.run(.02 * unit / tc, 0, 1e5); if ((S.t - t0) * tc / unit > out.length + 1 - 1e-6) out.push((S.least / D).toFixed(2)); }
  console.log(`${name}: ${(D * R * 2000).toFixed(2)} mm at the stop, then ${out.slice(0, 8).join(' ')}, breaks at ${((S.t - t0) * tc / unit).toFixed(1)}\n  ${others}`);
};
run('Oil', 3.5e-3, 32.5, 3.01, null, 'measured 3.04 mm, then 0.71 0.52 0.34 0.16, breaks at 4.9; BLOSS 3.36 mm, breaks at 6.0');
run('Polymer SM-1', 1.5e-3, (39.2 - 3.7 * .771) * 2.64, 1.56 * 2.64, { G: .771, lam: 3.7 * 2.64, L: 88 }, 'measured 1.56 mm, then 0.89 0.83 0.77 0.71 0.66 0.62 0.55 0.46; BLOSS 1.46 mm, then 0.89 0.80 0.72 0.64 0.57 0.49 0.41 0.32, breaks at 21.8');
