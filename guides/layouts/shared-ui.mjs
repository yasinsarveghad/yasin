import {mountGlassAction} from '/concept-02/glass-action.mjs?v=1';
import {mountGuideMotion} from '../guide-motion.mjs?v=1';

const compact = matchMedia('(max-width: 700px)');
for (const toc of document.querySelectorAll('.layout-toc .guide-toc')) {
  const syncLayout = () => { toc.open = !compact.matches; };
  syncLayout();
  compact.addEventListener('change', syncLayout);
  toc.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !compact.matches || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const destination = document.getElementById(link.hash.slice(1));
    const heading = destination?.matches('h2,h3') ? destination : destination?.querySelector('h2,h3');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
    toc.open = false;
  });
}
document.querySelectorAll('[data-guide-glass]').forEach(action => mountGlassAction(action).catch(()=>{}));

mountGuideMotion();
