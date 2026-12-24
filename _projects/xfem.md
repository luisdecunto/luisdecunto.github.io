---
title: XFEM Hydraulic Fracturing
summary: A MATLAB code that solves the rock, the fluid in the crack and the growth of the crack together.
short: XFEM fracture
shape: crack
control: Crack length
note: "A plate that opens at a crack. Displacement and stress come from the exact solution near the tip."
group: professional
order: 5
period: 2017 – 2018
where: Instituto Tecnológico de Buenos Aires (ITBA)
tools: MATLAB, XFEM
image: /assets/img/xfem/xfem3.jpg
redirect_from: /projects/3_xfem_hydraulic_fracturing/
---
My final project as a mechanical engineer. In hydraulic fracturing, pressurized fluid opens a crack in rock. The extended finite element method (XFEM) lets the crack grow through the mesh without remeshing.

<figure>
  <video controls muted playsinline preload="metadata" src="/assets/img/xfem/xfem.mp4"></video>
  <figcaption>Growth of the crack.</figcaption>
</figure>

## What I did

- XFEM formulation with Heaviside and crack tip enrichment
- Coupling of the solid with Reynolds flow in the fracture
- Criteria for when and in which direction the crack grows
- Comparison with benchmark cases and results from the literature
- Study of the sensitivity to mesh and loading

<div class="pair">
<figure><img src="/assets/img/xfem/xfem1.jpg" alt="XFEM result" loading="lazy"></figure>
<figure><img src="/assets/img/xfem/xfem2.jpg" alt="XFEM result" loading="lazy"></figure>
<figure><img src="/assets/img/xfem/xfem4.jpg" alt="XFEM result" loading="lazy"></figure>
<figure><img src="/assets/img/xfem/xfem5.jpg" alt="XFEM result" loading="lazy"></figure>
</div>
