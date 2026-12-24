# luisdecunto.github.io

My personal page: [luisdecunto.github.io](https://luisdecunto.github.io). Built with Jekyll on GitHub Pages, and three.js for the sheet that takes the shape of each project.

## Where things are

| Place | Content |
|---|---|
| `index.html` | start page: introduction, professional work, experience, education, skills, personal projects |
| `_projects/<name>.md` | one project: its entry on the start page and its own page |
| `assets/js/shapes.js` | the shapes of the sheet, one function each |
| `assets/js/sheet.js` | the scene, the change from shape to shape, and the two lists with their sliders |
| `_includes/show.html` | the markup of one list: professional or personal |
| `assets/js/theme.js` | light and dark mode |
| `assets/css/site.css` | layout, and the blue colours of the start page in light and dark mode |
| `assets/css/projects.css` | the colours, letters and details of each project page |
| `assets/data/` | vorticity from a BLOSS benchmark (OpenFOAM), the demo map of Grapheum, and the map of IndfødsRigtig |

## Add a project

Copy a file in `_projects/`. The front matter needs `title`, `short` (name in the list), `summary`, `group` (`professional` or `personal`), `order`, `period`, `tools`, `image` (for link previews), and for the sheet: `shape` (a name in `SHAPES` at the end of `shapes.js`), `control` (label of the slider) and `note` (what the sheet shows). Several projects can use the same shape. Without a block in `projects.css`, the page of the project is blue. The file name of the project is its name there (`data-project`).

## Run it locally

```
bundle install
bundle exec jekyll serve
```

three.js and the fonts are included with their licences, so the page loads nothing from other servers.
