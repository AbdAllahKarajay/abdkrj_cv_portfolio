/* The system stack: four layers (App, API, Data, Release) that assemble, come apart and close again as you read.
   Contract: one renderer, transform-only poses, 30 fps and DPR 1 on phones, paused when hidden, no intro or loops for reduced motion. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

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

/* Ablaq tokens (DESIGN.md): limestone and basalt courses, copper for the one thing that matters */
const C = { limestone: 0xefe7d8, basalt: 0x2a2723, copper: 0xb4562d, copperLight: 0xe08a5f, card: 0xf5f0e6, sandstone: 0xc9b89a };
await Promise.race([Promise.all([document.fonts.load('500 40px "JetBrains Mono"'), document.fonts.load('400 80px Fraunces')]), new Promise(r => setTimeout(r, 1200))]).catch(() => {});

/* ---------- Renderer, camera, light ---------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.06;
let dprCap = phoneQ.matches ? 1 : Math.min(devicePixelRatio || 1, 1.75);
renderer.setPixelRatio(dprCap);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);   // a longer lens: product-shot perspective
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.6;
scene.add(new THREE.HemisphereLight(0xfff8ec, 0xb9ab92, 0.7));
const key = new THREE.DirectionalLight(0xfff0dc, 1.8); key.position.set(4, 8, 6); scene.add(key);
renderer.shadowMap.enabled = !phoneQ.matches;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 2, far: 22 });
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025; key.shadow.radius = 5;
const rim = new THREE.DirectionalLight(0xffffff, 0.45); rim.position.set(-6, 3, -5); scene.add(rim);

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
  const g = new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 10 });
  g.rotateX(-Math.PI / 2); g.translate(0, -H / 2, 0);
  // Map the top face as a plane so the printed label sits straight.
  const p = g.attributes.position, uv = g.attributes.uv, caps = g.groups.find(gr => gr.materialIndex === 0);
  for (let i = caps.start; i < caps.start + caps.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, 1 - (p.getZ(i) + D / 2) / D);
  return g;
}
const slabGeo = slabGeometry();
const plateGeo = (() => {
  const r = 0.26, w = W - 0.04, d = D - 0.04, x = -w / 2, y = -d / 2, s = new THREE.Shape();
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 6), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + W / 2) / W, (p.getY(i) + D / 2) / D);
  return g;
})();

const LAYERS = [
  { name: 'App', note: 'Flutter screens, states, and API calls', base: C.limestone, ink: '#22201d', tag: '01  APP', line: 'Flutter · Dart', stone: 'lime' },
  { name: 'API', note: 'Validation, access rules, and business logic', base: C.basalt, ink: '#e4daca', tag: '02  API', line: 'Laravel · Spring Boot · NestJS', stone: 'basalt' },
  { name: 'Data', note: 'Models, storage, and history', base: C.limestone, ink: '#22201d', tag: '03  DATA', line: 'PostgreSQL', stone: 'lime' },
  { name: 'Release', note: 'Builds, deployment, and app-store releases', base: C.basalt, ink: '#e4daca', tag: '04  RELEASE', line: 'Docker · CI/CD · iOS · Android', stone: 'basalt' },
];

function topTexture(L, lit) {
  const base = lit ? C.copper : L.base, ink = lit ? '#f5f0e6' : L.ink;
  return canvasTex(1024, 1024, (x, w, h) => {
    x.fillStyle = hex(base); x.fillRect(0, 0, w, h);
    // stone grain: fine speckles, a few lighter flecks
    let seed = 7 + L.tag.length * 13;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 9000; k++) {
      const v = rnd() < 0.5 ? 0 : 255;
      x.fillStyle = `rgba(${v},${v},${v},${0.025 + rnd() * 0.035})`;
      x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.2, 1 + rnd() * 2.2);
    }
    x.fillStyle = ink; x.globalAlpha = 0.55;
    x.font = '500 34px JetBrains Mono, ui-monospace, Menlo, monospace';
    if ('letterSpacing' in x) x.letterSpacing = '6px';
    x.fillText(L.tag.replace('  ', '  ·  '), 96, h - 96);
    x.globalAlpha = 1;
  });
}

const edgeGeo = new THREE.PlaneGeometry(2.5, 0.2);
function edgeTexture(L) {
  return canvasTex(1250, 100, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = L.ink; x.textBaseline = 'middle';
    x.font = '500 44px JetBrains Mono, ui-monospace, Menlo, monospace';
    if ('letterSpacing' in x) x.letterSpacing = '5px';
    x.globalAlpha = 0.92; x.fillText(L.tag.replace('  ', ' · '), 24, h / 2 + 2);
    x.globalAlpha = 0.55; x.font = '400 34px JetBrains Mono, ui-monospace, Menlo, monospace'; if ('letterSpacing' in x) x.letterSpacing = '2px';
    let line = L.line; while (x.measureText(line).width > w - 520 && line.length > 4) line = line.slice(0, -2);
    x.textAlign = 'right'; x.fillText(line, w - 24, h / 2 + 2);
  });
}
/* Surface relief shared by every course: a fine, tileable stone noise */
const reliefTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d'), img = x.createImageData(512, 512);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grid = Array.from({ length: 64 * 64 }, rnd), at = (i, j) => grid[((j & 63) * 64) + (i & 63)];
  for (let y = 0; y < 512; y++) for (let xx = 0; xx < 512; xx++) {
    let v = 0, amp = 0.6, f = 32;
    for (let o = 0; o < 2; o++) {            // value-noise octaves, wrapping at the edges so it tiles
      const u = xx / 512 * f, w = y / 512 * f, i = Math.floor(u), j = Math.floor(w), fu = u - i, fw = w - j;
      const sx = fu * fu * (3 - 2 * fu), sy = fw * fw * (3 - 2 * fw), m = 64 / f;
      const a = at(i * m, j * m), b = at((i + 1) * m, j * m), cc = at(i * m, (j + 1) * m), d = at((i + 1) * m, (j + 1) * m);
      v += amp * (a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy); amp *= 0.5; f *= 2;
    }
    v = 0.5 + (v - 0.45) * 0.6 + (rnd() - 0.5) * 0.22;   // fine grain around mid-grey
    const k = (y * 512 + xx) * 4, g8 = Math.max(0, Math.min(255, v * 255));
    img.data[k] = img.data[k + 1] = img.data[k + 2] = g8; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.6, 1.6); t.anisotropy = 4;
  return t;
})();
const sideRelief = reliefTex.clone(); sideRelief.repeat.set(0.9, 0.9); sideRelief.needsUpdate = true;

function stoneMaterial(L, map, onSide) {
  const lime = L.stone === 'lime';
  const relief = onSide ? sideRelief : reliefTex;
  return lime
    ? new THREE.MeshPhysicalMaterial({ color: map ? 0xffffff : new THREE.Color(L.base).multiplyScalar(0.9), map: map || null,
        roughness: 0.95, bumpMap: relief, bumpScale: onSide ? 0.12 : 0.3,
        sheen: 0.35, sheenRoughness: 0.9, sheenColor: new THREE.Color(0xfff4e2) })
    : new THREE.MeshPhysicalMaterial({ color: map ? 0xffffff : new THREE.Color(L.base), map: map || null,
        roughness: 0.55, bumpMap: relief, bumpScale: 0.12, metalness: 0.05,
        clearcoat: 0.6, clearcoatRoughness: 0.2 });
}
const slabs = LAYERS.map((L, i) => {
  const lime = L.stone === 'lime';
  const side = stoneMaterial(L, null, true);
  const top = stoneMaterial(L, topTexture(L), false);
  const m = new THREE.Mesh(slabGeo, [top, side]);
  m.rotation.order = 'YXZ';
  m.castShadow = m.receiveShadow = true;
  const plate = new THREE.Mesh(plateGeo, new THREE.MeshPhysicalMaterial({ map: topTexture(L, true), metalness: 1, roughness: 0.3, anisotropy: 0.7, anisotropyRotation: Math.PI / 4, clearcoat: 0.35, clearcoatRoughness: 0.25, transparent: true, opacity: 0, depthWrite: false }));
  plate.rotation.x = -Math.PI / 2; plate.position.y = H / 2 + 0.052; plate.visible = false;
  m.add(plate);
  // The name on all four edges, so it reads even when the layers are stacked tight
  const edge = new THREE.MeshStandardMaterial({ map: edgeTexture(L), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 });
  const ED = W / 2 + 0.052, edges = [];
  [[0, 0, ED], [Math.PI / 2, ED, 0], [Math.PI, 0, -ED], [-Math.PI / 2, -ED, 0]].forEach(([ry, x, z]) => {
    const e = new THREE.Mesh(edgeGeo, edge);   // a plane faces +z; turn it to face out of each edge
    e.position.set(x, 0, z); e.rotation.y = ry; e.userData.face = ry; e.visible = false; m.add(e); edges.push(e);
  });
  m.userData = { i, side, top, plate, edge, edges, baseSide: side.color.clone(), acc: 0 };
  stage.add(m);
  return m;
});

/* Soft shadow under the stack */
const shadowTex = canvasTex(256, 256, (x, w) => {
  const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(34,32,29,.42)'); g.addColorStop(1, 'rgba(34,32,29,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w);
});
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; stage.add(shadow);
const contact = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.75 }));
contact.rotation.x = -Math.PI / 2; stage.add(contact);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShadowMaterial({ color: 0x22201d, opacity: 0.16 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; stage.add(floor);

/* The connection rail: appears when the layers start talking to each other */
const railMat = new THREE.MeshBasicMaterial({ color: C.copper, transparent: true, opacity: 0 });
const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), railMat);
stage.add(rail);
const RAIL_X = W / 2 + 0.32, RAIL_Z = D / 2 - 0.4;

/* The request: a small gold light that travels between layers */
const glowTex = canvasTex(128, 128, (x, w) => {
  const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(224,138,95,.95)'); g.addColorStop(.3, 'rgba(180,86,45,.45)'); g.addColorStop(1, 'rgba(180,86,45,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, w);
});
const packet = new THREE.Group();
packet.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: C.copper })));
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }));
glow.scale.setScalar(0.9); packet.add(glow);
stage.add(packet);

/* The screen: rises out of the App layer to show each project */
const screen = new THREE.Group();
function rr(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function bodyGeo(w, h, r, d) {
  const g = new THREE.ExtrudeGeometry(rr(w, h, r), { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -d / 2); return g;
}
function faceGeo(w, h, r) {
  const g = new THREE.ShapeGeometry(rr(w, h, r), 10), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}
const DEV = {
  phone: { body: bodyGeo(1.36, 2.74, 0.2, 0.08), face: faceGeo(1.24, 2.62, 0.15) },
  wide: { body: bodyGeo(2.6, 1.62, 0.1, 0.06), face: faceGeo(2.5, 1.52, 0.06) },
};
const phoneBody = new THREE.Mesh(DEV.phone.body, new THREE.MeshStandardMaterial({ color: 0x1d1b19, roughness: 0.28, metalness: 0.65 }));
const glass = new THREE.Mesh(DEV.phone.face, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
glass.position.z = 0.063;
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
  x.fillStyle = '#ece4d3'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#ece4d3' : '#22201d'; x.fillRect(150, 700 + i * 12, 212, 12); }
  x.fillStyle = '#22201d'; x.font = '500 150px Fraunces, Georgia, serif'; x.fillText('a', 150, 600);
  x.font = 'italic 500 150px Fraunces, Georgia, serif'; x.fillText('k', 238, 600);
  x.fillStyle = '#b4562d'; x.beginPath(); x.arc(330, 590, 13, 0, 7); x.fill();
  x.fillStyle = '#5e584f'; x.font = '500 28px "JetBrains Mono", ui-monospace, monospace'; x.fillText('SELECTED WORK', 150, 820);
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

/* The release: a build card rises out of the stack, then splits into the two stores */
function cardTex(kicker, big, sub) {
  return canvasTex(640, 392, (x, w, h) => {
    x.fillStyle = '#f5f0e6'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#d6cbb6'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
    x.fillStyle = '#b4562d'; x.fillRect(0, 0, 14, h);
    x.fillStyle = '#9c4824'; x.font = '500 30px "JetBrains Mono", ui-monospace, monospace'; x.fillText(kicker, 52, 82);
    x.fillStyle = '#22201d'; x.font = '400 112px Fraunces, Georgia, serif'; x.fillText(big, 48, 226);
    x.fillStyle = '#5e584f'; x.font = '400 32px "JetBrains Mono", ui-monospace, monospace'; x.fillText(sub, 52, 316);
  });
}
const cardBody = bodyGeo(1.6, 0.98, 0.08, 0.035), cardFace = faceGeo(1.56, 0.94, 0.065);
const cardEdge = new THREE.MeshStandardMaterial({ color: C.sandstone, roughness: 0.7, metalness: 0 });
function makeCard(tex) {
  const g = new THREE.Group();
  const face = new THREE.Mesh(cardFace, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.z = 0.04;
  g.add(new THREE.Mesh(cardBody, cardEdge), face);
  g.visible = false; return g;
}
const ship = new THREE.Group(); stage.add(ship);
const buildCard = makeCard(cardTex('01 · BUILD', 'v1.0', 'tested · signed'));
const iosCard = makeCard(cardTex('02 · RELEASE', 'iOS', 'App Store'));
const androidCard = makeCard(cardTex('02 · RELEASE', 'Android', 'Google Play'));
ship.add(buildCard, iosCard, androidCard);
const chip = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }));
chip.scale.setScalar(0.55); chip.visible = false; ship.add(chip);
const linkMat = new THREE.MeshBasicMaterial({ color: C.copper, transparent: true, opacity: 0 });
const links = [0, 1, 2].map(() => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), linkMat); l.visible = false; ship.add(l); return l; });
function placeLink(l, a, b) {
  l.position.copy(a).add(b).multiplyScalar(0.5);
  const d = tmpL.copy(b).sub(a); l.scale.set(1, d.length(), 1);
  l.quaternion.setFromUnitVectors(UP, d.normalize());
}
const UP = new THREE.Vector3(0, 1, 0), tmpL = new THREE.Vector3(), tmpL2 = new THREE.Vector3();

/* ---------- Poses: one per section with data-st ---------- */
// g: gap between layers · ry/rx: stage turn · y/x: stage offset · s: scale · rail/light/screen: 0..1
// focus: [layer, dx, dy, dz, tilt] · stair: spread layers sideways · closed: layers merge into one gold block
const P = (o) => Object.assign({ g: 0.06, ry: -0.62, rx: 0, y: 0, x: 0, s: 1, rail: 0, light: 0, screen: 0, shot: 'blank', focus: null, stair: 0, closed: 0, loop: 0, acc: [0, 0, 0, 0], ship: 0 }, o);
const POSES = {
  hero:       P({ g: 0.07, ry: -0.62, y: -0.1, s: 1.12 }),
  require:    P({ g: 0.95, ry: -0.32, y: 0.05, s: 0.9 }),
  structure:  P({ g: 0.62, ry: -0.85, rail: 1, focus: [2, 0.55, 0, 0.2, 0], acc: [0, 0, 1, 0] }),
  interface:  P({ g: 0.5, ry: -0.6, rail: 0.4, focus: [0, 0, 0.55, 0.65, 0.55], acc: [1, 0, 0, 0] }),
  request:    P({ g: 0.55, ry: -0.75, rail: 1, light: 1, loop: 1 }),
  release:    P({ g: 0.16, ry: -0.62, y: 0.3, s: 0.92, focus: [3, 0.93, 0.28, 1.3, 0.1], acc: [0, 0, 0, 1] }),   // the Release course slides out toward the reader
  work:       P({ g: 0.05, ry: -0.5, y: -1.75, s: 0.72, screen: 1, shot: 'blank' }),
  'p-savy':   P({ g: 0.05, ry: -0.42, y: -1.75, s: 0.72, screen: 1, shot: 'savy' }),
  'p-focus':  P({ g: 0.05, ry: -0.58, y: -1.75, s: 0.72, screen: 1, shot: 'focus' }),
  'p-tickt':  P({ g: 0.05, ry: -0.46, y: -1.75, s: 0.72, screen: 1, shot: 'tickt' }),
  'p-klus':   P({ g: 0.05, ry: -0.56, y: -1.75, s: 0.72, screen: 1, shot: 'klus' }),
  experience: P({ g: 0.32, ry: -1.05, rx: 0.08, stair: 1, s: 0.86 }),
  about:      P({ g: 0.07, ry: -2.2, y: -0.05 }),
  contact:    P({ g: 0, ry: -3.75, closed: 1, s: 1.04, y: -0.05, acc: [1, 0, 0, 0] }),
};
const CAPTIONS = {
  hero: 'App · API · Data · Release', require: 'Requirements first: every layer has a reason',
  structure: 'Each layer owns one responsibility', interface: 'The App layer: what people actually touch',
  request: 'One request: App → API → Data → back', release: 'Release: build → iOS & Android → updates',
  work: 'Selected work', 'p-savy': 'Savy Market', 'p-focus': 'Focus', 'p-tickt': 'Tickt', 'p-klus': 'Klusbedrijf · illustration',
  experience: 'Experience', about: 'About', contact: 'A finished course, ready to ship',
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
  label.textContent = hovered >= 0 ? `${LAYERS[hovered].name}: ${LAYERS[hovered].note}` : '';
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
  camera.position.set(0, narrow ? 6.6 : 5.5, narrow ? 19.6 : 15.9);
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
const gold = new THREE.Color(0x8f421f);  // copper as it reads on a shaded edge  // the accent (name kept for the lerps below)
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
    // Only the edge that faces the reader carries the name
    const turn = stage.rotation.y + m.rotation.y;
    let best = null, bz = -2;
    for (const e of m.userData.edges) { const z = Math.cos(turn + e.userData.face); if (z > bz) { bz = z; best = e; } }
    for (const e of m.userData.edges) e.visible = e === best;
    const hover = hovered === n ? 1 : 0;
    m.userData.hl = lerp(m.userData.hl || 0, hover, 0.15);
    m.scale.setScalar(1 + m.userData.hl * 0.035);
    // Gold marks the layer this section is about (all four at the end: one shipped block)
    m.userData.acc = lerp(a.acc[n], b.acc[n], t);
    m.userData.side.emissive.setRGB(0.22, 0.09, 0.04).multiplyScalar(m.userData.hl * 0.6);
    m.userData.top.emissive.setRGB(0.22, 0.09, 0.04).multiplyScalar(m.userData.hl * 0.4);
  });

  const bottom = layerY(3, g) - H / 2 - 0.25;
  shadow.position.y = Math.min(bottom, layerY(3, 0.07) - H / 2 - 0.05);
  shadow.material.opacity = 0.6 - clamp(g) * 0.3;
  contact.position.y = shadow.position.y + 0.004;
  floor.position.y = shadow.position.y - 0.002;
  contact.material.opacity = 0.8 * (1 - clamp(g * 1.6));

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
    // the layer the request is passing turns gold
    slabs.forEach((m, n) => {
      const d = Math.abs(packet.position.y - layerY(n, g));
      m.userData.acc = Math.max(m.userData.acc, clamp(1 - d / 0.45) * li);
    });
  }
  slabs.forEach(m => {
    const ac = m.userData.acc;
    m.userData.plate.visible = ac > 0.01;
    m.userData.plate.material.opacity = ac;
    m.userData.side.color.copy(m.userData.baseSide).lerp(gold, ac * 0.85);
  });

  // The release sequence: build rises out of the stack, then splits into iOS and Android, then updates flow
  const sp = k('ship');
  const shipOn = sp > 0.01;
  [buildCard, iosCard, androidCard, chip, ...links].forEach(o => { o.visible = shipOn; });
  if (shipOn) {
    ship.rotation.y = -stage.rotation.y;           // cards face the reader
    const topY = layerY(0, g) + H / 2;
    const rise = smooth(clamp(sp / 0.5)), split = smooth(clamp((sp - 0.5) / 0.5));
    // The build leaves the gold Release layer and climbs the front of the stack
    const relY = layerY(3, g);
    buildCard.position.set(0, lerp(relY, topY + 0.95, rise) - split * 0.1, lerp(2.15, 0.4, smooth(clamp((rise - 0.35) / 0.65))));
    buildCard.scale.setScalar(Math.max(0.001, rise * 1.2));
    const bx = 1.25 * split, by = topY + 0.95 + split * 1.45;
    iosCard.position.set(-bx, lerp(buildCard.position.y, by, split), 0.4);
    androidCard.position.set(bx, lerp(buildCard.position.y, by, split), 0.4);
    iosCard.scale.setScalar(Math.max(0.001, split * 1.1));
    androidCard.scale.setScalar(Math.max(0.001, split * 1.1));
    linkMat.opacity = split * 0.8;
    const from = tmpA.set(0, buildCard.position.y + 0.59, buildCard.position.z);
    placeLink(links[0], from, tmpB.set(-bx, iosCard.position.y - 0.54, 0.4));
    placeLink(links[1], from, tmpB.set(bx, androidCard.position.y - 0.54, 0.4));
    links[0].visible = links[1].visible = split > 0.02;
    placeLink(links[2], tmpB.set(0, relY, 1.95), tmpL2.set(0, buildCard.position.y - 0.59, buildCard.position.z));
    links[2].visible = rise > 0.05;
    // Updates keep flowing from the build to both stores
    chip.visible = split > 0.95 && !reduced.matches;
    if (chip.visible) {
      const c = (now / 1700) % 2, side = c < 1 ? -1 : 1, f = smooth(c % 1);
      chip.position.set(lerp(0, side * bx, f), lerp(from.y, by - 0.54, f), 0.42);
      chip.material.opacity = Math.sin(f * Math.PI);
    }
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
    const dev = wide ? DEV.wide : DEV.phone;
    if (phoneBody.geometry !== dev.body) { phoneBody.geometry = dev.body; glass.geometry = dev.face; }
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
