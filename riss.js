// Der Riss in der Startfläche: schlängelt sich von links unten nach rechts oben zwischen
// Überschrift und Anmeldekarte, mit Papierkanten und leisen Wörtern aus den Sprachen der App.
(() => {
  const svg = document.querySelector('[data-tear]');
  if (!svg) return;
  const hero = svg.closest('.hero');
  const NS = 'http://www.w3.org/2000/svg';
  const ROWS = [
    ['Hello', 'Bonjour', 'Hola', 'Ciao', 'Olá', 'Hallo', 'Hej', 'Cześć', 'Ahoj', 'Привет', 'Γεια σου', 'Hei', 'Bună', 'Danke', 'Merci', 'Gracias', 'Grazie'],
    ['Obrigado', 'Dank je', 'Tack', 'Dziękuję', 'Děkuji', 'Спасибо', 'Ευχαριστώ', 'Kiitos', 'Mulțumesc', 'Thank you', 'Freund', 'ami', 'amigo', 'amico', 'vriend', 'vän', 'przyjaciel'],
  ];
  const el = (name, attrs, parent) => { const n = document.createElementNS(NS, name); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; };

  // Line boxes of the heading and the lead, and the sign-up card with Nimby: the tear runs between them.
  // Layout position inside the hero, without transforms: entry animations, Nimby's float and the
  // scroll movement do not change the tear.
  const place = (el) => { let x = 0, y = 0, n = el;
    while (n && n !== hero) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return [x, y]; };
  const shift = (el) => { const r = el.getBoundingClientRect(), H = hero.getBoundingClientRect(), [x, y] = place(el);
    return [r.left - H.left - x, r.top - H.top - y]; };
  const quads = (rects, [dx, dy]) => { const H = hero.getBoundingClientRect();
    return rects.flatMap((r) => { const l = r.left - H.left - dx, t = r.top - H.top - dy, R = r.right - H.left - dx, B = r.bottom - H.top - dy;
      return [[l, t], [R, t], [l, B], [R, B]]; }); };
  const textPts = (sel) => [...hero.querySelectorAll(sel)].flatMap((n) => {
    const rg = document.createRange(); rg.selectNodeContents(n); return quads([...rg.getClientRects()], shift(n)); });
  const blockPts = (sel) => [...hero.querySelectorAll(sel)].flatMap((n) => {
    const [x, y] = place(n), w = n.offsetWidth, h = n.offsetHeight; return [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]; });
  function draw() {
    svg.replaceChildren();
    window.nimbyTear = null;
    const H = hero.getBoundingClientRect(), W = H.width, Ht = H.height;
    if (W < 960) return;
    // Measure the text (above left) and the card with Nimby (below right) in BOTH languages and at rest
    // (--rip 0), so the tear has the same shape in German and English and while scrolling.
    const texts = window.nimbyText;
    const nodes = [...hero.querySelectorAll('[data-i18n]')];
    const saved = nodes.map((n) => n.innerHTML);
    const above = [], below = [];
    for (const lang of texts ? ['de', 'en'] : [null]) {
      if (lang) nodes.forEach((n) => { const v = texts[lang][n.dataset.i18n]; if (v !== undefined) n.innerHTML = v; });
      above.push(...textPts('.hero__text h1, .hero__text .lead'));
      below.push(...blockPts('.hero__counter .card'));   // Nimby sits in front of the tear, so only the card has to stay clear
    }
    nodes.forEach((n, i) => { if (n.innerHTML !== saved[i]) n.innerHTML = saved[i]; });
    let best = null;
    for (let deg = 12; deg <= 58; deg += 1) {
      const a = deg * Math.PI / 180, ux = Math.cos(a), uy = -Math.sin(a), nx = Math.sin(a), ny = Math.cos(a);
      const proj = ([x, y]) => x * nx + y * ny;
      const hi = Math.max(...above.map(proj)), lo = Math.min(...below.map(proj));
      // Prefer a real diagonal: a small bonus for angles near 30 degrees.
      const score = lo - hi - Math.abs(deg - 30) * 1.5;
      if (!best || score > best.score) best = { score, gap: lo - hi, mid: (lo + hi) / 2, ux, uy, nx, ny };
    }
    if (!best || best.gap < 50) return;
    const { ux, uy, nx, ny } = best;
    window.nimbyTear = { nx, ny, mid: best.mid };   // sky.js parts the clouds along this line
    // A narrow, quiet tear: it opens a little in the middle and closes towards the corners.
    const half = Math.max(18, Math.min(34, best.gap / 2 - 12));
    const amp = Math.max(0, Math.min(64, best.gap / 2 - half - 12));
    const len = Math.hypot(W, Ht) * 1.6;
    const c0 = [nx * best.mid - ux * len / 2, ny * best.mid - uy * len / 2];
    const centre = [W / 2, 400];
    const tc = (centre[0] - c0[0]) * ux + (centre[1] - c0[1]) * uy;
    c0[0] += ux * (tc - len / 2); c0[1] += uy * (tc - len / 2);
    svg.setAttribute('viewBox', `0 0 ${W} ${Ht}`);

    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // Smooth noise from a few sines with random phases: no zigzag, an uneven paper edge.
    const wave = (k) => { const ph = [rnd(), rnd(), rnd(), rnd()].map((v) => v * 6.283);
      return (t) => (Math.sin(t / 61 + ph[0]) * 0.5 + Math.sin(t / 23 + ph[1]) * 0.3 + Math.sin(t / 9 + ph[2]) * 0.14 + Math.sin(t / 3.7 + ph[3]) * 0.06) * k; };
    const wa = wave(1), wb = wave(1);
    // The spine winds: two gentle bends between the corners.
    const spine = (t) => { const off = amp * Math.sin((t - tc) / 150) + wa(t) * 3;
      return [c0[0] + ux * t + nx * off, c0[1] + uy * t + ny * off]; };
    const open = (t) => { const m = 1 - Math.min(1, Math.abs(t - tc) / (len * 0.42)); return half * (0.35 + 0.65 * Math.sqrt(Math.max(0, m))); };
    const side = (sign, w) => { const pts = []; for (let t = 0; t <= len; t += 4) {
      const [x, y] = spine(t), [x2, y2] = spine(t + 1); const dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1;
      const o = sign * (open(t) + w(t) * 6.5 + (rnd() - 0.5) * 5);
      pts.push([x - dy / l * o, y + dx / l * o]); } return pts; };
    const pts = side(-1, wa).concat(side(1, wb).reverse());
    const d = 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
    const sp = []; for (let t = 0; t <= len; t += 6) sp.push(spine(t));
    const ds = 'M' + sp.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');

    const defs = el('defs', {}, svg);
    const f = el('filter', { id: 'tear-fray', x: '-5%', y: '-5%', width: '110%', height: '110%' }, defs);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.9', numOctaves: '2', seed: '3', result: 'n' }, f);
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: '5', result: 'd' }, f);
    el('feGaussianBlur', { in: 'd', stdDeviation: '0.7' }, f);
    const clip = el('clipPath', { id: 'tear-clip' }, defs);
    el('path', { d }, clip);
    el('path', { id: 'tear-spine', d: ds }, defs);
    el('path', { d, class: 'tear__edge' }, svg);
    el('path', { d, class: 'tear__paper', filter: 'url(#tear-fray)' }, svg);
    const g = el('g', { 'clip-path': 'url(#tear-clip)', class: 'tear__words' }, svg);
    const size = Math.round(Math.max(12, half * 0.6));
    const t = el('text', { 'font-size': size, dy: size * 0.34 }, g);
    const tp = el('textPath', { href: '#tear-spine', startOffset: tc - len * 0.36 }, t);
    const words = ROWS[0].flatMap((w, i) => [w, ROWS[1][i]]);
    words.forEach((w, i) => { const s = el('tspan', { class: 'tear__w' + (i % 2 + 1) }, tp); s.textContent = w + '   '; });
  }
  // The tear opens first: at the top of the page, the first wheel notch (or a short swipe) tears the hero open
  // (--rip 0 to 1) and only then the page scrolls. Scrolling up at the very top closes it again.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = () => innerWidth >= 960;
  let target = still || scrollY > 0 ? 1 : 0, cur = target, raf = 0, ready = document.readyState === 'complete';
  const paint = () => { raf = 0; cur += (target - cur) * 0.18; if (Math.abs(target - cur) < 0.002) cur = target;
    hero.style.setProperty('--rip', cur.toFixed(3)); if (cur !== target) raf = requestAnimationFrame(paint); };
  const nudge = (dy) => { target = Math.min(1, Math.max(0, target + dy)); if (!raf) raf = requestAnimationFrame(paint); };
  const holds = (dy) => ready && !still && wide() && scrollY <= 0 && ((dy > 0 && target < 1) || (dy < 0 && target > 0));
  addEventListener('wheel', (e) => { const dy = e.deltaY * (e.deltaMode === 1 ? 32 : 1); if (holds(dy)) { e.preventDefault(); nudge(dy / 120); } }, { passive: false });
  let ty = null;
  addEventListener('touchstart', (e) => { ty = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', (e) => { if (ty === null) return; const y = e.touches[0].clientY, dy = ty - y; ty = y;
    if (holds(dy)) { e.preventDefault(); nudge(dy / 120); } }, { passive: false });
  // Keys are never held back: Space, PageDown and the arrows scroll at once, and the scroll opens the tear.
  // Jumping down by a link or by the scrollbar leaves the tear open.
  addEventListener('scroll', () => { if (ready && scrollY > 0 && target < 1) nudge(1); }, { passive: true });
  // While the page is still loading, the browser may restore an old scroll position or a trackpad may still be
  // gliding from the page before. Neither should tear the hero: input counts only from shortly after load,
  // and then the tear matches where the page really is.
  addEventListener('load', () => setTimeout(() => { ready = true; target = cur = still || scrollY > 0 ? 1 : 0; hero.style.setProperty('--rip', cur); }, 400), { once: true });
  hero.style.setProperty('--rip', cur);
  const run = () => requestAnimationFrame(draw);
  addEventListener('resize', run);
  if (document.fonts) document.fonts.ready.then(run); else run();
  new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
