/* Page behaviour that must work at once. The 3D phone is in scene.js and loads after this. */
const $ = (s) => document.querySelector(s);
const root = document.documentElement;
export const story = $('#story');
const header = $('.top');
const panels = [...document.querySelectorAll('.panel')];
const washes = [...document.querySelectorAll('.wash i')];
const DARK = [false, true, false, true, false];

/* Four moves with a rest before, between and after them. */
const MOVES = [[0.05, 0.19], [0.32, 0.46], [0.57, 0.71], [0.81, 0.94]];
export const clamp = (v) => Math.min(1, Math.max(0, v));
export const smooth = (t) => t * t * (3 - 2 * t);
export const upright = () => matchMedia('(max-width: 820px), (max-aspect-ratio: 95/100)').matches;

/* ---------- service picker ---------- */
export const pick = { service: 'Build a new app', changed() {} };
function setLinks() {
  const text = `Hi Nurullah,\n\nI need: ${pick.service}\nApp or website link: \nWhen I need it: \n`;
  $('#mail').href = `mailto:nurullahsadekeen@gmail.com?subject=${encodeURIComponent('Booking: ' + pick.service)}&body=${encodeURIComponent(text)}`;
  $('#wa').href = `https://wa.me/8801680119747?text=${encodeURIComponent(`Hi Nurullah, I need: ${pick.service}.`)}`;
}
document.querySelectorAll('.picks input').forEach((el) => el.addEventListener('change', () => { pick.service = el.value; setLinks(); pick.changed(); }));
/* services.html links here with ?service=pay#book */
const ASKED = { build: 0, fix: 1, pay: 2, publish: 3, advice: 4 }[new URLSearchParams(location.search).get('service')];
if (ASKED !== undefined) { const el = document.querySelectorAll('.picks input')[ASKED]; el.checked = true; pick.service = el.value; }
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
const toBook = location.hash === '#book';
if (toBook && root.classList.contains('story-on')) {
  history.scrollRestoration = 'manual';
  history.replaceState(null, '', location.pathname + location.search);   // or the browser jumps to the wrong place while loading
  travel(1, 'instant');
  addEventListener('load', () => history.replaceState(null, '', location.pathname + location.search + '#book'), { once: true });
}

/* ---------- colours and text follow the same number ---------- */
export const moves = (p) => MOVES.map(([a, b]) => clamp((p - a) / (b - a)));
export function paint(raw, w, h, cx, cy) {          // cx, cy: where the phone is, in pixels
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

/* Until the phone is ready, colours and text already follow the scroll, so a link to booking shows booking. */
function preview() {
  const box = story.getBoundingClientRect(), w = innerWidth, h = innerHeight, raw = moves(clamp(-box.top / Math.max(1, box.height - h)));
  paint(raw, w, h, w * (upright() ? 0.5 : 0.735), h * (upright() ? 0.3 : 0.5));
  $('.poster').style.opacity = raw[0] > 0.1 ? 0 : 1;       // the still shows the first moment only
}
if (root.classList.contains('story-on')) {
  preview();
  addEventListener('scroll', preview, { passive: true }); addEventListener('resize', preview);
  const done = () => { removeEventListener('scroll', preview); removeEventListener('resize', preview); };
  const flat = () => { done(); root.classList.remove('story-on'); if (toBook) $('#book').scrollIntoView(); };
  import('./scene.js').then((m) => (m.ready ? done() : flat()), flat);
}
