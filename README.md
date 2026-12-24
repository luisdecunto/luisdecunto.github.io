# luisdecunto.github.io

My personal page: [luisdecunto.github.io](https://luisdecunto.github.io). Built with Jekyll on GitHub Pages, and three.js for the sheet that takes the shape of each project.

## Where things are

| Place | Content |
|---|---|
| `index.html` | the start page. Each `.place` has a position: `data-x`, `data-y`. Work lies to the left, own projects to the right, experience below, contact above |
| `_projects/<name>.md` | one project: its place on the start page and its own page |
| `assets/js/world.js` | moving through the space: swipe, pinch, wheel, keys, the map |
| `assets/js/page.js` | the page of a project: its parts side by side, pinch out to leave |
| `assets/js/sheet.js` | the 3D sheet between two shapes, its colours, and the slider |
| `assets/js/shapes.js` | the shapes of the sheet, one function each |
| `assets/js/theme.js` | light and dark mode |
| `assets/css/site.css` | layout, the blue colours, and the cut: the slit that opens under a hand |
| `assets/css/projects.css` | the colours and letters of each project |
| `assets/data/` | vorticity from a BLOSS benchmark (OpenFOAM), the demo map of Grapheum, and the map of IndfødsRigtig |

Without JavaScript the start page is a plain page, one place below the other. Without WebGL everything works, only the 3D is missing.

## Add a project

Copy a file in `_projects/`. The front matter needs `title`, `short` (name in the list), `summary`, `group` (`professional` or `personal`), `order` (1, 2, ... from the centre to the left; 10, 11, ... to the right), `period`, `tools`, `image` (for link previews), and for the sheet: `shape` (a name in `SHAPES` at the end of `shapes.js`), `control` (label of the slider) and `note` (what the sheet shows). Several projects can use the same shape. Without a block in `projects.css`, the page of the project is blue. The file name of the project is its name there (`data-project`).

## Run it locally

```
bundle install
bundle exec jekyll serve
```

three.js and the fonts are included with their licences, so the page loads nothing from other servers.
