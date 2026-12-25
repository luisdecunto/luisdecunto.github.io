# luisdecunto.github.io

My personal page: [luisdecunto.github.io](https://luisdecunto.github.io). Built with Jekyll on GitHub Pages, and three.js for the sheet that takes the shape of each project.

## Where things are

| Place | Content |
|---|---|
| `index.html` | the start page. Side by side: work, Luis, personal; the lab lies above Luis, contact below. Work, personal and lab (`.hub`) list what they hold as pictures to tap (`data-up` says where a project belongs) |
| `_projects/<name>.md` | one project: its place on the start page and its own page |
| `assets/js/world.js` | moving around: a hand on the shape plays with it and never changes the page, a swipe beside it goes to the neighbour, a tap opens. M or pinching out opens the map (`#map` in `index.html`, a tree) |
| `assets/js/page.js` | the page of a project: its parts side by side, pull down or pinch out to leave |
| `assets/js/sheet.js` | the 3D sheet between two shapes, its colours, and the slider |
| `assets/js/shapes.js` | the shapes of the sheet, one function each |
| `assets/js/toys.js` | the things to touch. `HOME`: one of these lies on the first page, without instructions. `LAB`: all in the Lab, where it says which are calculated and which only follow simple rules |
| `assets/js/liquid.js` | solves a slender liquid thread (Eggers and Dupont, with a FENE-P polymer) for the drop and the thread. `node tools/check_liquid.mjs` compares it with theory, BLOSS and an experiment |
| `tools/cylinder.py` | calculates the pressed cylinder (Donnell shell around a core) and writes `assets/data/cylinder.png` |
| `assets/js/theme.js` | light and dark mode |
| `assets/css/site.css` | layout, the blue colours, and the cut: the slit that opens under a hand |
| `assets/css/projects.css` | the colours and letters of each project |
| `assets/css/skins.css` | the look of each project: its scene, how its words are set, its buttons |
| `assets/img/cards/` | the pictures of the projects and materials, light and dark: screenshots of their own scenes |
| `assets/data/` | vorticity from a BLOSS benchmark (OpenFOAM), the demo map of Grapheum, and the map of IndfødsRigtig |

Without JavaScript the start page is a plain page, one place below the other. Without WebGL everything works, only the 3D is missing.

## Add a project

Copy a file in `_projects/`. The front matter needs `title`, `short` (name on the start page), `line` (one short line, all the text the start page shows), `summary`, `group` (`professional` or `personal`), `order`, `period`, `tools`, `image` (for link previews), and for the sheet: `shape` (a name in `SHAPES` at the end of `shapes.js`; words inside the 3D scene are in `LABELS` above it), `control` (label of the slider) and `note` (what the sheet shows). It also needs two pictures of its scene, `assets/img/cards/<name>-light.webp` and `-dark.webp` (3:2). Several projects can use the same shape. Without a block in `projects.css`, the page of the project is blue. The file name of the project is its name there (`data-project`).

## Run it locally

```
bundle install
bundle exec jekyll serve
```

three.js and the fonts are included with their licences, so the page loads nothing from other servers.
