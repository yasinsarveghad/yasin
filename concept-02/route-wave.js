(() => {
  const show = () => {
    if (document.querySelector('.portfolio-route-wave')) return;
    const indicator = document.createElement('div');
    indicator.className = 'portfolio-route-wave';
    indicator.setAttribute('role', 'status');
    indicator.setAttribute('aria-label', 'Loading page');
    indicator.innerHTML = '<span aria-hidden="true">' +
      Array.from({length:7}, (_, index) => '<i style="--wave-index:' + index + '"></i>').join('') + '</span>';
    document.body.append(indicator);
  };
  window.showPortfolioWave = show;
  window.addEventListener('pageshow', event => {
    if (event.persisted) document.querySelector('.portfolio-route-wave')?.remove();
  });
  if (document.body.hasAttribute('data-route-boot')) show();
})();
