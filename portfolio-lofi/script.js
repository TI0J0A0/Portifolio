// Aplica na pagina o que render.js gera a partir de content.js. Nao precisa editar este arquivo para atualizar conteudo.
(function () {
  const C = window.CONTENT;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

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

  const ui = () => C.ui[lang];

  function render() {
    const page = window.RENDER(C, lang);
    const each = (group, apply) =>
      Object.entries(group).forEach(([marker, value]) => $$(`[${marker}]`).forEach((el) => apply(el, value)));
    document.documentElement.lang = page.htmlLang;
    each(page.text, (el, value) => (el.textContent = value));
    each(page.html, (el, value) => (el.innerHTML = value));
    each(page.attrs, (el, attrs) =>
      Object.entries(attrs).forEach(([name, value]) => (value === null ? el.removeAttribute(name) : el.setAttribute(name, value)))
    );
  }

  // O build ja entrega o HTML em ingles: nesse caso so o ano precisa ser conferido.
  const prerendered = document.documentElement.dataset.prerendered;
  delete document.documentElement.dataset.prerendered;
  if (prerendered === lang) $("[data-foot]").textContent = window.RENDER(C, lang).text["data-foot"];
  else render();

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

  tick();
  spy();
  setInterval(tick, 30000);
})();
