const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motionTiming = {duration: 620, easing: 'cubic-bezier(.22, 1, .36, 1)'};

export function mountGuideMotion() {
  const elements = document.querySelectorAll([
    '.gd-ux-cover', '.gd-dash-board', '.sys-ai-figure', '.sys-auto-figure',
    '.ops-software-stage', '.ops-diagnostic-note', '.exp-app-cover', '.exp-motion-traces',
    '.guide-bento-card', '.guide-decision-board', '.layout-cta',
    '.gd-ux-findings-grid', '.gd-dash-scope-grid > article',
    '.sys-ai-lab-board', '.sys-ai-safety-grid', '.sys-auto-log', '.sys-auto-plan-grid > div',
    '.exp-platform-card', '.exp-lab-shell', '.ops-blueprint-table', '.ops-approach', '.ops-incident-layout',
  ].join(','));

  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const running = new Set();
  const observer = new IntersectionObserver(entries => {
    let delay = 0;
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reduced.matches || target.matches(':focus-within') || document.hidden) continue;
      const animation = target.animate(
        [{opacity: .68, translate: '0 17px'}, {opacity: 1, translate: 'none'}],
        {...motionTiming, delay, fill: 'backwards'},
      );
      delay = Math.min(delay + 65, 130);
      running.add(animation);
      const release = () => running.delete(animation);
      animation.finished.then(release, release);
    }
  }, {rootMargin: '0px 0px -6% 0px', threshold: .12});
  for (const element of elements) observer.observe(element);

  reduced.addEventListener('change', () => {
    if (reduced.matches) running.forEach(animation => animation.cancel());
  });
}
