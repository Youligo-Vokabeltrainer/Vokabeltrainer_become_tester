// Der lebendige Himmel hinter der Startfläche: weiche Wolken in Nimbys Indigo, die langsam ziehen,
// der Maus ausweichen und am Riss auseinandergehen. WebGL, mit halber Auflösung; ohne WebGL bleibt
// die ruhige Indigo-Fläche aus dem CSS. Pausiert, wenn die Startfläche nicht zu sehen ist.
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'sky';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) { canvas.remove(); return; }

  // Token colours to RGB: the browser resolves the oklch tokens, a 1px 2D canvas reads them back.
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const css = getComputedStyle(document.documentElement);
  const rgb = (name) => { probe.fillStyle = '#000'; probe.fillStyle = css.getPropertyValue(name).trim() || '#000';
    probe.fillRect(0, 0, 1, 1); const d = probe.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; };

  const vs = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  const fs = `precision mediump float;
uniform vec2 uRes; uniform float uScale, uTime, uRip; uniform vec2 uMouse; uniform float uMouseOn;
uniform vec3 uLine; uniform float uLineOn; uniform vec3 cDeep, cBase, cLight, cGlow;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int k = 0; k < 5; k++) { v += a*n(p); p = p*2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
void main(){
  vec2 hp = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale;   // hero px, y down
  vec2 base = hp;
  // the tear parts the sky: clouds slide away from its line as it opens
  float spill = 0.0;
  if (uLineOn > 0.5) { float s = dot(hp, uLine.xy) - uLine.z;
    hp -= uLine.xy * sign(s) * uRip * 90.0 * exp(-abs(s) / 160.0);
    spill = uRip * exp(-abs(s) / 70.0); }
  // the pointer is a small warm wind: clouds give way around it
  vec2 dm = hp - uMouse; float md = length(dm);
  hp += (dm / max(md, 1.0)) * 70.0 * uMouseOn * exp(-md*md / 52000.0);
  float t = uTime;
  vec2 q = hp / 430.0 + vec2(t*0.018, t*0.004);
  vec2 w = vec2(fbm(q + vec2(0.0, t*0.01)), fbm(q + vec2(5.2, 1.3) - t*0.008));
  float f = fbm(q + 1.6*w);
  float cloud = smoothstep(0.36, 0.80, f) * smoothstep(0.0, 140.0, base.y);   // no clouds under the nav edge
  float y = base.y / max(uRes.y / uScale, 1.0);
  vec3 col = mix(cBase, cDeep, smoothstep(0.0, 1.0, y) * 0.55);
  col = mix(col, mix(cLight, cGlow, 0.22 * cloud), cloud * 0.85);
  col += cGlow * 0.12 * smoothstep(0.68, 0.92, f) * smoothstep(0.0, 140.0, base.y);                    // a soft rim of light on the thickest clouds
  col += cGlow * 0.07 * uMouseOn * exp(-md*md / 30000.0);             // and a little light where the pointer is
  col += cGlow * 0.16 * spill;                                        // light from the paper spills into the parted sky
  gl_FragColor = vec4(col, 1.0);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link'); } catch (e) { canvas.remove(); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uRes', 'uScale', 'uTime', 'uRip', 'uMouse', 'uMouseOn', 'uLine', 'uLineOn', 'cDeep', 'cBase', 'cLight', 'cGlow'].forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });
  gl.uniform3fv(U.cDeep, rgb('--color-paper-3'));
  gl.uniform3fv(U.cBase, rgb('--color-paper'));
  gl.uniform3fv(U.cLight, rgb('--color-paper-2'));
  gl.uniform3fv(U.cGlow, rgb('--color-cheek'));

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 60rem)').matches;
  let scale = 0.5, W = 0, H = 0;
  const size = () => { const r = hero.getBoundingClientRect(); W = r.width; H = r.height;
    scale = Math.min(window.devicePixelRatio || 1, 2) * (small ? 0.35 : 0.5);
    canvas.width = Math.max(1, Math.round(W * scale)); canvas.height = Math.max(1, Math.round(H * scale));
    gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uScale, scale); };

  // The pointer is eased, so the clouds drift aside instead of snapping.
  let mx = -9999, my = -9999, tx = mx, ty = my, on = 0, onT = 0;
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (mx < -9000) { mx = tx; my = ty; } onT = 1; wake(); });
  hero.addEventListener('pointerleave', () => { onT = 0; });

  let visible = true, raf = 0, last = 0, t0 = performance.now(), clock = 0;
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (small && now - (frame.prev || 0) < 32) { raf = requestAnimationFrame(frame); return; }   // phones: 30 fps
    frame.prev = now;
    clock += dt;
    const k = 1 - Math.exp(-dt * 4); mx += (tx - mx) * k; my += (ty - my) * k; on += (onT - on) * k;
    draw();
    if (visible && !still) raf = requestAnimationFrame(frame);
  };
  const draw = () => {
    const rip = parseFloat(getComputedStyle(hero).getPropertyValue('--rip')) || 0;
    const L = window.nimbyTear;
    gl.uniform1f(U.uTime, still ? 40 : clock + 40);
    gl.uniform1f(U.uRip, rip);
    gl.uniform2f(U.uMouse, mx, my); gl.uniform1f(U.uMouseOn, on);
    if (L) { gl.uniform3f(U.uLine, L.nx, L.ny, L.mid); gl.uniform1f(U.uLineOn, 1); } else gl.uniform1f(U.uLineOn, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const wake = () => { if (!raf && visible && !still) { last = 0; raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting && !document.hidden; if (visible) wake(); }).observe(hero);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) wake(); });
  new ResizeObserver(() => { size(); draw(); }).observe(hero);
  size(); draw(); canvas.classList.add('is-on');
  if (still) { const rd = () => draw(); addEventListener('scroll', rd, { passive: true }); }   // one still sky, redrawn only when the tear moves
  wake();
})();
