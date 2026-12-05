function mountImpactGuides(root) {
  const rail = root.querySelector('.impact-guides-rail');
  const entries = [...rail.querySelectorAll('[data-impact-card]')].map(card => ({
    card,
    toggle: card.querySelector('[data-impact-toggle]'),
    detail: card.querySelector('[data-impact-detail]'),
    link: card.querySelector('[data-impact-link]'),
  }));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rtl = getComputedStyle(rail).direction === 'rtl';
  let selected = 0;

  function setCard(entry, active) {
    if (active) entry.card.dataset.active = 'true';
    else delete entry.card.dataset.active;
    entry.toggle.setAttribute('aria-expanded', String(active));
    entry.detail.toggleAttribute('inert', !active);
    if (active) entry.link.removeAttribute('tabindex');
    else entry.link.tabIndex = -1;
  }

  function select(index) {
    if (selected === index) return;
    const previous = entries[selected];
    const next = entries[index];
    if (previous.detail.contains(document.activeElement)) next.toggle.focus({preventScroll:true});
    setCard(previous, false);
    setCard(next, true);
    selected = index;
  }

  entries.forEach((entry,index) => {
    setCard(entry, index === selected);
    entry.toggle.hidden = false;
    entry.toggle.addEventListener('click', () => select(index));
    entry.toggle.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowRight': next = index + (rtl ? -1 : 1); break;
        case 'ArrowLeft': next = index + (rtl ? 1 : -1); break;
        case 'ArrowDown': next = index + 1; break;
        case 'ArrowUp': next = index - 1; break;
        case 'Home': next = 0; break;
        case 'End': next = entries.length - 1; break;
        default: return;
      }
      event.preventDefault();
      entries[(next + entries.length) % entries.length].toggle.focus();
    });
  });
  root.setAttribute('data-impact-ready', '');

  if (typeof IntersectionObserver !== 'function' || reduced.matches || rail.getBoundingClientRect().top < window.innerHeight) return;
  const appearance = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    if (!document.hidden && !reduced.matches && !rail.contains(document.activeElement)) root.setAttribute('data-impact-visible', '');
    appearance.disconnect();
  }, {threshold:.1});
  appearance.observe(rail);
}

document.querySelectorAll('[data-impact-guides]').forEach(mountImpactGuides);
