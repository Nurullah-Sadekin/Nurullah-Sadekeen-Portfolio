import * as THREE from './assets/three.module.min.js';
import { createStage, scrollProgress, keys } from './assets/stage.js';

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const story = $('#story'), canvas = $('#scene'), header = $('.top');
const panels = [...document.querySelectorAll('.panel')];
const washes = [...document.querySelectorAll('.wash i')];
const DARK = [false, true, false, true, false];

/* Four moves with a rest before, between and after them. */
const MOVES = [[0.05, 0.19], [0.32, 0.46], [0.57, 0.71], [0.81, 0.94]];
const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- service picker ---------- */
let service = 'Build a new app';
let onPick = () => {};
function setLinks() {
  const text = `Hi Nurullah,\n\nI need: ${service}\nApp or website link: \nWhen I need it: \n`;
  $('#mail').href = `mailto:nurullahsadekeen@gmail.com?subject=${encodeURIComponent('Booking: ' + service)}&body=${encodeURIComponent(text)}`;
  $('#wa').href = `https://wa.me/8801680119747?text=${encodeURIComponent(`Hi Nurullah, I need: ${service}.`)}`;
}
document.querySelectorAll('.picks input').forEach((el) => el.addEventListener('change', () => { service = el.value; setLinks(); onPick(); }));
/* services.html links here with ?service=pay#book */
const ASKED = { build: 0, fix: 1, pay: 2, publish: 3, advice: 4 }[new URLSearchParams(location.search).get('service')];
if (ASKED !== undefined) { const el = document.querySelectorAll('.picks input')[ASKED]; el.checked = true; service = el.value; }
setLinks();

/* ---------- links that travel to a moment ---------- */
function travel(to, behavior) {
  scrollTo({ top: story.offsetTop + (story.offsetHeight - innerHeight) * to, behavior });
}
document.querySelectorAll('[data-go]').forEach((a) => a.addEventListener('click', (e) => {
  if (!root.classList.contains('story-on')) return;
  e.preventDefault();
  $('#menu').hidePopover?.();
  travel(Number(a.dataset.go), matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
}));
if (location.hash === '#book' && root.classList.contains('story-on')) {
  history.scrollRestoration = 'manual';
  const land = () => travel(1, 'instant');               // the browser jumps to #book by itself, so land once more after that
  land();
  if (document.readyState !== 'complete') addEventListener('load', () => requestAnimationFrame(land), { once: true });
}

/* ---------- helpers ---------- */
function roundRect(w, h, r, n = 14) {                     // no repeated points: they leave a bump in the bevel
  const pts = [], x = w / 2 - r, y = h / 2 - r;
  [[x, -y, -0.5], [x, y, 0], [-x, y, 0.5], [-x, -y, 1]].forEach(([cx, cy, a]) => {
    for (let i = 0; i <= n; i++) { const t = (a + (i / n) * 0.5) * Math.PI; pts.push(new THREE.Vector2(cx + Math.cos(t) * r, cy + Math.sin(t) * r)); }
  });
  return new THREE.Shape(pts);
}
function flat(w, h, r) {                                  // rounded plate with 0..1 texture coordinates
  const g = new THREE.ShapeGeometry(roundRect(w, h, r), 20), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}
function slab(w, h, r, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(roundRect(w - bevel * 2, h - bevel * 2, r - bevel), { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 20 });
  g.translate(0, 0, -depth / 2 + bevel);
  return g;
}
const loader = new THREE.TextureLoader();
async function picture(url, renderer) {
  const t = await loader.loadAsync(url).catch(() => loader.loadAsync(url));   // one more try on a bad connection
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}

/* A small bright room for the glass and metal to reflect. */
function room(renderer) {
  const s = new THREE.Scene();
  const box = new THREE.Mesh(new THREE.BoxGeometry(40, 30, 40), new THREE.MeshBasicMaterial({ color: 0x8d86a8, side: THREE.BackSide }));
  s.add(box);
  const lamp = (w, h, x, y, z, k, tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  lamp(16, 7, -6, 13, 6, 7);
  lamp(4, 18, 17, 2, 5, 6);
  lamp(3, 16, -17, 0, 8, 3.4, 0xfff0d8);
  lamp(14, 3, 0, 8, -16, 6);
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  return env;
}

/* ---------- the booking screen, drawn live so it follows the picker ---------- */
const SERVICES = [...document.querySelectorAll('.picks input')].map((i) => i.value);
const bookCanvas = document.createElement('canvas');
bookCanvas.width = 720; bookCanvas.height = 1564;
function drawBooking() {
  const c = bookCanvas.getContext('2d'), font = (w, s) => `${w} ${s}px Gabarito, sans-serif`;
  const box = (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); };
  c.fillStyle = '#fff'; c.fillRect(0, 0, 720, 1564);
  box(-20, -60, 760, 440, 60, '#1d0d4d');
  c.fillStyle = '#fff'; c.textBaseline = 'alphabetic';
  c.font = font(600, 32); c.fillText('9:41', 66, 64);
  c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.roundRect(604, 41, 40, 23, 6); c.stroke(); box(609, 46, 30, 13, 3, '#fff');
  c.fillStyle = '#ffc52e'; c.font = font(700, 34); c.fillText('Nurullah Sadekeen', 56, 214);
  c.fillStyle = '#fff'; c.font = font(800, 68); c.fillText('Book a service', 54, 296);
  SERVICES.forEach((name, i) => {
    const y = 436 + i * 150, on = name === service;
    box(44, y, 632, 126, 32, on ? '#ffb59c' : '#f1eef8');
    c.fillStyle = '#1d0d4d'; c.font = font(on ? 800 : 600, 38); c.fillText(name, 84, y + 76);
    c.beginPath(); c.arc(616, y + 63, 25, 0, 7);
    if (on) {
      c.fillStyle = '#1d0d4d'; c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round';
      c.beginPath(); c.moveTo(605, y + 64); c.lineTo(613, y + 72); c.lineTo(628, y + 55); c.stroke();
    } else { c.strokeStyle = '#b9b1d1'; c.lineWidth = 4; c.stroke(); }
  });
  box(44, 1330, 632, 128, 36, '#1d0d4d');
  c.fillStyle = '#fff'; c.font = font(700, 42); c.textAlign = 'center'; c.fillText('Send request', 360, 1408); c.textAlign = 'left';
  box(240, 1538, 240, 9, 5, '#1d0d4d');
}

/* ---------- drag to turn; it swings back by itself ---------- */
const spin = {
  angle: 0, speed: 0, held: false,
  step(dt, reduced) {
    if (this.held) return;
    if (reduced) { this.angle = 0; return; }
    this.speed += (-this.angle * 14 - this.speed * 4.2) * dt;
    this.angle += this.speed * dt;
  },
};
/* ---------- scene ---------- */
const H = 7.3, W = 3.52, D = 0.4;                          // the phone, in units; the view is 10 units high
const DIST = 10 / (2 * Math.tan(THREE.MathUtils.degToRad(13)));
const phone = new THREE.Group(), lean = new THREE.Group(), tiles = [];
const progress = scrollProgress(story, 8);
let screenMat, frameMat, backMat, inkMat, shadow, textures = [], shown = -1;
const BODY = ['#2a1766', '#e2ff52', '#f7fffb', '#ff8b3d', '#2a1766'].map((c) => new THREE.Color(c));
const EDGE = ['#4a3a8c', '#c9e03e', '#cfe3da', '#d96a22', '#4a3a8c'].map((c) => new THREE.Color(c));

const MARK = ['#ffc52e', '#1d0d4d', '#0f9d6b', '#1d0d4d', '#ffb59c'].map((c) => new THREE.Color(c));

/* assets/icons.webp holds these icons in one row, in this order. */
/* Where each icon floats around the phone: x, y in phone widths and heights, z, size, turn. */
const ICONS = [
  ['shuttle', -0.86, 0.33, 0.9, 1.12, 0.3], ['daktare', 0.92, 0.42, -0.6, 1.0, -0.35], ['shebaxyz', 0.86, 0.02, 1.0, 1.08, -0.4],
  ['smanager', -0.84, -0.4, 1.0, 0.95, 0.35], ['walima', 0.86, -0.4, 0.5, 0.92, -0.25], ['softmax', -0.9, -0.04, -0.8, 0.86, 0.4],
  ['mdaktar', 0.52, -0.57, -1.2, 0.8, -0.1], ['sendify', -0.5, 0.63, -1.0, 0.86, 0.2],
];

let layout = { portrait: false, vw: 16 };
const POSE = {                                             // one entry per moment
  wide: { x: [0.235, 0.24, -0.245, 0.235, 0.24], y: [-0.1, -0.12, -0.12, -0.12, -0.05], s: [0.98, 1.05, 1.05, 1.05, 1.0], yaw: [-0.46, -0.38, 0.4, -0.42, -0.34], pitch: [0.1, 0.06, 0.08, 0.05, 0.07], roll: [-0.12, 0.07, -0.07, 0.08, -0.05] },
  tall: { x: [0, 0, 0, 0, 0], y: [1.95, 1.5, 1.5, 1.5, 2.1], s: [0.5, 0.62, 0.62, 0.62, 0.42], yaw: [-0.42, -0.36, 0.36, -0.36, -0.3], pitch: [0.1, 0.06, 0.06, 0.06, 0.07], roll: [-0.12, 0.07, -0.07, 0.07, -0.05] },
};

/* On phones and upright tablets the 3D phone fills the room each text leaves above it. */
function fitTall() {
  const { height: h } = layout, top = 72;
  panels.forEach((el, i) => {
    const room = el.offsetTop + el.firstElementChild.offsetTop - top - 18;
    const tall = (room / h) * 10;
    POSE.tall.s[i] = Math.min(0.92, Math.max(0.2, tall / (H * 1.09)), (layout.vw * (i % 4 ? 0.74 : 0.5)) / W);
    POSE.tall.y[i] = 5 - ((top + room / 2) / h) * 10;
  });
}
document.fonts.ready.then(() => { if (layout.portrait) { fitTall(); dispatchEvent(new Event('scroll')); } });

const stage = root.classList.contains('story-on') && await createStage(THREE, {
  canvas, fov: 26, near: 5, far: 60, toneMapping: THREE.NeutralToneMapping,

  async setup({ scene, camera, renderer }) {
    camera.position.z = DIST;
    scene.environment = room(renderer);
    const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-5, 8, 9);
    const rim = new THREE.DirectionalLight(0xffe2b8, 1.6); rim.position.set(8, 3, -6);
    scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.6), lean);
    lean.add(phone);

    const names = ['home', 'shuttle', 'mdaktar', 'sendify'];
    const [shots, sheet] = await Promise.all([
      Promise.all(names.map((n) => picture(`assets/screens/${n}.webp`, renderer))),
      picture('assets/icons.webp', renderer).catch(() => null),
      document.fonts.load('800 60px Gabarito'),
    ]);
    drawBooking();
    const live = new THREE.CanvasTexture(bookCanvas);
    live.colorSpace = THREE.SRGBColorSpace; live.anisotropy = 8;
    textures = [...shots, live];
    textures.forEach((t) => renderer.initTexture(t));
    onPick = () => { drawBooking(); live.needsUpdate = true; stage?.redraw(); };

    /* phone */
    frameMat = new THREE.MeshPhysicalMaterial({ metalness: 0.45, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    backMat = new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 });
    const black = new THREE.MeshStandardMaterial({ color: 0x07050f, roughness: 0.4 });
    phone.add(new THREE.Mesh(slab(W, H, 0.6, D, 0.09), frameMat));
    const add = (geo, mat, x, y, z, back) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (back) m.rotation.y = Math.PI; phone.add(m); return m; };
    add(flat(W - 0.16, H - 0.16, 0.53), black, 0, 0, D / 2 + 0.004);
    screenMat = new THREE.MeshBasicMaterial({ toneMapped: false });
    add(flat(W - 0.36, H - 0.36, 0.44), screenMat, 0, 0, D / 2 + 0.012);
    add(flat(0.86, 0.22, 0.11), new THREE.MeshBasicMaterial({ color: 0x000000 }), 0, H / 2 - 0.42, D / 2 + 0.018);
    add(flat(W - 0.16, H - 0.16, 0.53), new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.06, envMapIntensity: 0.32, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, D / 2 + 0.026);
    add(flat(W - 0.16, H - 0.16, 0.53), backMat, 0, 0, -D / 2 - 0.006, true);
    /* camera block and lenses */
    const bump = add(slab(1.42, 1.42, 0.38, 0.16, 0.05), backMat, 0.84, H / 2 - 0.98, -D / 2 - 0.06);
    const ring = new THREE.CylinderGeometry(0.3, 0.3, 0.12, 40).rotateX(Math.PI / 2), glass = new THREE.CylinderGeometry(0.22, 0.22, 0.13, 40).rotateX(Math.PI / 2);
    const lens = new THREE.MeshPhysicalMaterial({ color: 0x0a0818, roughness: 0.05, clearcoat: 1 });
    [[0.32, 0.32], [-0.32, -0.32], [0.32, -0.32]].forEach(([x, y]) => {
      const r = new THREE.Mesh(ring, frameMat), g = new THREE.Mesh(glass, lens);
      r.position.set(x, y, -0.1); g.position.set(x, y, -0.105); bump.add(r, g);
    });
    /* initials on the back */
    const mark = document.createElement('canvas'); mark.width = 512; mark.height = 256;
    const mc = mark.getContext('2d'); mc.fillStyle = '#fff'; mc.font = '800 230px Gabarito, sans-serif'; mc.textAlign = 'center'; mc.textBaseline = 'middle'; mc.fillText('NS', 256, 138);
    inkMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(mark), transparent: true, depthWrite: false, toneMapped: false });
    add(new THREE.PlaneGeometry(1.8, 0.9), inkMat, 0, -0.9, -D / 2 - 0.02, true);
    /* side keys */
    const keyGeo = (h) => slab(0.1, h, 0.05, 0.16, 0.03);
    add(keyGeo(0.8), frameMat, W / 2 + 0.01, 1.1, 0); add(keyGeo(0.5), frameMat, -W / 2 - 0.01, 1.5, 0); add(keyGeo(0.5), frameMat, -W / 2 - 0.01, 0.85, 0);

    /* app icons as thick, glossy tiles */
    const body = slab(1, 1, 0.26, 0.26, 0.06), face = flat(0.93, 0.93, 0.225);
    ICONS.forEach(([, x, y, z, s, turn], i) => {
      if (!sheet) return;                                  // missing icons must not stop the page
      const icon = sheet.clone(); icon.repeat.set(1 / ICONS.length, 1); icon.offset.set(i / ICONS.length, 0);
      const g = new THREE.Group();
      g.add(new THREE.Mesh(body, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1 })));
      const f = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: icon, toneMapped: false }));
      f.position.z = 0.135; g.add(f);
      lean.add(g);
      tiles.push({ g, x, y, z, s, turn, k: i });
    });

    /* soft shadow under everything */
    const sc = document.createElement('canvas'); sc.width = sc.height = 128;
    const c = sc.getContext('2d'), gr = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(20,6,60,.5)'); gr.addColorStop(0.5, 'rgba(20,6,60,.18)'); gr.addColorStop(1, 'rgba(20,6,60,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
    shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, toneMapped: false }));
    scene.add(shadow);
  },

  resize({ width, height }) {
    layout = { portrait: matchMedia('(max-width: 820px), (max-aspect-ratio: 95/100)').matches, vw: (10 * width) / height, width, height };
    if (layout.portrait) fitTall();
  },

  frame({ dt, time, pointer, reduced }) {
    const p = progress.update(dt, reduced);
    const raw = MOVES.map(([a, b]) => clamp((p - a) / (b - a))), t = raw.map(smooth);
    const pose = layout.portrait ? POSE.tall : POSE.wide;
    const mix = (list) => t.reduce((v, k, i) => lerp(v, list[i + 1], k), list[0]);

    /* one full turn per move; the screen changes while the back is facing us */
    spin.step(dt, reduced);
    const turns = t[0] + t[1] * -1 + t[2] + t[3] * -1;
    const idle = reduced ? 0 : 1;
    phone.position.set(mix(pose.x) * layout.vw, mix(pose.y) + Math.sin(time * 0.9) * 0.06 * idle, 0);
    const lift = t.reduce((v, k) => v + Math.sin(k * Math.PI), 0);
    const scale = mix(pose.s) * (1 - lift * 0.1);
    phone.scale.setScalar(scale);
    phone.rotation.set(mix(pose.pitch) + pointer.y * 0.07, mix(pose.yaw) + turns * Math.PI * 2 + pointer.x * 0.16 + spin.angle + Math.sin(time * 0.6) * 0.03 * idle, mix(pose.roll));
    const now = t.reduce((n, k) => n + (k > 0.5 ? 1 : 0), 0);
    if (now !== shown) { shown = now; screenMat.map = textures[now]; screenMat.needsUpdate = true; }
    backMat.color.copy(BODY[0]); frameMat.color.copy(EDGE[0]);
    inkMat.color.copy(MARK[0]);
    raw.forEach((k, i) => {                                // recoloured before the back comes round
      const q = smooth(clamp((k - 0.1) / 0.25));
      backMat.color.lerp(BODY[i + 1], q); frameMat.color.lerp(EDGE[i + 1], q); inkMat.color.lerp(MARK[i + 1], q);
    });

    /* icons fly into the phone on the first move and come out again on the last */
    tiles.forEach(({ g, x, y, z, s, turn, k }) => {
      const inn = smooth(clamp((p - 0.02 - k * 0.006) / 0.09)), out = smooth(clamp((p - 0.86 - k * 0.006) / 0.09));
      const a = Math.max(1 - inn, out), size = s * (layout.portrait ? pose.s[p > 0.5 ? 4 : 0] * 1.24 : 1.04) * a;
      g.visible = a > 0.01;
      if (!g.visible) return;
      const bob = Math.sin(time * 0.8 + k * 1.7) * 0.12 * idle;
      const ux = layout.portrait ? Math.min(layout.vw / 2 - 0.42 * pose.s[p > 0.5 ? 4 : 0] * 2, W * pose.s[p > 0.5 ? 4 : 0] * 1.05) : W * 1.02;
      const uy = H * (layout.portrait ? pose.s[p > 0.5 ? 4 : 0] * 0.8 : 0.93);
      g.position.set(phone.position.x + x * ux * a, phone.position.y + (y * uy + bob) * a, lerp(-0.2, z, a));
      g.scale.setScalar(size);
      g.rotation.set(Math.sin(time * 0.5 + k) * 0.1 * idle - pointer.y * 0.15, turn + pointer.x * 0.35 + (1 - a) * 3, Math.sin(time * 0.4 + k * 2) * 0.07 * idle);
    });
    shadow.visible = !layout.portrait;
    shadow.position.set(phone.position.x, -4.62, -1);
    shadow.scale.set(5.4 * scale, 0.62, 1);

    paint(p, raw);
  },
});

/* ---------- colours and text follow the same number ---------- */
function paint(p, raw) {
  const { width: w, height: h } = layout;
  const cx = w / 2 + phone.position.x * (h / 10), cy = h / 2 - phone.position.y * (h / 10);
  const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 2;
  let on = 0;
  raw.forEach((k, i) => {
    const open = smooth(clamp((k - 0.12) / 0.7));
    washes[i + 1].style.clipPath = open >= 1 ? 'none' : `circle(${(open * far).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
    if (open > 0.6) on = i + 1;
  });
  header.classList.toggle('on-dark', DARK[on]);
  panels.forEach((el, i) => {
    const inn = i ? clamp((raw[i - 1] - 0.68) / 0.32) : 1, out = i < 4 ? clamp(raw[i] / 0.26) : 0;
    const a = inn * (1 - out);
    el.style.opacity = a.toFixed(3);
    el.style.visibility = a > 0.02 ? 'visible' : 'hidden';
    el.style.transform = `translateY(${((1 - inn) * 34 - out * 34).toFixed(1)}px)`;
  });
}

if (stage) {
  let lastX = 0;
  canvas.addEventListener('pointerdown', (e) => { spin.held = true; spin.speed = 0; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (!spin.held) return; spin.angle += (e.clientX - lastX) * 0.011; lastX = e.clientX; stage.redraw(); });
  const drop = () => { spin.held = false; stage.redraw(); };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  addEventListener('scroll', () => stage.redraw(), { passive: true });
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('story-on'));
} else {
  root.classList.remove('story-on');
}
