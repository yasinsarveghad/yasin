const assets = '/kaviyan-concept/tecreate-assets/';

const labels = {
  en: {
    name: 'Yasin', title: 'AI & Product Development', scenes: 'Choose a hero scene',
    portraits: 'Show the portrait scene', studio: 'Show the studio film', plant: 'Show the plant scene',
    pause: 'Pause hero previews', play: 'Play hero previews',
  },
  es: {
    name: 'Yasin', title: 'Desarrollo de IA y productos digitales', scenes: 'Elige una escena',
    portraits: 'Ver los retratos', studio: 'Ver el vídeo del estudio', plant: 'Ver la escena de la planta',
    pause: 'Pausar las vistas previas', play: 'Reproducir las vistas previas',
  },
  de: {
    name: 'Yasin', title: 'KI- und Produktentwicklung', scenes: 'Szene auswählen',
    portraits: 'Porträts ansehen', studio: 'Studiofilm ansehen', plant: 'Pflanzenszene ansehen',
    pause: 'Vorschauen anhalten', play: 'Vorschauen abspielen',
  },
  fa: {
    name: 'یاسین', title: 'توسعهٔ هوش مصنوعی و محصول', scenes: 'انتخاب صحنه',
    portraits: 'نمایش تصویرهای یاسین', studio: 'نمایش ویدئوی استودیو', plant: 'نمایش صحنهٔ گیاه',
    pause: 'توقف پیش‌نمایش‌ها', play: 'پخش پیش‌نمایش‌ها',
  },
  ar: {
    name: 'ياسين', title: 'تطوير المنتجات والذكاء الاصطناعي', scenes: 'اختر مشهداً',
    portraits: 'عرض الصور الشخصية', studio: 'عرض فيديو الاستوديو', plant: 'عرض مشهد النبتة',
    pause: 'إيقاف المعاينات مؤقتاً', play: 'تشغيل المعاينات',
  },
  'zh-cn': {
    name: 'Yasin', title: 'AI 与产品开发', scenes: '选择场景',
    portraits: '查看人物照片', studio: '观看工作室视频', plant: '查看绿植场景',
    pause: '暂停预览', play: '播放预览',
  },
  'zh-tw': {
    name: 'Yasin', title: 'AI 與產品開發', scenes: '選擇場景',
    portraits: '查看人物照', studio: '觀看工作室影片', plant: '查看植栽場景',
    pause: '暫停預覽', play: '播放預覽',
  },
};

const html = value => value.replace(/[&<>"']/g, character =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character]));

function scenePreview(scene, label, content) {
  const selected = scene === 'portraits';
  return `<button type="button" class="approved-home-preview" data-approved-preview="${scene}" aria-label="${html(label)}" aria-pressed="${selected}" disabled>${content}</button>`;
}

export function renderApprovedHome({region, copy, actions}) {
  const text = labels[region.language];
  return `<section class="approved-home" aria-labelledby="approved-home-heading">
  <div class="approved-home-hero" data-approved-home>
    <div class="approved-home-stage" aria-hidden="true">
      <div class="approved-home-scene is-active" data-approved-scene="portraits">
        <img class="approved-home-person approved-home-person-left" src="${assets}yasin-leather-cutout.webp" width="998" height="1440" loading="lazy" decoding="async" alt="">
        <picture>
          <source media="(max-width: 899px)" srcset="${assets}yasin-suit-cutout-840.webp">
          <img class="approved-home-person approved-home-person-right" src="${assets}yasin-suit-cutout.webp" width="1359" height="1158" fetchpriority="high" decoding="async" alt="">
        </picture>
      </div>
      <div class="approved-home-scene approved-home-media" data-approved-scene="studio">
        <video muted loop playsinline preload="none" data-poster="${assets}studio-1440.webp" data-src="${assets}studio.mp4" data-mobile-src="${assets}studio-mobile.mp4"></video>
      </div>
      <div class="approved-home-scene approved-home-media" data-approved-scene="plant">
        <img data-src="${assets}plant-1440.webp" width="1440" height="851" decoding="async" alt="">
      </div>
    </div>
    <div class="approved-home-position">
      <div class="approved-home-copy">
        <div class="approved-home-word" aria-hidden="true"><bdi>${html(text.name)}</bdi></div>
        <h1 id="approved-home-heading">${html(text.title)}</h1>
      </div>
    </div>
    <div class="approved-home-tray" role="group" aria-label="${html(text.scenes)}">
      ${scenePreview('portraits', text.portraits, `<span class="approved-home-miniatures">
        <img class="approved-home-miniature-left" src="${assets}yasin-leather-cutout-300.webp" width="300" height="433" decoding="async" alt="">
        <img class="approved-home-miniature-right" src="${assets}yasin-suit-cutout-300.webp" width="300" height="256" decoding="async" alt="">
      </span>`)}
      ${scenePreview('studio', text.studio, `<img src="${assets}studio-480.webp" width="480" height="270" decoding="async" alt="">
        <video muted loop playsinline preload="none" data-src="${assets}studio-preview.mp4" aria-hidden="true"></video>`)}
      ${scenePreview('plant', text.plant, `<img src="${assets}plant-480.webp" width="480" height="284" decoding="async" alt="">
        <video muted loop playsinline preload="none" data-src="${assets}plant-preview.mp4" aria-hidden="true"></video>`)}
      <button type="button" class="approved-home-playback" data-approved-playback data-pause="${html(text.pause)}" data-play="${html(text.play)}" aria-label="${html(text.play)}" aria-pressed="false" hidden>
        <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M7 4l8 6-8 6Z"/></svg>
      </button>
    </div>
  </div>
  <div class="approved-home-intro">
    <p>${html(copy.home.lead)}</p>
    <div class="regional-actions">${actions}</div>
  </div>
</section>`;
}
