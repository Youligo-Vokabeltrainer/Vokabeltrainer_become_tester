/* Sprachkarte: the Hairline kernel (@lucasmarkes/hairline, unchanged) and the map figure, mounted into [data-sprachkarte]. */
/* hairline kernel sha256:346b48bdef2cdfafd5343eba01494255cf75f9c078e6fcd1aafc62bab62980a1 */
/*
 * HL: everything a figure may call. Read this index; the code under it is the
 * package's src/core, unchanged, and a figure should not need to read it.
 *
 * Every figure is drawn in a 400 × 320 viewBox. World space is x/y on the
 * ground and z up. Plates are filled with the ground colour and painted back
 * to front, so a nearer one covers a farther one: append in that order. At
 * the default camera, Cam(45, 0.5, S), +x runs down to the right and +y down
 * to the left, so the corner with the largest x and y is nearest the viewer:
 * append by ascending x + y, from the far corner (smallest x and y) to it.
 *
 * Camera
 *   Cam(azDeg, k, S)                       a camera: azimuth in degrees, k = sin(elevation) (0.5 is the 2:1 view), S = scale
 *   fit(C, points, cx, cy)                 centres the box of [x, y, z] points on (cx, cy); call it once, before proj
 *                                          it only centres, it never scales: choose S by trying values, with the most extreme pose in points.
 *                                          The six figures use S 1.42 to 2.12; the boxes they fit come out 230 to 310 wide and 180 to 245 tall
 *   proj(C)                                returns P(x, y, z), which gives [sx, sy]
 *   unproj(C, sx, sy, z)                   the world [x, y] under a screen point, on the plane at height z
 *   facing(C)                              returns front(sample): whether a ring sample faces the camera
 * Rounded solids
 *   rrect(u0, v0, u1, v1, r, n)            a rounded rectangle, as a ring of samples {u, v, nu, nv}
 *   circ(R, n)                             a circle, as a ring
 *   rings(x0, y0, x1, y1, r, b)            [ring, inner]: a rounded footprint and its crease ring, inset by b
 *                                          r, the corner radius, is cut to half the shorter side. b, the crease's inset in world units
 *                                          (0.6 to 2.2 in the figures), must stay under half the shorter side or the crease turns inside out
 *   prism(P, front, ring, inner, z0, z1)   {sil, crease}: a solid standing from z0 to z1, as two path strings
 *   ringAt(P, ring, z)                     the ring's points, projected at height z
 *   run(ring, keep)                        the one cyclic run of samples that pass keep
 *   hull(points)                           the convex hull of screen points
 *   extremes(P, ring)                      [left, right, nearest] samples: where dashed drops fall from
 *   fillet(points, radii, n)               rounds every vertex of a closed polygon; returns the new points
 *                                          radii is an array, one radius per vertex, each cut to half its shorter edge; a single number gives NaN.
 *                                          n is the steps round each corner, default 4: each vertex becomes n + 1 points
 *   ghost(P, front, ring, z0, depth)       a reflection's path {d, y0, y1}; reflect() draws it for you
 * Paths and numbers
 *   poly(points)                           a closed path string
 *   open(points)                           an open polyline string
 *   seg(a, b)                              one segment between two screen points [sx, sy], as its own subpath; project world points with P first
 *   clamp(v, a, b)
 *   lerp(a, b, t)
 *   rad(deg)
 *   r2(n)                                  two decimals
 * The continuous clock: one spring per moving number
 *   spring(x, opts)                        at rest on x; write .t to retarget; opts {k, c, m, eps}, default k 100, c 18, m 1
 *   stepS(sp, dt)                          advances by dt seconds; returns whether it is still moving
 * The discrete clock: a 700ms tween on (.32, .72, 0, 1)
 *   tween(v, dur)                          at rest on v; dur defaults to 700 (ms)
 *   tset(tw, to, now, delay)               retargets from where it is, after delay ms: the stagger
 *                                          the same target again does nothing, so calling it on every pointer move is safe
 *   tval(tw, now)                          its value at now
 *   tdone(tw, now)                         whether it has landed
 *   bezier(x1, y1, x2, y2)                 a CSS cubic-bezier, as a function of progress
 *   EASE_LIFT                              the lift curve itself
 *   reducedMotion()                        true when the reader asked for less motion; springs and tweens already land at once
 *   setReducedMotion(on)                   the loop's business, not a figure's
 * Drawing
 *   mk(tag, attrs, parent)                 one svg element: the only way a figure makes a node
 *   solid(parent)                          {g, sil, cr}: a group holding a silhouette path and a crease path
 *   put(solid, paths)                      writes prism()'s {sil, crease} into solid()'s {sil, cr}: sil into sil, crease into cr
 *   flatDot(parent, C, r, cls)             a dot lying on the ground plane; cls is "dot", "dot m" or "dot off"
 *   place(el, point)                       moves a dot or a circle to [sx, sy]
 *   reflect(svg, parent, P, front, ring, z0, depth)   a fading mirror under a solid
 *   fade(svg, y0, y1, a0)                  a vertical fade, as a mask; returns the value for a mask attribute
 * Life
 *   register(stage, tick)                  joins the one frame loop; tick(dt in seconds, now in ms) returns true to ask for another frame; gives {wake, unregister}
 *   pointer(stage, handlers)               {move(point), down(point), leave()}, points in viewBox units; returns its disposer
 *   disposer()                             {add, on, dispose}: collects tear-down, so destroy is bag.dispose
 * The bench's business, not a figure's
 *   css(lightDark)
 *   inject(root)
 *   tour(stage, stops, onStop)             an unseen pointer that walks the stops, [x, y] in viewBox units or null to leave, and gives way to a real one; onStop(i) on each arrival; returns {stop}
 *   LAP                                    the default stops: a diamond around the centre, then a leave
 *
 * Classes, on path, polygon, ellipse and line. They are the whole palette; a
 * figure sets no colour, width or fill of its own.
 *     (none)   filled with the ground colour, medium stroke
 *     sil      the silhouette's stroke        hi    the bright stroke: the only highlight
 *     lo       the dim stroke                 nf    no fill        fo   fill only, no stroke
 *     dash     a dashed guide
 *     dot      a bright dot                   dot m   a medium dot     dot off   a dim dot
 */
var HL = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // packages/hairline/src/core/kernel.ts
  var kernel_exports = {};
  __export(kernel_exports, {
    Cam: () => Cam,
    EASE_LIFT: () => EASE_LIFT,
    LAP: () => LAP,
    bezier: () => bezier,
    circ: () => circ,
    clamp: () => clamp,
    css: () => css,
    disposer: () => disposer,
    extremes: () => extremes,
    facing: () => facing,
    fade: () => fade,
    fillet: () => fillet,
    fit: () => fit,
    flatDot: () => flatDot,
    ghost: () => ghost,
    hull: () => hull,
    inject: () => inject,
    lerp: () => lerp,
    mk: () => mk,
    open: () => open,
    place: () => place,
    pointer: () => pointer,
    poly: () => poly,
    prism: () => prism,
    proj: () => proj,
    put: () => put,
    r2: () => r2,
    rad: () => rad,
    reducedMotion: () => reducedMotion,
    reflect: () => reflect,
    register: () => register,
    ringAt: () => ringAt,
    rings: () => rings,
    rrect: () => rrect,
    run: () => run,
    seg: () => seg,
    setReducedMotion: () => setReducedMotion,
    solid: () => solid,
    spring: () => spring,
    stepS: () => stepS,
    tdone: () => tdone,
    tour: () => tour,
    tset: () => tset,
    tval: () => tval,
    tween: () => tween,
    unproj: () => unproj
  });

  // packages/hairline/src/core/iso.ts
  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  var lerp = (a, b, t) => a + (b - a) * t;
  var rad = (d) => d * Math.PI / 180;
  var r2 = (n) => Math.round(n * 100) / 100;
  var poly = (pts) => "M" + pts.map((p) => r2(p[0]) + " " + r2(p[1])).join("L") + "Z";
  var seg = (a, b) => `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;
  var open = (pts) => pts.length < 2 ? "" : "M" + pts.map((p) => r2(p[0]) + " " + r2(p[1])).join("L");
  var Cam = (azDeg, k, S) => ({ az: rad(azDeg), k, S, ox: 0, oy: 0 });
  function proj(C) {
    const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);
    return (x, y, z) => {
      const X = x * c - y * s, Y = x * s + y * c;
      return [C.ox + C.S * X, C.oy + C.S * (Y * C.k - z * zf)];
    };
  }
  function unproj(C, sx, sy, z) {
    const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);
    const X = (sx - C.ox) / C.S, Y = ((sy - C.oy) / C.S + z * zf) / C.k;
    return [X * c + Y * s, -X * s + Y * c];
  }
  function fit(C, pts, cx, cy) {
    C.ox = 0;
    C.oy = 0;
    const P = proj(C);
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of pts) {
      const q = P(p[0], p[1], p[2]);
      a = Math.min(a, q[0]);
      b = Math.max(b, q[0]);
      c = Math.min(c, q[1]);
      d = Math.max(d, q[1]);
    }
    C.ox = cx - (a + b) / 2;
    C.oy = cy - (c + d) / 2;
  }
  function rrect(u0, v0, u1, v1, r, n = 4) {
    r = Math.max(0, Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2));
    const out = [];
    for (const [cu, cv, a0] of [[u1 - r, v1 - r, 0], [u0 + r, v1 - r, 90], [u0 + r, v0 + r, 180], [u1 - r, v0 + r, 270]])
      for (let k = 0; k <= n; k++) {
        const a = rad(a0 + 90 * k / n), ca = Math.cos(a), sa = Math.sin(a);
        out.push({ u: cu + r * ca, v: cv + r * sa, nu: ca, nv: sa });
      }
    return out;
  }
  function circ(R, n = 96) {
    const out = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      out.push({ u: R * ca, v: R * sa, nu: ca, nv: sa });
    }
    return out;
  }
  function hull(input) {
    const pts = input.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) {
      while (lo.length > 1 && x(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
      lo.push(p);
    }
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      while (up.length > 1 && x(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
      up.push(p);
    }
    lo.pop();
    up.pop();
    return lo.concat(up);
  }
  var ringAt = (P, ring, z) => ring.map((q) => P(q.u, q.v, z));
  var facing = (C) => {
    const s = Math.sin(C.az), c = Math.cos(C.az);
    return (q) => q.nu * s + q.nv * c >= -1e-6;
  };
  function run(ring, keep) {
    const n = ring.length;
    let s = -1;
    for (let i = 0; i < n; i++) if (keep(ring[i]) && !keep(ring[(i + n - 1) % n])) {
      s = i;
      break;
    }
    if (s < 0) return keep(ring[0]) ? ring.slice() : [];
    const out = [];
    for (let k = 0; k < n && keep(ring[(s + k) % n]); k++) out.push(ring[(s + k) % n]);
    return out;
  }
  function prism(P, front, ring, inner, z0, z1) {
    return {
      sil: poly(hull(ringAt(P, ring, z1).concat(ringAt(P, ring, z0)))),
      crease: inner ? open(ringAt(P, run(inner, front), z1)) : ""
    };
  }
  var rings = (x0, y0, x1, y1, r, b) => [
    rrect(x0, y0, x1, y1, r),
    rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.3, r - b))
  ];
  function extremes(P, ring) {
    const pr = ring.map((q) => P(q.u, q.v, 0));
    let a = 0, b = 0, c = 0;
    pr.forEach((p, k) => {
      if (p[0] < pr[a][0]) a = k;
      if (p[0] > pr[b][0]) b = k;
      if (p[1] > pr[c][1]) c = k;
    });
    return [ring[a], ring[b], ring[c]];
  }
  function fillet(pts, rs, n = 4) {
    const m = pts.length, out = [];
    for (let i = 0; i < m; i++) {
      const a = pts[(i + m - 1) % m], p = pts[i], b = pts[(i + 1) % m];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const t = Math.min(rs[i], la / 2, lb / 2);
      const p1 = [p[0] + (a[0] - p[0]) / la * t, p[1] + (a[1] - p[1]) / la * t];
      const p2 = [p[0] + (b[0] - p[0]) / lb * t, p[1] + (b[1] - p[1]) / lb * t];
      for (let k = 0; k <= n; k++) {
        const s = k / n, w = 1 - s;
        out.push([w * w * p1[0] + 2 * w * s * p[0] + s * s * p2[0], w * w * p1[1] + 2 * w * s * p[1] + s * s * p2[1]]);
      }
    }
    return out;
  }
  function ghost(P, front, ring, z0, depth) {
    const f = run(ring, front), lowP = ringAt(P, f, z0 - depth);
    return {
      d: open(lowP) + [f[0], f[f.length - 1]].map((q) => seg(P(q.u, q.v, z0), P(q.u, q.v, z0 - depth))).join(""),
      y0: Math.min(...ringAt(P, f, z0).map((p) => p[1])),
      y1: Math.max(...lowP.map((p) => p[1])) + 2
    };
  }

  // packages/hairline/src/core/motion.ts
  var reduced = false;
  var setReducedMotion = (on) => {
    reduced = on;
  };
  var reducedMotion = () => reduced;
  function spring(x, o = {}) {
    return { x, v: 0, t: x, k: o.k ?? 100, c: o.c ?? 18, m: o.m ?? 1, eps: o.eps ?? 0.01 };
  }
  function stepS(sp, dt) {
    if (reduced) {
      sp.x = sp.t;
      sp.v = 0;
      return false;
    }
    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    for (let i = 0; i < n; i++) {
      const a = (-sp.k * (sp.x - sp.t) - sp.c * sp.v) / sp.m;
      sp.v += a * h;
      sp.x += sp.v * h;
    }
    if (Math.abs(sp.x - sp.t) < sp.eps && Math.abs(sp.v) < sp.eps * 10) {
      sp.x = sp.t;
      sp.v = 0;
      return false;
    }
    return true;
  }
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (u) => ((ax * u + bx) * u + cx) * u;
    const Y = (u) => ((ay * u + by) * u + cy) * u;
    const dX = (u) => (3 * ax * u + 2 * bx) * u + cx;
    return (t) => {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      let u = t;
      for (let i = 0; i < 8; i++) {
        const e = X(u) - t;
        if (Math.abs(e) < 1e-5) break;
        const d = dX(u);
        if (Math.abs(d) < 1e-6) break;
        u -= e / d;
      }
      if (!(u >= 0 && u <= 1) || Math.abs(X(u) - t) > 1e-4) {
        let lo = 0, hi = 1;
        u = t;
        for (let i = 0; i < 24; i++) {
          if (X(u) < t) lo = u;
          else hi = u;
          u = (lo + hi) / 2;
        }
      }
      return Y(u);
    };
  }
  var EASE_LIFT = bezier(0.32, 0.72, 0, 1);
  var tween = (v, dur = 700) => ({ from: v, to: v, t0: -1e9, dur });
  var tval = (tw, now) => {
    const p = clamp((now - tw.t0) / tw.dur, 0, 1);
    return tw.from + (tw.to - tw.from) * (reduced ? 1 : EASE_LIFT(p));
  };
  var tset = (tw, to, now, delay) => {
    if (tw.to === to) return;
    tw.from = tval(tw, now);
    tw.to = to;
    tw.t0 = now + delay;
  };
  var tdone = (tw, now) => reduced || now >= tw.t0 + tw.dur;

  // packages/hairline/src/core/stage.ts
  var NS = "http://www.w3.org/2000/svg";
  function mk(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, String(attrs[k]));
    if (parent) parent.appendChild(e);
    return e;
  }
  function solid(parent) {
    const g = mk("g", {}, parent);
    return { g, sil: mk("path", { class: "sil" }, g), cr: mk("path", { class: "nf lo" }, g) };
  }
  var put = (el, s) => {
    el.sil.setAttribute("d", s.sil);
    el.cr.setAttribute("d", s.crease);
  };
  var flatDot = (parent, C, r, cls) => mk("ellipse", { rx: r2(r * C.S), ry: r2(r * C.S * C.k), class: cls }, parent);
  var place = (el, q) => {
    el.setAttribute("cx", String(r2(q[0])));
    el.setAttribute("cy", String(r2(q[1])));
  };
  var fid = 0;
  function fade(svg, y0, y1, a0 = 0.7) {
    const id = "hl-fd" + ++fid, defs = mk("defs", {}, svg);
    const lg = mk("linearGradient", { id: id + "g", gradientUnits: "userSpaceOnUse", x1: 0, y1: r2(y0), x2: 0, y2: r2(y1) }, defs);
    mk("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": a0 }, lg);
    mk("stop", { offset: 1, "stop-color": "#fff", "stop-opacity": 0 }, lg);
    const m = mk("mask", { id, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 400, height: 320 }, defs);
    mk("rect", { x: 0, y: 0, width: 400, height: 320, fill: `url(#${id}g)` }, m);
    return `url(#${id})`;
  }
  function reflect(svg, parent, P, front, ring, z0, depth) {
    const r = ghost(P, front, ring, z0, depth);
    const gh = mk("g", { class: "ghost", mask: fade(svg, r.y0, r.y1) }, parent);
    mk("path", { d: r.d }, gh);
  }
  var boards = [];
  var byStage = /* @__PURE__ */ new Map();
  var raf = 0;
  var last = 0;
  var io = null;
  var rm = null;
  function frame() {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1e3));
    last = now;
    let any = false;
    for (const b of boards.slice()) if (b.vis && b.awake) {
      try {
        b.awake = !!b.tick(dt, now);
      } catch (err) {
        b.awake = false;
        setTimeout(() => {
          throw err;
        });
      }
      any = any || b.awake;
    }
    raf = any ? requestAnimationFrame(frame) : 0;
  }
  function wake(b) {
    b.awake = true;
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  var onMotion = () => {
    setReducedMotion(!!rm?.matches);
    boards.forEach(wake);
  };
  function start() {
    if (io) return;
    io = new IntersectionObserver((es) => {
      for (const e of es) {
        const set = byStage.get(e.target);
        if (!set) continue;
        for (const b of set) {
          b.vis = e.isIntersecting;
          if (b.vis) wake(b);
        }
      }
    }, { rootMargin: "80px" });
    rm = matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(rm.matches);
    rm.addEventListener("change", onMotion);
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    io?.disconnect();
    io = null;
    rm?.removeEventListener("change", onMotion);
    rm = null;
  }
  function register(stage, tick) {
    start();
    const b = { stage, tick, vis: false, awake: true };
    boards.push(b);
    const peers = byStage.get(stage);
    if (peers) {
      for (const p of peers) b.vis = p.vis;
      peers.add(b);
      if (b.vis) wake(b);
    } else {
      byStage.set(stage, /* @__PURE__ */ new Set([b]));
      io.observe(stage);
    }
    tick(0, performance.now());
    let gone = false;
    return {
      wake: () => {
        if (!gone) wake(b);
      },
      unregister: () => {
        if (gone) return;
        gone = true;
        boards = boards.filter((x) => x !== b);
        const set = byStage.get(stage);
        if (set) {
          set.delete(b);
          if (!set.size) {
            byStage.delete(stage);
            io?.unobserve(stage);
          }
        }
        if (!boards.length) stop();
      }
    };
  }
  var handlers = /* @__PURE__ */ new WeakMap();
  var touring = /* @__PURE__ */ new WeakMap();
  function pointer(stage, on) {
    handlers.set(stage, on);
    let tm = 0;
    const pt = (e) => {
      const r = stage.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width * 400, (e.clientY - r.top) / r.height * 320];
    };
    const move = (e) => {
      clearTimeout(tm);
      touring.get(stage)?.hold();
      on.move(pt(e), e);
    };
    const down = (e) => {
      clearTimeout(tm);
      touring.get(stage)?.hold();
      if (e.pointerType !== "mouse") stage.releasePointerCapture?.(e.pointerId);
      if (on.down) on.down(pt(e), e);
      else on.move(pt(e), e);
    };
    const leave = (e) => {
      clearTimeout(tm);
      tm = window.setTimeout(() => {
        on.leave(e);
        touring.get(stage)?.release();
      }, e.pointerType === "mouse" ? 0 : 1400);
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointerleave", leave);
    return () => {
      clearTimeout(tm);
      if (handlers.get(stage) === on) handlers.delete(stage);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerdown", down);
      stage.removeEventListener("pointerleave", leave);
    };
  }
  var LAP = [[128, 150], [200, 118], [272, 150], [200, 206], null];
  var TRAVEL = 900;
  var DWELL = 1200;
  var REST = 1800;
  var RESUME = 1200;
  var STAGGER = 450;
  var GHOST = { pointerType: "ghost" };
  var started = 0;
  function entry([x, y]) {
    const dx = x - 200, dy = y - 160;
    if (!dx && !dy) return [200, 320];
    const k = Math.min(dx ? (dx > 0 ? 200 : -200) / dx : Infinity, dy ? (dy > 0 ? 160 : -160) / dy : Infinity);
    return [200 + dx * k, 160 + dy * k];
  }
  function tour(stage, stops, onStop) {
    let i = 0;
    let wait = RESUME + STAGGER * (started++ % 4);
    let t = -1;
    let at = null;
    let origin = [200, 320];
    let hand = false, keys = stage.contains(stage.ownerDocument.activeElement);
    let gone = false;
    const leave = () => {
      at = null;
      t = -1;
      handlers.get(stage)?.leave(GHOST);
    };
    const tick = (dt) => {
      if (hand || keys || !stops.length) return false;
      if (reducedMotion()) {
        if (at) leave();
        return false;
      }
      if (wait > 0) {
        wait -= dt * 1e3;
        return true;
      }
      const stop2 = stops[i];
      if (stop2 === null) {
        if (at) leave();
        onStop?.(i);
        i = (i + 1) % stops.length;
        wait = REST;
        return true;
      }
      const h = handlers.get(stage);
      if (!h) return true;
      if (t < 0) {
        origin = at ?? entry(stop2);
        t = 0;
      }
      t = Math.min(TRAVEL, t + dt * 1e3);
      const k = EASE_LIFT(t / TRAVEL);
      at = [origin[0] + (stop2[0] - origin[0]) * k, origin[1] + (stop2[1] - origin[1]) * k];
      h.move(at, GHOST);
      if (t < TRAVEL) return true;
      onStop?.(i);
      i = (i + 1) % stops.length;
      t = -1;
      wait = DWELL;
      return true;
    };
    const take = () => {
      at = null;
      t = -1;
    };
    const give = () => {
      if (hand || keys) return;
      i = 0;
      t = -1;
      wait = RESUME;
      board.wake();
    };
    const me = {
      hold: () => {
        hand = true;
        take();
      },
      release: () => {
        if (!hand) return;
        hand = false;
        give();
      }
    };
    const focusIn = () => {
      keys = true;
      take();
    };
    const focusOut = (e) => {
      if (keys && !stage.contains(e.relatedTarget)) {
        keys = false;
        give();
      }
    };
    stage.addEventListener("focusin", focusIn);
    stage.addEventListener("focusout", focusOut);
    touring.set(stage, me);
    const board = register(stage, tick);
    return {
      stop: () => {
        if (gone) return;
        gone = true;
        board.unregister();
        stage.removeEventListener("focusin", focusIn);
        stage.removeEventListener("focusout", focusOut);
        if (touring.get(stage) === me) touring.delete(stage);
        if (at) leave();
      }
    };
  }
  function disposer() {
    let fns = [];
    return {
      add: (fn) => {
        fns.push(fn);
      },
      on: (target, type, fn, opts) => {
        const h = fn;
        target.addEventListener(type, h, opts);
        fns.push(() => target.removeEventListener(type, h, opts));
      },
      dispose: () => {
        const run2 = fns;
        fns = [];
        for (let i = run2.length - 1; i >= 0; i--) run2[i]();
      }
    };
  }

  // packages/hairline/src/core/styles.ts
  var LIGHT = { plate: "#ffffff", hi: "#232327", edge: "#a4a4ac", mid: "#c3c3c9", lo: "#e0e0e4" };
  var DARK = { plate: "#08090a", hi: "#d0d6e0", edge: "#5b5d64", mid: "#3e3e44", lo: "#29292d" };
  var KEYS = ["plate", "hi", "edge", "mid", "lo"];
  var vars = (p) => KEYS.map((k) => `--hl-${k}:var(--hairline-${k},${p[k]});`).join("");
  var EASE = "cubic-bezier(0.5,0,0.1,1)";
  var SVG = ":where([data-hairline]>svg)";
  function css(lightDark) {
    const both = Object.fromEntries(KEYS.map((k) => [k, `light-dark(${LIGHT[k]},${DARK[k]})`]));
    return [
      // the box, and the palette: light unless something below says otherwise
      `:where([data-hairline]){display:block;position:relative;aspect-ratio:5/4;touch-action:pan-y;user-select:none;-webkit-user-select:none;--hl-sw:var(--hairline-stroke,0.9);${vars(LIGHT)}}`,
      // the page's color-scheme
      lightDark ? `:where([data-hairline]){${vars(both)}}` : "",
      // an ancestor that says dark
      `:where(.dark,[data-theme="dark"]) :where([data-hairline]){${vars(DARK)}}`,
      // the figure's own theme option
      `:where([data-hairline][data-hairline-theme="light"]){${vars(LIGHT)}}`,
      `:where([data-hairline][data-hairline-theme="dark"]){${vars(DARK)}}`,
      `:where([data-hairline]:focus-visible){outline:1.5px solid var(--hl-hi);outline-offset:2px}`,
      `${SVG}{position:absolute;inset:0;width:100%;height:100%;display:block}`,
      // Riffle's live region: read, not seen
      `:where([data-hairline]>[data-hairline-live]){position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`,
      // the drawing: plates are filled with the plate colour and painted back to front
      `${SVG} :where(path,polygon,ellipse,line){fill:var(--hl-plate);stroke:var(--hl-mid);stroke-width:var(--hl-sw);vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;transition:stroke 260ms ${EASE}}`,
      `${SVG} :where(.nf){fill:none}`,
      `${SVG} :where(.fo){stroke:none}`,
      `${SVG} :where(.sil){stroke:var(--hl-edge)}`,
      `${SVG} :where(.hi){stroke:var(--hl-hi)}`,
      `${SVG} :where(.lo){stroke:var(--hl-lo)}`,
      `${SVG} :where(.dash){stroke-dasharray:1 3}`,
      `${SVG} :where(.dot){stroke:none;fill:var(--hl-hi);transition:fill 260ms ${EASE}}`,
      `${SVG} :where(.dot.m){fill:var(--hl-edge)}`,
      `${SVG} :where(.dot.off){fill:var(--hl-lo)}`,
      `${SVG} :where(.ghost path){fill:none;stroke:var(--hl-mid)}`
    ].join("");
  }
  var done = /* @__PURE__ */ new WeakSet();
  function inject(root) {
    if (done.has(root)) return;
    done.add(root);
    const doc = root.nodeType === 9 ? root : root.ownerDocument;
    const win = doc.defaultView;
    const text = css(!!win?.CSS?.supports?.("color", "light-dark(#000,#fff)"));
    if (win && "adoptedStyleSheets" in root) {
      try {
        const sheet = new win.CSSStyleSheet();
        sheet.replaceSync(text);
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
        return;
      } catch {
      }
    }
    const style = doc.createElement("style");
    style.setAttribute("data-hairline-style", "");
    style.textContent = text;
    (root.nodeType === 9 ? doc.head ?? doc.documentElement : root).appendChild(style);
  }
  return __toCommonJS(kernel_exports);
})();
/* /hairline kernel */
(() => {
  window.hairline = (figure) => {
    const stage = document.querySelector('[data-sprachkarte]');
    if (!stage) return;
    const out = document.querySelector('[data-sprachkarte-read]');
    HL.inject(document);
    stage.setAttribute('data-hairline', figure.name);
    const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
    let text = '';
    const read = {
      get textContent() { return text; },
      set textContent(v) { if (String(v) === text) return; text = String(v); out.textContent = text === 'rest' ? '' : text.replace(' · ', ': '); out.closest('.map').classList.toggle('is-reading', text !== 'rest'); light(text); },
    };
    // Die Sprachen des Landes leuchten in der Liste darunter auf.
    const EN = { Englisch: 'English', Deutsch: 'German', 'Französisch': 'French', Spanisch: 'Spanish', Italienisch: 'Italian', Portugiesisch: 'Portuguese', 'Niederländisch': 'Dutch', Schwedisch: 'Swedish', Finnisch: 'Finnish', Polnisch: 'Polish', Tschechisch: 'Czech', 'Rumänisch': 'Romanian', Russisch: 'Russian', Griechisch: 'Greek' };
    const lists = [...document.querySelectorAll('.langs__list')];
    function light(t) {
      const part = t.split(' · ')[1];
      const want = new Set();
      const DE = Object.fromEntries(Object.entries(EN).map(([d, e]) => [e, d]));
      if (part) part.split(', ').forEach((n) => { want.add(n); if (EN[n]) want.add(EN[n]); if (DE[n]) want.add(DE[n]); });
      lists.forEach((ul) => {
        let any = false;
        ul.querySelectorAll('li').forEach((li) => { const on = want.has(li.textContent.trim()); li.classList.toggle('is-lit', on); any = any || on; });
        ul.classList.toggle('is-dimmed', any);
        // Auf dem Handy ist die Liste ein Band über dem Globus. Läuft es (is-marquee), leuchtet die Sprache im Vorbeiziehen;
        // ohne Lauf (weniger Bewegung) rückt die leuchtende Sprache in die Mitte.
        // Mehrere Sprachen (z. B. Englisch und Französisch für Kanada): die ganze Gruppe steht mittig über dem Globus.
        const lit = ul.querySelectorAll('li.is-lit:not(.is-clone)'), li = lit[0];
        if (li && !ul.classList.contains('is-marquee') && ul.scrollWidth > ul.clientWidth + 1) {
          const end = lit[lit.length - 1], mid = (li.offsetLeft + end.offsetLeft + end.offsetWidth) / 2;
          const left = mid - ul.clientWidth / 2;
          ul.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        }
      });
    }
    figure.mount({ stage, svg, read }, 6);
    read.textContent = 'rest';
    // Die Karte folgt dem Schalter Deutsch / Englisch über der Liste.
    const tabEn = document.getElementById('tab-en');
    const follow = () => stage.sprachen && stage.sprachen(tabEn && tabEn.getAttribute('aria-selected') === 'true' ? 'en' : 'de');
    if (tabEn) new MutationObserver(follow).observe(tabEn, { attributes: true, attributeFilter: ['aria-selected'] });
    follow();
    // Computer: ein Klick (oder Enter) auf eine Sprache zeigt ihre Länder auf der Karte.
    if (stage.zeige) lists.forEach((ul) => ul.querySelectorAll('li').forEach((li) => {
      li.tabIndex = 0;
      li.classList.add('is-pickable');
      const go = () => { stage.zeige(li.textContent.trim()); light('x · ' + li.textContent.trim()); };
      li.addEventListener('click', go);
      li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    }));
  };
const {
  Cam, facing, fit, prism, proj, rings, unproj, spring, stepS,
  mk, pointer, put, register, disposer, solid,
} = HL;

const COLS = 180, ROWS = 66, CW = 2.2, CH = 4, HMAX = 70, PB = 3;
const NAMES = ["Kanada", "Grönland", "Russland", "Vereinigte Staaten", "Norwegen", "Schweden", "Finnland", "Island", "Großbritannien", "Dänemark", "Lettland", "Estland", "Irland", "Niederlande", "Deutschland", "Polen", "Litauen", "Belarus", "Kasachstan", "China", "Frankreich", "Belgien", "Luxemburg", "Tschechien", "Slowakei", "Ukraine", "Mongolei", "Italien", "Schweiz", "Österreich", "Kroatien", "Ungarn", "Bosnien und Herzegowina", "Serbien", "Rumänien", "Moldawien", "Usbekistan", "Japan", "Spanien", "Portugal", "Albanien", "Bulgarien", "Nordmazedonien", "Griechenland", "Türkei", "Georgien", "Armenien", "Aserbaidschan", "Turkmenistan", "Kirgisistan", "Nordkorea", "Algerien", "Tunesien", "Irak", "Iran", "Afghanistan", "Tadschikistan", "Südkorea", "Marokko", "Malta", "Libyen", "Zypern", "Israel", "Syrien, Arabische Republik", "Pakistan", "Indien", "Mexiko", "Ägypten", "Saudi-Arabien", "Jordanien", "Nepal", "Bahamas", "Mauretanien", "Vereinigte Arabische Emirate", "Bhutan", "Bangladesch", "Myanmar", "Taiwan", "Kuba", "Westsahara", "Mali", "Niger", "Tschad", "Sudan", "Oman", "Laos", "Vietnam", "Belize", "Jamaika", "Haiti", "Dominikanische Republik", "Eritrea", "Jemen", "Thailand", "Philippinen", "Guatemala", "El Salvador", "Honduras", "Nicaragua", "Kap Verde", "Senegal", "Gambia", "Burkina Faso", "Nigeria", "Äthiopien", "Dschibuti", "Kambodscha", "Costa Rica", "Panama", "Kolumbien", "Venezuela", "Trinidad und Tobago", "Guinea-Bissau", "Guinea", "Sierra Leone", "Elfenbeinküste", "Ghana", "Benin", "Togo", "Kamerun", "Zentralafrikanische Republik", "Südsudan", "Somaliland", "Somalia", "Sri Lanka", "Guyana", "Suriname", "Liberia", "Kongo", "Kenia", "Indonesien", "Malaysia", "Ecuador", "Brasilien", "São Tomé und Príncipe", "Äquatorialguinea", "Gabun", "Republik Kongo", "Uganda", "Singapur", "Peru", "Ruanda", "Burundi", "Tansania", "Papua-Neuguinea", "Angola", "Seychellen", "Bolivien", "Sambia", "Mosambik", "Komoren", "Osttimor", "Salomonen", "Malawi", "Madagaskar", "Australien", "Australien", "Chile", "Namibia", "Botswana", "Simbabwe", "Vanuatu", "Fidschi", "Argentinien", "Paraguay", "Südafrika", "Neukaledonien", "Eswatini", "Uruguay", "Lesotho", "Neuseeland", "Falklandinseln"];
const LANGS = ["Englisch, Französisch", "", "Russisch", "Englisch", "", "Schwedisch", "Schwedisch, Finnisch", "", "Englisch", "", "", "", "Englisch", "Niederländisch", "Deutsch", "Polnisch", "", "Russisch", "Russisch", "", "Französisch", "Französisch, Deutsch, Niederländisch", "Französisch, Deutsch", "Tschechisch", "", "", "", "Italienisch", "Französisch, Deutsch, Italienisch", "Deutsch", "", "", "", "", "Rumänisch", "Rumänisch", "", "", "Spanisch", "Portugiesisch", "", "", "", "Griechisch", "", "", "", "", "", "Russisch", "", "", "", "", "", "", "", "", "", "Englisch", "", "Griechisch", "", "", "Englisch", "Englisch", "Spanisch", "", "", "", "", "Englisch", "", "", "", "", "", "", "Spanisch", "", "Französisch", "Französisch", "Französisch", "Englisch", "", "", "", "Englisch", "Englisch", "Französisch", "Spanisch", "", "", "", "Englisch", "Spanisch", "Spanisch", "Spanisch", "Spanisch", "Portugiesisch", "Französisch", "Englisch", "Französisch", "Englisch", "", "Französisch", "", "Spanisch", "Spanisch", "Spanisch", "Spanisch", "Englisch", "Portugiesisch", "Französisch", "Englisch", "Französisch", "Englisch", "Französisch", "Französisch", "Englisch, Französisch", "Französisch", "Englisch", "", "", "", "Englisch", "Niederländisch", "Englisch", "Französisch", "Englisch", "", "", "Spanisch", "Portugiesisch", "Portugiesisch", "Spanisch", "Französisch", "Französisch", "Englisch", "Englisch", "Spanisch", "Englisch, Französisch", "Französisch", "Englisch", "Englisch", "Portugiesisch", "Französisch", "Spanisch", "Englisch", "Portugiesisch", "Französisch", "Portugiesisch", "Englisch", "Englisch", "Französisch", "Englisch", "Englisch", "Spanisch", "Englisch", "Englisch", "Englisch", "Englisch, Französisch", "Englisch", "Spanisch", "Spanisch", "Englisch", "", "Englisch", "Spanisch", "Englisch", "Englisch", ""];
const AL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%&()*+,-/:;<=>?@[]^_{|}~";
const MAP = ["............................................AA......AAAAAAAAAA....AAAA..AA..AAAAAAAAAAAA......................ABABABABABABABABABABABABABABABABABABAB............................................................................ACACAC........................ACACACACACACACACACACACACACAC........................ACACAC....AC..........................................", "..........................................AAAAAAAAAAAAAA....AAAA..AAAAAAAAAAAAAAAAAAAAAAAAAA....................ABABABABABABABABABABABABABABABABAB..........................................................................ACAC..............AC......AC..ACACACACACACACACACACACACACACACACACACACACACACACAC..........ACAC................................................", "........ADADADADAD..........................AA....AAAAAAAAAAAAAAAA....AAAAAA..AAAAAAAAAAAAAAAAAAAA..............ABABABABABABABABABABABABABABABABAB..............................................AEAEAE......................ACAC..........ACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACAC................................", "..ADADADADADADADADADADADADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA..AAAAAAAAAAAA..AAAA..AA..AAAAAAAA..............ABABABABABABABABABABABABABABAB........................................AEAEAFAEAEAGAGACACACAC......AC..AC......ACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACAC..........", "..ADADADADADADADADADADADADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA........AAAAAAAAAAAA........ABABABABABABABABABAB................................................AEAFAFAFAFAGAGAGACACACACACAC..ACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACAC....", "ADADADADADADADADADADADADADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA....AAAAAAAAAAAAAAAA..........ABABABABABAB................AHAHAHAHAH........................AEAEAFAFAFAF..AGAGAGACACAC..ACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACAC..ACACAC....", "..ADADADADADADADADADADADADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA....AA......AA....AAAAAAAA............ABABABABAB......................AH........................AEAEAEAFAFAFAF..AGAGAGAGACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACAC............", "..ADADADADADADADADADADADADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA................AAAAAAAA......................ABABAB..............................................AEAEAEAEAFAFAF....AGAGAGAGACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACAC....ACACACACACAC....................", "......ADADADADAD..............AAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA................AAAAAAAAAA..AAAA....................................................................AEAEAEAFAFAF......ALALACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACAC..ACAC......ACAC............................", "........ADAD..AD................ADADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA..........AAAAAAAAAAAAAAAA........................................................AIAI..........AJ..AFAF......AKAKAKACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACAC................ACACACAC............................", "......AD..........................ADADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA..AAAAAAAAAAAAAAAAAAAAAA..................................................AIAIAIAI........AJAOAJ..APAPAPAQAQARARACACACACACACACACACACACACACACACACACACACASACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACACAC..................ACACAC..............................", "......................................AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA..............................................AMAM..AIAIAI..ANANAOAOAOAPAPAPAPAPARARARARACACACACACACACACACACACACACACACASASASASASASASASACACACACACACACACACACACACACACACACACACACACACACATATACACACACACACACACAC............ACAC................................", "........................................AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA..................................................AIAIAIAIAUAVAOAOAOAOAXAPAPAPAPAZAZAZAZAZAZACACACACACACACASASACACACASASASASASASASASASASACACACACACACACACACAaAaACACACACACACACACACATATATATACACACACACACACAC................................................", "..........................................AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA......AAAA..................................................AUAUAUAUAUAWAOAOAOAXAXAYAYAZAZAZAZAZAZAZAZAZACACACASASASASASASASASASASASASASASASASASASASASATAaAaAaAaAaAaAaAaAaAaAaAaAaAaATATATATATATATACACACACAC..AC................................................", "............................................ADADADADADADADADADADADADADADADADADADADAAAAAAAAAAAAAAAAADAAAAAA....AAAA....................................................AUAUAUAUAUAcAOAdAdAfAfAfAiAiAiAjAZAZAZAZACACACACACASASASASASASASASASASASASASASASASASASATATATAaAaAaAaAaAaAaAaAaAaAaAaAaAaAaATATATATATATATACACAC..AC................................................", "............................................ADADADADADADADADADADADADADADADADADADADADADAAAAAAAAADADADAAAAAA............................................................AUAUAUAUAbAbAbAbAeAgAhAhAiAiAiAi..ACAC..ACACACACAC..ASASASAkAkASASASASASASASASASASATATATATATATATAaAaAaAaAaAaAaAaAaAaATATATATATATATATATACACAC....Al................................................", "............................................ADADADADADADADADADADADADADADADADADADADADADAAADADADADAD............................................................AmAmAmAmAmAUAUAU....AbAb..AgAgAhApApAp............ACAtACAC....ASASAkAkAkAkAkASASASASASASASATATATATATATATATAaAaAaAaAaAaAaATATATATATATATATATATATAC......AlAlAl..............................................", "............................................ADADADADADADADADADADADADADADADADADADADADADADADADADADAD............................................................AnAnAmAmAmAm......Ab....AbAbAoAqArApAsAsAsAsAsAsAsAsAsAuAvAv....AwAwAwAwAkAkAkAkAkAxAxATATATATATATATATATATATATATATATATATATATATATATATATATAyAy..........Al..................................................", "............................................ADADADADADADADADADADADADADADADADADADADADADADADADAD................................................................AnAmAmAmAm................Ab..ArAr..AsAsAsAsAsAsAsAsAsA2A2Av....AwAwAwAwAwAkAkA4A4A4ATATATATATATATATATATATATATATATATATATATATATAT......AyAy............Al..................................................", "..............................................ADADADADADADADADADADADADADADADADADADADADADADAD....................................................................AmAmAm....AzAzAzA0....Ab......Ar..ArAsAsAsAsAsAsAsA1A2A2A2A2A2A2A2A2AwAwAwA3A3A3A4ATATATATATATATATATATATATATATATATATATATATATATATAT....A5A5......AlAlAl..................................................", "..............................................ADADADADADADADADADADADADADADADADADADADADADADAD......................................................................A6A6AzAzAzAzAzA0....A7................A9..A#A#A#A1A1A2A2A2A2A2A2A2A2A3A3A3A3A3A$A$A%ATATATATATATATATATATATATATATATATATATATATAT......A5A5..AlAlAlAl....................................................", "..................................................ADADADADADADADADADADADADADADADADADADADAD....................................................................A6A6A6A6AzAzAzAzAzA0A0A8......A8............A!A#A1A1A1A1A2A2A2A2A2A2A2A3A3A3A3A3A$A$A%A%ATATATATATATATATATATATATATATATATATATATATATAT........AlAl..........................................................", "....................................................A&A&A&A&A&ADADADADADADADADADADADADAD......................................................................A6A6A6AzAzAzAzAzAzAzA8A8A8A8..A8A8A8A(A(A(A(A!A*A)A)A1A1A1A2A2A2A2A2A2A2A3A3A$A$A$A$A%A%A%ATATATATATATATATATATATATATATATATATATATATAT......................................................................", "....................................................A&A&A&A&A&A&A&A&ADADAD..........ADAD....................................................................A6A6AzAzAzAzAzAzAzAzAzA8A8A8A8A8A8A8A(A(A(A(A(A)A)A)A)A)A)A)..A2A2A2A2A2A2A$A$A$A$A$A%A%A%A%A+A+ATATATATATA%ATATATATATATATATATATATATAT......................................................................", "......................................................A&..A&A&A&A&A&ADAD..............AD..................................................................A6A6A6AzAzAzAzAzAzAzAzAzA8A8A8A8A8A8A8A(A(A(A(A(..A)A)A)A)A)A)A)..A2A2A2A2A2A$A$A$A$A%A%A%A%A%A%A%A+A+A%A:A%A%A<ATATATATATATATATATATAT........................................................................", "........................................................A&..A&A&A&A&A&....................A,............................................................A6A6A-A-A-AzAzAzAzAzAzAzAzA8A8A8A8A8A8A8A(A(A(A(A(A(A)A)A)A)A)A)A)A)..A/..A2A2A$A$A$A$A%A%A%A%A%A%A%A%A%A;A;A%A<A<ATATATATATATATATATATATA=......................................................................", "..............................................................A&A&A&A&..............A>A>................................................................A6A?A-A-A-A@A@AzAzAzAzAzAzAzA[A8A8A8A8A8A(A(A(A(A(A(..A)A)A)A)A)A)A)A/A/A_A_........A%A%A%A%A%A%A%A%A%A%A;A;A%A<A<A<ATATA|ATATATATATAT..A=......................................................................", "..............................................................A&A&A&A&A&......A&A&......A>A>A>..........................................................A-A-A-A-A-A@A@A@A@AzAzAzA[A[A[A[A]A]A8A8A^A^A^A^A^A^A^..A)A)A)A)A)A)A)A)A_A_..........A%A%A%A%A%A%A%A%A%....A<A<A<A<A{A{A|A|..AT................................................................................", "............AD..................................................A&A&A&A&..A&A&A&..........A~..BABB......................................................A-A-A-A-A-A@A@A@A@A@A[A[A[A[A[A[A]A]A]A]A^A^A^A^A^A^A^..A)A)A)A)A)A)A_A_A_..............A%A%A%A%A%A%A%........A<A<BEBEA{A{..ATAT................................................................................", "....................................................................A&A&A&A&A&A}........................................................................A-A-A-A-A-A@A@A@A@A@A[A[A[A[A[A[A]A]A]A]A^A^A^A^A^A^A^BC..A)BDBDBDBDA_..................A%A%A%A%A%............A<A<BEBEBEA{A|............BF......................................................................", "..........................................................................A&BGBGBIBI............................................................BK....BLBLBLA@A@A@A@A@A@A[A[A[A[A[A[A[A]A]A]A]A^A^A^A^A^A^A^BCBC..BDBDBDBDBD......................A%A%A%..................BEBEBEBEA{A|..........BF......................................................................", "..............................................................................BHBJBJBJ................................................................BLBMBLA@A@A@A@BNBNBNA[BOBOA[BOBOA]A]A]A]A^A^A^A^A^A^A^BPBPBPBQBD............................A%A%A%..................A<BEBRBRBRA|............BF....................................................................", "..................................................................................BJ..........BUBVBVBV....BW............................................BXBYBYBYA@BNBNBbBcBcBOBOBOBOBOBeA]A]A]A^A^A^A^A^BgBPBPBPBPBhBhBhBiBi........................A%A%..................A<....BRA|A|............BFBF..................................................................", "....................................................................................BSBTBT..BUBUBVBVBVBVBVBV..............................................BZBZBYBaBaBaBbBdBOBOBOBOBOBeA]A]A]BfBfBgBgBgBgBgBPBPBPBPBPBhBhBi..........................A%..Bj................BE....A|................BFBF..................................................................", "..........................................................................................BUBUBUBUBVBVBVBVBVBk..............................................BmBmBaBaBbBbBdBOBOBOBOBOBeBeBfBfBfBfBfBgBgBgBgBPBPBPBPBPBPBiBi..............................Bj..................BE..............Bq......BF..................................................................", "..........................................................................................BUBUBUBUBUBVBVBVBVBkBlBlAU..........................................BmBaBaBaBb......BOBeBeBeBfBfBfBfBfBfBnBgBgBgBoBPBPBPBPBiBi................................................Bp..BqBq..........BqBq..........................................................................", "..........................................................................................BUBUBUBUBUBVBVBsBsBkBlBlAUBs............................................................BeBeBeBwBnBnBnBnBnBnBxBxBoBoBoBoBiBiBi................................................BpBpBqBq........BqBqBp..........................................................................", "........................................................................................BrBUBUBUBUBsBsBsBsBsBsBsBsBsBs........................................................Bt..BuBvBwBwBnBnBnBnBnBnBxBxBoBoBoBiBi......................................................BpBpBy....BpBpBpBpBp..........................................................................", "......................................................................................BrBrBrBzBUBUBsBsBsBsBsBsBsBsBsBsBsBs......................................................BvBvBvBwBwBnBnBnBnBnB0BxBxBoBoBoBo..........................................................BpBp......BpBpBpBp..Bp........BpBp..........................................................", "........................................................................................BrBzBzBzBzBsBsBsBsBsBsBsBsBsBsBsBsBsBsBs..................................................BvBwBwBnBnBnBnBnBnB1B2B2B2B2Bo............................................................BpBpBp....BpBpBp..BpBp......Bp..BpBpBpBpB3B3................................................", "......................................................................................BzBzBzBzBzBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBs................................................BnBnBnBnBnBnBnBnBnB2B2B2B2B2..............B5................................................Bp............Bp................BpBpB3B3B3....B3........................................", "........................................................................................BzBzBzBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBs..............................................B4B4BnBnBnBnBnBnBnB2B2B2B2B2..................................................................BpBpBpBp........................BpB3B3B3B3............................................", "........................................................................................BzBzBzBzBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBsBs..............................................B4B4B4B4B4BnBnBnBnB7B2B2B2B2....................................................................................B!..............B3B3..B3B3........B#................................", "..........................................................................................BzBzBzBzB6B6BsBsBsBsBsBsBsBsBsBsBsBsBsBsBs..................................................B4B4B4B4BnBnBnB7B7B7B2B2B2B8B9....................................................................................................................................................", "............................................................................................BzBzBzBzB6B6B6BsBsBsBsBsBsBsBsBsBsBsBs..................................................B4B4B4B4B4B4B7B7BnB7B$B8B8B8B8......B%........................................................................B&......B(B(B(......B(................................................", "............................................................................................BzBzBzB6B6B6B6B6BsBsBsBsBsBsBsBsBsBsBs..................................................B4B4B4B4B4B7B7B7B7B8B8B$B8B8B8....B%B%..........................................................................B(B(B(B(B(B(....B(B(B(..............................................", "................................................................................................BzB6B6B6B6B6B6BsBsBsBsBsBsBsBsBsBs..................................................B4B4B4B4B4B7B7B7B,B,B8B8B8B8....B%B%B%........................................................................B(B(B(B(B(B(B(B(B(B(B(B(....................B-..........B/............", "..................................................................................................B)B6B6B6B6B6BsBsBsBsBsBsBsBsBs....................................................B*B*B*B*B+B+B+B,B,B,B8B8........B%B%B%......................................................................B(B(B(B(B(B(B(B(B(B(B(B(B(B(............................................", "..................................................................................................B)B6B6B6B;B;BsBsBsBsBsBsBsBsBs......................................................B*B*B*B+B+B+B+B,B,B8B8........B%B%....................................................................B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(..............B=..........................", "..................................................................................................B)B:B:B:B;B;B;BsBsBsBsBsBsBs........................................................B*B*B*B+B+B+B+B<B<B8B8......B%B%B%..................................................................B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(........................................", "................................................................................................B)B)B:B:B:B:B:B;B;BsBsBs..............................................................B*B*B*B+B+B+B<B<B<B8..........B%B%..................................................................B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(......................................", "................................................................................................B)B)B:B:B:B:B:B;B:BsBsBs..............................................................B*B*B*B<B<B<B<B<B>B<................................................................................B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(......................................", "................................................................................................B)B:B:B:B:B:B:B:BsBsBsBs................................................................B<B<B<B<B<B<B@B<..................................................................................B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(......................................", "................................................................................................B)B:B:B:B:B:B:B?BsBsBs....................................................................B<B<B<B<B<B<......................................................................................B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(B(......................................", "................................................................................................B)B:B:B:B:B:B:B?B?B?......................................................................B<B<B<B<B<........................................................................................B(B(B(B(B(........B(B(B(B(B(B(B(B(B(........................................", "................................................................................................B)B:B:B:B:B:B:B?B?..........................................................................B<..............................................................................................B(..................B(B(B(B(B(B(B(..........................................", "..............................................................................................B)B:B:B:B:B:B:B:B:....................................................................................................................................................................................................B(B(B(B(B(........................B[................", "..............................................................................................B)B:B:B:B:B:B:B:........................................................................................................................................................................................................B(B(B(..........................B[B[..............", "..............................................................................................B)B:B:B:B:B:..............................................................................................................................................................................................................B(B(........................B[B[................", "..............................................................................................B)B:B:B:B:..................................................................................................................................................................................................................B(......................B[B[..................", "..............................................................................................B)B:B:B:........................................................................................................................................................................................................................................B[B[B[....................", "............................................................................................B)B)B:B:B:..........................................................................................................................................................................................................................................B[......................", "............................................................................................B)B:B:B:B:..................................................................................................................................................................................................................................................................", "..............................................................................................B)B:B:........B]..........................................................................................................................................................................................................................................................", "..............................................................................................B)B)B)....................................................................................................................................................................................................................................................................", "..................................................................................................B)B:.................................................................................................................................................................................................................................................................."];

/** The share of full height at u radii from the pointer: 1 → .31 at 42% → 0 at the edge and beyond. */
const falloff = (u) => (u <= 0 ? 1 : u <= 0.417 ? 1 - (u / 0.417) * 0.6875 : u <= 1 ? 0.3125 * (1 - (u - 0.417) / 0.583) : 0);

// Welche Sprachen man lernen kann, hängt von der Ausgangssprache ab.
const FROM = {
  de: ["Englisch", "Französisch", "Spanisch", "Italienisch", "Portugiesisch", "Niederländisch", "Schwedisch", "Polnisch", "Tschechisch", "Russisch", "Griechisch"],
  en: ["Deutsch", "Französisch", "Spanisch", "Italienisch", "Portugiesisch", "Niederländisch", "Schwedisch", "Finnisch", "Polnisch", "Tschechisch", "Rumänisch", "Russisch", "Griechisch"],
};
let active = new Set(FROM.de);
const LANG_EN = { Englisch: "English", Deutsch: "German", "Französisch": "French", Spanisch: "Spanish", Italienisch: "Italian", Portugiesisch: "Portuguese", "Niederländisch": "Dutch", Schwedisch: "Swedish", Finnisch: "Finnish", Polnisch: "Polish", Tschechisch: "Czech", "Rumänisch": "Romanian", Russisch: "Russian", Griechisch: "Greek" };
// Englische Seite: Länder- und Sprachnamen auf Englisch (intern bleiben die deutschen Namen der Schlüssel).
const NAMES_EN = ["Canada", "Greenland", "Russia", "United States", "Norway", "Sweden", "Finland", "Iceland", "United Kingdom", "Denmark", "Latvia", "Estonia", "Ireland", "Netherlands", "Germany", "Poland", "Lithuania", "Belarus", "Kazakhstan", "China", "France", "Belgium", "Luxembourg", "Czechia", "Slovakia", "Ukraine", "Mongolia", "Italy", "Switzerland", "Austria", "Croatia", "Hungary", "Bosnia and Herzegovina", "Serbia", "Romania", "Moldova", "Uzbekistan", "Japan", "Spain", "Portugal", "Albania", "Bulgaria", "North Macedonia", "Greece", "Turkey", "Georgia", "Armenia", "Azerbaijan", "Turkmenistan", "Kyrgyzstan", "North Korea", "Algeria", "Tunisia", "Iraq", "Iran", "Afghanistan", "Tajikistan", "South Korea", "Morocco", "Malta", "Libya", "Cyprus", "Israel", "Syria", "Pakistan", "India", "Mexico", "Egypt", "Saudi Arabia", "Jordan", "Nepal", "Bahamas", "Mauritania", "United Arab Emirates", "Bhutan", "Bangladesh", "Myanmar", "Taiwan", "Cuba", "Western Sahara", "Mali", "Niger", "Chad", "Sudan", "Oman", "Laos", "Vietnam", "Belize", "Jamaica", "Haiti", "Dominican Republic", "Eritrea", "Yemen", "Thailand", "Philippines", "Guatemala", "El Salvador", "Honduras", "Nicaragua", "Cape Verde", "Senegal", "Gambia", "Burkina Faso", "Nigeria", "Ethiopia", "Djibouti", "Cambodia", "Costa Rica", "Panama", "Colombia", "Venezuela", "Trinidad and Tobago", "Guinea-Bissau", "Guinea", "Sierra Leone", "Côte d’Ivoire", "Ghana", "Benin", "Togo", "Cameroon", "Central African Republic", "South Sudan", "Somaliland", "Somalia", "Sri Lanka", "Guyana", "Suriname", "Liberia", "DR Congo", "Kenya", "Indonesia", "Malaysia", "Ecuador", "Brazil", "São Tomé and Príncipe", "Equatorial Guinea", "Gabon", "Republic of the Congo", "Uganda", "Singapore", "Peru", "Rwanda", "Burundi", "Tanzania", "Papua New Guinea", "Angola", "Seychelles", "Bolivia", "Zambia", "Mozambique", "Comoros", "Timor-Leste", "Solomon Islands", "Malawi", "Madagascar", "Australia", "Australia", "Chile", "Namibia", "Botswana", "Zimbabwe", "Vanuatu", "Fiji", "Argentina", "Paraguay", "South Africa", "New Caledonia", "Eswatini", "Uruguay", "Lesotho", "New Zealand", "Falkland Islands"];
const isEn = () => document.documentElement.lang === "en";
const nameOf = (k) => (isEn() ? NAMES_EN[k] : NAMES[k]);
const langsSay = (k) => (isEn() ? langsOf(k).split(", ").map((n) => LANG_EN[n] || n).join(", ") : langsOf(k));
const langsOf = (k) => (LANGS[k] ? LANGS[k].split(", ").filter((n) => active.has(n)).join(", ") : "");

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let R = value, over = null;
  const W = COLS * CW, H = ROWS * CH;
  const C = Cam(0, 0.5, 0.98);
  fit(C, [[-4, -4, HMAX + 4], [W + 4, H + 4, -PB], [-4, H + 4, -PB], [W + 4, -4, HMAX + 4]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const [br, bi] = rings(-4, -4, W + 4, H + 4, 8, 1.6);
  put(solid(g), prism(P, front, br, bi, -PB, 0));

  // Row by row from the north, which is the far edge: appending is painting back to front.
  const cols = [], cell = new Map();
  MAP.forEach((row, j) => {
    for (let i = 0; i < COLS; i++) {
      const code = row.slice(2 * i, 2 * i + 2);
      if (code === "..") continue;
      const k = AL.indexOf(code[0]) * AL.length + AL.indexOf(code[1]);
      const x0 = i * CW + 0.3, y0 = j * CH + 0.5;
      const [ring, inner] = rings(x0, y0, x0 + CW - 0.6, y0 + CH - 1, 0.6, 0.3);
      const jit = ((i * 7 + j * 13) % 5) * 0.1, h0 = (langsOf(k) ? 2.2 : 0.9) + jit;
      const c = { i, j, k, ring, inner, jit, h0, sp: spring(h0, { eps: 0.05 }), el: solid(g), drawn: NaN };
      if (langsOf(k)) c.el.sil.classList.add("hi");
      cols.push(c); cell.set(i + "," + j, c);
    }
  });

  function draw(c) {
    const h = Math.max(0.6, c.sp.x);
    if (Math.abs(h - c.drawn) < 0.02) return;
    c.drawn = h;
    put(c.el, prism(P, front, c.ring, c.inner, 0, h));
  }
  const B = register(stage, (dt) => {
    let m = false;
    for (const c of cols) { if (stepS(c.sp, dt)) m = true; draw(c); }
    return m;
  });
  bag.add(B.unregister);

  // Kleine Inseln sind schwer zu treffen: über dem Meer zählt die nächste Säule im Umkreis von SNAP.
  const SNAP = 9;
  function near(p) {
    const ci = Math.floor(p[0] / CW), cj = Math.floor(p[1] / CH);
    const hit = cell.get(ci + "," + cj);
    if (hit) return hit;
    let best = null, bd = SNAP;
    for (let di = -4; di <= 4; di++) for (let dj = -2; dj <= 2; dj++) {
      const c = cell.get((ci + di) + "," + (cj + dj));
      if (!c) continue;
      const d = Math.hypot((c.i + 0.5) * CW - p[0], (c.j + 0.5) * CH - p[1]);
      if (d < bd) { bd = d; best = c; }
    }
    return best;
  }
  function retarget() {
    for (const c of cols) {
      if (!over) { c.sp.t = c.h0; continue; }
      const dx = ((c.i + 0.5) * CW - over[0]) / CW, dy = ((c.j + 0.5) * CH - over[1]) / CH;
      c.sp.t = Math.max(c.h0, HMAX * falloff(Math.hypot(dx, dy) / R));
    }
    const c = over && near(over);
    read.textContent = !over ? "rest" : !c ? (isEn() ? "Sea" : "Meer") : langsOf(c.k) ? nameOf(c.k) + " · " + langsSay(c.k) : nameOf(c.k);
    B.wake();
  }
  // Klick auf eine Sprache in der Liste: ihre Länder steigen und pulsieren ein paar Sekunden orange, der Rest tritt ins Dunkel.
  let focusT = 0, focus = null;
  const clearFocus = () => {
    clearTimeout(focusT); focus = null;
    stage.classList.remove("is-focus");
    for (const c of cols) c.el.g.classList.remove("pulse");
    retarget();
  };
  stage.zeige = (name, ms = 4200) => {
    clearTimeout(focusT); focus = name; over = null;
    stage.classList.add("is-focus");
    for (const c of cols) {
      const on = !!langsOf(c.k) && langsOf(c.k).split(", ").some((n) => n === name || LANG_EN[n] === name);
      c.el.g.classList.toggle("pulse", on);
      c.sp.t = on ? c.h0 + 7 : c.h0;
    }
    // Die Lesezeile spricht die Sprache der Seite, egal aus welcher Liste der Name kommt.
    const de = Object.keys(LANG_EN).find((d) => LANG_EN[d] === name) || name;
    read.textContent = isEn() ? (LANG_EN[de] || name) : de;
    B.wake();
    focusT = setTimeout(clearFocus, ms);
  };
  bag.add(() => clearTimeout(focusT));
  stage.sprachen = (from) => {
    if (focus) clearFocus();
    active = new Set(FROM[from] || FROM.de);
    for (const c of cols) { const on = !!langsOf(c.k); c.h0 = (on ? 2.2 : 0.9) + c.jit; c.el.sil.classList.toggle("hi", on); }
    retarget();
  };

  bag.add(pointer(stage, {
    move: (p) => { if (focus) clearFocus(); over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

// Auf dem Handy: ein Globus aus Landpunkten. Wischen quer über die Kugel dreht ihn,
// er rastet am nächsten Land mit einer App-Sprache ein.
function mountGlobe({ stage, svg, read }, value) {
  const { tween, tset, tval, tdone, poly, rad, reducedMotion } = HL;
  const bag = disposer();
  const RB = 60, ZC = 96, TILT = rad(23.5);
  // Auf dem Handy füllt die Kugel die ganze Breite: eine quadratische Bühne.
  svg.setAttribute("viewBox", "0 -40 400 400");
  const C = Cam(45, 0.5, 3.12);
  fit(C, [[0, 0, ZC - RB], [0, 0, ZC + RB], [-RB, RB, ZC], [RB, -RB, ZC]], 200, 160);
  const P = proj(C);
  // Die Blickrichtung: die eine Richtung, die P nicht sieht.
  const o = P(0, 0, 0), e = [P(1, 0, 0), P(0, 1, 0), P(0, 0, 1)].map((q) => [q[0] - o[0], q[1] - o[1]]);
  let V = [e[1][0] * e[2][1] - e[2][0] * e[1][1], e[2][0] * e[0][1] - e[0][0] * e[2][1], e[0][0] * e[1][1] - e[1][0] * e[0][1]];
  const vn = Math.hypot(...V); V = V.map((x) => x / vn); if (V[2] < 0) V = V.map((x) => -x);
  const cs = Math.cos(TILT), sn = Math.sin(TILT);
  const tw = (x, y, z) => [x, y * cs - z * sn, y * sn + z * cs];
  const dotV = (q) => q[0] * V[0] + q[1] * V[1] + q[2] * V[2];
  const FRONT = Math.atan2(V[1] * cs + V[2] * sn, V[0]);
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  // Ein Punkt je 4°-Feld Land, aus derselben Karte wie auf dem Desktop.
  const pts = [];
  for (let j = 0; j < ROWS; j += 2) for (let i = 0; i < COLS; i += 2) {
    let code = "..";
    for (const [dj, di] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { const c = MAP[j + dj] ? MAP[j + dj].slice(2 * (i + di), 2 * (i + di) + 2) : ".."; if (c !== "..") { code = c; break; } }
    if (code === "..") continue;
    const k = AL.indexOf(code[0]) * AL.length + AL.indexOf(code[1]);
    pts.push({ la: rad(Math.round(75 - 2.03 * (j + 1))), lo: -rad(((2 * i - 166 + 180) % 360) - 180), k });
  }
  const cent = new Map();
  for (const q of pts) { const c = cent.get(q.k) || [0, 0, 0]; c[0] += Math.cos(q.lo); c[1] += Math.sin(q.lo); c[2]++; cent.set(q.k, c); }
  let det = [], home = null;
  function detents() {
    det = [];
    cent.forEach((c, k) => { if (langsOf(k) && c[2] >= 3) det.push({ k, th: FRONT - Math.atan2(c[1], c[0]) }); });
    home = det.find((d) => NAMES[d.k] === "Frankreich") || det[0];
  }
  detents();
  const nearest = (th) => det.reduce((b, d) => (Math.abs(wrap(d.th - th)) < Math.abs(wrap(b.th - th)) ? d : b));

  const g = mk("g", {}, svg);
  const u = [V[1], -V[0], 0], ul = Math.hypot(...u), U = u.map((x) => x / ul);
  const Wv = [V[1] * U[2] - V[2] * U[1], V[2] * U[0] - V[0] * U[2], V[0] * U[1] - V[1] * U[0]];
  const rim = [];
  for (let n = 0; n < 72; n++) { const t = (n / 72) * 2 * Math.PI, a = Math.cos(t), b = Math.sin(t); rim.push(P(RB * (a * U[0] + b * Wv[0]), RB * (a * U[1] + b * Wv[1]), ZC + RB * (a * U[2] + b * Wv[2]))); }
  const STYLE = window.__globeStyle || "tiles";
  const ball = mk("path", { class: "sil", d: poly(rim) }, g);
  if (STYLE === "glow") {
    const defs = mk("defs", {}, svg), gr = mk("radialGradient", { id: "gv-atm", cx: "0.42", cy: "0.38", r: "0.62" }, defs);
    mk("stop", { offset: "0", class: "gv-s0" }, gr); mk("stop", { offset: "0.78", class: "gv-s1" }, gr); mk("stop", { offset: "1", class: "gv-s2" }, gr);
    ball.setAttribute("style", "fill:url(#gv-atm)");
  }
  const grat = STYLE === "pins" ? mk("path", { class: "gv-grat" }, g) : null;
  const halo = STYLE === "glow" ? mk("g", {}, g) : null;
  // Jedes Landfeld ist eine kleine Säule, die aus der Kugel steht, wie auf der Desktop-Karte.
  const pg = mk("g", {}, g);
  // Kacheln: alle Punkte einer Farbe sind EIN Pfad. Hunderte Kreise mit cx/cy hätten bei jedem Bild Hunderte Stil-Neuberechnungen ausgelöst.
  const TL = STYLE === "tiles" ? { land: mk("path", { class: "gv land" }, pg), lang: mk("path", { class: "gv lang" }, pg), dim: mk("path", { class: "gv lang dim" }, pg), on: mk("path", { class: "gv on" }, pg) } : null;
  if (TL) for (const q of pts) { q.vis = true; }
  else for (const q of pts) { q.el = mk(STYLE === "saeulen" ? "path" : "circle", { class: "st sil" }, pg); q.cls = ""; q.vis = true; if (halo) { q.h = mk("circle", { class: "gv halo", r: 0 }, halo); } }
  const pin = STYLE === "pins" ? { line: mk("path", { class: "gv pinline" }, g), head: mk("circle", { class: "gv pinhead", r: 0 }, g) } : null;
  const [cx, cy] = P(0, 0, ZC), rs = Math.hypot(rim[0][0] - cx, rim[0][1] - cy);

  const span = rad(300);
  const NONE = { k: -1 }, SPIN = 0.16;
  let chosen = NONE, drawn = NaN, th = home.th, tw0 = null, riseTw = tween(1), frame = 0;
  const H0 = 0.07, H1 = 0.045, HUP = 0.34, CAP = 1.3;
  function pick(d) {
    if (d === chosen) return;
    chosen = d; drawn = NaN;
    riseTw = tween(0); tset(riseTw, 1, performance.now(), 0);
  }
  // Eine Säule als Kapsel zwischen zwei Bildpunkten: zwei Kanten und zwei runde Enden.
  function capsule(b, t) {
    let dx = t[0] - b[0], dy = t[1] - b[1]; const L = Math.hypot(dx, dy) || 1;
    const nx = (-dy / L) * CAP, ny = (dx / L) * CAP, f = (n) => n.toFixed(1);
    return `M${f(b[0] + nx)} ${f(b[1] + ny)}L${f(t[0] + nx)} ${f(t[1] + ny)}A${CAP} ${CAP} 0 0 0 ${f(t[0] - nx)} ${f(t[1] - ny)}L${f(b[0] - nx)} ${f(b[1] - ny)}A${CAP} ${CAP} 0 0 0 ${f(b[0] + nx)} ${f(b[1] + ny)}Z`;
  }
  const toW = (la, lo) => { const l = lo + th, c = Math.cos(la); return tw(c * Math.cos(l), c * Math.sin(l), Math.sin(la)); };
  const S = (w, k = 1) => P(RB * k * w[0], RB * k * w[1], ZC + RB * k * w[2]);
  function drawTiles(rv) {
    const out = { land: "", lang: "", dim: "", on: "" };
    for (const q of pts) {
      const w = toW(q.la, q.lo), z = dotV(w);
      if (z <= 0.03) continue;
      const on = q.k === chosen.k, p = S(w);
      const key = on ? "on" : langsOf(q.k) ? (chosen.k < 0 ? "lang" : "dim") : "land";
      const r = 2.9 * (0.3 + 0.7 * z) * (on ? 1 + 0.6 * rv : 1), x = p[0] - r;
      out[key] += `M${x.toFixed(1)} ${p[1].toFixed(1)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`;
    }
    for (const k in out) TL[k].setAttribute("d", out[k]);
  }
  function drawAlt(rv) {
    if (TL) { drawTiles(rv); return; }
    let sx = 0, sy = 0, n = 0, top = 1e9;
    for (const q of pts) {
      const w = toW(q.la, q.lo), z = dotV(w), vis = z > 0.03;
      if (vis !== q.vis) { q.vis = vis; q.el.setAttribute("display", vis ? "inline" : "none"); if (q.h) q.h.setAttribute("display", vis ? "inline" : "none"); }
      if (!vis) continue;
      const on = q.k === chosen.k, lang = !!langsOf(q.k), p = S(w);
      const r = STYLE === "tiles" ? 2.9 * (0.3 + 0.7 * z) * (on ? 1 + 0.6 * rv : 1) : STYLE === "glow" ? (1.5 + (on ? 1.2 * rv : 0)) * (0.45 + 0.55 * z) : 1.15 + (on ? 0.5 * rv : 0);
      q.el.setAttribute("cx", p[0].toFixed(1)); q.el.setAttribute("cy", p[1].toFixed(1)); q.el.setAttribute("r", r.toFixed(2));
      const cls = on ? "gv on" : lang ? (chosen.k < 0 ? "gv lang" : "gv lang dim") : "gv land";
      if (cls !== q.cls) { q.cls = cls; q.el.setAttribute("class", cls); }
      if (q.h) { q.h.setAttribute("cx", p[0].toFixed(1)); q.h.setAttribute("cy", p[1].toFixed(1)); q.h.setAttribute("r", on ? (9 * rv * (0.5 + 0.5 * z)).toFixed(1) : 0); }
      if (on) { sx += p[0]; sy += p[1]; n++; }
    }
    if (grat) {
      let d = "";
      const line = (f) => { let open = false; for (let i = 0; i <= 60; i++) { const w = f(i / 60), z = dotV(w); if (z <= 0) { open = false; continue; } const p = S(w); d += (open ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); open = true; } };
      for (let lo = 0; lo < 360; lo += 30) line((t) => toW(rad(-90 + 180 * t), rad(lo)));
      for (let la = -60; la <= 60; la += 30) line((t) => toW(rad(la), rad(360 * t)));
      grat.setAttribute("d", d);
    }
    if (pin) {
      if (n) { const bx = sx / n, by = sy / n, hy = by - 34 * rv; pin.line.setAttribute("d", `M${bx.toFixed(1)} ${by.toFixed(1)}L${bx.toFixed(1)} ${hy.toFixed(1)}`); pin.head.setAttribute("cx", bx.toFixed(1)); pin.head.setAttribute("cy", hy.toFixed(1)); pin.head.setAttribute("r", (6 * rv).toFixed(1)); }
      else { pin.line.setAttribute("d", ""); pin.head.setAttribute("r", 0); }
    }
  }
  function draw() {
    const rv = tval(riseTw, performance.now()), key = th + rv * 1e-3;
    if (key === drawn) return;
    drawn = key;
    if (STYLE !== "saeulen") { drawAlt(rv); return; }
    const order = [];
    for (const q of pts) {
      const l = q.lo + th, c = Math.cos(q.la), w = tw(c * Math.cos(l), c * Math.sin(l), Math.sin(q.la));
      const z = dotV(w), vis = z > 0.04;
      if (vis !== q.vis) { q.vis = vis; q.el.setAttribute("display", vis ? "inline" : "none"); }
      if (!vis) continue;
      const on = q.k === chosen.k, lang = !!langsOf(q.k);
      // Senkrecht nach oben, wie die Säulen der Desktop-Karte: so sieht man die Höhe auch vorne in der Mitte.
      const h = RB * ((lang ? H0 : H1) + (on ? HUP * rv : 0));
      q.el.setAttribute("d", capsule(P(RB * w[0], RB * w[1], ZC + RB * w[2]), P(RB * w[0], RB * w[1], ZC + RB * w[2] + h)));
      // Ist ein Land gewählt, treten die anderen Sprachländer ins Grau zurück: nur eines leuchtet.
      const cls = on ? "st hi is-on" : lang && chosen.k < 0 ? "st hi" : "st sil";
      if (cls !== q.cls) { q.cls = cls; q.el.setAttribute("class", cls); }
      q.z = z + (on ? 2 : 0); order.push(q);
    }
    // Hinten zuerst malen; die Reihenfolge ändert sich langsam, also nur alle paar Bilder neu.
    if (frame++ % 8 === 0 || rv < 1) { order.sort((a, b) => a.z - b.z); for (const q of order) pg.appendChild(q.el); }
  }
  // Unberührt dreht sich der Globus langsam; die Schleife schläft außerhalb des Bildschirms.
  // Der Drehring unter der Kugel (nach dem Rotary Dial von GooseUI, MIT): ein großer Ring mit den
  // Sprachländern, von dem man den oberen Bogen sieht. Die feste Marke oben zeigt das gewählte Land.
  // Man zieht den Ring, der Globus dreht mit; dreht sich der Globus selbst, läuft der Ring mit.
  const TAU = 2 * Math.PI, SKALA = (window.__ringMode || "skala") === "skala", SLOT = SKALA ? 58 : 118, RH = SKALA ? 126 : 64, TOP = SKALA ? 60 : 24, K = SKALA ? -1 : 1;
  let dial = false, ring = [], N = 1, fNow = 0, lastV = -1, Rpx = 300;
  const knob = document.createElement("div");
  knob.className = "globe-dial globe-ring" + (SKALA ? " is-skala" : "");
  knob.tabIndex = 0;
  knob.setAttribute("role", "slider");
  knob.setAttribute("aria-valuemin", "0");
  const label = () => knob.setAttribute("aria-label", document.documentElement.lang === "en" ? "Turn the globe" : "Globus drehen");
  label();
  const NS = "http://www.w3.org/2000/svg";
  const rs0 = document.createElementNS(NS, "svg");
  rs0.setAttribute("aria-hidden", "true");
  knob.append(rs0);
  const track = document.createElementNS(NS, "path"); track.setAttribute("class", "ring-track");
  const ticks = document.createElementNS(NS, "path"); ticks.setAttribute("class", "ring-ticks");
  const words = document.createElementNS(NS, "g");
  const mark = document.createElementNS(NS, "path"); mark.setAttribute("class", "ring-mark");
  const fineP = document.createElementNS(NS, "path"); fineP.setAttribute("class", "ring-fine");
  const nameT = document.createElementNS(NS, "text"); nameT.setAttribute("class", "ring-word is-on"); nameT.setAttribute("text-anchor", "middle");
  rs0.append(track, fineP, ticks, words, mark);
  const langT = document.createElementNS(NS, "text"); langT.setAttribute("class", "ring-lang"); langT.setAttribute("text-anchor", "middle");
  if (SKALA) rs0.append(nameT, langT);
  (stage.closest(".map__crop") || stage).after(knob);
  // Die Ringplätze: alle Sprachländer, nach ihrer Lage auf dem Globus geordnet, in gleichen Abständen.
  const s0 = () => ring.length ? ring[0].t : 0;
  function build() {
    const m = (a) => ((a % TAU) + TAU) % TAU;
    ring = det.map((d) => ({ d, t: m(d.th) })).sort((a, b) => a.t - b.t);
    N = Math.max(ring.length, 1);
    Rpx = (SLOT * N) / TAU;
    knob.setAttribute("aria-valuemax", String(N - 1));
    words.replaceChildren();
    for (const it of ring) { const t = document.createElementNS(NS, "text"); t.setAttribute("text-anchor", "middle"); t.textContent = nameOf(it.d.k); it.el = t; words.append(t); }
    fNow = fOf(th); lastV = -1; layout();
  }
  // Globuswinkel → Ringstelle und zurück, stückweise linear zwischen den Ländern, ohne Anschlag.
  // Skalenband: das Band läuft gleichmäßig mit dem Globus (ein Grad Globus = ein Grad Band), die langen Striche sitzen an der echten Lage der Länder.
  const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function nearIdx(a) { let bi = 0, bd = Infinity; ring.forEach((it, i) => { const g = Math.abs(wrapA(it.t - a)); if (g < bd) { bd = g; bi = i; } }); return bi; }
  function fOf(a) {
    if (SKALA) return ((a - s0()) * N) / TAU;
    const c = Math.floor((a - s0()) / TAU), t = a - c * TAU;
    let i = 0; while (i < N - 1 && ring[i + 1].t <= t) i++;
    const a0 = ring[i].t, a1 = i < N - 1 ? ring[i + 1].t : ring[0].t + TAU;
    let f = c * N + i + (t - a0) / Math.max(a1 - a0, 1e-6);
    return f + Math.round((fNow - f) / N) * N;
  }
  function thOf(f) {
    if (SKALA) return s0() + (f * TAU) / N;
    const c = Math.floor(f / N), r = f - c * N, i = Math.floor(r), fr = r - i;
    const a0 = ring[i].t, a1 = i < N - 1 ? ring[i + 1].t : ring[0].t + TAU;
    const t = a0 + fr * (a1 - a0) + c * TAU;
    return t + Math.round((th - t) / TAU) * TAU;
  }
  let W = 0;
  function layout() {
    W = knob.clientWidth || 300;
    rs0.setAttribute("viewBox", `0 0 ${W} ${RH}`);
    const cx = W / 2, cy = TOP + K * Rpx, A = Math.min(1.2, (W / 2 + 20) / Rpx);
    const p = (a, r) => [cx + r * Math.sin(a), cy - K * r * Math.cos(a)];
    const [x0, y0] = p(-A, Rpx), [x1, y1] = p(A, Rpx);
    track.setAttribute("d", `M${x0.toFixed(1)} ${y0.toFixed(1)}A${Rpx} ${Rpx} 0 0 ${K > 0 ? 1 : 0} ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    mark.setAttribute("d", SKALA ? `M${cx} ${TOP - 11}l-7 -10h14Z` : `M${cx} ${TOP - 9}l-6 -9h12Z`);
    if (SKALA) { nameT.setAttribute("x", cx); nameT.setAttribute("y", (TOP + 26).toFixed(1)); langT.setAttribute("x", cx); langT.setAttribute("y", (TOP + 48).toFixed(1)); }
    sync(true);
  }
  function sync(force) {
    const f = fOf(th);
    if (!force && Math.abs(f - fNow) < 1e-4 && W) return;
    fNow = f;
    const step = TAU / N, cx = W / 2, cy = TOP + K * Rpx, A = (W / 2 + 40) / Rpx;
    let d = "";
    const near = SKALA ? nearIdx(th) : Math.round(f);
    ring.forEach((it, i) => {
      let a = (i - f) * step; a -= Math.round(a / TAU) * TAU;
      if (Math.abs(a) > A) { if (it.vis !== false) { it.el.setAttribute("display", "none"); it.vis = false; } }
      else {
        if (it.vis !== true) { it.el.removeAttribute("display"); it.vis = true; }
        const deg = (a * 180) / Math.PI;
        it.el.setAttribute("x", cx); it.el.setAttribute("y", (TOP + 1).toFixed(1));
        it.el.setAttribute("transform", `rotate(${deg.toFixed(2)} ${cx} ${cy.toFixed(1)})`);
        const on = ((near % N) + N) % N === i;
        if (it.on !== on) { it.on = on; it.el.setAttribute("class", on ? "ring-word is-on" : "ring-word"); }
      }
      if (SKALA) {
        // Skalenband: an jedem Sprachland ein langer Strich.
        if (it.vis !== false) { it.el.setAttribute("display", "none"); it.vis = false; }
        const b = wrapA(it.t - th);
        if (Math.abs(b) <= A) { const s = Math.sin(b), c = Math.cos(b), r0 = Rpx - 7, r1 = Rpx + 7; d += `M${(cx + r0 * s).toFixed(1)} ${(cy - K * r0 * c).toFixed(1)}L${(cx + r1 * s).toFixed(1)} ${(cy - K * r1 * c).toFixed(1)}`; }
        return;
      }
      for (const h of [-0.5]) {
        let b = (i + h - f) * step; b -= Math.round(b / TAU) * TAU;
        if (Math.abs(b) > A) continue;
        const s = Math.sin(b), c = Math.cos(b), r0 = Rpx - 4, r1 = Rpx + 4;
        d += `M${(cx + r0 * s).toFixed(1)} ${(cy - K * r0 * c).toFixed(1)}L${(cx + r1 * s).toFixed(1)} ${(cy - K * r1 * c).toFixed(1)}`;
      }
    });
    if (SKALA) {
      // Feine Striche alle 9 px Bogen, die mit dem Band laufen.
      let fine = "";
      const off = (((f * SLOT) % 9) + 9) % 9;
      for (let x = -W / 2 - 40 - off; x <= W / 2 + 40; x += 9) { const b = x / Rpx, s = Math.sin(b), c = Math.cos(b), r0 = Rpx - 3.5, r1 = Rpx + 3.5; fine += `M${(cx + r0 * s).toFixed(1)} ${(cy - K * r0 * c).toFixed(1)}L${(cx + r1 * s).toFixed(1)} ${(cy - K * r1 * c).toFixed(1)}`; }
      words.dataset.fine = "1"; fineP.setAttribute("d", fine);
    }
    ticks.setAttribute("d", d);
    const v = ((near % N) + N) % N;
    if (v !== lastV) { lastV = v; if (SKALA) { nameT.textContent = nameOf(ring[v].d.k); langT.textContent = langsSay(ring[v].d.k); } knob.setAttribute("aria-valuenow", String(v)); knob.setAttribute("aria-valuetext", NAMES[ring[v].d.k] + " · " + langsOf(ring[v].d.k)); }
  }
  const say = (d) => { read.textContent = nameOf(d.k) + " · " + langsSay(d.k); };
  // Sprache der Seite gewechselt: Namen am Regler und in der Lesezeile neu setzen.
  const relang = new MutationObserver(() => { for (const it of ring) if (it.el) it.el.textContent = nameOf(it.d.k); lastV = -1; sync(true); if (chosen.k >= 0) say(chosen); });
  relang.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  bag.add(() => relang.disconnect());
  const goTo = (f, ms) => {
    let i, to;
    if (SKALA) { const a = thOf(f); i = nearIdx(a); to = a + wrapA(ring[i].t - a); }
    else { i = ((Math.round(f) % N) + N) % N; to = thOf(Math.round(f)); }
    const d = ring[i].d;
    dial = false; hand(); pick(d); say(d); rest();
    tw0 = tween(th, ms || 520); tset(tw0, to, performance.now(), 0); B.wake();
  };
  let drag = null;
  // Dreht jemand selbst, hält das Sprachband über dem Globus an (globe:hand). Nach IDLE ohne Eingabe
  // dreht der Globus wieder von allein und das Band läuft weiter (globe:idle).
  const IDLE = 3000; let idleT = 0, held = false;
  const hand = () => {
    clearTimeout(idleT);
    if (!held) { held = true; document.dispatchEvent(new CustomEvent("globe:hand")); }
  };
  const rest = () => {
    clearTimeout(idleT);
    if (reducedMotion()) return;
    idleT = setTimeout(() => {
      if (drag || (gd && gd.on)) return rest();
      gd = null;
      held = false; tw0 = null; dial = false; pick(NONE); read.textContent = "rest";
      document.dispatchEvent(new CustomEvent("globe:idle"));
      B.wake();
    }, IDLE);
  };
  bag.add(() => clearTimeout(idleT));
  bag.on(knob, "focus", label);
  bag.on(window, "resize", () => layout());
  bag.on(knob, "pointerdown", (e) => {
    if (e.button !== 0) return;
    knob.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, f: fOf(th), hist: [[e.clientX, e.timeStamp]] };
    knob.classList.add("is-grab");
  });
  bag.on(knob, "pointermove", (e) => {
    if (!drag) return;
    drag.hist.push([e.clientX, e.timeStamp]); if (drag.hist.length > 5) drag.hist.shift();
    // Der Ring klebt am Finger: ein Pixel Weg ist ein Pixel Bogen.
    const f = drag.f - ((e.clientX - drag.x) / Rpx) * (N / TAU);
    hand(); dial = true; tw0 = null; th = thOf(f);
    const d = ring[SKALA ? nearIdx(th) : ((Math.round(f) % N) + N) % N].d; pick(d); say(d);
    drawn = NaN; B.wake();
  });
  const end = (e) => {
    if (!drag) return;
    const h = drag.hist, [x0, t0] = h[0], [x1, t1] = h[h.length - 1];
    const v = t1 - t0 > 0 && e.timeStamp - t1 < 80 ? ((x1 - x0) / (t1 - t0)) * 1000 : 0;
    const throwPx = reducedMotion() ? 0 : (v / 1000) * 0.998 / (1 - 0.998);
    drag = null; knob.classList.remove("is-grab");
    goTo(fOf(th) - (throwPx / Rpx) * (N / TAU), throwPx ? 900 : 520);
  };
  bag.on(knob, "pointerup", end);
  bag.on(knob, "pointercancel", end);
  bag.on(knob, "keydown", (e) => {
    const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const from = tw0 ? fOf(tw0.to) : fOf(th);
    if (SKALA) {
      // Zum nächsten Sprachland in diese Richtung, nicht zum nächsten Ringplatz.
      const a = thOf(from); let bi = -1, bd = Infinity;
      ring.forEach((it, i) => { const g = wrapA(it.t - a) * dir; if (g > 0.01 && g < bd) { bd = g; bi = i; } });
      if (bi >= 0) goTo(fOf(a + dir * bd));
      return;
    }
    goTo(Math.round(from) + dir);
  });
  bag.add(() => knob.remove());
  build();

  const B = register(stage, (dt, now) => {
    const rising = !tdone(riseTw, now);
    if (tw0) { th = tval(tw0, now); draw(); sync(); return !tdone(tw0, now) || rising; }
    if (dial || reducedMotion()) { draw(); sync(); return rising; }
    th += SPIN * dt; draw(); sync(); return true;
  });
  bag.add(B.unregister);
  draw();

  // Den Globus selbst anfassen: er dreht sich 1:1 mit dem Finger; ein Tipp ohne Wischen lässt ihn, wo er ist.
  let gd = null;
  const ballPx = () => { const r = svg.getBoundingClientRect(); return (rs * r.width) / 400 || 120; };
  bag.on(stage, "pointerdown", (e) => {
    if (e.button !== 0) return;
    gd = { x: e.clientX, y: e.clientY, a: th, on: false, id: e.pointerId, hist: [[e.clientX, e.timeStamp]] };
  });
  bag.on(stage, "pointermove", (e) => {
    if (!gd || e.pointerId !== gd.id) return;
    const dx = e.clientX - gd.x, dy = e.clientY - gd.y;
    if (!gd.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { gd = null; return; }   // senkrecht: die Seite scrollt
      if (Math.abs(dx) < 8) return;
      gd.on = true; gd.x = e.clientX; gd.a = th; stage.setPointerCapture?.(e.pointerId);
    }
    gd.hist.push([e.clientX, e.timeStamp]); if (gd.hist.length > 5) gd.hist.shift();
    hand(); dial = true; tw0 = null; th = gd.a - (e.clientX - gd.x) / ballPx();
    const d = ring[nearIdx(th)].d; pick(d); say(d); drawn = NaN; B.wake();
  });
  const gEnd = (e) => {
    if (!gd || e.pointerId !== gd.id) return;
    const was = gd; gd = null;
    if (!was.on) return;
    const h = was.hist, [x0, t0] = h[0], [x1, t1] = h[h.length - 1];
    const v = t1 - t0 > 0 && e.timeStamp - t1 < 80 ? ((x1 - x0) / (t1 - t0)) * 1000 : 0;
    const throwPx = reducedMotion() ? 0 : (v / 1000) * 0.998 / (1 - 0.998);
    goTo(fOf(th - throwPx / ballPx()), throwPx ? 900 : 520);
  };
  bag.on(stage, "pointerup", gEnd);
  bag.on(stage, "pointercancel", gEnd);
  bag.add(() => svg.replaceChildren());
  return { set: () => {}, destroy: bag.dispose };
}

const phone = matchMedia("(max-width: 40rem)").matches;
if (phone) hairline({ name: "globus", means: "Ein Globus aus Landpunkten: Wischen dreht ihn zu einem Land mit einer App-Sprache.", rules: [1, 4, 5, 8], range: [200, 300, 400], tour: null, mount: mountGlobe });
else hairline({
  name: "sprachkarte",
  means: "Die Welt aus kleinen Säulen: unter dem Zeiger steigt das Land am höchsten, die Länder der App-Sprachen leuchten.",
  rules: [1, 3, 5, 9],
  range: [6, 12, 22],
  tour: [[198, 157], [284, 145], [133, 216], null],
  mount,
});
})();
