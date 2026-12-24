---
title: Grapheum
summary: Turns a bibliography into an interactive citation map, to see how papers connect and which ones are missing.
short: Grapheum
gist: maps which papers cite each other
shape: graph
control: Year
note: "The demo bibliography on graph neural networks: 224 papers and their citations. Older papers are lower."
group: personal
order: 11
period: 2026
tools: Python, TypeScript, React, OpenAlex, Cloudflare Workers
image: /assets/img/grapheum/map.webp
links:
  - label: Open grapheum.org
    url: https://grapheum.org
---
Grapheum started as a personal tool for my own reading. You open a BibTeX file or a CSL-JSON export, and the browser draws a map of papers that cite each other, share references or connect two topics. You can also start from a research question or from a researcher.

<figure>
  <img src="/assets/img/grapheum/map.webp" alt="Citation map of the demo bibliography, with papers grouped by topic">
  <figcaption>The included demo, a bibliography on graph neural networks.</figcaption>
</figure>

## How it works

- Two papers are similar if they share references, are cited by the same papers or cite each other.
- Topics are found from the citations and the vocabulary, without AI. Each group is named after phrases that are frequent in it and rare in the others.
- A Python pipeline adds recent papers that cite the library and older ones that the library has in common, with metadata from OpenAlex.
- A bibliography opened as a file is read in the browser. The app uses no analytics.

Codex and Claude assisted with the code.
