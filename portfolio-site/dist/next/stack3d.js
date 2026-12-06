/* The system stack: four layers (App, API, Data, Release) that assemble, come apart and close again as you read.
   Contract: one renderer, transform-only poses, 30 fps and DPR 1 on phones, paused when hidden, no intro or loops for reduced motion. */
import * as THREE from 'three';

const root = document.documentElement;
const canvas = document.getElementById('stack');
const stageEl = canvas.parentElement;
const label = document.getElementById('stageLabel');
const loaderText = document.getElementById('loaderText');
if (loaderText) loaderText.textContent = 'Preparing the layers';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const phoneQ = matchMedia('(max-width: 900px)');
const TEST = /[?&]test\b/.test(location.search);

const C = { gold: 0xeab66b, sage: 0x7f8f6d, olive: 0x46533e, bronze: 0xb07f45, ink: 0x101110 };

/* ---------- Renderer, camera, light ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
let dprCap = phoneQ.matches ? 1 : Math.min(devicePixelRatio || 1, 1.75);
renderer.setPixelRatio(dprCap);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
scene.add(new THREE.HemisphereLight(0xfff3df, 0x171913, 1.25));
const key = new THREE.DirectionalLight(0xffe6c0, 2.4); key.position.set(4, 8, 6); scene.add(key);
const rim = new THREE.DirectionalLight(0xb9d0ff, 0.7); rim.position.set(-6, 3, -5); scene.add(rim);

const stage = new THREE.Group();   // everything that moves together
scene.add(stage);

/* ---------- Canvas helpers ---------- */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const hex = n => '#' + n.toString(16).padStart(6, '0');

/* ---------- The four layers ---------- */
const W = 3.2, D = 3.2, H = 0.26;
function slabGeometry() {
  const r = 0.28, s = new THREE.Shape(), x = -W / 2, y = -D / 2;
  s.moveTo(x + r, y); s.lineTo(x + W - r, y); s.quadraticCurveTo(x + W, y, x + W, y + r);
  s.lineTo(x + W, y + D - r); s.quadraticCurveTo(x + W, y + D, x + W - r, y + D);
  s.lineTo(x + r, y + D); s.quadraticCurveTo(x, y + D, x, y + D - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 2, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); g.translate(0, -H / 2, 0);
  // Map the top face as a plane so the printed label sits straight.
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, 1 - (p.getZ(i) + D / 2) / D);
  return g;
}
const slabGeo = slabGeometry();

const LAYERS = [
  { name: 'App', note: 'Flutter screens, states, and API calls', base: C.gold, ink: '#2a1d0a', tag: '01  APP', line: 'Flutter · Dart' },
  { name: 'API', note: 'Validation, access rules, and business logic', base: C.sage, ink: '#f3f0e7', tag: '02  API', line: 'Laravel · Spring Boot · NestJS' },
  { name: 'Data', note: 'Models, storage, and history', base: C.olive, ink: '#f3f0e7', tag: '03  DATA', line: 'PostgreSQL' },
  { name: 'Release', note: 'Builds, deployment, and app-store releases', base: C.bronze, ink: '#22160a', tag: '04  RELEASE', line: 'Docker · CI/CD · iOS · Android' },
];

function topTexture(L) {
  return canvasTex(1024, 1024, (x, w, h) => {
    x.fillStyle = hex(L.base); x.fillRect(0, 0, w, h);
    // a quiet blueprint grid
    x.strokeStyle = L.ink; x.globalAlpha = 0.1; x.lineWidth = 2;
    for (let i = 64; i < w; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
    x.globalAlpha = 0.35; x.strokeRect(70, 70, w - 140, h - 140);
    x.globalAlpha = 1; x.fillStyle = L.ink;
    x.font = '700 76px ui-monospace, Menlo, Consolas, monospace'; x.fillText(L.tag, 100, h - 190);
    x.globalAlpha = 0.75; x.font = '400 40px ui-monospace, Menlo, Consolas, monospace';
    let line = L.line; while (x.measureText(line).width > w - 200 && line.length > 4) line = line.slice(0, -2);
    x.fillText(line, 100, h - 120);
  });
}

const slabs = LAYERS.map((L, i) => {
  const side = new THREE.MeshStandardMaterial({ color: new THREE.Color(L.base).multiplyScalar(0.72), roughness: 0.5, metalness: 0.3 });
  const top = new THREE.MeshStandardMaterial({ map: topTexture(L), roughness: 0.55, metalness: 0.15 });
  const m = new THREE.Mesh(slabGeo, [top, side]);
  m.rotation.order = 'YXZ';
  m.userData = { i, side, top, baseSide: side.color.clone() };
  stage.add(m);
  return m;
});

/* Soft shadow under the stack */
const shadowTex = canvasTex(256, 256, (x, w) => {
  const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w);
});
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; stage.add(shadow);

/* The connection rail: appears when the layers start talking to each other */
const railMat = new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0 });
const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), railMat);
stage.add(rail);
const RAIL_X = W / 2 + 0.32, RAIL_Z = D / 2 - 0.4;

/* The request: a small gold light that travels between layers */
const glowTex = canvasTex(128, 128, (x, w) => {
  const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(255,236,200,1)'); g.addColorStop(.25, 'rgba(234,182,107,.75)'); g.addColorStop(1, 'rgba(234,182,107,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, w);
});
const packet = new THREE.Group();
packet.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe2b0 })));
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
glow.scale.setScalar(0.9); packet.add(glow);
stage.add(packet);

/* The screen: rises out of the App layer to show each project */
const screen = new THREE.Group();
const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.74, 0.1), new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.35, metalness: 0.6 }));
const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 2.62), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
glass.position.z = 0.052;
screen.add(phoneBody, glass);
screen.rotation.order = 'YXZ';
stage.add(screen);

const texLoader = new THREE.TextureLoader();
const shots = {};
function loadShot(keyName, url) {
  shots[keyName] = null;
  texLoader.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; renderer.initTexture(t); shots[keyName] = t; });
}
// Drawn screens for work without a screenshot
shots.blank = canvasTex(512, 1080, (x, w, h) => {
  x.fillStyle = '#101110'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#f3f0e7'; x.font = '800 150px Arial'; x.fillText('a', 150, 600);
  x.fillStyle = '#eab66b'; x.fillText('k', 240, 600); x.beginPath(); x.arc(345, 590, 13, 0, 7); x.fill();
  x.fillStyle = '#8d907f'; x.font = '28px ui-monospace, Menlo, monospace'; x.fillText('SELECTED WORK', 150, 680);
});
shots.klus = canvasTex(512, 1080, (x, w, h) => {
  x.fillStyle = '#f4f3ee'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#1d2a3a'; x.fillRect(0, 0, w, 150);
  x.fillStyle = '#fff'; x.font = '700 40px Arial'; x.fillText('Klusbedrijf', 36, 100);
  const cols = ['To do', 'Doing', 'Done'];
  cols.forEach((name, c) => {
    const cx = 24 + c * 162;
    x.fillStyle = '#e3e2da'; x.fillRect(cx, 190, 148, 840);
    x.fillStyle = '#4a4d45'; x.font = '700 24px Arial'; x.fillText(name, cx + 14, 232);
    for (let k = 0; k < 4 - c; k++) {
      x.fillStyle = '#fff'; x.fillRect(cx + 10, 260 + k * 150, 128, 128);
      x.fillStyle = ['#eab66b', '#7f8f6d', '#5b7fa8'][(k + c) % 3]; x.fillRect(cx + 10, 260 + k * 150, 128, 10);
      x.fillStyle = '#c9c8bf'; x.fillRect(cx + 22, 296 + k * 150, 96, 12); x.fillRect(cx + 22, 320 + k * 150, 70, 12);
    }
  });
  x.fillStyle = '#7a7d72'; x.font = '22px Arial'; x.fillText('Illustration · not a client screenshot', 36, 1062);
});
shots.factory = shots.klus;

/* ---------- Poses: one per section with data-st ---------- */
// g: gap between layers · ry/rx: stage turn · y/x: stage offset · s: scale · rail/light/screen: 0..1
// focus: [layer, dx, dy, dz, tilt] · stair: spread layers sideways · closed: layers merge into one gold block
const P = (o) => Object.assign({ g: 0.06, ry: -0.62, rx: 0, y: 0, x: 0, s: 1, rail: 0, light: 0, screen: 0, shot: 'blank', focus: null, stair: 0, closed: 0, loop: 0 }, o);
const POSES = {
  hero:       P({ g: 0.07, ry: -0.62, y: -0.1, s: 1.12 }),
  require:    P({ g: 0.95, ry: -0.32, y: 0.05, s: 0.9 }),
  structure:  P({ g: 0.62, ry: -0.85, rail: 1, focus: [2, 0.55, 0, 0.2, 0] }),
  interface:  P({ g: 0.5, ry: -0.6, rail: 0.4, focus: [0, 0, 0.55, 0.65, 0.55] }),
  request:    P({ g: 0.55, ry: -0.75, rail: 1, light: 1, loop: 1 }),
  release:    P({ g: 0.1, ry: -0.5, focus: [3, 0, -0.08, 0.7, 0] }),
  work:       P({ g: 0.05, ry: -0.5, y: -1.75, s: 0.72, screen: 1, shot: 'blank' }),
  'p-savy':   P({ g: 0.05, ry: -0.42, y: -1.75, s: 0.72, screen: 1, shot: 'savy' }),
  'p-focus':  P({ g: 0.05, ry: -0.58, y: -1.75, s: 0.72, screen: 1, shot: 'focus' }),
  'p-tickt':  P({ g: 0.05, ry: -0.46, y: -1.75, s: 0.72, screen: 1, shot: 'tickt' }),
  'p-klus':   P({ g: 0.05, ry: -0.56, y: -1.75, s: 0.72, screen: 1, shot: 'klus' }),
  experience: P({ g: 0.32, ry: -1.05, rx: 0.08, stair: 1, s: 0.86 }),
  about:      P({ g: 0.07, ry: -2.2, y: -0.05 }),
  contact:    P({ g: 0, ry: -3.75, closed: 1, s: 1.04, y: -0.05 }),
};
const CAPTIONS = {
  hero: 'App · API · Data · Release', require: 'Requirements first: every layer has a reason',
  structure: 'Each layer owns one responsibility', interface: 'The App layer: what people actually touch',
  request: 'One request: App → API → Data → back', release: 'Release: builds, stores, and updates',
  work: 'Selected work', 'p-savy': 'Savy Market', 'p-focus': 'Focus', 'p-tickt': 'Tickt', 'p-klus': 'Klusbedrijf · illustration',
  experience: 'Experience', about: 'About', contact: 'Ready to ship',
};

const sections = [...document.querySelectorAll('[data-st]')].filter(el => POSES[el.dataset.st]);
let anchors = [];
function measure() {
  const y = scrollY;
  anchors = sections.map((el, i) => {
    const r = el.getBoundingClientRect();
    return i === 0 ? 0 : r.top + y + el.offsetHeight / 2 - innerHeight / 2;
  });
}

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

function currentPose() {
  const y = scrollY;
  let i = 0;
  while (i < anchors.length - 1 && y >= anchors[i + 1]) i++;
  const a = POSES[sections[i].dataset.st];
  if (i >= anchors.length - 1) return { a, b: a, t: 0, i };
  const raw = (y - anchors[i]) / (anchors[i + 1] - anchors[i]);
  let t = smooth(clamp((raw - 0.18) / 0.64));
  if (reduced.matches) t = raw < 0.5 ? 0 : 1;
  return { a, b: POSES[sections[i + 1].dataset.st], t, i };
}

/* ---------- Interaction state (always lerped) ---------- */
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
let hovered = -1;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !finePointer.matches) return;
  const r = canvas.getBoundingClientRect();
  pointer.tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
  pointer.ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
  const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom && !document.querySelector('dialog[open]');
  let hit = -1;
  if (inside) {
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(slabs, false)[0];
    if (h) hit = h.object.userData.i;
  }
  if (hit !== hovered) { hovered = hit; setLabel(); }
}, { passive: true });

let captionKey = 'hero';
function setLabel() {
  label.textContent = hovered >= 0 ? `${LAYERS[hovered].name}: ${LAYERS[hovered].note}` : CAPTIONS[captionKey];
}

/* Request demo hook: page.js calls Stack.request(step, flag) */
let demo = { active: false, step: 0, until: 0, dup: false };
window.Stack = {
  request(step, flag) {
    demo = { active: true, step, until: performance.now() + (step === 3 ? 2600 : 1400), dup: step === 3 && !!flag };
    wake();
  },
};

/* ---------- Layout ---------- */
function resize() {
  const w = stageEl.clientWidth, h = stageEl.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Pull back on narrow stages so the exploded stack still fits.
  const narrow = camera.aspect < 1;
  camera.position.set(0, narrow ? 5.2 : 4.4, narrow ? 15.5 : 12.6);
  camera.lookAt(0, narrow ? 0.35 : 0.2, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  measure();
}

/* ---------- Intro: the layers drop in and lock together ---------- */
const start = performance.now();
const introOn = !reduced.matches;
const backOut = t => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function introOffset(i, now) {
  if (!introOn) return 0;
  const t = clamp((now - start - 150 - (3 - i) * 180) / 900);
  return t >= 1 ? 0 : (1 - backOut(t)) * 4.5;
}

/* ---------- Frame ---------- */
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
const gold = new THREE.Color(C.gold);
const prof = { apply: 0, render: 0 };
let lastPoseKey = '', running = true, lastFrame = 0, frames = 0, slowSum = 0, slowN = 0;

function layerY(i, g) { return (1.5 - i) * (H + 0.07 + g); }

function apply(now) {
  const { a, b, t, i } = currentPose();
  const k = (p) => lerp(a[p], b[p], t);

  const key2 = t < 0.5 ? sections[i].dataset.st : sections[Math.min(i + 1, sections.length - 1)].dataset.st;
  if (key2 !== captionKey) { captionKey = key2; if (hovered < 0) setLabel(); }

  // Stage turn, with a damped tilt toward the cursor on desktop
  if (!reduced.matches && finePointer.matches) { pointer.x += (pointer.tx - pointer.x) * 0.06; pointer.y += (pointer.ty - pointer.y) * 0.06; }
  else { pointer.x *= 0.9; pointer.y *= 0.9; }
  stage.rotation.order = 'YXZ';
  stage.rotation.y = k('ry') + pointer.x * 0.16;
  stage.rotation.x = k('rx') + pointer.y * 0.06;
  stage.position.set(k('x'), k('y'), 0);
  stage.scale.setScalar(k('s'));

  const g = k('g'), stair = k('stair'), closed = k('closed');
  const fa = a.focus, fb = b.focus;
  slabs.forEach((m, n) => {
    let dx = 0, dy = 0, dz = 0, tilt = 0;
    if (fa && fa[0] === n) { dx += fa[1] * (1 - t); dy += fa[2] * (1 - t); dz += fa[3] * (1 - t); tilt += fa[4] * (1 - t); }
    if (fb && fb[0] === n) { dx += fb[1] * t; dy += fb[2] * t; dz += fb[3] * t; tilt += fb[4] * t; }
    const sx = stair * (n - 1.5) * 0.55, sz = stair * (1.5 - n) * 0.35;
    m.position.set(dx + sx, layerY(n, g) + dy + introOffset(n, now), dz + sz);
    m.rotation.x = tilt;
    m.rotation.y = stair * (n - 1.5) * 0.12;
    const hover = hovered === n ? 1 : 0;
    m.userData.hl = lerp(m.userData.hl || 0, hover, 0.15);
    m.scale.setScalar(1 + m.userData.hl * 0.035);
    // Closing: every layer warms to gold, the block reads as one shipped thing
    m.userData.side.color.copy(m.userData.baseSide).lerp(gold, closed * 0.75);
    m.userData.side.emissive.setRGB(0.25, 0.17, 0.05).multiplyScalar(m.userData.hl * 0.6 + closed * 0.25);
    m.userData.top.emissive.setRGB(0.25, 0.17, 0.05).multiplyScalar(m.userData.hl * 0.4);
  });

  const bottom = layerY(3, g) - H / 2 - 0.25;
  shadow.position.y = Math.min(bottom, layerY(3, 0.07) - H / 2 - 0.05);
  shadow.material.opacity = 0.9 - clamp(g) * 0.4;

  // Rail along the front-right corner
  const ra = k('rail');
  railMat.opacity = ra * 0.85;
  const top = layerY(0, g), bot = layerY(3, g);
  rail.visible = ra > 0.01;
  rail.position.set(RAIL_X, (top + bot) / 2, RAIL_Z);
  rail.scale.set(1, Math.max(0.01, (top - bot) * ra), 1);

  // The request light: driven by the demo, otherwise loops through the layers
  const li = Math.max(k('light'), demo.active ? 1 : 0);
  packet.visible = li > 0.02;
  if (packet.visible) {
    let pos;
    const stops = [0, 1, 2, 0].map(n => tmpA.set(RAIL_X, layerY(n, g), RAIL_Z).clone());
    if (demo.active) {
      if (now > demo.until && demo.step === 3) demo.active = false;
      const target = stops[Math.min(demo.step, 3)];
      packet.position.lerp(target, 0.12);
      pos = null;
      const pulse = demo.step === 3 ? 1 + Math.sin(now / 90) * 0.25 : 1;
      glow.scale.setScalar(0.9 * pulse * (demo.dup ? 1.3 : 1));
    } else if (a.loop || b.loop) {
      const cycle = reduced.matches ? 0.55 : ((now / 3600) % 1);
      const seg = cycle * 3, s = Math.floor(seg), f = seg - s;
      pos = tmpB.copy(stops[s]).lerp(stops[Math.min(s + 1, 3)], smooth(f));
      packet.position.copy(pos);
      glow.scale.setScalar(0.9);
    }
    packet.scale.setScalar(Math.max(0.001, li));
    // light up the layer the request is passing
    slabs.forEach((m, n) => {
      const d = Math.abs(packet.position.y - layerY(n, g));
      m.userData.top.emissive.r += clamp(1 - d / 0.4) * 0.22 * li;
      m.userData.top.emissive.g += clamp(1 - d / 0.4) * 0.15 * li;
      m.userData.top.emissive.b += clamp(1 - d / 0.4) * 0.04 * li;
    });
  }

  // The screen: rises from the App layer, flips between projects
  const sc = k('screen');
  screen.visible = sc > 0.01;
  if (screen.visible) {
    const flip = a.shot !== b.shot && a.screen && b.screen;
    const show = flip ? (t < 0.5 ? a.shot : b.shot) : (t < 0.5 ? a.shot : b.shot);
    const wide = show === 'tickt';
    const tex = shots[show] || shots.blank;
    if (glass.material.map !== tex) { glass.material.map = tex; glass.material.needsUpdate = true; }
    const sw = wide ? 2.6 : 1.36, sh = wide ? 1.6 : 2.74;
    phoneBody.scale.set(sw / 1.36, sh / 2.74, 1);
    glass.scale.set((sw - 0.12) / 1.24, (sh - 0.12) / 2.62, 1);
    const yaw = flip ? (t < 0.5 ? t * Math.PI : (t - 1) * Math.PI) : 0;
    screen.rotation.set(-0.06, -stage.rotation.y * 0.85 + yaw, 0);
    screen.position.set(0, layerY(0, g) + 0.25 + (sh * 1.6) / 2 + 0.2 - (1 - sc) * 3.6, 0.2);
    screen.scale.setScalar(Math.max(0.001, sc) * 1.6);
  }
}

function frame(now) {
  if (!running) return;
  requestAnimationFrame(frame);
  // Phones: 30 fps is enough for scroll-driven poses
  if (phoneQ.matches && now - lastFrame < 31) return;
  const dt = now - lastFrame; lastFrame = now;
  // Desktop: drop the pixel ratio if frames are slow
  if (!phoneQ.matches && dprCap > 1 && dt < 200) {
    slowSum += dt; slowN++;
    if (slowN === 90) { if (slowSum / slowN > 22) { dprCap = 1; renderer.setPixelRatio(1); resize(); } slowSum = 0; slowN = 0; }
  }
  const t0 = TEST ? performance.now() : 0;
  apply(now);
  const t1 = TEST ? performance.now() : 0;
  renderer.render(scene, camera);
  if (TEST) { prof.apply += t1 - t0; prof.render += performance.now() - t1; }
  frames++;
}
function wake() { if (!running && !document.hidden) { running = true; requestAnimationFrame(frame); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else wake(); });

/* ---------- Start ---------- */
addEventListener('resize', () => requestAnimationFrame(resize));
phoneQ.addEventListener('change', () => { dprCap = phoneQ.matches ? 1 : Math.min(devicePixelRatio || 1, 1.75); renderer.setPixelRatio(dprCap); resize(); });
new ResizeObserver(() => measure()).observe(document.querySelector('main'));
await Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1200))]);
resize();
loadShot('savy', '../assets/savy-home.jpg');
loadShot('focus', '../assets/focus-question.webp');
loadShot('tickt', '../assets/tickt-home-dark.jpg');
renderer.compile(scene, camera);
// Upload every drawn texture now, so no screen stalls the first time it appears.
[shots.blank, shots.klus, ...slabs.map(m => m.userData.top.map)].forEach(t => renderer.initTexture(t));
requestAnimationFrame(t => { lastFrame = t; frame(t); root.classList.add('has3d'); root.classList.remove('no-webgl', 'late'); clearTimeout(window.__stackTimer); setLabel(); });

if (TEST) window.__stackTest = { renderer, scene, camera, POSES, info: () => ({ applyMs: +(prof.apply / frames).toFixed(2), renderMs: +(prof.render / frames).toFixed(2), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, frames, dpr: renderer.getPixelRatio() }) };
