# Aguiar.dev Portfolio

A cozy lofi personal portfolio built with plain HTML, CSS, and JavaScript.

This project presents my learning journey across software development, cybersecurity, technical support, automation, and study notes. The visual direction combines a warm cafe atmosphere with a subtle retro-computer interface, creating a portfolio that feels personal, technical, and easy to navigate.

## Design

Minimal editorial layout: one column, large serif headlines, mono labels, a single accent color, and automatic light/dark theme (with a manual toggle). The page has a live local-time stamp and a bilingual EN/PT switch.

## Updating content

All content lives in one file: `portfolio-lofi/content.js`.
Add a project, job, certificate or note by copying an existing line and editing it. Texts use `{ en: "...", pt: "..." }`. No other file needs to change.

## Built with

Plain HTML, CSS and vanilla JavaScript. No framework, no build step. Fonts: Instrument Serif, Inter, JetBrains Mono.

## Project structure

```txt
portfolio-lofi/
|-- index.html      page shell
|-- content.js      all editable content (edit this)
|-- script.js       renders content, language, theme, form
|-- style.css       design
|-- Resume.pdf
`-- notes/          study note pages
```

## Author

**Joao Aguiar**

- GitHub: [TI0J0A0](https://github.com/TI0J0A0)
- LinkedIn: [joaopedroaguiar99](https://www.linkedin.com/in/joaopedroaguiar99/)
