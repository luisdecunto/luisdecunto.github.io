---
title: Thermoforming Surrogate Modeling
summary: A surrogate model built on FEM simulations, to predict springback and support mould design.
short: Thermoforming
shape: bend
control: Springback
note: "After forming, the panel opens again and leaves the mould (lines). Colour shows the curvature. A sketch, not a result of the project."
group: professional
order: 2
period: 2021 – 2025
where: Aarhus University, KurvedWind project
tools: ABAQUS, Python, Gaussian processes
image: /assets/img/kurvedwind/screenshot_curv_analysis.png
redirect_from: /projects/1_kurvedwind/
links:
  - label: Poster (PDF)
    url: /assets/pdf/DeCunto_poster_EMMC19.pdf
---
Foam core panels spring back after thermoforming, so the mould has to differ from the part. This project combined FEM simulations of the process with a parameterized mould geometry and a surrogate model, to explore process parameters without a new FEM run each time.

<figure>
  <img src="/assets/img/kurvedwind/screenshot_curv_analysis.png" alt="Tool that shows the curvature of a target surface and of the mould surface">
  <figcaption>The tool for curvature analysis of target and mould.</figcaption>
</figure>

## What I did

- FEM simulation of the thermoforming process
- Surface reconstruction, with constrained splines in the transition zones
- Curvature analysis and the user interface to look at it
- Development of the surrogate model for production use
- Technical reports

## Poster

<figure>
  <a href="/assets/pdf/DeCunto_poster_EMMC19.pdf"><img src="/assets/img/kurvedwind/poster_emmc19.webp" alt="Poster on thermoforming surrogate modeling, EMMC19" loading="lazy"></a>
  <figcaption>Poster for EMMC19.</figcaption>
</figure>
