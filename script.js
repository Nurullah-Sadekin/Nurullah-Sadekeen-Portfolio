// Mobile menu
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
    });
});

// Border under the nav once the page scrolls
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

document.getElementById('year').textContent = new Date().getFullYear();

// Project catalogue with domain filter
(function () {
    const grid = document.getElementById('catalogue');
    const filters = document.getElementById('filters');
    if (!grid || typeof PROJECTS === 'undefined') return;

    const LINK = {
        play: ['fab fa-google-play', 'Google Play'],
        apple: ['fab fa-apple', 'App Store'],
        github: ['fab fa-github', 'GitHub'],
        pub: ['fas fa-box', 'pub.dev'],
        web: ['fas fa-globe', 'Website']
    };
    const el = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text) node.textContent = text;
        return node;
    };
    const fact = (icon, text) => {
        const span = el('span');
        span.append(el('i', icon), text);
        return span;
    };

    PROJECTS.forEach((p) => {
        const card = el('article', 'card');
        card.dataset.cat = p.cat;

        const head = el('div', 'card-head');
        if (p.icon) {
            const img = el('img', 'card-icon');
            img.src = 'assets/icons/' + p.icon + '.webp';
            img.alt = '';
            img.loading = 'lazy';
            img.width = 48; img.height = 48;
            head.append(img);
        } else {
            head.append(el('div', 'card-icon letter', p.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase()));
        }
        const title = el('div');
        title.append(el('h3', '', p.name), el('p', 'card-org', p.org));
        head.append(title);

        const facts = el('div', 'card-facts');
        facts.append(fact('far fa-calendar', p.period));
        if (p.commits) facts.append(fact('fas fa-code-commit', p.commits + ' commits'));
        if (p.installs) facts.append(fact('fas fa-download', p.installs + ' installs'));

        const foot = el('div', 'card-foot');
        const chips = el('ul', 'chips');
        p.tags.forEach((t) => chips.append(el('li', '', t)));
        foot.append(chips);
        if (p.links.length) {
            const links = el('div', 'card-links');
            p.links.forEach(([kind, url]) => {
                const a = el('a');
                a.href = url; a.target = '_blank'; a.rel = 'noopener';
                a.append(el('i', LINK[kind][0]), ' ' + LINK[kind][1]);
                links.append(a);
            });
            foot.append(links);
        }

        card.append(head, el('p', 'card-role', p.role), el('p', 'card-text', p.text), facts, foot);
        grid.append(card);
    });

    const apply = (cat) => {
        grid.querySelectorAll('.card').forEach((c) => { c.hidden = cat !== 'all' && c.dataset.cat !== cat; });
        filters.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    };
    CATEGORIES.forEach(([key, label]) => {
        const count = key === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.cat === key).length;
        const btn = el('button', 'filter');
        btn.type = 'button';
        btn.dataset.cat = key;
        btn.append(label, el('b', '', String(count)));
        btn.addEventListener('click', () => apply(key));
        filters.append(btn);
    });
    apply('all');
})();
