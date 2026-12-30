/* /football/ page: particles form our football, then become the AI Football Predictions owl (logo used with permission). */
import * as THREE from 'three';

const host = document.getElementById('fb-stage');
const reduced = document.documentElement.classList.contains('reduced');
if (host) fetch('/static/partners/afp-owl.json').then(r => r.json()).then(owl => { try { init(owl); } catch (e) { console.warn('owl3d', e); } });

function init(owl) {
  const N = Math.min(owl.n, innerWidth < 700 ? 6000 : 9000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  // frameless: the canvas is a full-screen layer behind the page; #fb-stage only marks where the owl settles
  const layer = document.createElement('div'); layer.className = 'fb-layer'; layer.setAttribute('aria-hidden', 'true');
  host.parentElement.appendChild(layer); layer.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, .1, 100);
  cam.position.set(0, 0, 7);
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---- the owl, straight from the logo points (every 'step'th point when the phone gets fewer)
  const step = owl.n / N, owlP = new Float32Array(N * 3), owlC = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const j = Math.floor(i * step) * 3; owlP.set([owl.p[j] * 2.1, owl.p[j + 1] * 2.1, owl.p[j + 2] * 2.1], i * 3); owlC.set([owl.c[j], owl.c[j + 1], owl.c[j + 2]], i * 3); }

  // ---- the football: seams of a truncated icosahedron (same drawing as the home page)
  const phi = (1 + Math.sqrt(5)) / 2, ico = [];
  [[0, 1, phi], [1, phi, 0], [phi, 0, 1]].forEach(v => { for (const sa of [1, -1]) for (const sb of [1, -1]) { const w = [0, 0, 0]; const nz = v.map((x, j) => [x, j]).filter(e => e[0]); w[nz[0][1]] = nz[0][0] * sa; w[nz[1][1]] = nz[1][0] * sb; const l = Math.hypot(...w); ico.push(w.map(x => x / l)); } });
  const add = (x, y, k) => x.map((v, j) => v + (y[j] - v) * k), unit = x => { const l = Math.hypot(...x); return x.map(v => v / l); };
  const nb = ico.map(a => ico.filter(b => b !== a && Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] - 1 / Math.sqrt(5)) < .01));
  const penE = [], hexE = [];
  ico.forEach((a, ai) => nb[ai].forEach(n => {
    if (ico.indexOf(n) > ai) hexE.push([add(a, n, 1 / 3), add(a, n, 2 / 3)]);
    nb[ai].forEach(m => { if (m !== n && ico.indexOf(m) > ico.indexOf(n) && nb[ico.indexOf(n)].includes(m)) penE.push([add(a, n, 1 / 3), add(a, m, 1 / 3)]); });
  }));
  const ballP = new Float32Array(N * 3), ballC = new Float32Array(N * 3), r = 1.75;
  for (let i = 0; i < N; i++) {
    const pick = Math.random(); let q, c;
    if (pick < .42) { const e = penE[i % penE.length]; q = unit(add(e[0], e[1], Math.random())); c = [1, 1, 1]; }
    else if (pick < .62) { const e = hexE[i % hexE.length]; q = unit(add(e[0], e[1], Math.random())); c = [.62, .71, .85]; }
    else { const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s2 = Math.sqrt(1 - u * u); q = [s2 * Math.cos(t), u, s2 * Math.sin(t)]; c = [.3, .38, .52]; }
    ballP.set([q[0] * r, q[1] * r, q[2] * r], i * 3); ballC.set(c, i * 3);
  }

  // ---- particles
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), size = new Float32Array(N), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos.set([rnd(-7, 7), rnd(-4, 4), rnd(-5, 2)], i * 3); col.set([.2, .5, .8], i * 3); size[i] = rnd(.6, 1.5); seed[i] = Math.random(); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPix: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float size; attribute float seed; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uTime; uniform float uPix;
      void main(){ vec3 p = position; p += 0.02 * vec3(sin(uTime*1.3+seed*40.0), cos(uTime*1.1+seed*30.0), sin(uTime*.9+seed*20.0));
      vec4 mv = modelViewMatrix * vec4(p,1.0); gl_Position = projectionMatrix * mv;
      gl_PointSize = size * uPix * (24.0 / -mv.z); vC = color; vA = 0.6 + 0.4*sin(uTime*2.2+seed*60.0);
      vA *= mix(0.25, 1.0, smoothstep(-1.6, 1.4, mv.z + 7.0)); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord - .5; float r = length(d); if (r > .5) discard;
      float a = smoothstep(.5, .0, r); gl_FragColor = vec4(vC * (0.75 + a), a * vA); }`
  });
  const group = new THREE.Group(); group.add(new THREE.Points(geo, mat)); scene.add(group);

  // ---- morph: scatter -> ball -> owl (and back to the ball and owl again on click)
  const from = new Float32Array(N * 3), fromC = new Float32Array(N * 3);
  let D = ballP, DC = ballC, tStart = 0, stage = 'ball';
  const DUR = 1.9, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function morph(toP, toC, now) { from.set(geo.attributes.position.array); fromC.set(geo.attributes.color.array); D = toP; DC = toC; tStart = now; }

  let perPx = 1;
  function resize() {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    perPx = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z / h;
  }
  function place() {   // follow the stage box as the page scrolls: centred in it, sized to fit it
    const b = host.getBoundingClientRect(), w = innerWidth, h = innerHeight;
    group.position.set((b.left + b.width / 2 - w / 2) * perPx, -(b.top + b.height / 2 - h / 2) * perPx, 0);
    group.scale.setScalar(Math.min(b.width, b.height) / 2 * perPx / 2.25);
    return b.bottom > -50 && b.top < h + 50;
  }
  addEventListener('resize', resize); resize();
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; }, { passive: true });
  let vis = true; document.addEventListener('visibilitychange', () => vis = !document.hidden);

  const clock = new THREE.Clock();
  let rotY = 0, rotX = .2;
  if (reduced) { geo.attributes.position.array.set(owlP); geo.attributes.color.array.set(owlC); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; D = owlP; DC = owlC; stage = 'owl'; tStart = -99; }
  else morph(ballP, ballC, 0);
  host.addEventListener('click', () => { if (stage === 'owl') { stage = 'ball'; morph(ballP, ballC, clock.getElapsedTime()); } });

  function frame() {
    requestAnimationFrame(frame);
    if (!vis) return;
    const t = clock.getElapsedTime(); mat.uniforms.uTime.value = t;
    if (stage === 'ball' && t - tStart > DUR + 1.4) { stage = 'owl'; morph(owlP, owlC, t); }
    const k = Math.min(1, (t - tStart) / DUR), P = geo.attributes.position.array, Cc = geo.attributes.color.array;
    if (t - tStart < DUR + .1) {
      for (let i = 0; i < N; i++) {
        const s = seed[i], kk = ease(Math.min(1, Math.max(0, (k - s * .25) / .75))), j = i * 3, lift = Math.sin(kk * Math.PI) * (1 + s * 1.4);
        P[j] = from[j] + (D[j] - from[j]) * kk + Math.cos(s * 50) * lift * .35;
        P[j + 1] = from[j + 1] + (D[j + 1] - from[j + 1]) * kk + Math.sin(s * 70) * lift * .35;
        P[j + 2] = from[j + 2] + (D[j + 2] - from[j + 2]) * kk + lift * .5;
        Cc[j] = fromC[j] + (DC[j] - fromC[j]) * kk; Cc[j + 1] = fromC[j + 1] + (DC[j + 1] - fromC[j + 1]) * kk; Cc[j + 2] = fromC[j + 2] + (DC[j + 2] - fromC[j + 2]) * kk;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    }
    const onScreen = place();
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;
    // the ball spins; the owl only sways a little so the logo stays readable
    const owlNow = stage === 'owl' && k > .35, dt = Math.min(.05, t - (frame.last || t)); frame.last = t;
    if (reduced) rotY = 0;
    else if (owlNow) { let d = Math.sin(t * .45) * .28 - rotY; d = Math.atan2(Math.sin(d), Math.cos(d)); rotY += d * Math.min(1, dt * 2.2); }   // unwind the spin the short way round
    else rotY += dt * .55;
    group.rotation.y = rotY + mouse.x * .5;
    rotX += ((owlNow ? 0 : .2) - rotX) * Math.min(1, dt * 3); group.rotation.x = rotX + mouse.y * .3;
    if (onScreen || t - tStart < DUR) renderer.render(scene, cam);
  }
  frame();
}
