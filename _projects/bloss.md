---
title: "BLOSS: Benchmark Library for Open Source Simulation"
summary: How far can free simulation tools be pushed before they fail? The same kinds of problems, run in nine open source codes and compared with exact solutions and published experiments.
short: BLOSS
line: "How far can free simulation tools go?"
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
<figure>
  <video muted playsinline preload="metadata" poster="/assets/img/bloss/flag.webp" src="/assets/img/bloss/flag.mp4"></video>
  <figcaption>A flag in a flow, calculated.</figcaption>
</figure>

<div class="big"><p><b>58</b> problems with a known answer</p><p><b>9</b> free tools try to solve them</p></div>

## Against the experiment

<div class="pair">
<figure>
  <video muted playsinline preload="metadata" poster="/assets/img/bloss/dambreak.webp" src="/assets/img/bloss/dambreak.mp4"></video>
  <figcaption>A dam breaks. Orange: measured.</figcaption>
</figure>
<figure>
  <video muted playsinline preload="metadata" poster="/assets/img/bloss/impact.webp" src="/assets/img/bloss/impact.mp4"></video>
  <figcaption>Metal hits a wall. Dashed: measured.</figcaption>
</figure>
</div>

## One tool was broken

<div class="bars"><p style="--v: 81.3%"><span>Exact pressure</span><b>100</b></p><p class="bad" style="--v: 100%"><span>Public OpenFOAM build</span><b>123</b></p><p style="--v: 81.3%"><span>Repaired</span><b>100</b></p></div>

Two compiler options, 23 % too much pressure, no warning.

<figure>
  <img src="/assets/img/bloss/venn.webp" alt="Number of benchmarks in flow, solids, heat and electromagnetics">
  <figcaption>What is covered. Red: still missing.</figcaption>
</figure>
