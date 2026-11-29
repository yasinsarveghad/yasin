// The segmented control used by Connect and service plan tabs.
export function mountConnectSwitchLens(track, activeTab) {
  const lens = track.querySelector('.connect-lens');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let motion;

  function position(previous) {
    motion?.cancel();
    const active = activeTab();
    if (!active || !track.isConnected) return;
    const left = active.offsetLeft;
    const width = active.offsetWidth;
    lens.style.left = left + 'px';
    lens.style.width = width + 'px';
    if (!previous || !previous.width || reduced.matches) return;
    const previousLeft = previous.left - track.getBoundingClientRect().left;
    motion = lens.animate([
      {left: previousLeft + 'px', width: previous.width + 'px'},
      {left: left + 'px', width: width + 'px'},
    ], {duration: 560, easing: 'cubic-bezier(.42,0,.22,1)'});
    motion.onfinish = () => position();
  }

  const observer = new ResizeObserver(() => {
    if (!track.isConnected) { observer.disconnect(); return; }
    if (motion?.playState !== 'running') position();
  });
  observer.observe(track);
  track.querySelectorAll('[role=tab]').forEach(tab => observer.observe(tab));
  return {
    position,
    bounds: () => lens.getBoundingClientRect(),
    destroy() {
      observer.disconnect();
      motion?.cancel();
    },
  };
}
