# Aguiar.dev Portfolio

A personal portfolio built with plain HTML, CSS, and JavaScript.

This project presents my learning journey across software development, cybersecurity, technical support, automation, and study notes.

## Design

Minimal editorial layout: one column, large serif headlines, mono labels, a single accent color, and a light theme by default with a dark mode toggle. The page has a live local-time stamp and a bilingual EN/PT switch.

## Updating content

All content lives in one file: `portfolio-lofi/content.js`.
Add a project, job, degree, certificate or note by copying an existing line and editing it. Texts use `{ en: "...", pt: "..." }`. No other file needs to change: the build turns it into HTML on every deploy.

## Built with

Plain HTML, CSS and vanilla JavaScript. No framework, no dependencies. Fonts: Instrument Serif, Inter, JetBrains Mono.

## Build

```sh
node build.mjs
```

The script uses only Node.js built-in modules, so there is nothing to install. It recreates `dist/` with a copy of `portfolio-lofi/` and writes the English content into `dist/index.html`, so the page is readable without JavaScript. Visitors who use Portuguese get the text swapped in the browser. The build stops with an error if `content.js` is invalid or if `index.html` loses one of its `data-*` markers.

Vercel runs this command and publishes `dist/` (see `vercel.json`). `dist/` is generated: do not edit or commit it.

## Run locally

To see the site as published, build it and serve `dist/` with any static server:

```sh
node build.mjs
npx serve dist
```

For quick edits you can also serve `portfolio-lofi/` directly, with no build. The browser then renders everything from `content.js`.

## Project structure

```txt
build.mjs           generates dist/ with the content in the HTML
vercel.json         deploy settings
portfolio-lofi/
|-- index.html      page shell with data-* markers
|-- content.js      all editable content (edit this)
|-- render.js       turns content into HTML (used by browser and build)
|-- script.js       applies content, language, theme, form
|-- style.css       design
|-- Resume.pdf    public copy, without phone or email
|-- og.png        link preview image
`-- notes/          study note pages
```

## Author

**Joao Aguiar**

- GitHub: [TI0J0A0](https://github.com/TI0J0A0)
- LinkedIn: [joaopedroaguiar99](https://www.linkedin.com/in/joaopedroaguiar99/)
