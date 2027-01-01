/*
  ============================================================
  TODO O CONTEUDO DA PAGINA INICIAL FICA AQUI.
  Para atualizar o portfolio, edite apenas este arquivo.
  O texto das notas fica em notes/*.md (veja "notes" abaixo).

  - Textos em dois idiomas usam { en: "...", pt: "..." }
  - Para adicionar um item, copie uma linha e mude os valores
  - A ordem aqui e a ordem na pagina (primeiro = topo)
  ============================================================
*/
window.CONTENT = {
  profile: {
    name: "João Aguiar",
    location: "Kissimmee, FL",
    timezone: "America/New_York",
    // Deixe vazio ("") para esconder o link de email.
    email: "",
    github: "https://github.com/TI0J0A0",
    linkedin: "https://www.linkedin.com/in/joaopedroaguiar99/",
    resume: "Resume.pdf",
    formAction: "https://formspree.io/f/xnjrpyez",
  },

  hero: {
    // Selo verde no topo. Deixe "" para esconder.
    badge: { en: "Open to work", pt: "Disponível para oportunidades" },
    // Palavras entre *asteriscos* ficam destacadas em laranja.
    title: {
      en: "Developer student learning *cybersecurity* by building.",
      pt: "Estudante de desenvolvimento aprendendo *cybersecurity* na prática.",
    },
    lead: {
      en: "Projects, notes and labs across Java, Python, Linux and web security.",
      pt: "Projetos, notas e labs em Java, Python, Linux e web security.",
    },
    // Linha "agora": o que voce esta estudando/fazendo.
    now: {
      en: "Studying Java, Python, Web Security, Linux",
      pt: "Estudando Java, Python, Web Security, Linux",
    },
  },

  // url: null => sem link.
  projects: [
    {
      name: "Cybersecurity Labs",
      url: null,
      tech: "TryHackMe / HTB",
      text: {
        en: "Network security, log interpretation, incident response and introductory reverse engineering in controlled environments.",
        pt: "Segurança de redes, leitura de logs, resposta a incidentes e introdução à engenharia reversa em ambientes controlados.",
      },
    },
    {
      name: "Watchout",
      url: "https://github.com/TI0J0A0/Watchout",
      tech: "JavaScript",
      text: {
        en: "Practical browser-based functionality and frontend problem solving.",
        pt: "Funcionalidades práticas no navegador e resolução de problemas no frontend.",
      },
    },
    {
      name: "Tech Journal Discord Bot",
      url: "https://github.com/TI0J0A0/Tech-Journal-Discord-Bot",
      tech: "Java",
      text: {
        en: "Organizes technical notes and study entries through Discord.",
        pt: "Organiza notas técnicas e registros de estudo pelo Discord.",
      },
    },
    {
      name: "Convertify",
      url: "https://github.com/TI0J0A0/Convertify",
      tech: "JavaScript",
      text: {
        en: "Responsive converter for temperature, time, currency and data.",
        pt: "Conversor responsivo de temperatura, tempo, moeda e dados.",
      },
    },
    {
      name: "Flashcards",
      url: "https://github.com/TI0J0A0/Flashcards",
      tech: "Java / Spring Boot",
      text: {
        en: "Spaced repetition system to retain vocabulary and knowledge.",
        pt: "Sistema de repetição espaçada para reter vocabulário e conhecimento.",
      },
    },
    {
      name: "Stock Management",
      url: "https://github.com/TI0J0A0/stock-management",
      tech: "Java",
      text: {
        en: "Console stock system to practice syntax, arrays and control flow.",
        pt: "Sistema de estoque no console para praticar sintaxe, arrays e fluxo de controle.",
      },
    },
    {
      name: "Portfolio",
      url: "https://github.com/TI0J0A0/Portifolio",
      tech: "HTML / CSS / JS",
      text: {
        en: "This site. Static, bilingual, content-driven.",
        pt: "Este site. Estático, bilíngue, guiado por conteúdo.",
      },
    },
  ],

  experience: [
    {
      date: { en: "Mar 2026 – Present", pt: "Mar 2026 – Presente" },
      role: "Mobile Specialist Advisor",
      company: "Best Buy · Kissimmee, FL",
      text: {
        en: "Match customers with the right devices, protection, account setup and connectivity.",
        pt: "Conecto clientes aos dispositivos, proteção, contas e conectividade certos.",
      },
    },
    {
      date: { en: "Jun 2025 – Mar 2026", pt: "Jun 2025 – Mar 2026" },
      role: "Computing Sales Advisor",
      company: "Best Buy · Kissimmee, FL",
      text: {
        en: "Computers, software, setup and troubleshooting, explained for non-technical users.",
        pt: "Computadores, software, configuração e troubleshooting, explicados para quem não é técnico.",
      },
    },
    {
      date: { en: "Jan 2021 – Aug 2023", pt: "Jan 2021 – Ago 2023" },
      role: "IT Support",
      company: "D’Martins Group · Kissimmee, FL",
      text: {
        en: "Built and deployed a local help desk web app (Python, SQLite, JavaScript) with ticket tracking, alongside hardware, software and network support.",
        pt: "Criei e implantei um help desk web local (Python, SQLite, JavaScript) com controle de chamados, além do suporte a hardware, software e rede.",
      },
    },
  ],

  education: [
    {
      date: { en: "2024 – 2028 (expected)", pt: "2024 – 2028 (previsão)" },
      degree: { en: "Bachelor’s in Computer Engineering", pt: "Bacharelado em Engenharia da Computação" },
      school: "IBMR",
    },
  ],

  // Cada grupo: chave de rotulo (ver ui.skillGroups) + itens.
  skills: [
    { group: "dev", items: ["HTML", "CSS", "JavaScript", "Java", "Python", "Spring Boot", "SQLite", "REST APIs", "Git", "n8n", "Oracle Cloud"] },
    {
      group: "it",
      items: {
        en: ["Windows", "Hardware", "Troubleshooting", "Ticket management", "Backups", "Router configuration"],
        pt: ["Windows", "Hardware", "Troubleshooting", "Gestão de chamados", "Backups", "Configuração de roteadores"],
      },
    },
    { group: "sec", items: ["Linux", "Networking", "TCP/IP", "DNS", "DHCP", "IDS/IPS", "Web Security", "OWASP", "Blue Team", "Log analysis", "Incident response", "Homelab"] },
    { group: "lang", items: ["Portuguese", "English", "Spanish"] },
    {
      group: "soft",
      items: {
        en: ["Problem solving", "Technical communication", "Customer support", "Documentation"],
        pt: ["Resolução de problemas", "Comunicação técnica", "Atendimento", "Documentação"],
      },
    },
  ],

  // slug: nome dos arquivos da nota, sem idioma. Ex.: "git-tips" usa
  // notes/git-tips.en.md e notes/git-tips.pt.md (os dois sao obrigatorios).
  // So letras minusculas, numeros e hifen. slug: null => aparece como "em breve".
  notes: [
    {
      tag: "Git",
      title: { en: "Git commands I always forget", pt: "Comandos Git que sempre esqueço" },
      slug: "git-tips",
    },
    {
      tag: "Linux",
      title: { en: "Linux basics checklist", pt: "Checklist de Linux basics" },
      slug: "linux-basics",
    },
    {
      tag: "Security",
      title: { en: "Web security reminders", pt: "Lembretes de web security" },
      slug: null,
    },
  ],

  // status: "progress" | "done"
  certificates: [
    {
      name: "Google Cybersecurity Professional Certificate",
      issuer: "Google / Coursera",
      year: "",
      status: "progress",
      url: "https://www.coursera.org/professional-certificates/google-cybersecurity",
    },
    {
      name: "Oracle Cloud Infrastructure 2024 Foundations Associate",
      issuer: "Oracle",
      year: "2024",
      status: "done",
      url: "https://catalog-education.oracle.com/",
    },
    {
      name: "Foundations of Cybersecurity",
      issuer: "Google",
      year: "2026",
      status: "done",
      url: null,
    },
    {
      name: "Programming Foundations with JavaScript, HTML and CSS",
      issuer: "Duke University",
      year: "2026",
      status: "done",
      url: null,
    },
    {
      name: "Claude 101",
      issuer: "Anthropic",
      year: "2026",
      status: "done",
      url: null,
    },
    {
      name: "Cloud Computing / AWS Discovery Day",
      issuer: "Amazon Web Services",
      year: "2024",
      status: "done",
      url: "https://aws.amazon.com/training/awsacademy/",
    },
  ],

  // Textos da interface.
  ui: {
    en: {
      skip: "Skip to main content",
      resume: "Resume",
      email: "Email",
      projects: "Projects",
      experience: "Experience",
      education: "Education",
      skills: "Skills",
      notes: "Notes",
      certificates: "Certificates",
      contact: "Contact",
      now: "Now",
      soon: "Soon",
      progress: "In progress",
      done: "Completed",
      skillGroups: { dev: "Development", it: "IT Support", sec: "Security", lang: "Languages", soft: "Soft skills" },
      contactTitle: "Open to opportunities and collaborations.",
      contactText: "Development, automation, security studies and technical support.",
      name: "Name",
      message: "Message",
      send: "Send message",
      sending: "Sending…",
      ok: "Message sent. Thanks for reaching out.",
      error: "Something went wrong. Please try again.",
      required: "Fill in this field.",
      badEmail: "Enter a valid email, like name@site.com.",
      footer: "Built with HTML, CSS and JavaScript.",
      theme: "Toggle theme",
      // Paginas das notas.
      noteShelf: "Study Shelf",
      noteBack: "← Aguiar.",
      noteLang: "Language",
    },
    pt: {
      skip: "Pular para o conteúdo",
      resume: "Currículo",
      email: "Email",
      projects: "Projetos",
      experience: "Experiência",
      education: "Formação",
      skills: "Skills",
      notes: "Notas",
      certificates: "Certificados",
      contact: "Contato",
      now: "Agora",
      soon: "Em breve",
      progress: "Em andamento",
      done: "Concluído",
      skillGroups: { dev: "Desenvolvimento", it: "Suporte de TI", sec: "Segurança", lang: "Idiomas", soft: "Soft skills" },
      contactTitle: "Aberto a oportunidades e colaborações.",
      contactText: "Desenvolvimento, automação, estudos de segurança e suporte técnico.",
      name: "Nome",
      message: "Mensagem",
      send: "Enviar mensagem",
      sending: "Enviando…",
      ok: "Mensagem enviada. Obrigado pelo contato.",
      error: "Algo deu errado. Tente novamente.",
      required: "Preencha este campo.",
      badEmail: "Digite um email válido, como nome@site.com.",
      footer: "Feito com HTML, CSS e JavaScript.",
      theme: "Alternar tema",
      noteShelf: "Estante de estudos",
      noteBack: "← Aguiar.",
      noteLang: "Idioma",
    },
  },
};
