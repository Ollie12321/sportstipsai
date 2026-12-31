/* Sports Tips AI hero: an "AI" particle cloud that morphs between sports. */
import * as THREE from 'three';

const host = document.getElementById('hx-stage');
const word = document.getElementById('hx-sw');
const hero = document.querySelector('.hero-x');
const reduced = document.documentElement.classList.contains('reduced');
if (host) { try { init(); } catch (e) { console.warn('hero3d', e); } }

function init() {
  const N = innerWidth < 700 ? 5000 : 9000;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const phone = innerWidth < 900;
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2));
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1, .1, 100);
  cam.position.set(0, 0, 9);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const C = h => new THREE.Color(h);
  // ---- target shapes: each returns [positions Float32Array, colors Float32Array]
  const R = 2.3;   // every shape is centred and scaled so its widest half is R: same size, spins on its own centre
  function shape(fn) {
    const p = new Float32Array(N * 3), c = new Float32Array(N * 3); const col = new THREE.Color();
    for (let i = 0; i < N; i++) { const [x, y, z, h] = fn(i); p.set([x, y, z], i * 3); col.copy(h); c.set([col.r, col.g, col.b], i * 3); }
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < N * 3; i++) { const a = i % 3; if (p[i] < lo[a]) lo[a] = p[i]; if (p[i] > hi[a]) hi[a] = p[i]; }
    const mid = [0, 1, 2].map(a => (lo[a] + hi[a]) / 2), half = Math.max(...[0, 1, 2].map(a => (hi[a] - lo[a]) / 2)), k = R / half;
    for (let i = 0; i < N * 3; i++) p[i] = (p[i] - mid[i % 3]) * k;
    return [p, c];
  }
  const lime = C('#c6f432'), white = C('#f3f7ff'), gold = C('#f5b942'), amber = C('#ffd27a'), red = C('#ff4d55'), green = C('#2fd47a'), cream = C('#f2e6c9'), dark = C('#23304d'), sky = C('#38bdf8'), black = C('#3a3f55');

  const tennis = shape(i => {
    const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, r = 2.3;
    let x = Math.sqrt(1 - u * u) * Math.cos(t) * r, y = u * r, z = Math.sqrt(1 - u * u) * Math.sin(t) * r;
    // seam: a classic tennis-ball curve
    if (i % 7 === 0) { const a = Math.random() * Math.PI * 2, s = .85; const sx = Math.cos(a) + s * Math.cos(3 * a) * .3, sy = Math.sin(a) - s * Math.sin(3 * a) * .3, sz = Math.sin(2 * a) * .9; const l = Math.hypot(sx, sy, sz); return [sx / l * r * 1.01, sy / l * r * 1.01, sz / l * r * 1.01, white]; }
    return [x, y, z, Math.random() < .12 ? C('#e7ff7a') : lime];
  });
  const darts = shape(i => {
    const r = Math.sqrt(Math.random()) * 2.6, a = Math.random() * Math.PI * 2;
    const seg = Math.floor(((a + Math.PI / 20) / (Math.PI * 2)) * 20) % 2;
    let col;
    if (r < .12) col = red; else if (r < .28) col = green;
    else if ((r > 1.45 && r < 1.6) || (r > 2.3 && r < 2.45)) col = seg ? red : green;
    else if (r > 2.45) col = Math.random() < .15 ? white : dark;
    else col = seg ? cream : black;
    if (i % 23 === 0) { const ra = Math.floor(Math.random() * 20) * Math.PI / 10 - Math.PI / 20, rr = rnd(.3, 2.45); return [Math.cos(ra) * rr, Math.sin(ra) * rr, .05, C('#c9ced9')]; }
    return [Math.cos(a) * r, Math.sin(a) * r, rnd(-.05, .05), col];
  });
  const balls = []; const br = .42;
  for (let row = 0; row < 5; row++) for (let k = 0; k <= row; k++) balls.push([(-row * br * 1.03) + k * br * 2.06, 1.4 - row * br * 1.8, 0, red]);
  balls.push([0, -2.1, 0, white]); balls.push([2.2, 1.6, -.4, black]); balls.push([-2.2, 1.4, -.4, C('#ff9f1c')]);
  const snooker = shape(i => {
    const b = balls[i % balls.length], u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    return [b[0] + s * Math.cos(t) * br, b[1] + u * br, b[2] + s * Math.sin(t) * br, Math.random() < .08 ? white : b[3]];
  });
  const racing = shape(i => {
    // horseshoe: thick U-shaped arc with nail holes
    const a = rnd(-Math.PI * .1, Math.PI * 1.1), R = 2.05, th = rnd(-.34, .34), dep = rnd(-.18, .18);
    const x = Math.cos(a) * (R + th), y = Math.sin(a) * (R + th) * 1.12 - .6;
    const hole = (Math.abs(th) < .07) && (Math.round(a / (Math.PI / 8)) * (Math.PI / 8) - a) ** 2 < .002;
    return [x, -y, dep, hole ? C('#5a4310') : (Math.random() < .2 ? amber : gold)];
  });
  const cricket = shape(i => {
    // red leather ball with a raised cream seam round the middle (two rows of stitching)
    const r = 2.2;
    if (i % 6 === 0) { const a = Math.random() * Math.PI * 2, row = (i % 12 === 0 ? 1 : -1) * .09, st = Math.floor(a / (Math.PI / 40)) % 2;
      return [Math.cos(a) * r * 1.01, row * r, Math.sin(a) * r * 1.01, st ? cream : C('#e9d9b0')]; }
    const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    return [s * Math.cos(t) * r, u * r, s * Math.sin(t) * r, Math.random() < .15 ? C('#e0243a') : C('#a50f24')];
  });
  const rugby = shape(i => {
    // prolate ball, long axis tilted, white panels with blue bands near each end and a seam along the top
    const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    let x = u * 2.7, y = s * Math.cos(t) * 1.5, z = s * Math.sin(t) * 1.5;
    let col = Math.random() < .1 ? C('#dfe6f2') : white;
    if (Math.abs(Math.abs(u) - .62) < .07) col = C('#6aa8ff');
    if (i % 9 === 0) { const uu = Math.random() * 1.6 - .8, ss = Math.sqrt(1 - uu * uu); x = uu * 2.7; y = ss * 1.52; z = 0; col = C('#9aa6bd'); }
    const a = .45, xr = x * Math.cos(a) - y * Math.sin(a), yr = x * Math.sin(a) + y * Math.cos(a);
    return [xr, yr, z, col];
  });
  const flag = shape(i => {
    // chequered flag on a pole, rippling
    if (i % 14 === 0) return [-2.45, rnd(-2.6, 1.6), rnd(-.04, .04), C('#c9ced9')];
    const fx = rnd(0, 4.4), fy = rnd(0, 2.8), sq = (Math.floor(fx / .55) + Math.floor(fy / .56)) % 2;
    const z = Math.sin(fx * 1.6) * .28 * (fx / 4.4);
    return [fx - 2.4, fy - 1.2 - fx * .05, z, sq ? white : C('#1b2033')];
  });
  const phi = (1 + Math.sqrt(5)) / 2, ico = [];
  [[0, 1, phi], [1, phi, 0], [phi, 0, 1]].forEach(v => { for (const sa of [1, -1]) for (const sb of [1, -1]) { const w = [0, 0, 0]; const nz = v.map((x, j) => [x, j]).filter(e => e[0]); w[nz[0][1]] = nz[0][0] * sa; w[nz[1][1]] = nz[1][0] * sb; const l = Math.hypot(...w); ico.push(w.map(x => x / l)); } });
  // football: the real stitching of a truncated icosahedron (12 pentagons, 20 hexagons, 90 seams). Lines read far better than
  // dark panels here, because points add light and a dark panel can't hide the far side of the ball.
  const add = (x, y, k) => x.map((v, j) => v + (y[j] - v) * k), unit = x => { const l = Math.hypot(...x); return x.map(v => v / l); };
  const nb = ico.map(a => ico.filter(b => b !== a && Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] - 1 / Math.sqrt(5)) < .01));
  const penE = [], hexE = [];
  ico.forEach((a, ai) => nb[ai].forEach(n => {
    if (ico.indexOf(n) > ai) hexE.push([add(a, n, 1 / 3), add(a, n, 2 / 3)]);
    nb[ai].forEach(m => { if (m !== n && ico.indexOf(m) > ico.indexOf(n) && nb[ico.indexOf(n)].includes(m)) penE.push([add(a, n, 1 / 3), add(a, m, 1 / 3)]); });
  }));
  const football = shape(i => {
    const r = 2.3, pick = Math.random();
    if (pick < .42) { const e = penE[i % penE.length], q = unit(add(e[0], e[1], Math.random())); return [q[0] * r, q[1] * r, q[2] * r, C('#ffffff')]; }   // pentagon outlines
    if (pick < .62) { const e = hexE[i % hexE.length], q = unit(add(e[0], e[1], Math.random())); return [q[0] * r, q[1] * r, q[2] * r, C('#9fb4d8')]; }   // hexagon seams
    let v, best;   // light fill on the white hexagons, pentagons left almost empty
    for (let tries = 0; tries < 8; tries++) {
      const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s2 = Math.sqrt(1 - u * u); v = [s2 * Math.cos(t), u, s2 * Math.sin(t)];
      best = Math.max(...ico.map(q => q[0] * v[0] + q[1] * v[1] + q[2] * v[2]));
      if (best < .925) break;
    }
    return [v[0] * r * .995, v[1] * r * .995, v[2] * r * .995, best < .925 ? C('#5d6e8f') : C('#1d2740')];
  });
  const shapes = [{ k: 'match', d: tennis, c: '#c6f432' }, { k: 'fixture', d: football, c: '#38bdf8' }, { k: 'leg', d: darts, c: '#ff5a5f' }, { k: 'frame', d: snooker, c: '#2fd47a' },
                  { k: 'Test', d: cricket, c: '#b38cff' }, { k: 'kick-off', d: rugby, c: '#6aa8ff' }, { k: 'Grand Prix', d: flag, c: '#ff2d55' }];

  // ---- particles
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos.set([rnd(-8, 8), rnd(-5, 5), rnd(-6, 2)], i * 3); col.set([.2, .5, .8], i * 3); size[i] = rnd(.6, 1.6); seed[i] = Math.random(); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPix: { value: renderer.getPixelRatio() }, uR: { value: R } },
    vertexShader: `attribute float size; attribute float seed; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uTime; uniform float uPix; uniform float uR;
      void main(){ vec3 p = position; p += 0.035 * vec3(sin(uTime*1.3+seed*40.0), cos(uTime*1.1+seed*30.0), sin(uTime*.9+seed*20.0));
      vec4 mv = modelViewMatrix * vec4(p,1.0); gl_Position = projectionMatrix * mv;
      gl_PointSize = size * uPix * (26.0 / -mv.z); vC = color; vA = 0.55 + 0.45*sin(uTime*2.0+seed*60.0);
      vA *= mix(0.22, 1.0, smoothstep(-0.9, 0.9, (mv.z + 9.0) / uR)); }`,   // far side of a shape fades, so it reads as solid 3D
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord - .5; float r = length(d); if (r > .5) discard;
      float a = smoothstep(.5, .0, r); gl_FragColor = vec4(vC * (0.7 + a), a * vA); }`
  });
  const pts = new THREE.Points(geo, mat);
  const group = new THREE.Group(); group.add(pts); scene.add(group);

  // faint orbit rings for an "AI lab" feel
  const ringMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .08 });
  [3.4, 4.2].forEach((r, i) => { const g = new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, r, r * .32, 0, Math.PI * 2).getPoints(160).map(p => new THREE.Vector3(p.x, p.y, 0))); const l = new THREE.LineLoop(g, ringMat); l.rotation.x = 1.15 + i * .2; l.rotation.z = i * .5; scene.add(l); });

  // ---- morph state
  const from = new Float32Array(pos), fromC = new Float32Array(col);
  let target = shapes[0], tStart = 0, cur = 0;
  const DUR = 1.8;
  function morphTo(i, now) {
    cur = i; target = shapes[i]; from.set(geo.attributes.position.array); fromC.set(geo.attributes.color.array); tStart = now;
    hudStart && hudStart(target, now);
    if (word) { word.textContent = target.k; hero && hero.style.setProperty('--sport-now', target.c); }
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // the canvas is a fixed full-screen layer behind the page: the shape floats free, with no box around it
  const place = { x: 0, y: 0, s: 1 };
  const copy = document.querySelector('.hx-copy'), header = document.querySelector('header');
  function inkRight(el) {   // right-most edge of the actual text and buttons, not the (wider) grid column
    if (!el) return innerWidth * .5;
    let m = 0; const r = document.createRange(), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) { if (!tw.currentNode.textContent.trim()) continue; r.selectNodeContents(tw.currentNode); for (const q of r.getClientRects()) m = Math.max(m, q.right); }
    el.querySelectorAll('a,button').forEach(a => { m = Math.max(m, a.getBoundingClientRect().right); });
    return m || el.getBoundingClientRect().right;
  }
  function resize() {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    cam.position.z = 9;
    const halfH = Math.tan(cam.fov * Math.PI / 360) * cam.position.z, perPx = 2 * halfH / h;
    place.halfH = halfH;
    // box (in page pixels at the top of the page) that the shape must sit inside without touching the text
    const c = copy ? copy.getBoundingClientRect() : { left: 0, right: w * .5, top: h * .2, bottom: h * .8 };
    const top0 = c.top + scrollY, bot0 = c.bottom + scrollY;
    let cx, cy, rad;
    if (w > 900) {
      // right edge of the page content (the line the menu ends on), and where the text really ends (not its grid column)
      const contentR = hero ? hero.getBoundingClientRect().right : w - 24;
      const gap = 48, left = inkRight(copy) + gap, right = Math.max(left + 300, contentR);
      cx = (left + right) / 2; cy = (top0 + Math.min(bot0, h * .92)) / 2;
      rad = Math.min((right - left) / 2, (Math.min(bot0, h * .92) - top0) / 2, h * .36);
      place.textR = left - gap;
    } else {
      const hb = header ? header.getBoundingClientRect().bottom + scrollY : 60, ticker = 40;
      const t0 = hb + ticker, b0 = top0 - 8;
      cx = w / 2; cy = (t0 + b0) / 2;
      rad = Math.max(70, Math.min(w * .42, (b0 - t0) / 2));
      place.textR = 0;
    }
    place.narrow = w <= 900; place.perPx = perPx;
    place.x = (cx - w / 2) * perPx;
    place.y = -(cy - h / 2) * perPx;
    place.s = rad * .88 * perPx / R;   // .88: perspective makes the near side project a bit bigger than R
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
  addEventListener('resize', resize); resize();
  let scrollK = 0;
  addEventListener('scroll', () => { scrollK = scrollY / innerHeight; }, { passive: true });
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; }, { passive: true });
  let vis = true; document.addEventListener('visibilitychange', () => vis = !document.hidden);


  // ---- "lab readout" overlay: callout lines to the shape, a probability that settles as the shape forms, faint code drifting nearby.
  // Feature names are the real ones each model uses; the readout settles on today's top pick for that sport (from ticker.json).
  // Callouts and floating figures come from today's top pick for that sport (ticker.json carries the real numbers behind it);
  // 'code' lines are real function names and settings from our model code. Fallbacks show names only, never made-up values.
  const HUD = {
    race:        { sp: 'racing',  fn: 'softmax(score / T)', call: ['form', 'official_rating', 'days_since_run'],
                   code: ['predict_race(race)', 'connection_rates(results)'] },
    fixture:     { sp: null,      fn: 'truncated_icosahedron()', call: ['pentagons = 12', 'hexagons = 20', 'seams = 90'],
                   code: ['faces = <i>32</i>', 'vertices = <i>60</i>', 'V - E + F = <i>2</i>', 'edges = <i>90</i>'] },
    match:       { sp: 'tennis',  fn: 'lgb.predict(X)', call: ['rating', 'serve_pts_won', 'return_pts_won'],
                   code: ['num_leaves = <i>31</i>', 'learning_rate = <i>0.03</i>', 'min_child_samples = <i>200</i>'] },
    leg:         { sp: 'darts',   fn: 'lgb.predict(X)', call: ['rating', 'three_dart_avg', 'best_of'],
                   code: ['simulate(sport, model, ev, structure)', 'n = <i>10000</i>', 'num_leaves = <i>7</i>'] },
    frame:       { sp: 'snooker', fn: 'lgb.predict(X)', call: ['rating', 'best_of', 'form'],
                   code: ['simulate(sport, model, ev, structure)', 'n = <i>10000</i>', 'num_leaves = <i>7</i>'] },
    Test:        { sp: 'cricket', fn: 'model.predict(X)', call: ['elo_p', 'bat_runs_per_wkt', 'bowl_runs_per_wkt'],
                   code: ['features(S, fam, a, b, xa, xb, home, t)', 'fam_odi', 'a_runs_edge'] },
    'kick-off':  { sp: 'rugby',   fn: 'probs(model, h, a, neutral)', call: ['expected_score', 'margin', 'home'],
                   code: ['Elo(k=<i>40</i>, ha=<i>60</i>)', 'six_nations_sim(n=<i>20000</i>)', 'margin ~ N(μ, σ)'] },
    'Grand Prix':{ sp: null,      fn: 'race_features(model, r, hist)', call: ['grid', 'team', 'pos'],
                   code: ['plackett_luce(order)', 'p(win | grid)', 'hist = races[:k]'] },
  };
  const top = {};   // first ticker item per sport = its strongest live pick
  fetch('/static/ticker.json').then(r => r.ok ? r.json() : []).then(items => { for (const i of items) if (!top[i.s]) top[i.s] = i; }).catch(() => {});
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const hudEl = document.createElement('div'); hudEl.className = 'hx-hud'; host.appendChild(hudEl);
  const SVGNS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(SVGNS, 'svg'); hudEl.appendChild(svg);
  const mk = (cls, html) => { const e = document.createElement('div'); e.className = 'hud-el ' + cls; if (html) e.innerHTML = html; hudEl.appendChild(e); return e; };
  const readout = mk('hud-p', '<span class="f"></span><b>p = 0.500</b><span class="w"></span>'), roF = readout.querySelector('.f'), roB = readout.querySelector('b'), roW = readout.querySelector('.w');
  const callouts = [0, 1, 2].map(() => {
    const line = document.createElementNS(SVGNS, 'polyline'), dot = document.createElementNS(SVGNS, 'circle');
    dot.setAttribute('r', '3'); svg.appendChild(line); svg.appendChild(dot);
    return { el: mk('hud-c'), line, dot, idx: -1 };
  });
  const snips = [0, 1, 2, 3, 4].map(() => ({ el: mk('hud-s'), a: 0, r: 1, d: .5, born: 0 }));
  // where things go around the shape (angle in degrees: 0 = right, 90 = down). Nothing on the text side.
  const SLOT_P = -58, SLOT_C = [-14, 26, 64], SLOT_S = [-112, -88, -34, 8, 46, 92, 116];
  const v3 = new THREE.Vector3(), cen = new THREE.Vector3();
  let hudFor = null, formed = false, lastJit = 0;
  function toScreen(x, y, z) {   // local shape coords -> [screen x, screen y, front-ness -1..1]
    v3.set(x, y, z).applyMatrix4(group.matrixWorld);
    const vz = v3.clone().applyMatrix4(cam.matrixWorldInverse).z;
    v3.project(cam);
    return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight, (vz - cenVz) / (R * group.scale.x)];
  }
  let cenVz = -9;
  function hudStart(shape, now) {   // a new shape is on its way: fade everything out, set the text
    hudFor = shape; formed = false;
    const H = HUD[shape.k], it = H.sp && top[H.sp], figs = (it && it.f) || [];
    roF.textContent = H.fn;
    roW.textContent = it ? 'top pick · ' + it.k : '';
    // callouts: the first three real figures (name + value), else just the feature names
    callouts.forEach((c, i) => {
      const fg = figs[i];
      c.el.innerHTML = fg ? esc(fg[0]) + ' <i>' + esc(fg[1]) + '</i>' : esc(H.call[i] || '');
      c.idx = -1;
    });
    const lines = figs.slice(3).map(fg => esc(fg[0]) + ' = <i>' + esc(fg[1]) + '</i>').concat(H.code);
    const slots = SLOT_S.slice().sort(() => Math.random() - .5);
    snips.forEach((sn, i) => { sn.el.innerHTML = lines[i] || ''; sn.a = slots[i] + rnd(-8, 8); sn.r = rnd(1.08, 1.42); sn.d = Math.random(); sn.born = now + DUR + .25 + i * .35; sn.hide = i >= lines.length; sn.ok = undefined; });
  }
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function hudFrame(t, k) {
    if (!hudFor) return;
    group.updateMatrixWorld();
    cen.setFromMatrixPosition(group.matrixWorld); cenVz = cen.clone().applyMatrix4(cam.matrixWorldInverse).z;
    const c0 = toScreen(0, 0, 0), cx = c0[0], cy = c0[1], rad = R * group.scale.x / place.perPx, H = HUD[hudFor.k];
    const since = t - tStart, show = sstep(DUR - .3, DUR + .5, since), out = 1 - sstep(4.2 - .45, 4.2 - .05, since);
    const narrow = place.narrow, W = innerWidth, minX = place.textR + 40;
    const roomy = !narrow && W - (cx + rad) > 100;   // labels need space beside the shape, otherwise just the readout (as on phones)
    // probability readout: wanders while the particles fly in, locks when the shape is formed
    const target = H.sp && top[H.sp] ? top[H.sp].p : null;
    if (target) {
      if (k < 1 && !reduced) { if (t - lastJit > .07) { lastJit = t; const e = ease(k); roB.textContent = 'p = ' + (0.5 + (target - .5) * e + (Math.random() - .5) * .3 * (1 - e)).toFixed(3); } }
      else roB.textContent = 'p = ' + target.toFixed(3);
      readout.classList.toggle('lock', k >= 1);
    } else roB.textContent = '';
    const pa = SLOT_P * Math.PI / 180, pr = narrow ? 1.0 : 1.1;
    let px = cx + Math.cos(pa) * rad * pr, py = cy + Math.sin(pa) * rad * pr - readout.offsetHeight;
    if (narrow) { px = cx + rad * .55; py = cy + rad * .78; }
    px = Math.min(Math.max(px, minX), W - readout.offsetWidth - 12);
    readout.style.transform = `translate(${px}px,${py}px)`;
    readout.style.opacity = String(Math.min(sstep(0, .5, since), out) * (target || !narrow ? 1 : 0));
    // callouts: pick an anchor particle once the shape has formed, then follow it as the shape turns
    const D = geo.attributes.position.array;
    if (!formed && since > DUR) {
      formed = true;
      callouts.forEach((c, i) => {
        // anchor = a visible point close to where the label sits, so the line stays short and never crosses the shape
        const a = SLOT_C[i] * Math.PI / 180, lx = cx + Math.cos(a) * rad * 1.22, ly = cy + Math.sin(a) * rad * 1.22; let best = -1e9;
        for (let n = 0; n < 700; n++) { const j = (Math.random() * N) | 0, q = toScreen(D[j * 3], D[j * 3 + 1], D[j * 3 + 2]);
          const sc = -Math.hypot(q[0] - lx, q[1] - ly) / rad + .35 * q[2];
          if (sc > best) { best = sc; c.idx = j; } }
      });
    }
    callouts.forEach((c, i) => {
      if (!roomy || c.idx < 0 || !c.el.textContent) { c.el.style.opacity = '0'; c.line.style.opacity = '0'; c.dot.style.opacity = '0'; return; }
      const j = c.idx, q = toScreen(D[j * 3], D[j * 3 + 1], D[j * 3 + 2]);
      const a = SLOT_C[i] * Math.PI / 180, lx0 = cx + Math.cos(a) * rad * 1.22, ly = cy + Math.sin(a) * rad * 1.22;
      const lx = Math.min(Math.max(lx0, minX), W - c.el.offsetWidth - 14), elbow = lx - 14;
      const o = Math.min(show, out) * (.35 + .65 * sstep(-.5, .3, q[2]));
      c.line.setAttribute('points', `${q[0]},${q[1]} ${elbow},${ly} ${lx - 4},${ly}`);
      c.dot.setAttribute('cx', q[0]); c.dot.setAttribute('cy', q[1]);
      c.el.style.transform = `translate(${lx}px,${ly - c.el.offsetHeight / 2}px)`;
      c.el.style.opacity = c.line.style.opacity = c.dot.style.opacity = String(o);
    });
    // drifting code: faint, staggered, never on the text side; none on phones
    // boxes already taken (readout, callout labels, earlier snippets): a snippet that would land on one sits this shape out
    const taken = [readout, ...callouts.map(c => c.el)].map(e => e.getBoundingClientRect()).filter(r => r.width);
    snips.forEach(sn => {
      if (!roomy || sn.hide) { sn.el.style.opacity = '0'; return; }
      const life = t - sn.born, a = sn.a * Math.PI / 180;
      let x = cx + Math.cos(a) * rad * sn.r, y = cy + Math.sin(a) * rad * sn.r - life * 5;
      if (Math.cos(a) < 0) x -= sn.el.offsetWidth;
      x = Math.min(Math.max(x, minX), W - sn.el.offsetWidth - 12);
      if (life >= 0 && sn.ok === undefined) {
        const w = sn.el.offsetWidth, h = sn.el.offsetHeight, pad = 8;
        sn.ok = !taken.some(r => x < r.right + pad && x + w > r.left - pad && y < r.bottom + pad && y + h > r.top - pad);
        if (sn.ok) taken.push({ left: x, right: x + w, top: y - 40, bottom: y + h });
      }
      if (sn.ok === false) { sn.el.style.opacity = '0'; return; }
      if (sn.ok) taken.push({ left: x, right: x + sn.el.offsetWidth, top: y - 40, bottom: y + sn.el.offsetHeight });
      sn.el.style.transform = `translate(${x}px,${y}px) scale(${.85 + .25 * sn.d})`;
      sn.el.style.opacity = String((.28 + .42 * sn.d) * sstep(0, .6, life) * out);
      sn.el.style.filter = sn.d < .35 ? 'blur(.6px)' : 'none';
    });
  }

  const clock = new THREE.Clock();
  morphTo(0, 0);
  let next = 4.2;
  let last = 0, rested = false;
  function frame(now = 0) {
    requestAnimationFrame(frame);
    if (!vis) return;
    if (phone && now - last < 30) return;                   // phones: about 30 frames a second is plenty
    if (scrollK > 1.3) { if (rested) return; rested = true; } else rested = false;   // scrolled past the hero: draw once more, then rest
    last = now;
    const t = clock.getElapsedTime();
    mat.uniforms.uTime.value = t;
    if (!reduced && t > next) { morphTo((cur + 1) % shapes.length, t); next = t + 4.2; }
    const k = Math.min(1, (t - tStart) / DUR), P = geo.attributes.position.array, Cc = geo.attributes.color.array, D = target.d[0], DC = target.d[1];
    if (k < 1 || t - tStart < DUR + .1) {
      for (let i = 0; i < N; i++) {
        const s = seed[i], kk = ease(Math.min(1, Math.max(0, (k - s * .25) / .75)));
        const j = i * 3, lift = Math.sin(kk * Math.PI) * (1.2 + s * 1.8);
        P[j] = from[j] + (D[j] - from[j]) * kk + Math.cos(s * 50) * lift * .4;
        P[j + 1] = from[j + 1] + (D[j + 1] - from[j + 1]) * kk + Math.sin(s * 70) * lift * .4;
        P[j + 2] = from[j + 2] + (D[j + 2] - from[j + 2]) * kk + lift * .6;
        Cc[j] = fromC[j] + (DC[j] - fromC[j]) * kk; Cc[j + 1] = fromC[j + 1] + (DC[j + 1] - fromC[j + 1]) * kk; Cc[j + 2] = fromC[j + 2] + (DC[j + 2] - fromC[j + 2]) * kk;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    }
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;
    const flat = target.k === 'leg' || target.k === 'frame' || target.k === 'Grand Prix';   // dartboard, snooker rack and flag sway instead of spinning edge-on
    const spin = flat ? Math.sin(t * .5) * .35 : t * .25;
    group.rotation.y = (reduced ? 0 : spin) + mouse.x * .6;
    group.rotation.x = (target.k === 'leg' ? -.15 : target.k === 'frame' ? -.5 : target.k === 'Grand Prix' ? -.1 : .18) + mouse.y * .4;
    // drift: rises a little slower than the page and settles into the background as you scroll
    const sk = Math.min(scrollK, 3);
    group.position.set(place.x + mouse.x * .3, place.y + sk * place.halfH * .55, 0);
    group.scale.setScalar(place.s * (1 - Math.min(sk, 1) * .15)); mat.uniforms.uR.value = R * group.scale.x;
    host.style.opacity = String(Math.max(.16, 1 - sk * .85));
    hudFrame(t, k);
    renderer.render(scene, cam);
  }
  frame();
  (hero || host).addEventListener('click', e => { if (e.target.closest('a,button')) return; morphTo((cur + 1) % shapes.length, clock.getElapsedTime()); next = clock.getElapsedTime() + 5; });
}
