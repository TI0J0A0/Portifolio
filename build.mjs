// Gera dist/: copia portfolio-lofi/ e embute o conteudo em ingles no index.html.
// Uso: node build.mjs (sem dependencias)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, "portfolio-lofi");
const dist = path.join(root, "dist");
const LANG = "en";

const NOSCRIPT =
  "JavaScript is off. All content is shown in English; the language switch, theme switch and local clock need JavaScript.";

// Quantas vezes cada data-ui precisa aparecer no index.html (no minimo).
const UI_MARKERS = {
  skip: 1, projects: 2, experience: 2, education: 1, skills: 1, notes: 2, certificates: 1, contact: 2,
  now: 1, contactTitle: 1, contactText: 1, name: 1, message: 1, send: 1, footer: 1,
};
// Textos de ui que nao tem marcador proprio, mas o site usa.
const UI_EXTRA = ["resume", "email", "soon", "progress", "done", "sending", "ok", "error", "required", "badEmail", "theme"];

class BuildError extends Error {}
const fail = (message) => {
  throw new BuildError(message);
};

/* ---------- Conteudo ---------- */

function runInWindow(context, file) {
  try {
    vm.runInContext(fs.readFileSync(path.join(src, file), "utf8"), context, { filename: file });
  } catch (e) {
    fail(`could not run portfolio-lofi/${file}\n${e?.stack ?? e}`);
  }
}

// Pega o que apareceria como "undefined" na pagina.
function validate(C) {
  const errors = [];
  const isObject = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
  const isText = (v) => typeof v === "string" || typeof v === "number";
  const isBilingual = (v) => isText(v) || (isObject(v) && isText(v.en) && (v.pt == null || isText(v.pt)));
  const isItems = (v) => Array.isArray(v) && v.every(isText);
  const need = (ok, where, what) => ok || errors.push(`${where} ${what}`);

  if (!isObject(C)) fail("invalid content.js: window.CONTENT is missing or is not an object");
  for (const key of ["profile", "hero", "ui"]) need(isObject(C[key]), key, "must be an object");
  for (const key of ["name", "location", "timezone", "github", "linkedin", "resume", "formAction"]) {
    need(typeof C.profile?.[key] === "string" && C.profile[key].trim(), `profile.${key}`, "must be a non-empty text");
  }
  for (const key of ["title", "lead", "now"]) need(isBilingual(C.hero?.[key]), `hero.${key}`, "must be a text or { en, pt }");

  const lists = {
    projects: { plain: ["name", "tech"], bilingual: ["text"] },
    experience: { plain: ["role", "company"], bilingual: ["date", "text"] },
    education: { plain: ["school"], bilingual: ["date", "degree"] },
    skills: { plain: ["group"], bilingual: [] },
    notes: { plain: ["tag"], bilingual: ["title"] },
    certificates: { plain: ["name", "issuer"], bilingual: [] },
  };
  for (const [list, { plain, bilingual }] of Object.entries(lists)) {
    if (!Array.isArray(C[list])) {
      errors.push(`${list} must be a list`);
      continue;
    }
    Array.from(C[list]).forEach((item, i) => {
      const where = `${list}[${i}]`;
      if (!isObject(item)) return errors.push(`${where} must be an object`);
      for (const key of plain) need(isText(item[key]), `${where}.${key}`, "must be a text");
      for (const key of bilingual) need(isBilingual(item[key]), `${where}.${key}`, "must be a text or { en, pt }");
      if ("url" in item) {
        need(item.url === null || (typeof item.url === "string" && item.url.trim()), `${where}.url`, "must be a link or null");
      }
      if (list === "skills") {
        const v = item.items;
        const ok = isItems(v) || (isObject(v) && isItems(v.en) && (v.pt == null || isItems(v.pt)));
        need(ok, `${where}.items`, "must be a list of texts or { en: [...], pt: [...] }");
      }
    });
  }

  for (const lang of ["en", "pt"]) {
    for (const key of [...Object.keys(UI_MARKERS), ...UI_EXTRA]) {
      need(typeof C.ui?.[lang]?.[key] === "string", `ui.${lang}.${key}`, "must be a text");
    }
    need(isObject(C.ui?.[lang]?.skillGroups), `ui.${lang}.skillGroups`, "must be an object");
  }
  if (errors.length) fail(`invalid content.js:\n${errors.map((e) => `  - ${e}`).join("\n")}`);
}

/* ---------- HTML ---------- */

const escHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => escHtml(s).replace(/"/g, "&quot;");
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const count = (html, marker) => (html.match(new RegExp(`<[^<>]*\\s${escRe(marker)}(?=[\\s>])`, "g")) || []).length;

// Troca todas as ocorrencias; falha se o marcador sumiu ou esta num formato inesperado.
function replaceMarked(html, marker, pattern, replacer, min = 1) {
  const expected = count(html, marker);
  if (expected < min) fail(`marker ${marker} found ${expected} time(s) in portfolio-lofi/index.html, expected at least ${min}`);
  let done = 0;
  const out = html.replace(new RegExp(pattern, "g"), (...args) => {
    done++;
    return replacer(...args);
  });
  if (done !== expected) {
    fail(`marker ${marker} is in an unexpected place in portfolio-lofi/index.html (it must be on an element with no child elements)`);
  }
  return out;
}

const openTag = (marker) => `<([a-z][a-z0-9]*)\\b[^<>]*\\s${escRe(marker)}(?=[\\s>])[^<>]*>`;

const fill = (html, marker, inner, min) =>
  replaceMarked(html, marker, `(${openTag(marker)})[^<]*(</\\2>)`, (_, open, _tag, close) => open + inner + close, min);

function setAttr(tag, name, value) {
  const existing = new RegExp(`\\s${escRe(name)}(?:="[^"]*")?(?=[\\s>])`);
  const attr = value === null ? "" : value === "" ? ` ${name}` : ` ${name}="${escAttr(value)}"`;
  return existing.test(tag) ? tag.replace(existing, () => attr) : tag.replace(/>$/, () => `${attr}>`);
}

function prerender(html, page) {
  // O build nao preenche estes, mas o site quebra no navegador sem eles.
  if (!count(html, "data-clock")) fail("marker data-clock not found in portfolio-lofi/index.html");
  for (const file of ["content.js", "render.js", "script.js"]) {
    if (!html.includes(`<script src="${file}"></script>`)) fail(`<script src="${file}"></script> not found in portfolio-lofi/index.html`);
  }

  for (const [marker, attrs] of Object.entries(page.attrs)) {
    html = replaceMarked(html, marker, openTag(marker), (tag) =>
      Object.entries(attrs).reduce((out, [name, value]) => setAttr(out, name, value), tag)
    );
  }

  for (const [marker, value] of Object.entries(page.text)) {
    const key = /^data-ui="(.+)"$/.exec(marker)?.[1];
    const min = key ? UI_MARKERS[key] ?? 0 : 1;
    html = fill(html, marker, escHtml(value), min);
  }
  for (const [, marker] of html.matchAll(/\s(data-(?:ui|hero)="[^"]*")/g)) {
    if (!(marker in page.text)) fail(`marker ${marker} in portfolio-lofi/index.html has no text in content.js`);
  }

  for (const [marker, value] of Object.entries(page.html)) html = fill(html, marker, value);
  html = fill(html, "data-noscript", escHtml(NOSCRIPT));

  // Avisa o script.js de que este idioma ja esta pronto.
  if (!/<html\s[^<>]*>/.test(html)) fail("tag <html lang> not found in portfolio-lofi/index.html");
  return html.replace(/<html\s[^<>]*>/, (tag) => setAttr(setAttr(tag, "lang", page.htmlLang), "data-prerendered", LANG));
}

/* ---------- Build ---------- */

try {
  const context = vm.createContext({ window: {} });
  runInWindow(context, "content.js");
  runInWindow(context, "render.js");
  const { CONTENT, RENDER } = context.window;
  validate(CONTENT);

  // So apaga o dist/ anterior depois que tudo deu certo.
  const html = prerender(fs.readFileSync(path.join(src, "index.html"), "utf8"), RENDER(CONTENT, LANG));
  fs.rmSync(dist, { recursive: true, force: true, maxRetries: 3 });
  fs.cpSync(src, dist, { recursive: true });
  fs.writeFileSync(path.join(dist, "index.html"), html);
  console.log(`Built ${path.join(dist, "index.html")}`);
} catch (e) {
  console.error(`Build failed: ${e instanceof BuildError ? e.message : e?.stack ?? e}`);
  process.exitCode = 1;
}
