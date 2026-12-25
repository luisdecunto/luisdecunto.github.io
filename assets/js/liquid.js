// A liquid thread, solved: the slender-thread equations of Eggers and Dupont (1994) for the section A = h² and the speed u along
// the thread, with the full curvature of the surface, and a polymer (FENE-P) if there is one. Lengths are in units of a radius R,
// times in capillary times √(ρR³/γ).  Oh = η/√(ργR): how much viscosity counts.
//   ∂A/∂t + ∂(Au)/∂z = 0        A(∂u/∂t + u ∂u/∂z) = -A ∂κ/∂z + ∂/∂z (3 Oh A ∂u/∂z + A(τzz - τrr))
// The speed is found implicitly (surface tension, viscosity and polymer all look ahead), so long steps stay stable.

export class Liquid {
  // n cells. walls: held between two plates, else a ring without ends. floor: thinner than this counts as broken
  constructor({ n = 200, length = 2, Oh = .1, poly = null, walls = false, floor = .02 }) {
    Object.assign(this, { n, L: length, Oh, poly, walls, floor, t: 0, broken: false });
    const f = () => new Float64Array(n + 1); this.A = f().fill(1); this.u = f(); // A[i] in the cell i, u[i] at its lower side
    this.Z = f().fill(1); this.R = f().fill(1); this.k = f(); this.a = Array.from({ length: 5 }, f); this.b = f(); this.X = f(); this.dk = [f(), f(), f()]; this.lost = 0;
  }
  // curvature of the surface from A, and how it changes with A of the cell and of its neighbours
  bend() {
    const { n, A, k, walls, dk: [dl, dm, dr] } = this, d = this.L / n, c = 1 / (2 * d), e = 1 / (d * d), F = this.floor ** 2;
    for (let i = 0; i < n; i++) {
      const a = Math.max(A[i], F), l = i ? A[i - 1] : walls ? 2 - A[0] : A[n - 1], r = i < n - 1 ? A[i + 1] : walls ? 2 - A[n - 1] : A[0]; // at a plate the edge stays at 1
      const p = (r - l) * c, q = (r - 2 * A[i] + l) * e, s = 4 * a + p * p, w = 1 / (s * Math.sqrt(s)), m = 4 * (2 * a + p * p - a * q); k[i] = m * w;
      const by = 4 * (2 - q) * w - 6 * m * w / s, bp = 8 * p * w - 3 * p * m * w / s, bq = -4 * a * w; dl[i] = -bp * c + bq * e; dm[i] = by - 2 * bq * e; dr[i] = bp * c + bq * e;
      if (i === 0 && walls) { dm[i] -= dl[i]; dl[i] = 0; } if (i === n - 1 && walls) { dm[i] -= dr[i]; dr[i] = 0; }
    }
  }
  // one step of the length dt; V: speed at which the plates part
  step(dt, V = 0) {
    const { n, A, u, k, Oh, walls, poly, Z, R, a: [a0, a1, a2, a3, a4], b, dk: [dl, dm, dr] } = this, d = this.L / n, F = this.floor ** 2, at = i => (i + n) % n; this.bend();
    const X = this.X; for (let i = 0; i <= n; i++) { // the section that passes the side i: from upstream, sharpened where that makes no new extremes (van Leer)
      if (walls && (i === 0 || i === n)) { X[i] = 1; continue; } const o = u[walls ? i : at(i)] - (walls ? V * (i / n - .5) : 0) > 0, c0 = A[at(o ? i - 1 : i)], c1 = A[at(o ? i : i - 1)], back = o ? i - 2 : i + 1, cb = walls && (back < 0 || back >= n) ? c0 : A[at(back)], p = c0 - cb, q = c1 - c0;
      X[i] = c0 + (p * q > 0 ? p * q / (p + q) : 0);
    }
    const f0 = walls ? 1 : 0, f1 = n; // unknown speeds: between the plates, or all around
    const spring = i => { if (!poly) return [0, 0]; const f = 1 / Math.max(.02, 1 - (Z[i] + 2 * R[i]) / poly.L2); return [poly.G * f * (Z[i] - R[i]), dt * poly.G * f * (2 * Z[i] + R[i])]; };
    const pull = i => { const z = (i + .5) * d, w = walls ? 1 + A[i] / 24 * (1 / (z * z) + 1 / ((this.L - z) ** 2)) : 1, [s, e] = spring(i); return [(3 * Oh * w + e) * Math.max(A[i], F), s * Math.max(A[i], F)]; }; // near a plate the liquid shears: the factor gives Reynolds' force of a squeezed film
    for (let i = f0; i < f1; i++) {
      const l = walls ? i - 1 : at(i - 1), r = i, Af = Math.max((A[l] + A[r]) / 2, F), [vl, sl] = pull(l), [vr, sr] = pull(r), g = dt / d;
      // A of the next step: A - g (Af u)(out) + g (Af u)(in), for the cells l-1, l, r, r+1
      const face = j => walls ? X[j < 0 ? 0 : j > n ? n : j] : X[at(j)], c = g; // speeds i-2 .. i+2
      const q = [0, 0, 0, 0, 0], cell = (off, w) => { q[off + 2] += w * g * face(i + off); q[off + 3] -= w * g * face(i + off + 1); }; // cell i+off has the sides i+off and i+off+1
      cell(-2, dl[l]); cell(-1, dm[l] - dl[r]); cell(0, dr[l] - dm[r]); if (true) { q[3] -= dr[r] * g * face(i + 1); q[4] += dr[r] * g * face(i + 2); } // κ(l) - κ(r)
      const m = c * 1; for (let j = 0; j < 5; j++) q[j] *= -m;
      const up = u[i] >= 0 ? u[i] - (walls && i === 1 ? -V / 2 : u[walls ? i - 1 : at(i - 1)]) : (walls && i === n - 1 ? V / 2 : u[walls ? i + 1 : at(i + 1)]) - u[i], move = walls ? V * (i / n - .5) : 0;
      a0[i] = q[0]; a1[i] = q[1] - g / d * vl / Af; a2[i] = 1 + q[2] + g / d * (vl + vr) / Af; a3[i] = q[3] - g / d * vr / Af; a4[i] = q[4];
      b[i] = u[i] + dt * (this.fall ?? 0) - g * ((u[i] - move) * up) + g * (k[l] - k[r]) + g * (sr - sl) / Af;
      if (Math.max(A[l], A[r]) < 3 * F) { a2[i] += 1e4; } // a broken part does not move by itself
      if (walls) { // the plates have the speeds -V/2 and V/2
        if (i === 1) { b[i] -= a1[i] * -V / 2; a1[i] = 0; a0[i] = 0; } if (i === 2) { b[i] -= a0[i] * -V / 2; a0[i] = 0; }
        if (i === n - 1) { b[i] -= a3[i] * V / 2; a3[i] = 0; a4[i] = 0; } if (i === n - 2) { b[i] -= a4[i] * V / 2; a4[i] = 0; }
      }
    }
    if (walls) { this.band(1, n - 1); u[0] = -V / 2; u[n] = V / 2; } else this.ring();
    // the section and the polymer follow
    const H = this.L + V * dt, e = H / n; let least = 9;
    const flow = this.flow ??= new Float64Array(n + 1), fz = this.fz ??= new Float64Array(n + 1), fr = this.fr ??= new Float64Array(n + 1);
    for (let i = 0; i <= n; i++) { if (walls && (i === 0 || i === n)) { flow[i] = fz[i] = fr[i] = 0; continue; } const l = at(i - 1), r = at(i), w = walls ? V * (i / n - .5) : 0, v = u[at(i) === 0 && !walls ? 0 : i] - w; flow[i] = v * X[i]; if (poly) { const o = v > 0 ? l : r; fz[i] = v * Z[o]; fr[i] = v * R[o]; } }
    for (let i = 0; i < n; i++) {
      const un = walls ? u[i + 1] : u[at(i + 1)], dv = (un - u[i]) / d;
      if (poly) {
        const v0 = u[i] - (walls ? V * (i / n - .5) : 0), v1 = un - (walls ? V * ((i + 1) / n - .5) : 0), f = 1 / Math.max(.02, 1 - (Z[i] + 2 * R[i]) / poly.L2), k1 = dt / poly.De, slide = v1 - v0;
        const z = (Z[i] - dt / d * (fz[i + 1] - fz[i] - Z[i] * slide) + k1) / Math.max(.2, 1 + k1 * f - 2 * dt * dv), q = (R[i] - dt / d * (fr[i + 1] - fr[i] - R[i] * slide) + k1) / Math.max(.2, 1 + k1 * f + dt * dv);
        this.b[i] = Math.min(z, poly.L2 * .98); this.k[i] = Math.max(q, 1e-6);
      }
      A[i] = (A[i] * d - dt * (flow[i + 1] - flow[i])) / e;
    }
    if (poly) { Z.set(this.b); R.set(this.k); }
    for (let i = 0; i < n; i++) { if (A[i] < F) { this.lost += F - A[i]; A[i] = F; } least = Math.min(least, A[i]); }
    if (least < 2.2 * F) this.broken = true;
    this.L = H; this.t += dt; this.least = Math.sqrt(least);
  }
  // five diagonals, between the plates
  band(s, e) {
    const [l2, l1, m, r1, r2] = this.a, { b, u } = this;
    for (let i = s; i <= e; i++) {
      if (i + 1 <= e) { const f = l1[i + 1] / m[i]; m[i + 1] -= f * r1[i]; r1[i + 1] -= f * r2[i]; b[i + 1] -= f * b[i]; }
      if (i + 2 <= e) { const f = l2[i + 2] / m[i]; l1[i + 2] -= f * r1[i]; m[i + 2] -= f * r2[i]; b[i + 2] -= f * b[i]; }
    }
    for (let i = e; i >= s; i--) u[i] = (b[i] - (i + 1 <= e ? r1[i] * u[i + 1] : 0) - (i + 2 <= e ? r2[i] * u[i + 2] : 0)) / m[i];
  }
  // the same around a ring: the corners are taken out with four more solutions (Woodbury)
  ring() {
    const { n, u } = this, D = this.a.map(x => x.slice()), B = this.b.slice(), corner = [[0, n - 2, D[0][0]], [0, n - 1, D[1][0]], [1, n - 1, D[0][1]], [n - 2, 0, D[4][n - 2]], [n - 1, 0, D[3][n - 1]], [n - 1, 1, D[4][n - 1]]];
    const solve = v => { this.a.forEach((x, i) => x.set(D[i])); this.b.set(v); this.band(0, n - 1); return u.slice(); };
    const cols = [0, 1, n - 2, n - 1], y = solve(B), E = cols.map(c => { const v = new Float64Array(n + 1); for (const [r, q, x] of corner) if (q === c) v[r] += x; return solve(v); });
    const M = cols.map((c, i) => [...cols.map((_, j) => (i === j ? 1 : 0) + E[j][c]), y[c]]); // small full system for the four corner speeds
    for (let i = 0; i < 4; i++) { let p = i; for (let j = i + 1; j < 4; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < 4; j++) if (j !== i) { const f = M[j][i] / M[i][i]; for (let c = i; c < 5; c++) M[j][c] -= f * M[i][c]; } }
    const x = M.map((r, i) => r[4] / r[i]); for (let i = 0; i < n; i++) u[i] = y[i] - x[0] * E[0][i] - x[1] * E[1][i] - x[2] * E[2][i] - x[3] * E[3][i];
  }
  // time dt in as many steps as it takes: no cell may lose or gain much in one of them
  run(dt, V = 0, most = 40) {
    let left = dt;
    for (let s = 0; s < most && left > 1e-9; s++) {
      let fast = 1e-9; const d = this.L / this.n; for (let i = 0; i < this.n; i++) { const w = this.walls ? V * (i / this.n - .5) : 0; if (this.A[i] > 3 * this.floor ** 2) fast = Math.max(fast, Math.abs(this.u[i] - w) / d * 2.2, Math.abs((this.u[this.walls ? i + 1 : (i + 1) % this.n] - this.u[i]) / d) * 6); }
      if (this.walls) fast = Math.max(fast, Math.abs(V) / d * .8); // the liquid near a plate that moves fast
      const q = Math.min(left, 1 / fast, this.fine ?? .05); this.step(q, V); left -= q;
    }
    return dt - left;
  }
  volume() { let s = 0; for (let i = 0; i < this.n; i++) s += this.A[i]; return s * this.L / this.n; }
}
