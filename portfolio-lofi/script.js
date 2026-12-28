// Renderiza a pagina a partir de content.js. Nao precisa editar este arquivo para atualizar conteudo.
(function () {
  const C = window.CONTENT;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const store = {
    get(k) {
      try { return localStorage.getItem(k); } catch (e) { return null; }
    },
    set(k, v) {
      try { localStorage.setItem(k, v); } catch (e) {}
    },
  };

  const saved = store.get("lang");
  let lang =
    saved === "en" || saved === "pt"
      ? saved
      : (navigator.language || "en").toLowerCase().startsWith("pt")
        ? "pt"
        : "en";

  // Texto { en, pt } ou string simples.
  const t = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v[lang] ?? v.en : v);
  const ui = () => C.ui[lang];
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

  function renderLinks() {
    const p = C.profile;
    const items = [
      [p.resume, ui().resume, true],
      [p.github, "GitHub", true],
      [p.linkedin, "LinkedIn", true],
      p.email ? ["mailto:" + p.email, ui().email, false] : null,
    ].filter(Boolean);
    $("[data-links]").innerHTML = items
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

  function renderLists() {
    const u = ui();

    $('[data-list="projects"]').innerHTML = C.projects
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

    $('[data-list="experience"]').innerHTML = C.experience
      .map((e) =>
        row({
          left: esc(t(e.date)),
          title: esc(e.role),
          text: `<em>${esc(e.company)}</em> — ${esc(t(e.text))}`,
          right: "",
        })
      )
      .join("");

    $('[data-list="education"]').innerHTML = C.education
      .map((e) =>
        row({
          left: esc(t(e.date)),
          title: esc(t(e.degree)),
          text: esc(e.school),
          right: "",
        })
      )
      .join("");

    $('[data-list="skills"]').innerHTML = C.skills
      .map((g) => `<div><dt>${esc(u.skillGroups[g.group] || g.group)}</dt><dd>${esc(t(g.items).join(", "))}</dd></div>`)
      .join("");

    $('[data-list="notes"]').innerHTML = C.notes
      .map((n) =>
        row({
          href: n.url,
          left: esc(n.tag),
          title: esc(t(n.title)),
          text: "",
          right: n.url ? arrow : `<span class="soon">${esc(u.soon)}</span>`,
        })
      )
      .join("");

    $('[data-list="certificates"]').innerHTML = C.certificates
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
  }

  function renderStatic() {
    const u = ui();
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    $$("[data-ui]").forEach((el) => {
      const v = u[el.dataset.ui];
      if (typeof v === "string") el.textContent = v;
    });
    $$("[data-hero]").forEach((el) => (el.textContent = t(C.hero[el.dataset.hero]) || ""));
    // *palavra* => destaque
    $("[data-hero-title]").innerHTML = esc(t(C.hero.title)).replace(/\*(.+?)\*/g, "<em>$1</em>");
    $("[data-badge]").hidden = !t(C.hero.badge);
    // Faixa animada com as skills (duplicada para o loop continuo).
    const words = C.skills.flatMap((g) => t(g.items));
    const half = words.map((w) => `<span>${esc(w)}</span><i>✦</i>`).join("");
    $("[data-marquee]").innerHTML = half + half;
    // Mantem a mesma velocidade quando a lista de skills cresce.
    $("[data-marquee]").style.animationDuration = `${words.length * 1.9}s`;
    $("[data-foot]").textContent = `© ${new Date().getFullYear()} ${C.profile.name}`;
    $("[data-theme-toggle]").setAttribute("aria-label", u.theme);
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  }

  function render() {
    renderStatic();
    renderLinks();
    renderLists();
  }

  // Idioma
  $$("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => {
      lang = b.dataset.lang;
      store.set("lang", lang);
      render();
      tick();
      fields.filter((el) => el.getAttribute("aria-invalid") === "true").forEach(check);
    })
  );

  // Tema: claro por padrao; escuro quando o usuario escolhe.
  $("[data-theme-toggle]").addEventListener("click", () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    store.set("theme", next);
  });

  // Relogio local
  const clock = $("[data-clock]");
  function tick() {
    try {
      const time = new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: C.profile.timezone,
      }).format(new Date());
      clock.textContent = `${C.profile.location} · ${time}`;
    } catch (e) {
      clock.textContent = C.profile.location;
    }
  }

  // Aba com linha: marca no menu a secao que esta na tela.
  const navLinks = $$(".topnav a");
  const targets = navLinks.map((a) => $(a.getAttribute("href")));
  function spy() {
    const mark = window.innerHeight * 0.35;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let current = -1;
    targets.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= mark) current = i;
    });
    if (atEnd) current = targets.length - 1;
    navLinks.forEach((a, i) => (i === current ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  }
  window.addEventListener("scroll", spy, { passive: true });
  window.addEventListener("resize", spy);

  // Formulario
  const form = $("[data-form]");
  form.action = C.profile.formAction;

  // Campo que avisa: mensagem embaixo do campo, no idioma da pagina.
  const fields = $$("input[required], textarea[required]", form);
  form.noValidate = true;
  function check(el) {
    const problem = !el.value.trim() ? "required" : !el.checkValidity() ? "badEmail" : "";
    el.setAttribute("aria-invalid", String(Boolean(problem)));
    $(`#err-${el.name}`).textContent = problem ? ui()[problem] : "";
    return !problem;
  }
  function clearChecks() {
    fields.forEach((el) => {
      el.removeAttribute("aria-invalid");
      $(`#err-${el.name}`).textContent = "";
    });
  }
  fields.forEach((el) => {
    // So reclama depois que a pessoa escreveu algo; corrigiu, o aviso some.
    el.addEventListener("blur", () => el.value && check(el));
    el.addEventListener("input", () => el.getAttribute("aria-invalid") === "true" && check(el));
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const u = ui();
    const status = $(".status", form);
    const btn = $('button[type="submit"]', form);
    status.textContent = "";
    status.className = "status";
    const invalid = fields.filter((el) => !check(el));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    btn.classList.add("is-loading");
    btn.disabled = true;
    btn.textContent = u.sending;
    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error("submit failed");
      status.textContent = u.ok;
      status.classList.add("is-ok");
      form.reset();
      clearChecks();
    } catch (e) {
      status.textContent = u.error;
      status.classList.add("is-error");
    } finally {
      btn.classList.remove("is-loading");
      btn.disabled = false;
      btn.textContent = ui().send;
    }
  });

  render();
  tick();
  spy();
  setInterval(tick, 30000);
})();
