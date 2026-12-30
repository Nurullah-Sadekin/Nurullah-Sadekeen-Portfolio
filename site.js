/* Project list filter on the Work page. */
const buttons = [...document.querySelectorAll('.filter button')], items = [...document.querySelectorAll('.item')];
buttons.forEach((b) => b.addEventListener('click', () => {
  buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  items.forEach((i) => { i.hidden = b.dataset.cat !== 'all' && i.dataset.cat !== b.dataset.cat; });
}));
