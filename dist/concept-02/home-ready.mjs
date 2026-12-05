const hydrationMark = 'framer-hydration-effects-end';

export function whenHomeReady(mount) {
  let observer;
  let timer;
  let mounted = false;
  const ready = () => {
    if (mounted) return;
    mounted = true;
    observer?.disconnect();
    clearTimeout(timer);
    window.removeEventListener('load', afterLoad);
    mount();
  };
  const afterLoad = () => {
    // The exported HTML is usable if hydration fails or performance marks are unavailable.
    timer = setTimeout(ready, 600);
  };

  if (performance.getEntriesByName?.(hydrationMark).length) {
    ready();
    return;
  }
  if (typeof PerformanceObserver === 'function') {
    try {
      observer = new PerformanceObserver(entries => {
        if (entries.getEntriesByName(hydrationMark).length) ready();
      });
      observer.observe({type: 'mark', buffered: true});
    } catch {
      observer?.disconnect();
    }
  }
  if (!mounted) {
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, {once: true});
  }
}
