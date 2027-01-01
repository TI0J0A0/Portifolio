// Converte o Markdown das notas em HTML. Aceita so o subconjunto descrito no README;
// qualquer outra sintaxe vira erro com o numero da linha, em vez de sair errada na pagina.

export class MarkdownError extends Error {
  constructor(line, reason) {
    super(reason);
    this.line = line;
  }
}

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ENTITIES[c]);

const fail = (line, reason) => {
  throw new MarkdownError(line, reason);
};

/* ---------- Inline: `codigo`, **negrito**, [link](url) ---------- */

const isSpace = (c) => c === undefined || /\s/.test(c);
const isWord = (c) => c !== undefined && /[\p{L}\p{N}_]/u.test(c);
const PUNCTUATION = /[!-/:-@[-`{-~]/;

function checkUrl(url, die) {
  if (!url) die("link without an address");
  if (/[\s<>"\\\p{Cc}]/u.test(url)) die(`link address "${url}" has a space, quote, backslash or other invalid character (link titles are not supported)`);
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url)?.[1].toLowerCase();
  const ok = scheme ? /^(https?:\/\/[^/]|mailto:.)/i.test(url) : !url.startsWith("//");
  if (!ok) die(`link address "${url}" is not allowed: use http(s), mailto, a relative path or #anchor`);
  if (/&(#\d+|#x[\da-f]+|[a-z][a-z\d]*);/i.test(url)) die(`link address "${url}" has an HTML entity; type & directly`);
  if (!scheme && /\.md([?#]|$)/i.test(url)) die(`link address "${url}" points to a .md file, which is not published; use the page name, like git-tips.html`);
}

// Devolve { html, text }. `anchors` recebe os links #ancora, para conferir no fim.
function inline(src, firstLine, anchors) {
  const lineAt = (pos) => firstLine + src.slice(0, pos).split("\n").length - 1;

  // Trecho `codigo` que comeca em i: onde termina e o que tem dentro.
  function codeSpan(i) {
    const ticks = /^`+/.exec(src.slice(i))[0];
    const start = i + ticks.length;
    for (const m of src.slice(start).matchAll(/`+/g)) {
      if (m[0].length !== ticks.length) continue;
      let code = src.slice(start, start + m.index).replace(/\n/g, " ");
      if (/^ .*\S.* $/.test(code)) code = code.slice(1, -1);
      return { code, next: start + m.index + ticks.length };
    }
    return fail(lineAt(i), `inline code opened with ${ticks} is not closed`);
  }

  // Posicao que fecha o parentese ou colchete aberto em i, ou -1.
  function closing(i, end, open, close, skipCode) {
    let depth = 0;
    for (let p = i; p < end; p++) {
      if (src[p] === "\\") p++;
      else if (skipCode && src[p] === "`") p = codeSpan(p).next - 1;
      else if (src[p] === open) depth++;
      else if (src[p] === close && --depth === 0) return p;
    }
    return -1;
  }

  function parse(i, end, inStrong, inLink) {
    let html = "";
    let text = "";
    const add = (s) => {
      html += escapeHtml(s);
      text += s;
    };

    while (i < end) {
      const c = src[i];
      const rest = src.slice(i, end);
      const die = (reason) => fail(lineAt(i), reason);

      if (c === "\\" && i + 1 < end && PUNCTUATION.test(src[i + 1])) {
        add(src[i + 1]);
        i += 2;
      } else if (c === "`") {
        const { code, next } = codeSpan(i);
        html += `<code>${escapeHtml(code)}</code>`;
        text += code;
        i = next;
      } else if (c === "*") {
        const stars = /^\*+/.exec(rest)[0];
        const before = isSpace(src[i - 1]);
        const after = isSpace(src[i + stars.length]);
        if (before && after) {
          add(stars);
          i += stars.length;
        } else if (stars.length !== 2) {
          die("only **bold** is supported; for a literal * write \\* or use `code`");
        } else if (inStrong) {
          if (before) die("remove the space before the closing **");
          return { html, text, next: i + 2 };
        } else {
          if (after) die("** without a matching opening **; for literal asterisks write \\*\\* or use `code`");
          const strong = parse(i + 2, end, true, inLink);
          if (!strong.next) die("**bold** is not closed");
          html += `<strong>${strong.html}</strong>`;
          text += strong.text;
          i = strong.next;
        }
      } else if (c === "!" && src[i + 1] === "[") {
        die("images are not supported");
      } else if (c === "[") {
        const close = closing(i, end, "[", "]", true);
        if (close > 0 && src[close + 1] === "[") die("[text][reference] links are not supported; use [text](url), or write \\[ for a literal [");
        if (close < 0 || src[close + 1] !== "(") {
          add(c);
          i++;
          continue;
        }
        if (inLink) die("a link cannot contain another link");
        const urlEnd = closing(close + 1, end, "(", ")", false);
        if (urlEnd < 0) die("link address is not closed with )");
        const url = src.slice(close + 2, urlEnd);
        checkUrl(url, die);
        const label = parse(i + 1, close, false, true);
        if (!label.text.trim()) die("link without text");
        if (url.startsWith("#")) anchors.push({ id: url.slice(1), line: lineAt(i) });
        html += `<a href="${escapeHtml(url)}">${label.html}</a>`;
        text += label.text;
        i = urlEnd + 1;
      } else {
        if (c === "<" && /^<(\/?[a-z][^<>]*>|[!?])/i.test(rest)) {
          die("raw HTML and <autolinks> are not supported; put it in `code` or write \\<");
        }
        if (c === "&" && /^&(#\d+|#x[\da-f]+|[a-z][a-z\d]*);/i.test(rest)) {
          die("HTML entities are not supported; type the character itself, use `code` or write \\&");
        }
        if (c === "~" && /^~~\S/.test(rest)) die("~~strikethrough~~ is not supported");
        if (c === "_" && !isWord(src[i - 1])) {
          const m = /^(_+)(?=\S)[^]*?\S\1/.exec(rest);
          if (m && !isWord(rest[m[0].length])) die("_italic_ and __bold__ are not supported; use **bold**, `code` or write \\_");
        }
        add(c);
        i++;
      }
    }
    return { html, text };
  }

  const { html, text } = parse(0, src.length, false, false);
  return { html, text: text.replace(/\s+/g, " ").trim() };
}

/* ---------- Blocos ---------- */

const ITEM = /^([-*+]|(\d{1,9})[.)])\s+(\S.*)$/;

// Sintaxe de bloco que o Markdown tem e as notas nao aceitam.
const UNSUPPORTED = [
  [/^\s/, "indented lines are not supported (nested lists, indented code, or a list item split in two lines)"],
  [/^~~~/, "~~~ blocks are not supported; use ```"],
  [/^>/, "quotes (>) are not supported"],
  [/^\||^:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/, "tables are not supported"],
  [/^([-*_])(\s*\1){2,}\s*$/, "horizontal rules and underlined titles are not supported; use ## for sections"],
  [/^(=+|-+)\s*$/, "underlined titles and empty list items are not supported"],
  [/^#{4,}(\s|$)/, "only #, ## and ### titles are supported"],
  [/^#+[^\s#]/, "add a space after # in titles, or write \\# for a literal #"],
  [/^#+\s*$/, "title without text"],
  [/^#+\s.*\s#+\s*$/, "remove the # at the end of the title"],
  [/^<\/?[a-z]/i, "raw HTML is not supported; put it in `code` or write \\<"],
  [/^\[[^\]]+\]:/, "link references and footnotes are not supported; use [text](url)"],
];

// Mesma regra do GitHub: "2. Clone it" => "2-clone-it"
const slugify = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, "").trim().replace(/\s/g, "-");

// Devolve { title, titleHtml, intro, introHtml, sectionsHtml }.
export function parseNote(source) {
  const lines = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  const anchors = [];
  let para = null;
  let list = null;

  const endPara = () => {
    if (para) blocks.push({ type: "p", line: para.line, ...inline(para.lines.join("\n"), para.line, anchors) });
    para = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const n = i + 1;

    if (!line.trim()) {
      endPara();
      if (list) list.open = false;
      continue;
    }

    const fence = /^(`{3,})([^`]*)$/.exec(line);
    if (fence) {
      endPara();
      list = null;
      const [, ticks, info] = fence;
      if (!/^[\w+#.-]*$/.test(info.trim())) fail(n, `after ${ticks} write only the language name`);
      const code = [];
      for (i++; ; i++) {
        if (i >= lines.length) fail(n, `code block opened with ${ticks} is not closed`);
        const inner = /^(`{3,})([^`]*)$/.exec(lines[i]);
        if (inner && inner[1].length >= ticks.length) {
          if (!inner[2].trim()) break;
          fail(i + 1, `new code block before closing the one from line ${n} (to show ${ticks} as text, open the outer block with more backticks)`);
        }
        code.push(lines[i]);
      }
      blocks.push({ type: "pre", line: n, html: escapeHtml(code.join("\n")) });
      continue;
    }

    const unsupported = UNSUPPORTED.find(([re]) => re.test(line));
    if (unsupported) fail(n, unsupported[1]);

    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      endPara();
      list = null;
      blocks.push({ type: `h${heading[1].length}`, line: n, ...inline(heading[2].trim(), n, anchors) });
      continue;
    }

    // No meio de um paragrafo, so "- " e "1. " comecam lista ("2005. " pode ser texto).
    const item = ITEM.exec(line);
    if (item && (!para || item[2] === undefined || Number(item[2]) === 1)) {
      endPara();
      const [, marker, number, content] = item;
      if (/^(#{1,6}\s|>|```|~~~|\||([-*+]|\d{1,9}[.)])(\s|$)|\[[ x]\]\s)/i.test(content)) {
        fail(n, "a list item can only have text (no nested list, task, title, quote or code block)");
      }
      const kind = marker.slice(-1);
      if (list?.kind !== kind) {
        list = { type: number === undefined ? "ul" : "ol", kind, line: n, start: Number(number ?? 1), items: [] };
        blocks.push(list);
      }
      list.open = true;
      list.items.push(inline(content.trim(), n, anchors).html);
      continue;
    }
    if (!para && /^([-*+]|\d{1,9}[.)])\s*$/.test(line)) fail(n, "empty list item");
    if (list?.open) fail(n, "keep each list item in one line and leave a blank line after the list");

    list = null;
    if (para && /( {2}|\\)$/.test(para.lines.at(-1))) {
      fail(n - 1, "line breaks (two spaces or \\ at the end of the line) are not supported");
    }
    para ??= { line: n, lines: [] };
    para.lines.push(line);
  }
  endPara();

  /* Estrutura: # titulo, um paragrafo, depois as secoes ## */
  const [title, intro, ...body] = blocks;
  if (title?.type !== "h1") fail(title?.line ?? 1, "the note must start with a # title");
  if (intro?.type !== "p") fail(intro?.line ?? title.line, "after the # title write one introduction paragraph");
  if (body[0]?.type !== "h2") fail(body[0]?.line ?? intro.line, "after the introduction start a ## section");
  const extra = body.find((b) => b.type === "h1");
  if (extra) fail(extra.line, "only one # title is allowed; use ## for sections");

  // So os titulos que recebem um link #ancora ganham id.
  const linked = new Set(anchors.map((a) => a.id));
  const ids = new Set(["main"]);
  for (const b of body) {
    if (b.type !== "h2" && b.type !== "h3") continue;
    const base = slugify(b.text);
    let id = base;
    for (let k = 1; ids.has(id); k++) id = `${base}-${k}`;
    ids.add(id);
    b.id = linked.has(id) ? ` id="${escapeHtml(id)}"` : "";
  }
  for (const a of anchors) if (!ids.has(a.id)) fail(a.line, `link #${a.id} does not match any title in this note`);

  const pad = "          ";
  const toHtml = (b) => {
    if (b.type === "pre") return `${pad}<pre><code>${b.html}</code></pre>`;
    if (b.items) {
      const start = b.start === 1 ? "" : ` start="${b.start}"`;
      return `${pad}<${b.type}${start}>\n${b.items.map((it) => `${pad}  <li>${it}</li>\n`).join("")}${pad}</${b.type}>`;
    }
    return `${pad}<${b.type}${b.id ?? ""}>${b.html}</${b.type}>`;
  };
  const sections = [];
  for (const b of body) {
    if (b.type === "h2") sections.push([]);
    sections.at(-1).push(toHtml(b));
  }

  return {
    title: title.text,
    titleHtml: title.html,
    intro: intro.text,
    introHtml: intro.html,
    sectionsHtml: sections.map((s) => `        <section>\n${s.join("\n")}\n        </section>`).join("\n\n"),
  };
}
