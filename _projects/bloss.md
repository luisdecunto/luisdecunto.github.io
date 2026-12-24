---
title: "BLOSS: Benchmark Library for Open Source Simulation"
summary: How far can free simulation tools be pushed before they fail? The same kinds of problems, run in nine open source codes and compared with exact solutions and published experiments.
short: BLOSS
gist: puts free simulation tools to the test
shape: flow
control: Moment in the cycle
note: "Whirls behind a pillar, calculated with OpenFOAM in one of the benchmarks. Height and colour show the rotation of the water."
group: personal
order: 10
period: 2026
tools: Python, OpenFOAM, FEniCSx, GetFEM, code_aster, MFEM, preCICE, LAMMPS, Chrono, Aphros
image: /assets/img/bloss/flag.webp
links:
  - label: Code on GitHub
    url: https://github.com/luisdecunto/BOSS
  - label: Report (PDF)
    url: https://github.com/luisdecunto/BOSS/blob/HEAD/report/report.pdf
---
BLOSS is a reference set for open simulation tools: what each one can do, how accurate it is, what it costs and where it fails. It has 58 benchmarks in flow, solids, heat and electromagnetics, and almost all of them run in two or more tools. Every number is checked against a published reference, and failures are reported next to the successes.

<figure>
  <video controls muted loop playsinline preload="none" poster="/assets/img/bloss/flag.webp" src="/assets/img/bloss/flag.mp4"></video>
  <figcaption>A flexible flag swings in the wake of a cylinder.</figcaption>
</figure>

## A broken package

One benchmark, a turbulent channel, did not reach its published value. The cause was the conda-forge build of OpenFOAM 2412 (h946d6a9_1). It gives wrong results in 3D without any warning: slow flow through a square duct needs 23 % too much pressure. The OpenFOAM source code is fine. The error comes from two compiler options, and the same code compiled without vectorization is right. With the repair, the friction in the turbulent channel went from 4.3 % too low to within 0.1 %.

The repository has a script that checks an installation in 15 seconds.

## Against experiments

<div class="pair">
<figure>
  <video controls muted loop playsinline preload="none" poster="/assets/img/bloss/dambreak.webp" src="/assets/img/bloss/dambreak.mp4"></video>
  <figcaption>Dam break, with the front measured by Martin and Moyce (1952).</figcaption>
</figure>
<figure>
  <video controls muted loop playsinline preload="none" poster="/assets/img/bloss/impact.webp" src="/assets/img/bloss/impact.mp4"></video>
  <figcaption>Metal bars hit a wall, with the measured final length.</figcaption>
</figure>
</div>

## Coverage

<figure>
  <img src="/assets/img/bloss/venn.webp" alt="Venn diagram with the number of benchmarks in flow, solids, heat and electromagnetics, and in each combination" loading="lazy">
  <figcaption>Benchmarks per field and per combination of fields. Red marks a gap.</figcaption>
</figure>

## How far to trust it

The project is a draft and has not been peer reviewed. I direct it; the code was written with an AI assistant (Claude), which also ran the simulations. The references can be looked up, and fresh GitHub machines reproduce the stored results, apart from three long runs that are not repeated there.
