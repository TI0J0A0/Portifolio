# Aguiar.dev Portfolio

A personal portfolio built with plain HTML, CSS, and JavaScript.

This project presents my learning journey across software development, cybersecurity, technical support, automation, and study notes.

## Design

Minimal editorial layout: one column, large serif headlines, mono labels, a single accent color, and a light theme by default with a dark mode toggle. The page has a live local-time stamp and a bilingual EN/PT switch.

## Updating content

All content lives in one file: `portfolio-lofi/content.js`.
Add a project, job, degree, certificate or note by copying an existing line and editing it. Texts use `{ en: "...", pt: "..." }`. Apart from the text of the notes (see below), no other file needs to change: the build turns it into HTML on every deploy.

### Adding a note

1. Write the note in two Markdown files: `portfolio-lofi/notes/<slug>.en.md` and `portfolio-lofi/notes/<slug>.pt.md`. The slug uses only lowercase letters, numbers and hyphens.
2. Add one line to `notes` in `content.js`: `{ tag: "Git", title: { en: "...", pt: "..." }, slug: "<slug>" }`. Use `slug: null` to show the note as "Soon".

The build creates `/notes/<slug>` (English) and `/pt/notes/<slug>` (Portuguese) from `notes/template.html`. Both files are required, and a `.md` file that is not listed in `content.js` stops the build.

Each file follows this structure:

````md
# Title

One introduction paragraph. It is also used as the page description.

## Section

### Subsection

A paragraph with `code`, **bold** and a [link](https://example.com).

- List item
- Another item

1. Numbered item

```bash
git status
```
````

- Links can use `http(s)`, `mailto:`, a path or `#anchor`. For site files use `/Resume.pdf`; for another note use `linux-basics.html`, which keeps the reader in the same language. Anchors point to a title in the same note, as on GitHub (`## My files` is `#my-files`).
- Keep each list item in one line.
- Use a backslash for a literal symbol, like `\*` or `\<`.
- Anything else (images, tables, raw HTML, quotes, italics, nested lists, line breaks) stops the build with the file, the line and the reason.

## Built with

Plain HTML, CSS and vanilla JavaScript. No framework, no dependencies. Fonts: Instrument Serif, Inter, JetBrains Mono.

## Build

```sh
node build.mjs
```

The script uses only Node.js built-in modules, so there is nothing to install. It recreates `dist/` with a copy of `portfolio-lofi/` and writes the English content into `dist/index.html`, so the page is readable without JavaScript. It also creates the note pages in both languages. Visitors who use Portuguese get the text swapped in the browser. The build stops with an error if `content.js` or a note is invalid, or if `index.html` loses one of its `data-*` markers. In that case the previous `dist/` is kept.

Vercel runs this command and publishes `dist/` (see `vercel.json`). `dist/` is generated: do not edit or commit it.

## Run locally

To see the site as published, build it and serve `dist/` with any static server:

```sh
node build.mjs
npx serve dist
```

For quick edits you can also serve `portfolio-lofi/` directly, with no build. The browser then renders everything from `content.js`. The note pages only exist after the build, so their links do not work in this mode.

## Project structure

```txt
build.mjs           generates dist/ with the content in the HTML
markdown.mjs        turns the notes' Markdown into HTML (used by build)
vercel.json         deploy settings
portfolio-lofi/
|-- index.html      page shell with data-* markers
|-- content.js      all editable content (edit this)
|-- render.js       turns content into HTML (used by browser and build)
|-- script.js       applies content, language, theme, form
|-- style.css       design
|-- Resume.pdf    public copy, without phone or email
|-- og.png        link preview image
`-- notes/
    |-- template.html   page shell shared by all notes
    `-- <slug>.en.md, <slug>.pt.md   note texts
```

## Author

**Joao Aguiar**

- GitHub: [TI0J0A0](https://github.com/TI0J0A0)
- LinkedIn: [joaopedroaguiar99](https://www.linkedin.com/in/joaopedroaguiar99/)
