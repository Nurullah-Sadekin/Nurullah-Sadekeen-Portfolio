/* Visitor measurement and the message inbox. Anything left empty here stays switched off. */
const SITE = {
  ga: 'G-2THEDXR23Q',        // Google Analytics 4
  ads: 'AW-18492113872',       // Google Ads, AW-XXXXXXX
  adsLead: 'VLBbCP3am9kdENCH3fFE',   // the label of the Ads conversion for a sent form
  clarity: '101mchm59rd',   // Microsoft Clarity project id
  inbox: 'https://script.google.com/macros/s/AKfycbyj73CkJBuSyrNeqH2_ue5r4Ngw30MszKZwKHQt6MWh1f0Wuwuly_LUhTZuPBIC-giR/exec',   // address of the lead inbox (lead-inbox/Code.gs)
};
if (['localhost', '127.0.0.1'].includes(location.hostname)) Object.assign(SITE, { ga: '', ads: '', clarity: '', inbox: 'http://localhost:8091/' });   // test visits are not counted

const store = (() => { try { sessionStorage.setItem('t', '1'); return sessionStorage; } catch { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; } })();

/* A short code that ties an ad click, a form and a WhatsApp message together. It holds no personal data. */
const ref = store.getItem('ref') || 'N-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => 'ACDEFGHJKMNPQRTUVWXY3479'[n % 24]).join('');
store.setItem('ref', ref);

/* Where the visitor came from, kept while the tab is open. */
if (!store.getItem('from')) {
  const q = new URLSearchParams(location.search), from = {};
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'gclid', 'gbraid', 'wbraid']) if (q.get(k)) from[k] = q.get(k).slice(0, 200);
  if (document.referrer && new URL(document.referrer).host !== location.host) from.referrer = new URL(document.referrer).host;
  from.landed = location.pathname;
  store.setItem('from', JSON.stringify(from));
}
const from = JSON.parse(store.getItem('from'));

window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
const load = (src) => document.head.append(Object.assign(document.createElement('script'), { src, async: true }));

/* In Europe nothing is stored for analytics or ads, because those visitors have not been asked. */
const EUROPE = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH'];
const inEurope = /^(Europe|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe');
if (SITE.ga || SITE.ads) {
  const no = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  gtag('consent', 'default', { ...no, region: EUROPE });
  gtag('consent', 'default', inEurope ? no : { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
  gtag('js', new Date());
  if (SITE.ga) gtag('config', SITE.ga);
  if (SITE.ads) gtag('config', SITE.ads);
  load('https://www.googletagmanager.com/gtag/js?id=' + (SITE.ga || SITE.ads));
}
if (SITE.clarity && !inEurope) {
  window.clarity = window.clarity || function () { (clarity.q = clarity.q || []).push(arguments); };
  load('https://www.clarity.ms/tag/' + SITE.clarity);
}

function track(name, data = {}) {
  (window.trackLog = window.trackLog || []).push([name, data]);
  if (SITE.ga) gtag('event', name, data);
  window.clarity?.('event', name);
}

/* Sends to the inbox. Resolves to true only when the inbox says it has the row. */
async function toInbox(data, tries = 1) {
  if (!SITE.inbox) return false;
  const body = JSON.stringify({ ...data, ref, page: location.pathname, from });
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(SITE.inbox, { method: 'POST', body, keepalive: true, signal: AbortSignal.timeout(12000) });
      if ((await r.json()).ok) return true;
    } catch { /* try again */ }
    if (i < tries - 1) await new Promise((ok) => setTimeout(ok, 1200));
  }
  return false;
}

/* Every email and WhatsApp link on the site: counted, noted in the inbox, and given the code. */
addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  const way = a.href.startsWith('mailto:') ? 'email' : a.href.startsWith('https://wa.me/') ? 'whatsapp' : null;
  const place = a.closest('[id]')?.id || (a.closest('footer') ? 'footer' : 'page');
  if (way) {
    if (way === 'whatsapp' && !a.href.includes(ref)) {
      const u = new URL(a.href);
      u.searchParams.set('text', (u.searchParams.get('text') || 'Hi Nurullah,') + `\n\n(Ref ${ref})`);
      a.href = u.href.replaceAll('+', '%20');
    }
    track('contact_click', { way, place });
    toInbox({ kind: 'click', way, place });
  } else if (a.classList.contains('btn')) track('button_click', { label: a.textContent.trim(), place });
}, true);

/* The last part of the page a visitor reached. */
const seen = new IntersectionObserver((all) => all.forEach((x) => {
  if (!x.isIntersecting) return;
  seen.unobserve(x.target);
  track('section_view', { section: x.target.id || 'top' });
}), { rootMargin: '0px 0px -40% 0px' });
document.querySelectorAll('main > section:not(.story), main > article').forEach((s) => seen.observe(s));
/* On the home page the scenes are stacked on top of each other, so ask which one is showing. */
const scenes = [...document.querySelectorAll('.panel')];
function scene() {
  scenes.forEach((p, i) => {
    const c = getComputedStyle(p), b = p.getBoundingClientRect();
    if (c.visibility === 'hidden' || Number(c.opacity) < 0.5 || b.top > innerHeight * 0.6 || b.bottom < 0) return;
    scenes[i] = null;
    track('section_view', { section: p.id });
  });
  for (let i = scenes.length; i--;) if (!scenes[i]) scenes.splice(i, 1);
}
let wait = 0;
if (scenes.length) {
  addEventListener('scroll', () => { wait ||= setTimeout(() => { wait = 0; scene(); }, 400); }, { passive: true });
  setTimeout(scene, 1500);
}
document.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => d.open && track('question_open', { question: d.querySelector('summary').textContent.trim().slice(0, 90) })));

window.site = { ref, track, toInbox, converted() { if (SITE.ads && SITE.adsLead) gtag('event', 'conversion', { send_to: SITE.ads + '/' + SITE.adsLead }); } };
