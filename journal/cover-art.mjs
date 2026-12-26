// Approved YS Journal V2: the five original Cloud Companions illustrations.
// Same artwork is reused only for the same article; authored CMS images win.
const root = '/journal/assets/';
const items = {
  'start-with-the-process': ['ai-human-review', 'Kai explaining a workflow to Nim and Sol from a three-quarter view.'],
  'connect-with-intention': ['workflow-handoff', 'An overhead view of Nim and Sol connecting two workflow modules.'],
  'make-the-next-step-clear': ['interface-next-step', 'Sol pointing to the clear next-action button on a page.'],
  'ai-workflow-automation-pilot': ['pilot-without-disruption', 'Three YS clouds collaborating at a controlled automation pilot station.'],
  'ai-workflow-interactive-studio-demo': ['interactive-demo', 'A close-up of Nim testing a selected toggle beside an analytics chart.'],
};
export const journalCover = slug => {
  const item = Object.hasOwn(items, slug) && items[slug];
  return item ? {src:root + item[0] + '.webp', alt:item[1]} : null;
};
export function journalCoverVariants(src) {
  if (typeof src !== 'string') return null;
  const path = src.split(/[?#]/, 1)[0];
  const item = Object.values(items).find(([name]) => path === root + name + '.webp');
  if (!item) return null;
  const stem = root + item[0];
  return {src:stem+'.webp', alt:item[1], srcset:`${stem}-480.webp 480w, ${stem}-960.webp 960w, ${stem}.webp 1440w`, width:1440, height:960};
}
export const journalCoverSizes = {
  featured:'(max-width:570px) calc(100vw - 56px), 460px',
  card:'(max-width:570px) calc(100vw - 56px), (max-width:850px) calc(50vw - 56px), 370px',
  article:'(max-width:650px) calc(100vw - 56px), (max-width:1328px) calc(100vw - 72px), 1254px',
};
