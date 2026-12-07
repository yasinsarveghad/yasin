const photographs = ['coffee', 'gallery', 'workstation', 'zines'];
const assetBase = '/guides/assets/lucas';

export function websiteMarquee({ e, t }) {
  const strip = photographs
    .map(name => `<img src="${assetBase}/${name}.webp" width="300" height="350" alt="" fetchpriority="low" decoding="async" draggable="false">`)
    .join('');
  const pause = e(t('Pause photo strip', 'توقف حرکت نوار عکس‌ها'));
  const resume = e(t('Resume photo strip', 'ادامهٔ حرکت نوار عکس‌ها'));

  return `
    <figure class="website-marquee" data-website-marquee>
      <div class="website-marquee__strip" aria-hidden="true">
        <div class="website-marquee__track">
          ${`<div class="website-marquee__set">${strip}</div>`.repeat(4)}
        </div>
      </div>
      <img class="website-marquee__portrait" src="${assetBase}/portrait.webp" width="350" height="424" alt="${e(t('Portrait of a man on a terrace at sunset', 'پرترهٔ مردی در تراس هنگام غروب'))}" fetchpriority="high" decoding="async" draggable="false">
      <button class="website-marquee__pause guide-lens" type="button" aria-label="${pause}" data-marquee-pause data-pause-label="${pause}" data-resume-label="${resume}" hidden><span aria-hidden="true"></span></button>
      <figcaption class="website-marquee__credit guide-lens">${e(t('Portfolio layout example', 'نمونهٔ چیدمان صفحهٔ نمونه‌کار'))}</figcaption>
    </figure>`;
}
