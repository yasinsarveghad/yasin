// Approved YS Journal V2: the five original Cloud Companions illustrations.
// Same artwork is reused only for the same article; authored CMS images win.
const root = '/journal/assets/';
const items = {
  'start-with-the-process': ['ai-human-review', 'Three cloud characters review a workflow diagram with approval and rejection branches.'],
  'connect-with-intention': ['workflow-handoff', 'Two cloud characters connect workflow modules with circular arrows and a confirmation checkmark.'],
  'make-the-next-step-clear': ['interface-next-step', 'An orange cloud character points to a blue arrow button on a web interface.'],
  'ai-workflow-automation-pilot': ['pilot-without-disruption', 'Three YS clouds collaborating at a controlled automation pilot station.'],
  'ai-workflow-interactive-studio-demo': ['interactive-demo', 'A close-up of Nim testing a selected toggle beside an analytics chart.'],
};
export const journalCoverDescriptions = Object.freeze({
  "start-with-the-process": {
    "en": "Three cloud characters review a workflow diagram with approval and rejection branches.",
    "fa": "سه شخصیت ابری نمودار گردش‌کاری با شاخه‌های تأیید و رد را بررسی می‌کنند.",
    "es": "Tres personajes con forma de nube revisan un diagrama de flujo con ramas de aprobación y rechazo.",
    "de": "Drei Wolkenfiguren betrachten ein Ablaufdiagramm mit Zweigen für Freigabe und Ablehnung.",
    "ar": "ثلاث شخصيات على شكل سحب تراجع مخطط سير عمل يتفرع إلى مساري الموافقة والرفض.",
    "zh-cn": "三个云朵角色查看带有批准和拒绝分支的工作流图。",
    "zh-tw": "三個雲朵角色查看帶有核准和拒絕分支的工作流程圖。"
  },
  "connect-with-intention": {
    "en": "Two cloud characters connect workflow modules with circular arrows and a confirmation checkmark.",
    "fa": "دو شخصیت ابری ماژول‌های گردش‌کار را با فلش‌های دایره‌ای و علامت تأیید به هم متصل می‌کنند.",
    "es": "Dos personajes con forma de nube conectan módulos de flujo de trabajo con flechas circulares y una marca de confirmación.",
    "de": "Zwei Wolkenfiguren verbinden Workflow-Module mit kreisförmigen Pfeilen und einem Bestätigungshäkchen.",
    "ar": "شخصيتان على شكل سحب تربطان وحدات سير العمل بأسهم دائرية وعلامة تأكيد.",
    "zh-cn": "两个云朵角色用环形箭头和确认标记连接工作流模块。",
    "zh-tw": "兩個雲朵角色用環形箭頭和確認標記連接工作流程模組。"
  },
  "make-the-next-step-clear": {
    "en": "An orange cloud character points to a blue arrow button on a web interface.",
    "fa": "شخصیت ابری نارنجی به دکمهٔ فلش آبی در رابط وب اشاره می‌کند.",
    "es": "Un personaje naranja con forma de nube señala un botón con una flecha azul en una interfaz web.",
    "de": "Eine orange Wolkenfigur zeigt auf eine Schaltfläche mit blauem Pfeil in einer Weboberfläche.",
    "ar": "شخصية سحابية برتقالية تشير إلى زر بسهم أزرق في واجهة ويب.",
    "zh-cn": "一个橙色云朵角色指向网页界面上的蓝色箭头按钮。",
    "zh-tw": "一個橘色雲朵角色指向網頁介面上的藍色箭頭按鈕。"
  },
  "ai-workflow-automation-pilot": {
    "en": "Three YS clouds collaborating at a controlled automation pilot station.",
    "fa": "سه شخصیت ابری دور یک میز با لپ‌تاپ، چک‌لیست، نمودار گردش‌کار و نشان تأیید امنیت همکاری می‌کنند.",
    "es": "Tres personajes con forma de nube colaboran alrededor de una mesa con un portátil, una lista de control y un diagrama de flujo.",
    "de": "Drei Wolkenfiguren arbeiten an einem Tisch mit Laptop, Checkliste und Ablaufdiagramm zusammen.",
    "ar": "ثلاث شخصيات على شكل سحب تتعاون حول طاولة عليها حاسوب محمول وقائمة تحقق ومخطط سير عمل.",
    "zh-cn": "三个云朵角色围着放有笔记本电脑、检查清单和工作流图的桌子协作。",
    "zh-tw": "三個雲朵角色圍著放有筆記型電腦、檢查清單和工作流程圖的桌子協作。"
  },
  "ai-workflow-interactive-studio-demo": {
    "en": "A close-up of Nim testing a selected toggle beside an analytics chart.",
    "fa": "نمای نزدیک شخصیت ابری بنفش که کلید آبی را کنار نمودار تحلیلی آزمایش می‌کند.",
    "es": "Primer plano de un personaje morado con forma de nube probando un interruptor azul junto a un gráfico.",
    "de": "Nahaufnahme einer violetten Wolkenfigur, die einen blauen Schalter neben einem Diagramm testet.",
    "ar": "لقطة مقرّبة لشخصية سحابية بنفسجية تختبر مفتاحاً أزرق بجانب رسم بياني.",
    "zh-cn": "紫色云朵角色在分析图表旁测试蓝色开关的特写。",
    "zh-tw": "紫色雲朵角色在分析圖表旁測試藍色開關的特寫。"
  }
});
const languageKey = value => {
  const code=String(value || 'en').toLowerCase();
  return /^zh-(?:tw|hk|hant)/.test(code) ? 'zh-tw' : /^zh/.test(code) ? 'zh-cn' : code.split('-')[0];
};
export const journalCover = (slug, language = 'en') => {
  const item = Object.hasOwn(items, slug) && items[slug];
  return item ? {src:root + item[0] + '.webp', alt:journalCoverDescriptions[slug]?.[languageKey(language)] ?? item[1]} : null;
};
export function journalCoverVariants(src, language = 'en') {
  if (typeof src !== 'string') return null;
  const path = src.split(/[?#]/, 1)[0];
  const entry = Object.entries(items).find(([, [name]]) => path === root + name + '.webp');
  if (!entry) return null;
  const [slug,item] = entry;
  const stem = root + item[0];
  return {src:stem+'.webp', alt:journalCover(slug,language).alt, srcset:`${stem}-480.webp 480w, ${stem}-960.webp 960w, ${stem}.webp 1440w`, width:1440, height:960};
}
export const journalCoverSizes = {
  featured:'(max-width:570px) calc(100vw - 56px), 460px',
  card:'(max-width:570px) calc(100vw - 56px), (max-width:850px) calc(50vw - 56px), 370px',
  article:'(max-width:650px) calc(100vw - 56px), (max-width:1328px) calc(100vw - 72px), 1254px',
};
