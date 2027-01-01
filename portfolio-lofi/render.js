// Transforma content.js + idioma em textos, HTML e atributos. Nao toca no DOM:
// o navegador (script.js) e o build (build.mjs) usam esta mesma funcao.
//
// Cada chave e um marcador do index.html, ex.: 'data-ui="skip"' ou "data-links".
window.RENDER = function (C, lang, year = new Date().getFullYear()) {
  const u = C.ui[lang];

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // Texto { en, pt } ou string simples.
  const t = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v[lang] ?? v.en : v);
  const arrow = '<span class="arrow" aria-hidden="true">↗</span>';

  // Cor da tag pela primeira tecnologia listada.
  const techColors = {
    java: "#e76f00",
    javascript: "#d4a514",
    typescript: "#3178c6",
    python: "#3776ab",
    html: "#e34c26",
  };
  const techPill = (tech) => {
    const key = String(tech).split("/")[0].trim().toLowerCase();
    const color = techColors[key] || "var(--accent)";
    return `<span class="pill" style="--c:${color}">${esc(tech)}</span>`;
  };

  function links() {
    const p = C.profile;
    const items = [
      [p.resume, u.resume, true],
      [p.github, "GitHub", true],
      [p.linkedin, "LinkedIn", true],
      p.email ? ["mailto:" + p.email, u.email, false] : null,
    ].filter(Boolean);
    return items
      .map(([href, label, ext]) => `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noreferrer"' : ""}>${esc(label)} ${arrow}</a>`)
      .join("");
  }

  const row = ({ href, left, title, text, right }) => {
    const inner = `
      <span class="r-left">${left}</span>
      <span class="r-main"><strong>${title}</strong>${text ? `<span class="r-text">${text}</span>` : ""}</span>
      <span class="r-right">${right}</span>`;
    return href
      ? `<li><a class="row" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noreferrer"' : ""}>${inner}</a></li>`
      : `<li><div class="row is-static">${inner}</div></li>`;
  };

  const projects = C.projects
    .map((p) =>
      row({
        href: p.url,
        left: techPill(p.tech),
        title: esc(p.name),
        text: esc(t(p.text)),
        right: p.url ? arrow : "",
      })
    )
    .join("");

  const experience = C.experience
    .map((e) =>
      row({
        left: esc(t(e.date)),
        title: esc(e.role),
        text: `<em>${esc(e.company)}</em> — ${esc(t(e.text))}`,
        right: "",
      })
    )
    .join("");

  const education = C.education
    .map((e) =>
      row({
        left: esc(t(e.date)),
        title: esc(t(e.degree)),
        text: esc(e.school),
        right: "",
      })
    )
    .join("");

  const skills = C.skills
    .map((g) => `<div><dt>${esc(u.skillGroups[g.group] || g.group)}</dt><dd>${esc(t(g.items).join(", "))}</dd></div>`)
    .join("");

  const notes = C.notes
    .map((n) =>
      row({
        href: n.slug ? window.RENDER.notePath(n.slug, lang) : null,
        left: esc(n.tag),
        title: esc(t(n.title)),
        text: "",
        right: n.slug ? arrow : `<span class="soon">${esc(u.soon)}</span>`,
      })
    )
    .join("");

  const certificates = C.certificates
    .map((c) =>
      row({
        href: c.url,
        left: esc(c.status === "progress" ? u.progress : [u.done, c.year].filter(Boolean).join(" · ")),
        title: esc(c.name),
        text: esc(c.issuer),
        right: c.url ? arrow : "",
      })
    )
    .join("");

  // Faixa animada com as skills (duplicada para o loop continuo).
  const words = C.skills.flatMap((g) => t(g.items));
  const half = words.map((w) => `<span>${esc(w)}</span><i>✦</i>`).join("");

  const text = {};
  for (const [key, value] of Object.entries(u)) {
    if (typeof value === "string") text[`data-ui="${key}"`] = value;
  }
  for (const key of ["badge", "lead", "now"]) text[`data-hero="${key}"`] = t(C.hero[key]) || "";
  text["data-foot"] = `© ${year} ${C.profile.name}`;

  return {
    htmlLang: lang === "pt" ? "pt-BR" : "en",
    text,
    html: {
      // *palavra* => destaque
      "data-hero-title": esc(t(C.hero.title)).replace(/\*(.+?)\*/g, "<em>$1</em>"),
      "data-links": links(),
      "data-marquee": half + half,
      'data-list="projects"': projects,
      'data-list="experience"': experience,
      'data-list="education"': education,
      'data-list="skills"': skills,
      'data-list="notes"': notes,
      'data-list="certificates"': certificates,
    },
    // null => atributo removido.
    attrs: {
      "data-badge": { hidden: t(C.hero.badge) ? null : "" },
      // Mantem a mesma velocidade quando a lista de skills cresce.
      "data-marquee": { style: `animation-duration: ${Number((words.length * 1.9).toFixed(1))}s;` },
      "data-theme-toggle": { "aria-label": u.theme },
      'data-lang="en"': { "aria-pressed": String(lang === "en") },
      'data-lang="pt"': { "aria-pressed": String(lang === "pt") },
      "data-form": { action: C.profile.formAction },
    },
  };
};

// Endereco da pagina de uma nota a partir da raiz do site. O build cria os arquivos nestes caminhos.
window.RENDER.notePath = (slug, lang) => `${lang === "en" ? "" : `${lang}/`}notes/${slug}.html`;
