(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, parent = document.body) => { const n = document.createElement(tag); n.className = cls; parent.append(n); return n; };

  // Fortschrittsbalken mit schwimmender Ente
  const bar = el('div', 'fx-bar'), duck = el('div', 'fx-duck');
  duck.textContent = '🦆';
  const progress = () => {
    const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    bar.style.transform = `scaleX(${p})`;
    duck.style.transform = `translateX(${p * (innerWidth - 24)}px)`;
  };
  addEventListener('scroll', progress, { passive: true }); progress();

  // Partikel: Klick-Funken, Mausspur, Entenregen
  const cv = el('canvas', 'fx-canvas'), ctx = cv.getContext('2d');
  let parts = [], running = false;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  addEventListener('resize', size); size();
  const loop = () => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter(p => p.life > 0 && p.y < cv.height + 40);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.life -= p.fade;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      if (p.t) { ctx.font = '28px serif'; ctx.fillText(p.t, p.x, p.y); }
      else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    running = parts.length > 0;
    if (running) requestAnimationFrame(loop);
  };
  const add = p => { if (calm || parts.length > 400) return; parts.push(p); if (!running) { running = true; requestAnimationFrame(loop); } };
  const colors = ['#F4B63A', '#E4572E', '#2F7A85', '#F6FAF8'];
  const burst = (x, y, n = 28) => { for (let i = 0; i < n; i++) { const a = Math.random() * 7, s = 2 + Math.random() * 6; add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .15, life: 1, fade: .02, r: 2 + Math.random() * 3, c: colors[i % 4] }); } };
  const rain = () => { for (let i = 0; i < 70; i++) add({ x: Math.random() * innerWidth, y: -Math.random() * innerHeight, vx: 0, vy: 2 + Math.random() * 3, g: .03, life: 5, fade: .01, t: '🦆' }); };
  addEventListener('pointerdown', e => { if (!e.target.closest('input,canvas,.fx-con')) burst(e.clientX, e.clientY, 18); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') add({ x: e.clientX, y: e.clientY, vx: Math.random() - .5, vy: .5, g: 0, life: .6, fade: .03, r: 3, c: '#F4B63A' }); });

  // 3D-Kippen + Lichtkegel auf Karten (auch nachträglich erzeugte)
  if (!calm) {
    let last;
    const reset = () => { if (last) { last.style.transform = ''; last.style.removeProperty('--mx'); last = null; } };
    addEventListener('pointermove', e => {
      const c = e.pointerType === 'mouse' && e.target.closest('main article');
      if (c !== last) reset();
      if (!c) return;
      last = c; c.classList.add('fx-card');
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      c.style.transform = `perspective(800px) rotateX(${(.5 - y / r.height) * 9}deg) rotateY(${(x / r.width - .5) * 9}deg) scale(1.025)`;
    });
  }

  // Überschriften werden beim Erscheinen „entschlüsselt“
  if (!calm) {
    const io = new IntersectionObserver(list => list.forEach(({ isIntersecting, target: h }) => {
      if (!isIntersecting) return;
      io.unobserve(h);
      const text = h.textContent; let i = 0;
      h.setAttribute('aria-label', text);
      const t = setInterval(() => {
        h.textContent = [...text].map((c, n) => n < i || c === ' ' ? c : 'ABCDEFXZ#%&01'[Math.random() * 13 | 0]).join('');
        if ((i += 1.5) > text.length) { clearInterval(t); h.textContent = text; }
      }, 30);
    }), { threshold: .6 });
    document.querySelectorAll('main h2.h2').forEach(h => { if (!h.children.length) io.observe(h); });
  }

  // F8-Konsole
  const open = el('button', 'fx-open'), con = el('div', 'fx-con');
  open.textContent = 'F8 Konsole'; con.hidden = true;
  const log = el('div', 'fx-log', con), chips = el('div', 'fx-chips', con), input = el('input', '', con);
  input.placeholder = 'Befehl, z. B. /goto scripts'; input.setAttribute('aria-label', 'Konsolenbefehl');
  const print = t => { log.textContent += t + '\n'; log.scrollTop = 1e6; };
  const ids = [...document.querySelectorAll('main section[id]')].map(s => s.id);
  const jump = id => document.getElementById(id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  let tour;
  const stop = () => { clearInterval(tour); tour = null; };
  ['wheel', 'touchstart'].forEach(ev => addEventListener(ev, stop, { passive: true }));
  const cmds = {
    help: () => print('/goto <bereich>  /tour  /enten  /blaulicht  /disco  /clear\nBereiche: ' + ids.join(', ')),
    goto: a => ids.includes(a) ? jump(a) : print('Unbekannter Bereich. /help zeigt alle.'),
    tour: () => { stop(); let i = 0; con.hidden = true; const step = () => i < ids.length ? jump(ids[i++]) : stop(); step(); tour = setInterval(step, 3500); },
    enten: () => { rain(); print('Entenregen!'); },
    blaulicht: () => print('Blaulicht ' + (document.documentElement.classList.toggle('fx-blaulicht') ? 'an' : 'aus')),
    disco: () => print('Disco ' + (document.documentElement.classList.toggle('fx-disco') ? 'an' : 'aus')),
    clear: () => { log.textContent = ''; }
  };
  const run = line => {
    const [name, arg] = line.trim().replace(/^\//, '').toLowerCase().split(/\s+/);
    if (!name) return;
    print('> /' + name + (arg ? ' ' + arg : ''));
    Object.hasOwn(cmds, name) ? cmds[name](arg) : print('Unbekannter Befehl. Tipp: /help');
  };
  ['help', 'tour', 'enten', 'blaulicht', 'disco'].forEach(n => { const b = el('button', '', chips); b.textContent = '/' + n; b.onclick = () => run(n); });
  const toggle = () => { con.hidden = !con.hidden; if (!con.hidden && matchMedia('(pointer: fine)').matches) input.focus(); };
  open.onclick = toggle;
  input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { run(input.value); input.value = ''; } if (e.key === 'Escape') con.hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'F8' || ((e.ctrlKey || e.metaKey) && e.key === 'k')) { e.preventDefault(); toggle(); } if (e.key === 'Escape') { con.hidden = true; stop(); } });
  print('ProfessorEnte Konsole bereit. /help');
})();
