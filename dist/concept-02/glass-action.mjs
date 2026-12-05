const stars = `<span class="entry-starfield" aria-hidden="true">${Array.from({length: 16}, (_, index) => {
    const x = 5 + (index * 19) % 91;
    const y = 10 + (index * 31) % 79;
    const size = index % 5 === 0 ? 5 : 2 + index % 3;
    return `<i style="--x:${x}%;--y:${y}%;--size:${size}px;--delay:-${index * 137}ms"></i>`;
  }).join('')}</span>`;

export function glassActionContent(label, icon) {
  return `${stars}<span class="entry-store-icon" aria-hidden="true">${icon}</span><span>${label}</span>`;
}

export async function mountGlassAction(action) {
  const version = location.pathname.startsWith('/templates') ? 4 : 3;
  const {mountClearGlass} = await import(`/concept-02/clear-glass.mjs?v=${version}`);
  return mountClearGlass(action);
}
