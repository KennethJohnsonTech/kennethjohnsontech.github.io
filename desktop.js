/* ken-os: the desktop on the home page.
   Every icon and button is a plain link first; this script turns them into
   windows, drag and a terminal. Without it the links still go to real pages. */
(() => {
  'use strict';

  /* ---------- pixel icons ---------- */
  const PALETTE = {
    k: '#1b1b1f', w: '#ffffff', l: '#d8d8d8', g: '#9a9aa2', G: '#5c5c66',
    y: '#f2c043', Y: '#c48a22', o: '#ffe38f', r: '#e0493a', b: '#2b54c9',
    B: '#9db8ff', s: '#132644', n: '#4fd37a', p: '#f6c9a8', c: '#7fdcff',
  };

  const ICONS = {
    folder: [
      '................',
      '................',
      '..kkkkk.........',
      '.kooooook.......',
      '.kooooooookkkkk.',
      '.koooooooooooook',
      '.kyyyyyyyyyyyyyk',
      '.kyyyyyyyyyyyyyk',
      '.kyyyyyyyyyyyyyk',
      '.kyyyyyyyyyyyyyk',
      '.kyyyyyyyyyyyyyk',
      '.kyyyyyyyyyyyyyk',
      '.kYYYYYYYYYYYYYk',
      '.kkkkkkkkkkkkkkk',
      '................',
      '................',
    ],
    doc: [
      '..kkkkkkkkk.....',
      '..kwwwwwwwkk....',
      '..kwrrrrwwkwk...',
      '..kwwwwwwwkkkk..',
      '..kwggggggggwk..',
      '..kwwwwwwwwwwk..',
      '..kwggggggggwk..',
      '..kwwwwwwwwwwk..',
      '..kwgggggggwwk..',
      '..kwwwwwwwwwwk..',
      '..kwggggggggwk..',
      '..kwwwwwwwwwwk..',
      '..kwgggggwwwwk..',
      '..kwwwwwwwwwwk..',
      '..kkkkkkkkkkkk..',
      '................',
    ],
    terminal: [
      '................',
      '.kkkkkkkkkkkkkk.',
      '.kllllllllllllk.',
      '.klsssssssssslk.',
      '.klsnsssssssslk.',
      '.klssnssssssslk.',
      '.klsnsnnssssslk.',
      '.klsssssssssslk.',
      '.klsssssssssslk.',
      '.kllllllllllllk.',
      '.kkkkkkkkkkkkkk.',
      '......kggk......',
      '....kkggggkk....',
      '...kllllllllk...',
      '...kkkkkkkkkk...',
      '................',
    ],
    bin: [
      '................',
      '......kkkk......',
      '..kkkkkkkkkkkk..',
      '..kllllllllllk..',
      '..kkkkkkkkkkkk..',
      '...klglglglgk...',
      '...klglglglgk...',
      '...klglnlglgk...',
      '...klgnnnglgk...',
      '...klglnlglgk...',
      '...klglglglgk...',
      '...klglglglgk...',
      '...klglglglgk...',
      '...kkkkkkkkkk...',
      '................',
      '................',
    ],
    mail: [
      '................',
      '................',
      '................',
      '.kkkkkkkkkkkkkk.',
      '.kBkwwwwwwwwkBk.',
      '.kwwkwwwwwwkwwk.',
      '.kwwwkwwwwkwwwk.',
      '.kwwwwkwwkwwwwk.',
      '.kwwwwwkkwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kkkkkkkkkkkkkk.',
      '................',
      '................',
      '................',
    ],
    house: [
      '................',
      '.......kk.......',
      '......krrk......',
      '.....krrrrk.....',
      '....krrrrrrk....',
      '...krrrrrrrrk...',
      '..krrrrrrrrrrk..',
      '..kkkkkkkkkkkk..',
      '...kwwwwwwwwk...',
      '...kwccwwkkwk...',
      '...kwccwwkkwk...',
      '...kwwwwwkkwk...',
      '...kwwwwwkkwk...',
      '...kkkkkkkkkk...',
      '................',
      '................',
    ],
    face: [
      '................',
      '.....kkkkkk.....',
      '...kkyyyyyykk...',
      '..kyyyyyyyyyyk..',
      '..kyyyyyyyyyyk..',
      '.kyyykyyyykyyyk.',
      '.kyyykyyyykyyyk.',
      '.kyyyyyyyyyyyyk.',
      '.kyyyyyyyyyyyyk.',
      '.kyykyyyyyykyyk.',
      '..kyykkkkkkyyk..',
      '..kyyyyyyyyyyk..',
      '...kkyyyyyykk...',
      '.....kkkkkk.....',
      '................',
      '................',
    ],
  };

  const iconCache = {};
  function pixelSvg(name) {
    if (iconCache[name]) return iconCache[name];
    const rows = ICONS[name];
    if (!rows) return '';
    let rects = '';
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        const color = PALETTE[row[x]];
        if (color) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`;
      }
    });
    iconCache[name] = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${rects}</svg>`;
    return iconCache[name];
  }

  document.querySelectorAll('[data-icon]').forEach((el) => {
    if (el.classList.contains('px-icon')) el.innerHTML = pixelSvg(el.dataset.icon);
  });

  /* ---------- window chrome ---------- */
  const CONTROL_SVG = {
    min: '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><rect x="1" y="6" width="6" height="2" fill="currentColor"/></svg>',
    max: '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path d="M0 0h8v8H0z M1 2v5h6V2z" fill="currentColor" fill-rule="evenodd"/></svg>',
    close: '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path d="M0 0h2v1h1v1h2V1h1V0h2v2H7v1H6v2h1v1h1v2H6V7H5V6H3v1H2v1H0V6h1V5h1V3H1V2H0z" fill="currentColor"/></svg>',
  };

  const desktop = document.getElementById('desktop');
  const tasks = document.querySelector('[data-tasks]');
  const mobile = window.matchMedia('(max-width: 719px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wins = new Map();
  let zTop = 10;
  let cascade = 0;

  document.querySelectorAll('.win').forEach((win) => {
    const id = win.dataset.win;
    const controls = win.querySelector('.win-controls');
    controls.innerHTML = `
      <button type="button" class="win-btn" data-act="min" aria-label="Minimize ${win.dataset.title}">${CONTROL_SVG.min}</button>
      <button type="button" class="win-btn" data-act="max" aria-label="Maximize ${win.dataset.title}">${CONTROL_SVG.max}</button>
      <button type="button" class="win-btn" data-act="close" aria-label="Close ${win.dataset.title}">${CONTROL_SVG.close}</button>`;

    const task = document.createElement('button');
    task.type = 'button';
    task.className = 'task-btn';
    task.innerHTML = `<span class="px-icon px-icon-sm">${pixelSvg(win.dataset.icon)}</span><span>${win.dataset.title}</span>`;
    task.hidden = true;
    task.addEventListener('click', () => {
      const state = wins.get(id);
      if (state.minimized || !win.classList.contains('is-active')) focusWin(id);
      else minimize(id);
    });
    tasks.appendChild(task);

    wins.set(id, { win, task, placed: false, minimized: false });

    controls.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-act]');
      if (!btn) return;
      if (btn.dataset.act === 'close') closeWin(id);
      if (btn.dataset.act === 'min') minimize(id);
      if (btn.dataset.act === 'max') win.classList.toggle('is-max');
    });

    win.addEventListener('pointerdown', () => focusWin(id));
    win.querySelector('.win-bar').addEventListener('dblclick', (event) => {
      if (!event.target.closest('.win-controls')) win.classList.toggle('is-max');
    });
    makeDraggable(win, win.querySelector('.win-bar'), { handleOnly: true });
  });

  function place(id) {
    const state = wins.get(id);
    if (state.placed || mobile.matches) return;
    const { win } = state;
    const area = desktop.getBoundingClientRect();
    const w = win.offsetWidth;
    const h = win.offsetHeight;
    let left;
    let top;
    if (id === 'hello') {
      left = (area.width - w) / 2;
      top = Math.max(24, area.height * 0.42 - h / 2);
    } else {
      left = (area.width - w) / 2 + 40 + cascade * 28;
      top = Math.max(16, area.height * 0.12) + cascade * 28;
      cascade = (cascade + 1) % 5;
    }
    win.style.left = `${clamp(left, 0, Math.max(0, area.width - w))}px`;
    win.style.top = `${clamp(top, 0, Math.max(0, area.height - h))}px`;
    state.placed = true;
  }

  function openWin(id) {
    const state = wins.get(id);
    if (!state) return;
    const { win, task } = state;
    const wasOpen = win.classList.contains('is-open');
    win.hidden = false;
    win.classList.add('is-open');
    state.minimized = false;
    task.hidden = false;
    place(id);
    if (!wasOpen && !reducedMotion.matches) {
      win.classList.remove('is-popping');
      void win.offsetWidth;
      win.classList.add('is-popping');
    }
    focusWin(id);
    if (id === 'terminal') setTimeout(() => termInput.focus({ preventScroll: true }), 0);
  }

  function focusWin(id) {
    const state = wins.get(id);
    if (!state) return;
    if (state.minimized) {
      state.minimized = false;
      state.win.hidden = false;
    }
    wins.forEach((s) => {
      s.win.classList.remove('is-active');
      s.task.classList.remove('is-active');
      s.task.setAttribute('aria-pressed', 'false');
    });
    zTop += 1;
    state.win.style.zIndex = zTop;
    state.win.classList.add('is-active');
    state.task.classList.add('is-active');
    state.task.setAttribute('aria-pressed', 'true');
  }

  function minimize(id) {
    const state = wins.get(id);
    state.minimized = true;
    state.win.hidden = true;
    state.win.classList.remove('is-active');
    state.task.classList.remove('is-active');
    state.task.setAttribute('aria-pressed', 'false');
  }

  function closeWin(id) {
    const state = wins.get(id);
    state.win.hidden = true;
    state.win.classList.remove('is-open', 'is-active', 'is-max');
    state.task.hidden = true;
    state.minimized = false;
  }

  /* ---------- drag ---------- */
  function clamp(n, min, max) {
    return Math.min(Math.max(n, min), max);
  }

  function makeDraggable(el, handle, { handleOnly = false, onTap } = {}) {
    handle.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || mobile.matches) return;
      if (handleOnly && event.target.closest('button')) return;
      if (el.classList.contains('is-max')) return;
      const area = desktop.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      const offX = event.clientX - box.left;
      const offY = event.clientY - box.top;
      const startX = event.clientX;
      const startY = event.clientY;
      let dragging = false;

      const move = (e) => {
        if (!dragging && Math.hypot(e.clientX - startX, e.clientY - startY) < 4) return;
        if (!dragging) {
          dragging = true;
          el.classList.add('is-dragging');
          handle.setPointerCapture?.(event.pointerId);
        }
        const left = clamp(e.clientX - area.left - offX, -box.width + 80, area.width - 60);
        const top = clamp(e.clientY - area.top - offY, 0, area.height - 30);
        el.style.left = `${left}px`;
        el.style.top = `${top}px`;
      };
      const up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        if (dragging) {
          el.classList.remove('is-dragging');
          el.dataset.justDragged = '1';
          setTimeout(() => delete el.dataset.justDragged, 0);
        } else if (onTap) {
          onTap();
        }
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    });
  }

  /* ---------- desktop icons ---------- */
  function activate(el) {
    if (el.dataset.open) openWin(el.dataset.open);
    else if (el.dataset.href) window.open(el.dataset.href, '_blank', 'noopener');
  }

  const icons = [...document.querySelectorAll('.desk-icon')];
  function selectIcon(icon) {
    icons.forEach((i) => i.classList.toggle('is-selected', i === icon));
  }

  icons.forEach((icon) => {
    makeDraggable(icon, icon);
    // One click, tap or Enter opens an icon, so people and browser agents that
    // never double-click still get in. The extra clicks of a double-click are
    // ignored, so an old habit doesn't open a link twice.
    icon.addEventListener('click', (event) => {
      event.preventDefault();
      if (icon.dataset.justDragged || event.detail > 1) return;
      selectIcon(icon);
      activate(icon);
    });
  });

  desktop.addEventListener('pointerdown', (event) => {
    if (event.target === desktop || event.target.classList.contains('desk-icons')) selectIcon(null);
  });

  // Buttons and menu items that open a window instead of navigating.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-open]:not(.desk-icon)');
    if (!link) return;
    event.preventDefault();
    openWin(link.dataset.open);
    closeStart();
  });

  /* ---------- work explorer ---------- */
  const address = document.querySelector('[data-address]');
  document.querySelectorAll('[data-project]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const key = link.dataset.project;
      document.querySelectorAll('[data-project]').forEach((l) => l.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'true');
      document.querySelectorAll('[data-pane]').forEach((pane) => {
        pane.hidden = pane.dataset.pane !== key;
      });
      address.textContent = `C:\\ken\\work\\${key}`;
    });
    link.addEventListener('dblclick', () => {
      window.location.href = link.getAttribute('href');
    });
  });

  /* ---------- start menu ---------- */
  const startBtn = document.querySelector('[data-start]');
  const startMenu = document.getElementById('start-menu');
  function closeStart() {
    startMenu.hidden = true;
    startBtn.setAttribute('aria-expanded', 'false');
    startBtn.classList.remove('is-active');
  }
  startBtn.addEventListener('click', () => {
    const open = startMenu.hidden;
    startMenu.hidden = !open;
    startBtn.setAttribute('aria-expanded', String(open));
    startBtn.classList.toggle('is-active', open);
    if (open) startMenu.querySelector('a').focus();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!startMenu.hidden && !event.target.closest('#start-menu, [data-start]')) closeStart();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !startMenu.hidden) {
      closeStart();
      startBtn.focus();
    }
  });

  /* ---------- clock ---------- */
  const clock = document.querySelector('[data-clock]');
  function tick() {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    clock.dateTime = now.toISOString();
  }
  tick();
  setInterval(tick, 15000);

  /* ---------- terminal ---------- */
  const termOut = document.querySelector('[data-term-out]');
  const termForm = document.querySelector('[data-term-form]');
  const termInput = document.getElementById('term-input');
  const history = [];
  let historyIndex = 0;

  const LINKS = {
    linkedin: 'https://www.linkedin.com/in/kennethdjohnson/',
    substack: 'https://itskenjohnson.substack.com/',
    github: 'https://github.com/KennethJohnsonTech',
    x: 'https://x.com/Kenbuildsthings',
    office: 'https://kenjohnsonproductmanager.lovable.app/',
    maillead: 'work/maillead.html',
    lazyleadz: 'work/lazyleadz.html',
    leadquest: 'work/leadquest.html',
    slack: 'work/slack-reimagined.html',
    newsletter: 'writing/how-to-almost-fully-automate-a-b2b-newsletter.html',
    'micro-saas': 'writing/i-bought-a-micro-saas.html',
  };

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const link = (label, href) => `<a href="${href}">${esc(label)}</a>`;

  const COMMANDS = {
    help: () => [
      'Commands:',
      '  <b>whoami</b>       who runs this machine',
      '  <b>about</b>        the longer version',
      '  <b>work</b>         selected projects',
      '  <b>writing</b>      essays and notes',
      '  <b>open</b> &lt;name&gt;  open a project, essay or link',
      '  <b>contact</b>      how to reach Ken',
      '  <b>links</b>        everywhere else',
      '  <b>clear</b>        tidy up',
      '  <b>exit</b>         close this window',
    ],
    whoami: () => ['Ken Johnson. Senior product manager who works like a one-person product studio.'],
    about: () => [
      'Built, grew and helped acquire GTM products.',
      'Built LeadQuest solo with AI coding agents.',
      'Before that: 0→1 launches, M&amp;A sourcing, leading engineering teams.',
      'Open to PM roles and select fractional + advisory work.',
    ],
    work: () => [
      `01  ${link('maillead', LINKS.maillead)}     bought the missing step in the funnel`,
      `02  ${link('lazyleadz', LINKS.lazyleadz)}    one Figma file → lead-data product`,
      `03  ${link('leadquest', LINKS.leadquest)}    PM through to production, solo`,
      `04  ${link('slack', LINKS.slack)}        Slack Reimagined, AI-native concept`,
      '<span class="term-dim">try: open lazyleadz</span>',
    ],
    writing: () => [
      `${link('newsletter', LINKS.newsletter)}   How to (almost) fully automate a B2B newsletter`,
      `${link('micro-saas', LINKS['micro-saas'])}   I bought a micro-SaaS instead of building it`,
      `${link('substack', LINKS.substack)}     more on Substack`,
    ],
    contact: () => [`LinkedIn is fastest: ${link('linkedin.com/in/kennethdjohnson', LINKS.linkedin)}`],
    links: () => ['linkedin', 'substack', 'github', 'x', 'office'].map((k) => `${k.padEnd(10, ' ')}${link(LINKS[k].replace('https://', ''), LINKS[k])}`),
    date: () => [new Date().toString()],
    ls: () => ['work/  writing/  about.txt  terminal.exe'],
    pwd: () => ['/home/ken'],
    echo: (args) => [esc(args.join(' '))],
    open: (args) => {
      const key = (args[0] || '').toLowerCase();
      if (!key) return ['usage: open &lt;name&gt;   (try: work)'];
      if (wins.has(key)) {
        openWin(key);
        return [`opening ${esc(key)}…`];
      }
      if (LINKS[key]) {
        const external = LINKS[key].startsWith('http');
        if (external) window.open(LINKS[key], '_blank', 'noopener');
        else setTimeout(() => { window.location.href = LINKS[key]; }, 250);
        return [`opening ${link(key, LINKS[key])}…`];
      }
      return [`open: ${esc(key)}: no such file. Try <b>work</b> or <b>links</b>.`];
    },
    sudo: (args) => (args.join(' ').toLowerCase().includes('hire')
      ? [`Permission granted. ${link('Message Ken on LinkedIn', LINKS.linkedin)}.`]
      : ['ken is not in the sudoers file. This incident will be reported.']),
    clear: () => {
      termOut.innerHTML = '';
      return [];
    },
    exit: () => {
      closeWin('terminal');
      return [];
    },
  };
  COMMANDS.cd = () => ['no need. Try <b>open work</b>.'];
  COMMANDS.cat = (args) => (args[0] === 'about.txt' ? COMMANDS.about() : [`cat: ${esc(args[0] || '')}: try <b>cat about.txt</b>`]);

  function print(lines, cls) {
    lines.forEach((html) => {
      const p = document.createElement('p');
      if (cls) p.className = cls;
      p.innerHTML = html;
      termOut.appendChild(p);
    });
    termOut.parentElement.scrollTop = termOut.parentElement.scrollHeight;
  }

  termForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const raw = termInput.value.trim();
    termInput.value = '';
    print([`<span class="term-prompt">ken@ken-os:~$</span> ${esc(raw)}`]);
    if (!raw) return;
    history.push(raw);
    historyIndex = history.length;
    const [cmd, ...args] = raw.split(/\s+/);
    const fn = COMMANDS[cmd.toLowerCase()];
    if (fn) print(fn(args));
    else print([`${esc(cmd)}: command not found. Type <b>help</b>.`]);
  });

  termInput.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' && historyIndex > 0) {
      historyIndex -= 1;
      termInput.value = history[historyIndex];
      event.preventDefault();
    } else if (event.key === 'ArrowDown') {
      historyIndex = Math.min(history.length, historyIndex + 1);
      termInput.value = history[historyIndex] || '';
      event.preventDefault();
    } else if (event.key === 'Tab') {
      const word = termInput.value.trim().toLowerCase();
      const match = Object.keys(COMMANDS).find((c) => word && c.startsWith(word));
      if (match) {
        termInput.value = `${match} `;
        event.preventDefault();
      }
    }
  });

  document.querySelector('[data-term]').addEventListener('click', (event) => {
    if (!event.target.closest('a') && !window.getSelection().toString()) termInput.focus();
  });

  /* ---------- WebMCP: tools for agents in the browser ---------- */
  // Browsers that support WebMCP let an AI agent call these instead of
  // clicking through windows. They only read what is already on the page.
  const SITE = 'https://kennethjohnsontech.github.io/';
  const textOf = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
  const abs = (href) => new URL(href, SITE).href;
  const reply = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });

  function caseStudies() {
    return [...document.querySelectorAll('.file-list a[data-project]')].map((a) => {
      const pane = document.querySelector(`[data-pane="${a.dataset.project}"]`);
      const heading = pane.querySelector('h2').cloneNode(true);
      heading.querySelector('small')?.remove();
      const label = a.cloneNode(true);
      label.querySelector('small')?.remove();
      const slug = a.getAttribute('href').replace(/^work\//, '').replace(/\.html$/, '');
      return {
        slug,
        name: textOf(label),
        headline: textOf(heading),
        tags: textOf(pane.querySelector('.tags')).split(' · '),
        summary: textOf(pane.querySelector('p:not(.tags):not(.stat)')),
        highlight: textOf(pane.querySelector('.stat')).replace(/^★\s*/, ''),
        url: abs(a.getAttribute('href')),
        markdown: abs(`work/${slug}.md`),
        live_site: [...pane.querySelectorAll('a')].map((l) => l.href).find((h) => !h.startsWith(SITE) && !h.includes(location.host)) || null,
      };
    });
  }

  const AGENT_TOOLS = [
    {
      name: 'list_case_studies',
      title: 'List case studies',
      description: "List Ken Johnson's case studies (MailLead, LazyLeadz, LeadQuest, Slack Reimagined) with headline results and links. Revenue figures are approximate 12-month totals from Ken's work records, not audited results.",
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      execute: async () => reply(caseStudies()),
    },
    {
      name: 'get_case_study',
      title: 'Read a case study',
      description: 'Get the full text of one of Ken Johnson\'s case studies as Markdown.',
      inputSchema: {
        type: 'object',
        properties: {
          slug: {
            type: 'string',
            enum: ['maillead', 'lazyleadz', 'leadquest', 'slack-reimagined'],
            description: 'Which case study to read.',
          },
        },
        required: ['slug'],
      },
      annotations: { readOnlyHint: true },
      execute: async ({ slug } = {}) => {
        const study = caseStudies().find((c) => c.slug === slug);
        if (!study) return reply({ error: `Unknown case study "${slug}". Use list_case_studies to see the options.` });
        // Same-origin path, so this also works on a preview or a future custom domain.
        const res = await fetch(`work/${study.slug}.md`);
        if (!res.ok) return reply({ error: `Could not load ${study.markdown} (${res.status}).`, url: study.url });
        return { content: [{ type: 'text', text: await res.text() }] };
      },
    },
    {
      name: 'list_writing',
      title: 'List writing',
      description: "List Ken Johnson's essays and Substack posts, newest first, with links.",
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      execute: async () => reply([...document.querySelectorAll('#writing .details li a')].map((a) => {
        const local = a.href.startsWith(SITE) || a.getAttribute('href').startsWith('writing/');
        return {
          title: textOf(a.querySelector('span:not(.px-icon)')),
          where: local ? 'Essay on this site' : 'Substack',
          url: abs(a.getAttribute('href')),
          markdown: local ? abs(a.getAttribute('href').replace(/\.html$/, '.md')) : null,
        };
      })),
    },
    {
      name: 'get_contact_info',
      title: 'How to contact Ken',
      description: 'Get how to reach Ken Johnson about product management roles or fractional and advisory work, plus his public profiles.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      execute: async () => reply({
        name: 'Ken Johnson',
        role: 'Senior product manager and product builder',
        open_to: 'Product management roles and select fractional and advisory work',
        best_way_to_reach: { channel: 'LinkedIn message', url: LINKS.linkedin },
        profiles: { linkedin: LINKS.linkedin, x: LINKS.x, github: LINKS.github, substack: LINKS.substack },
        full_text: abs('llms-full.txt'),
      }),
    },
  ];

  const modelContext = document.modelContext || navigator.modelContext;
  if (modelContext && typeof modelContext.registerTool === 'function') {
    AGENT_TOOLS.forEach((tool) => {
      try {
        Promise.resolve(modelContext.registerTool(tool)).catch(() => {});
      } catch (err) {
        // An older or different WebMCP build; the page works the same without it.
      }
    });
  }

  /* ---------- boot ---------- */
  document.body.classList.add('js');
  const hint = document.querySelector('#hello .hint');
  if (mobile.matches || window.matchMedia('(pointer: coarse)').matches) hint.textContent = 'Tap the icons to look around.';
  const start = wins.get('hello');
  start.task.hidden = false;
  place('hello');
  focusWin('hello');
  if (location.hash && wins.has(location.hash.slice(1))) openWin(location.hash.slice(1));

  mobile.addEventListener('change', () => {
    wins.forEach((s) => { s.placed = false; });
    wins.forEach((s, id) => { if (s.win.classList.contains('is-open')) place(id); });
  });
})();
