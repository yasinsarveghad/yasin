const styles = new WeakSet();
const maps = new Map();
const svgNamespace = 'http://www.w3.org/2000/svg';
let nextFilter = 0;

function displacementMap(width, height, radius) {
  const key = [width, height, radius].join(':');
  if (maps.has(key)) return maps.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) return '';
  const pixels = context.createImageData(width, height);
  const bevel = Math.min(11, radius);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + .5;
      const py = y + .5;
      const dx = px - Math.max(radius, Math.min(width - radius, px));
      const dy = py - Math.max(radius, Math.min(height - radius, py));
      const length = Math.hypot(dx, dy);
      // Distance from the rounded edge, including the straight sides.
      const depth = Math.min(px, width - px, py, height - py, radius - length);
      const progress = Math.max(0, Math.min(1, depth / bevel));
      const bend = 1 - progress ** 2 * (3 - 2 * progress);
      const offset = (y * width + x) * 4;
      // Sample inward so the backdrop capture has pixels at the edge.
      pixels.data[offset] = 128 - 88 * bend * dx / (length || 1);
      pixels.data[offset + 1] = 128 - 88 * bend * dy / (length || 1);
      pixels.data[offset + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  const url = canvas.toDataURL();
  if (maps.size >= 64) maps.delete(maps.keys().next().value);
  maps.set(key, url);
  return url;
}

export function mountClearGlass(lens) {
  if (!lens?.isConnected) return;
  const root = lens.getRootNode();
  if (!styles.has(root)) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = '/concept-02/clear-glass.css?v=3';
    (root.head || root).append(stylesheet);
    styles.add(root);
  }
  lens.classList.add('ys-clear-glass');
  // Keep the glass material on touch screens while skipping the canvas
  // displacement maps and resize work they would otherwise require.
  if (matchMedia('(pointer: coarse), (prefers-reduced-transparency: reduce), (prefers-contrast: more)').matches ||
      navigator.connection?.saveData) return;
  if (!CSS.supports('backdrop-filter', 'url("#glass")')) return;

  const strength = Number.parseFloat(getComputedStyle(lens).getPropertyValue('--clear-glass-strength')) || 16;
  const svg = document.createElementNS(svgNamespace, 'svg');
  const id = `ys-clear-glass-${++nextFilter}`;
  svg.setAttribute('class', 'ys-clear-glass-filter');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.cssText = 'width:0;height:0';
  svg.innerHTML = `<defs>
    <filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage preserveAspectRatio="none" result="bevel"/>
      <feDisplacementMap in="SourceGraphic" in2="bevel" scale="${strength}" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>`;
  lens.append(svg);
  const image = svg.querySelector('feImage');
  let timer;
  function update() {
    const {offsetWidth: width, offsetHeight: height} = lens;
    if (!width || !height || !lens.isConnected) return;
    const radius = Math.min(width / 2, height / 2, parseFloat(getComputedStyle(lens).borderTopLeftRadius) || height / 2);
    const map = displacementMap(width, height, radius);
    if (!map) return;
    image.setAttribute('href', map);
    lens.style.setProperty('--clear-glass-refraction', `url("#${id}")`);
  }
  const observer = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(update, 90);
  });
  observer.observe(lens);
  update();
  return () => {
    observer.disconnect();
    clearTimeout(timer);
  };
}
