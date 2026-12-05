export function mountReferenceMotion(root) {
  const targets = [...root.querySelectorAll('[data-reference-reveal]')];
  if (!targets.length || typeof IntersectionObserver !== 'function') return () => {};

  const observer = new IntersectionObserver(entries => {
    if (!root.isConnected) {
      observer.disconnect();
      return;
    }
    for (const {target, isIntersecting, intersectionRatio} of entries) {
      const replay = target.dataset.referenceReveal === 'replay';
      const threshold = target.dataset.referenceThreshold === '0' ? 0 : replay ? .3 : .1;
      if (isIntersecting && intersectionRatio >= threshold) {
        target.setAttribute('data-reference-visible', '');
        if (!replay) observer.unobserve(target);
      } else if (replay && !isIntersecting) {
        target.removeAttribute('data-reference-visible');
      }
    }
  }, {threshold: [0, .1, .3]});

  targets.forEach(target => observer.observe(target));
  return () => {
    observer.disconnect();
    targets.forEach(target => target.removeAttribute('data-reference-visible'));
  };
}

const guide = document.querySelector('.guide-page .guide-bespoke');
if (guide) mountReferenceMotion(guide);
