---
title: Stress Localization in Thin Shells
summary: Master's thesis. Curvature and energy maps from FEM results show where and how a thin shell localizes stress.
short: Thin shells
shape: cone
control: Push
note: "A disc pushed into a ring becomes a developable cone. Colour shows the curvature, from a simple formula."
group: professional
order: 3
period: 2020 – 2021
where: Aarhus University
tools: ABAQUS, MATLAB, Python, differential geometry
image: /assets/img/thin_shells/dcone_gc.webp
redirect_from: /projects/4_thin_shells_thesis/
---
When a thin shell is compressed, bending and stretching concentrate in small regions. The thesis links the geometry of the deformed shell with this localization of energy, in two cases: a developable cone (D-cone) and a constrained cylinder under compression.

<div class="pair">
<figure>
  <img src="/assets/img/thin_shells/dcone_gc.webp" alt="Gaussian curvature of the D-cone">
  <figcaption>Gaussian curvature of the D-cone.</figcaption>
</figure>
<figure>
  <img src="/assets/img/thin_shells/shapes.webp" alt="Deformed shapes of the D-cone and the cylinder" loading="lazy">
  <figcaption>The two cases.</figcaption>
</figure>
<figure>
  <img src="/assets/img/thin_shells/detailshell.svg" alt="Detail of the shell geometry" loading="lazy">
  <figcaption>Shell geometry.</figcaption>
</figure>
<figure>
  <img src="/assets/img/experimentcyl.png" alt="Cylinder experiment" loading="lazy">
  <figcaption>Comparison with a cylinder experiment.</figcaption>
</figure>
</div>

## What I did

- FEM models of both cases
- Calculation of curvature from the FEM results, with discrete methods (APSS) and FEM-based operators
- Post-processing that turns large result files into maps of curvature and energy density
