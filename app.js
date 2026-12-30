(function () {
  const P = window.PROJECTS;
  const app = document.getElementById('app');
  const LINKS = {
    email: 'trinidadpachecoc@gmail.com',
    linkedin: 'https://www.linkedin.com/in/maria-trinidad-pacheco-cepeda-a22b9a36a/',
    cv: 'cv/Trinidad_Pacheco_CV.pdf'
  };
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // [[href|text]] -> link ; "Algo: resto" after a bullet -> bold lead
  function rich(t) {
    let s = esc(t);
    s = s.replace(/\[\[([^|\]]+)\|([^\]]*)\]\]/g, (_, h, x) => `<a href="${h}" target="_blank" rel="noopener">${x}</a>`);
    return s;
  }

  /* ---------- HOME ---------- */
  function home() {
    const reel = [];
    const PICKS = window.WHEEL || {};
    P.forEach((p, pi) => (PICKS[p.slug] || [p.cover]).forEach(src => reel.push({ p, pi, src })));
    // intercalar proyectos para que la rueda se vea variada
    const byP = P.map((_, pi) => reel.filter(r => r.pi === pi));
    const mixed = []; for (let k = 0; byP.some(l => l[k]); k++) byP.forEach(l => l[k] && mixed.push(l[k]));
    app.innerHTML = `
    <section class="hero">
      <div class="stage" id="stage">
        <div class="folder" id="folder" title="Haz clic para barajar">
          <div class="folder-back"></div>
          <div class="folder-front"><svg class="cursor" viewBox="0 0 24 24"><path d="M4 2l15 10-7 1.5L8.5 21z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg></div>
          <span class="folder-label">portafolio · marketing y diseño 2026</span>
        </div>
        ${mixed.map(r => `
          <a class="card" href="#/p/${r.p.slug}" data-p="${r.pi}" data-title="${esc(r.p.title)}">
            <img src="${r.src}" alt="${esc(r.p.title)}" draggable="false">
          </a>`).join('')}
        <div class="card-tip" id="tip"></div>
      </div>
      <h1 class="mega"><span>Marketing</span><span>&amp; Diseño</span></h1>
      <a href="#/trabajo" class="pill scroll-hint">Ver proyectos ↓</a>
    </section>

    <section class="work" id="trabajo">
      <div class="sec-head"><h2>Trabajo</h2><span>${P.length} proyectos</span></div>
      <div class="grid">
        ${P.map((p, i) => `
        <a class="tile ${i < 2 ? 'big' : ''} reveal" href="#/p/${p.slug}">
          <div class="tile-img">
            <img src="${p.cover}" alt="${esc(p.title)}" loading="lazy">
            <img class="alt" src="${p.hover}" alt="" loading="lazy">
          </div>
          <div class="tile-meta">
            <span class="num">${String(i + 1).padStart(2, '0')}</span>
            <h3>${esc(p.title)}</h3>
            <span class="year">${p.year}</span>
          </div>
          <p class="tile-desc">${esc(p.desc)}</p>
          <span class="tag">${esc(p.tag)}</span>
        </a>`).join('')}
      </div>
    </section>

    <section class="about" id="sobre-mi">
      <div class="sec-head"><h2>Sobre mí</h2></div>
      <p class="statement reveal">Diseño desde las personas: <em>cómo entienden, sienten y eligen.</em></p>
      <div class="about-grid">
        <div class="cv-card reveal">
          <a class="cv-thumb" href="${LINKS.cv}" target="_blank" rel="noopener" aria-label="Ver currículum en PDF">
            <img src="cv/cv-preview.jpg" alt="Currículum de Trinidad Pacheco" loading="lazy">
            <span class="cv-badge">PDF</span>
          </a>
          <div class="cv-actions">
            <span class="cv-label">Currículum 2027 · 1 página</span>
            <div class="cv-btns">
              <a class="btn" href="${LINKS.cv}" target="_blank" rel="noopener">Ver CV ↗</a>
              <a class="btn btn-line" href="${LINKS.cv}" download="Trinidad_Pacheco_CV.pdf">Descargar PDF ↓</a>
            </div>
          </div>
        </div>
        <div class="about-text">
          <div class="about-cols reveal">
            <p>Soy diseñadora de la Pontificia Universidad Católica de Chile. Para mí, diseñar es comunicar con empatía y una mirada integral: acompaño cada proyecto de principio a fin, desde la investigación y la comprensión de las personas hasta la creación, el desarrollo, la producción y el detalle.</p>
            <p>Hoy lo aplico donde se cruzan el marketing y el diseño. En Empresas Tecnomat llevo el área completa: campañas en Meta Ads y Google Ads, contenido, sala de ventas, marca, catálogo, fichas técnicas y ferias como Edifica 2026. Uso IA para trabajar de forma sistemática: fotos de producto en todas sus variantes, reels animados y reportes semanales.</p>
          </div>
          <ul class="tools reveal">
            ${['Illustrator', 'Photoshop', 'InDesign', 'Figma', 'CapCut', 'Meta Ads', 'Google Ads', 'GA4', 'Claude', 'ChatGPT', 'Gemini'].map(t => `<li>${t}</li>`).join('')}
          </ul>
        </div>
      </div>
    </section>

    <section class="contact" id="contacto">
      <p class="contact-kicker">¿Conversamos?</p>
      <a class="contact-mail" href="mailto:${LINKS.email}">${LINKS.email}</a>
      <div class="contact-links">
        <a class="pill" href="${LINKS.cv}" target="_blank" rel="noopener">Currículum ↗</a>
        <a class="pill" href="${LINKS.linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>
      </div>
      <footer class="foot"><span>© 2026 Trinidad Pacheco</span><span>Santiago, Chile</span></footer>
    </section>`;
    setupFan();
    reveal();
  }

  /* ---------- RUEDA (las piezas salen de la carpeta y giran) ---------- */
  let fanCleanup = null;
  function setupFan() {
    const stage = document.getElementById('stage');
    const folder = document.getElementById('folder');
    const tip = document.getElementById('tip');
    const cards = [...stage.querySelectorAll('.card')];
    const links = [...document.querySelectorAll('#index a')];
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let G = {};
    function measure() {
      const w = stage.clientWidth, h = stage.clientHeight, mobile = w < 700;
      const cw = mobile ? Math.min(100, w * 0.25) : Math.min(170, w * 0.115, h * 0.2);
      const ch = cw * 1.25;
      stage.style.setProperty('--cw', cw + 'px'); stage.style.setProperty('--ch', ch + 'px');
      const fr = folder.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      G = {
        w, h, cw, ch, mobile,
        fx: fr.left - sr.left + fr.width * 0.5, fy: fr.top - sr.top + fr.height * 0.55,
        C: mobile ? { x: w * 0.5, y: h * 0.82 } : { x: w * 0.56, y: h * 1.38 },
        R: mobile ? h * 0.36 : h * 0.98,
        a0: mobile ? -40 : -27,           // donde salen (junto a la carpeta)
        a1: mobile ? 52 : 64,             // donde se apagan
        step: mobile ? 13 : 10.5
      };
    }
    measure();
    let seek = null, offset = 0, speed = reduce ? 0 : 70, target = reduce ? 0 : 3.2, hoverP = -1, dragging = false, lastX = 0, vel = 0;
    const ease = t => t * t * (3 - 2 * t);
    function frame(dt) {
      if (seek !== null && !dragging) offset += (seek - offset) * Math.min(1, dt * 5);
      else if (!dragging) offset += speed * dt;
      speed += ((hoverP >= 0 || dragging ? 0 : target) - speed) * Math.min(1, dt * 1.6);
      const { C, R, a0, a1, cw, ch, fx, fy, step } = G;
      const loop = Math.max(cards.length * step, a1 - a0 + 40);
      cards.forEach((c, i) => {
        let a = a0 + ((((i * step + offset) % loop) + loop) % loop) - 10;
        const r = a * Math.PI / 180;
        let x = C.x + R * Math.sin(r) - cw / 2, y = C.y - R * Math.cos(r) - ch / 2, rot = a * (G.mobile ? 0.75 : 1.1), s = 1, o = 1, gray = 0;
        // salida desde la carpeta
        const pin = (a - (a0 - 10)) / (G.mobile ? 18 : 14);
        if (pin < 1) {
          const k = ease(Math.max(0, pin));
          x = fx - cw / 2 + (x - (fx - cw / 2)) * k; y = fy - ch / 2 + (y - (fy - ch / 2)) * k;
          rot = -8 + (rot + 8) * k; s = 0.5 + 0.5 * k; o = Math.min(1, Math.max(0, pin - 0.25) * 3);
        }
        // al final se vuelven grises y se apagan
        const pout = (a - (a1 - 24)) / 24;
        if (pout > 0) { gray = Math.min(1, pout * 1.4); o = Math.max(0, 1 - Math.max(0, pout - 0.55) / 0.45); }
        const pi = +c.dataset.p, hl = hoverP >= 0 && pi === hoverP, dim = hoverP >= 0 && pi !== hoverP;
        // resaltado suave (sin saltos): crece en su lugar, sin subir, para no escaparse del mouse
        const k = Math.min(1, dt * 12);
        c._h = (c._h || 0) + ((hl ? 1 : 0) - (c._h || 0)) * k;
        c._d = (c._d || 0) + ((dim ? 1 : 0) - (c._d || 0)) * k;
        s *= 1 + 0.06 * c._h;
        c.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg) scale(${s})`;
        c.style.opacity = o * (1 - 0.65 * c._d);
        c.style.setProperty('--gray', gray * (1 - c._h));
        c.style.zIndex = hl ? 400 : Math.round(300 - a);
        c.style.pointerEvents = o > 0.5 ? '' : 'none';
      });
    }
    let last = performance.now(), raf;
    const tick = now => { frame(Math.min(0.05, (now - last) / 1000)); last = now; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);

    // pasar por una pieza o por la lista: se detiene y resalta el proyecto
    let leaveT = null;
    const setHover = (pi, title) => {
      // al salir, espera un instante: si entra a otra pieza no se apaga todo entre medio
      clearTimeout(leaveT);
      if (pi < 0 && hoverP >= 0) { leaveT = setTimeout(() => applyHover(-1), 90); return; }
      applyHover(pi, title);
    };
    const applyHover = (pi, title) => {
      hoverP = pi;
      links.forEach(l => l.classList.toggle('on', +l.dataset.p === pi));
      if (pi < 0) tip.classList.remove('on'); else if (title) { tip.textContent = title; tip.classList.add('on'); }
    };
    cards.forEach(c => {
      c.addEventListener('mouseenter', () => !dragging && setHover(+c.dataset.p, c.dataset.title));
      c.addEventListener('mouseleave', () => setHover(-1));
      c.addEventListener('mousemove', e => {
        const sr = stage.getBoundingClientRect();
        tip.style.transform = `translate(${e.clientX - sr.left + 14}px, ${e.clientY - sr.top + 14}px)`;
      });
    });
    const bring = pi => {
      const { a0, a1, step } = G, loop = Math.max(cards.length * step, a1 - a0 + 40), m = (a0 + a1) / 2 - a0 + 10;
      let best = null;
      cards.forEach((c, i) => {
        if (+c.dataset.p !== pi) return;
        const v = (((i * step + offset) % loop) + loop) % loop;
        let d = m - v; d = ((d + loop / 2) % loop + loop) % loop - loop / 2;
        if (best === null || Math.abs(d) < Math.abs(best)) best = d;
      });
      if (best !== null) seek = offset + best;
    };
    links.forEach(l => {
      l.addEventListener('mouseenter', () => { setHover(+l.dataset.p); bring(+l.dataset.p); });
      l.addEventListener('mouseleave', () => { setHover(-1); seek = null; speed = 0; });
    });
    // arrastrar para girar (mouse y dedo)
    let moved = 0, down = false, pid = null;
    stage.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.target.closest('.folder')) return;
      // todavía no es arrastre: si no se mueve, el clic abre el proyecto
      down = true; dragging = false; moved = 0; lastX = e.clientX; vel = 0; pid = e.pointerId;
    });
    stage.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      if (!dragging && moved > 6) {
        dragging = true; setHover(-1); seek = null;
        try { stage.setPointerCapture(pid); } catch (_) {}
        stage.classList.add('dragging');
      }
      // el abanico sigue al dedo: grados por píxel según el radio del arco
      if (dragging) { const k = 180 / (Math.PI * G.R); offset += dx * k; vel = dx * k * 60; }
    });
    const end = () => {
      down = false; if (!dragging) return;
      dragging = false; stage.classList.remove('dragging'); speed = Math.max(-120, Math.min(120, vel));
    };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    // dedo (iPhone/Android): eventos touch directos, el abanico sigue al dedo
    let tx = 0, ty = 0, tlast = 0, axis = null;
    stage.addEventListener('touchstart', e => {
      if (e.touches.length !== 1 || e.target.closest('.folder')) return;
      const t = e.touches[0]; tx = lastX = t.clientX; ty = t.clientY; tlast = performance.now();
      down = true; dragging = false; moved = 0; vel = 0; axis = null;
    }, { passive: true });
    stage.addEventListener('touchmove', e => {
      if (!down) return;
      const t = e.touches[0];
      if (!axis) {
        const ax = Math.abs(t.clientX - tx), ay = Math.abs(t.clientY - ty);
        if (ax < 6 && ay < 6) return;
        axis = ax > ay ? 'x' : 'y';
        if (axis === 'y') { down = false; return; }   // deja hacer scroll vertical
        dragging = true; setHover(-1); seek = null; stage.classList.add('dragging');
      }
      e.preventDefault();
      const now = performance.now(), dx = t.clientX - lastX; lastX = t.clientX; moved += Math.abs(dx);
      const k = 180 / (Math.PI * G.R), dt = Math.max(8, now - tlast) / 1000; tlast = now;
      offset += dx * k; vel = vel * 0.6 + (dx * k / dt) * 0.4;
    }, { passive: false });
    stage.addEventListener('touchend', end); stage.addEventListener('touchcancel', end);
    stage.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    // clic en una foto: baja a ese proyecto en la grilla y lo destaca
    cards.forEach(c => c.addEventListener('click', e => {
      e.preventDefault();
      const tile = app.querySelector(`.tile[href="${c.getAttribute('href')}"]`);
      if (!tile) return;
      app.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
      window.scrollTo({ top: tile.getBoundingClientRect().top + scrollY - 90, behavior: 'smooth' });
      tile.classList.remove('flash'); void tile.offsetWidth; tile.classList.add('flash');
    }));
    folder.addEventListener('click', () => { speed = 160; folder.classList.remove('pop'); void folder.offsetWidth; folder.classList.add('pop'); });

    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    fanCleanup = () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }

  /* ---------- CASE ---------- */
  function caseView(slug) {
    const i = P.findIndex(p => p.slug === slug);
    if (i < 0) { location.hash = '#/'; return; }
    const p = P[i], next = P[(i + 1) % P.length], prev = P[(i - 1 + P.length) % P.length];
    // Agrupa fotos seguidas en filas de igual altura (sin recortes) para que no ocupen una pantalla cada una
    const RAT = window.RATIOS || {}, ratio = u => RAT[u] || 1.5;
    const hidden = m => m.type === 'image' && /f1864d4d|7c22ee2c/.test(m.imgs[0]);
    const grouped = []; let run = [], fromGallery = false;
    const flush = () => {
      if (!run.length) return;
      const rows = []; let row = [], sum = 0;
      run.forEach(u => { row.push(u); sum += ratio(u); if (sum >= 3 || row.length === 4) { rows.push(row); row = []; sum = 0; } });
      if (row.length) {
        const last = rows[rows.length - 1];
        if (row.length === 1 && last && last.length < 3) last.push(row[0]); else rows.push(row);
      }
      rows.forEach(r => grouped.push({ type: 'row', imgs: r }));
      run = []; fromGallery = false;
    };
    p.modules.forEach(m => {
      if (hidden(m)) return;
      if (m.type === 'gallery') { flush(); run.push(...m.imgs); fromGallery = true; }
      else if (m.type === 'image') { if (fromGallery && run.length >= 3) flush(); run.push(m.imgs[0]); }
      else { flush(); grouped.push(m); }
    });
    flush();
    const mods = grouped.map(m => {
      if (m.type === 'text') {
        let html = '', open = false;
        m.blocks.forEach(b => {
          if (b.t === 'h') {
            if (open) html += '</div></div>';
            html += `<div class="tblock reveal"><h3>${rich(b.v)}</h3><div class="tbody">`; open = true;
          } else {
            if (!open) { html += `<div class="tblock reveal"><h3></h3><div class="tbody">`; open = true; }
            const bullet = b.v.match(/^•\s*([^:]{2,40}):\s*(.*)$/);
            html += bullet ? `<p class="li"><strong>${rich(bullet[1])}:</strong> ${rich(bullet[2])}</p>`
                           : (b.v.startsWith('•') ? `<p class="li">${rich(b.v.replace(/^•\s*/, ''))}</p>` : `<p>${rich(b.v)}</p>`);
          }
        });
        if (open) html += '</div></div>';
        return html;
      }
      if (m.type === 'row' && m.imgs.length === 1) return `<figure class="fig reveal"><img src="${m.imgs[0]}" alt="" loading="lazy"></figure>`;
      if (m.type === 'row') return `<div class="jrow reveal">${m.imgs.map(u => `<img src="${u}" alt="" loading="lazy" style="flex-grow:${ratio(u)};aspect-ratio:${ratio(u)}">`).join('')}</div>`;
      if (m.type === 'image') return `<figure class="fig reveal"><img src="${m.imgs[0]}" alt="" loading="lazy"></figure>`;
      if (m.type === 'gallery') return `<div class="gallery g${Math.min(m.imgs.length, 4)} reveal">${m.imgs.map(u => `<img src="${u}" alt="" loading="lazy">`).join('')}</div>`;
      if (m.type === 'button') return `<a class="btn reveal" href="${m.href}" target="_blank" rel="noopener">${esc(m.label)} ↗</a>`;
      return '';
    });
    // agrupar botones consecutivos
    const body = mods.join('');
    app.innerHTML = `
    <nav class="casebar">
      <a href="#/trabajo" class="cb-back">← Todos los proyectos</a>
      <span class="cb-count">${String(i + 1).padStart(2, '0')} / ${String(P.length).padStart(2, '0')}</span>
      <span class="cb-arrows">
        <a href="#/p/${prev.slug}" title="${esc(prev.title)}" aria-label="Proyecto anterior">←</a>
        <a href="#/p/${next.slug}" title="${esc(next.title)}" aria-label="Proyecto siguiente">→</a>
      </span>
    </nav>
    <article class="case">
      <header class="case-head">
        <span class="tag">${esc(p.tag)} · ${p.year}</span>
        <h1>${esc(p.title)}</h1>
        <p>${esc(p.desc)}</p>
      </header>
      <figure class="case-cover"><img src="${p.cover}" alt="${esc(p.title)}"></figure>
      <div class="case-body">${body}</div>
      <a class="next" href="#/p/${next.slug}">
        <span>Siguiente proyecto</span>
        <strong>${esc(next.title)} →</strong>
        <img src="${next.cover}" alt="" loading="lazy">
      </a>
      <footer class="foot"><span>© 2026 Trinidad Pacheco</span><a href="mailto:${LINKS.email}">${LINKS.email}</a></footer>
    </article>`;
    // envolver botones en fila
    app.querySelectorAll('.case-body > .btn').forEach(b => {
      if (b.previousElementSibling && b.previousElementSibling.classList.contains('btns')) { b.previousElementSibling.appendChild(b); return; }
      const row = document.createElement('div'); row.className = 'btns reveal';
      b.replaceWith(row); row.appendChild(b); b.classList.remove('reveal');
    });
    setupLightbox();
    reveal();
  }

  /* ---------- LIGHTBOX ---------- */
  const lb = document.getElementById('lightbox'), lbImg = lb.querySelector('img');
  let lbList = [], lbI = 0;
  function show(i) { lbI = (i + lbList.length) % lbList.length; lbImg.src = lbList[lbI]; }
  function setupLightbox() {
    const imgs = [...app.querySelectorAll('.case-cover img, .fig img, .gallery img, .jrow img')];
    lbList = imgs.map(im => im.getAttribute('src'));
    imgs.forEach((im, i) => im.addEventListener('click', () => { show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; }));
  }
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ''; };
  lb.querySelector('.lb-close').onclick = closeLb;
  lb.querySelector('.lb-prev').onclick = e => { e.stopPropagation(); show(lbI - 1); };
  lb.querySelector('.lb-next').onclick = e => { e.stopPropagation(); show(lbI + 1); };
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) {
      const m = location.hash.match(/^#\/p\/(.+)$/); if (!m) return;
      const i = P.findIndex(p => p.slug === m[1]);
      if (e.key === 'ArrowRight') location.hash = '#/p/' + P[(i + 1) % P.length].slug;
      if (e.key === 'ArrowLeft') location.hash = '#/p/' + P[(i - 1 + P.length) % P.length].slug;
      if (e.key === 'Escape') location.hash = '#/trabajo';
      return;
    }
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') show(lbI + 1);
    if (e.key === 'ArrowLeft') show(lbI - 1);
  });

  /* ---------- REVEAL ---------- */
  function reveal() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    app.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }

  /* ---------- ROUTER ---------- */
  let current = null, lastCase = null;
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const [a, b] = h.split('/');
    if (a === 'p' && b) {
      if (fanCleanup) { fanCleanup(); fanCleanup = null; }
      current = 'case:' + b; lastCase = b; caseView(b); window.scrollTo(0, 0);
      document.title = (P.find(p => p.slug === b) || {}).title + ' · Trinidad Pacheco';
      return;
    }
    if (current !== 'home') { current = 'home'; home(); document.title = 'Trinidad Pacheco · Marketing y Diseño'; }
    if (a === 'trabajo' && lastCase) {
      const t = app.querySelector(`.tile[href="#/p/${lastCase}"]`); lastCase = null;
      if (t) { app.querySelectorAll('.reveal').forEach(el => el.classList.add('in')); setTimeout(() => { window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }); }, 30); return; }
    }
    if (a) { const el = document.getElementById(a); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 30); }
    else window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  // si ya estás en esa sección y vuelves a apretar, igual te lleva
  document.addEventListener('click', e => {
    const l = e.target.closest('a[href^="#/"]');
    if (l && location.hash === l.getAttribute('href')) { e.preventDefault(); route(); }
  });
  const top = document.querySelector('.top');
  window.addEventListener('scroll', () => top.classList.toggle('solid', scrollY > 40), { passive: true });
  route();
})();
