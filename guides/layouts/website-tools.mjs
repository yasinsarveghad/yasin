const tools = [
  ['figma', 'Figma', 110],
  ['photoshop', 'Photoshop', 145],
  ['framer', 'Framer', 120],
  ['notion', 'Notion', 112],
  ['illustrator', 'Illustrator', 130],
  ['discord', 'Discord', 119],
];
const secondLane = [5, 4, 0, 2, 1, 3].map(index => tools[index]);
const gap = 10;
const pixelsPerSecond = 50;
const duration = tools.reduce((total, [, , width]) => total + width + gap, 0) / pixelsPerSecond;

function chip([slug, name, width], fixedWidth = false) {
  return `<li class="website-tools__chip"${fixedWidth ? ` style="--website-tool-width:${width}px"` : ''}>
    <img src="/guides/assets/tools/${slug}.svg" width="16" height="16" loading="lazy" decoding="async" alt="">
    <bdi dir="ltr">${name}</bdi>
  </li>`;
}

function lane(toolList) {
  const group = `<ul class="website-tools__group">${toolList.map(tool => chip(tool,true)).join('')}</ul>`;
  return `<div class="website-tools__lane"><div class="website-tools__track">${group.repeat(2)}</div></div>`;
}

export function websiteTools({t,e}) {
  const title = t('Tools & Stacks','ابزارها و استک');
  const summary = t(
    ['From ', 'design and prototyping', ' to launch, pick the ', 'tools your team can maintain', '.'],
    ['از ', 'طراحی و نمونه‌سازی', ' تا انتشار، ', 'ابزاری را انتخاب کنید که تیم‌تان بتواند با آن کار کند', '.'],
  );
  return `
    <section class="guide-section website-tools" id="tools" aria-labelledby="guide-tools-title" style="--website-tools-duration:${duration}s;--website-tools-gap:${gap}px">
      <header>
        <h2 id="guide-tools-title">${e(title)}</h2>
        <p class="website-tools__summary">${e(summary[0])}<strong>${e(summary[1])}</strong>${e(summary[2])}<strong>${e(summary[3])}</strong>${e(summary[4])}</p>
      </header>
      <input class="website-tools__pause-state" type="checkbox" id="guide-tools-pause">
      <label class="website-tools__pause guide-lens" for="guide-tools-pause">
        <span class="website-tools__pause-icon" aria-hidden="true"></span>
        <span class="website-tools__visually-hidden">${t('Pause the tool list animation','توقف حرکت فهرست ابزارها')}</span>
      </label>
      <div class="website-tools__ticker" aria-hidden="true">
        ${lane(tools)}${lane(secondLane)}
      </div>
      <ul class="website-tools__list" role="list">
        ${tools.map(tool => chip(tool)).join('')}
      </ul>
    </section>`;
}
