---
title: Planform
summary: Turns a picture of a floorplan into an editable 3D model of the home, in the browser.
short: Planform
gist: turns a floorplan into a 3D home
shape: home
control: Wall height
note: "From a flat plan to a home with walls, doors and windows. An invented home, drawn for this page."
group: personal
order: 12
period: 2026
tools: TypeScript, React, Three.js, Cloudflare Workers
image: /assets/img/planform/planform.webp
links:
  - label: Open Planform
    url: https://planform.pages.dev
  - label: Code on GitHub
    url: https://github.com/luisdecunto/floorplan3D-v2
---
Planform reads an ordinary floorplan image, proposes walls, doors, windows, stairs and balconies, and builds a 3D model with several floors. You can correct the proposal, place furniture and look at the result from all sides, on a computer or a phone.

<figure>
  <img src="/assets/img/planform/sample.webp" alt="A home in Planform, with walls cut at a third of their height and four doors">
  <figcaption>The sample home of the app, with the walls lowered.</figcaption>
</figure>

## How it works

- The analysis is geometry and topology rules, not a trained model. It straightens the plan, separates the floors, traces wall candidates and looks for door and window evidence in the gaps.
- It runs in the browser, so the image does not have to be uploaded.
- The project stores the structure of the building, not the 3D mesh. Every correction updates the model.
- Two people can edit the same home through a secret link, with a history of versions to go back to.

Claude assisted with the code.
