// Der weiße Riss in der Startfläche: ein gezackter Streifen von links unten nach rechts oben,
// zwischen Überschrift und Anmeldekarte gelegt, mit Wörtern aus den Sprachen der App.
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
  const boxes = (sel) => [...hero.querySelectorAll(sel)].flatMap((n) => {
    const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()];
  });
  const rectOf = (sel) => [...hero.querySelectorAll(sel)].map((n) => n.getBoundingClientRect());

  function draw() {
    svg.replaceChildren();
    const H = hero.getBoundingClientRect(), W = H.width, Ht = H.height;
    if (W < 960) return;
    const local = (r) => [[r.left - H.left, r.top - H.top], [r.right - H.left, r.top - H.top], [r.left - H.left, r.bottom - H.top], [r.right - H.left, r.bottom - H.top]];
    const above = boxes('.hero__text h1, .hero__text .lead').flatMap(local);
    // The strip tears the purple open between the text (above left) and the card with Nimby (below right).
    const below = rectOf('.hero__counter .card, .mascot').flatMap(local);
    let best = null;
    for (let deg = 12; deg <= 48; deg += 1) {
      const a = deg * Math.PI / 180, ux = Math.cos(a), uy = -Math.sin(a), nx = Math.sin(a), ny = Math.cos(a);
      const proj = ([x, y]) => x * nx + y * ny;
      const hi = Math.max(...above.map(proj)), lo = Math.min(...below.map(proj));
      // Prefer a real diagonal: a small bonus for angles near 30 degrees.
      const score = lo - hi - Math.abs(deg - 30) * 1.5;
      if (!best || score > best.score) best = { score, gap: lo - hi, mid: (lo + hi) / 2, ux, uy, nx, ny };
    }
    if (!best || best.gap < 70) return;
    const { ux, uy, nx, ny } = best;
    const half = Math.max(34, Math.min(92, best.gap / 2 - 10));
    // Start beyond the left or bottom edge so the strip crosses the whole hero.
    const len = Math.hypot(W, Ht) * 2;
    const c0 = [nx * best.mid - ux * len / 2, ny * best.mid - uy * len / 2];
    const centre = [W / 2, Ht / 2];
    const tc = (centre[0] - c0[0]) * ux + (centre[1] - c0[1]) * uy;
    c0[0] += ux * (tc - len / 2); c0[1] += uy * (tc - len / 2);
    svg.setAttribute('viewBox', `0 0 ${W} ${Ht}`);

    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const edge = (sign) => { const pts = []; for (let t = 0, i = 0; t <= len; t += 14 + rnd() * 16, i++) {
      const off = sign * (half + (i % 2 ? 1 : -1) * (6 + rnd() * 12));
      pts.push([c0[0] + ux * t + nx * off, c0[1] + uy * t + ny * off]); } return pts; };
    const pts = edge(-1).concat(edge(1).reverse());
    const d = 'M' + pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
    const clip = el('clipPath', { id: 'tear-clip' }, el('defs', {}, svg));
    el('path', { d }, clip);
    el('path', { d, class: 'tear__edge' }, svg);
    el('path', { d, class: 'tear__paper' }, svg);
    const g = el('g', { 'clip-path': 'url(#tear-clip)' }, svg);
    const ang = Math.atan2(uy, ux) * 180 / Math.PI;
    const size = Math.round(half * 0.36);
    ROWS.forEach((words, r) => {
      const off = (r ? 0.55 : -0.2) * half;
      const x = c0[0] + nx * off, y = c0[1] + ny * off;
      const t = el('text', { x, y, class: 'tear__w' + (r + 1), transform: `rotate(${ang} ${x} ${y})`, 'font-size': size }, g);
      t.textContent = words.concat(words, words).join('  ');
    });
  }
  const run = () => requestAnimationFrame(draw);
  addEventListener('resize', run);
  if (document.fonts) document.fonts.ready.then(run); else run();
  new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
