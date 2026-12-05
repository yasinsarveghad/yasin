const languageIndex = {fa: 1, es: 2, de: 3, ar: 4, 'zh-cn': 5, 'zh-tw': 6};

const captions = [
  ['Work folders', 'پوشه‌های نمونه‌کار', 'Carpetas de proyectos', 'Projektordner', 'مجلّدات الأعمال', '项目文件夹', '專案資料夾'],
  ['AI infrastructure · Independent project', 'پروژهٔ مستقل در زیرساخت هوش مصنوعی', 'Infraestructura de IA · Proyecto independiente', 'KI-Infrastruktur · Eigenständiges Projekt', 'بنية تحتية للذكاء الاصطناعي · مشروع مستقلّ', 'AI 基础设施 · 独立项目', 'AI 基礎架構 · 獨立專案'],
  ['Processes · APIs · Connected tools', 'فرایندها، API و ابزارهای متصل', 'Procesos · APIs · Herramientas conectadas', 'Prozesse · APIs · Vernetzte Werkzeuge', 'عمليات · واجهات API · أدوات مترابطة', '流程 · API · 工具连接', '流程 · API · 工具串接'],
  ['Use cases · Context · Human judgment', 'کاربردها، زمینه و تصمیم انسانی', 'Casos de uso · Contexto · Criterio humano', 'Anwendungsfälle · Kontext · Menschliches Urteil', 'حالات استخدام · سياق · تقدير بشري', '使用场景 · 上下文 · 人工判断', '使用場景 · 脈絡 · 人工判斷'],
  ['Responsive design · Thoughtful interactions', 'طراحی واکنش‌گرا و تعامل حساب‌شده', 'Diseño adaptable · Interacciones cuidadas', 'Responsives Design · Durchdachte Interaktionen', 'تصميم متجاوب · تفاعلات مدروسة', '响应式设计 · 交互细节', '響應式設計 · 互動細節'],
  ['Discovery · Architecture · Direction', 'فرایند، نیازمندی‌ها و اولویت‌ها', 'Investigación · Arquitectura · Dirección', 'Analyse · Architektur · Ausrichtung', 'استكشاف · بنية · توجّه', '调研 · 架构 · 方向', '研究 · 架構 · 方向'],
  ['Data · Tools · Connected experiences', 'API، اعتبارسنجی و موارد استثنا', 'Datos · Herramientas · Experiencias conectadas', 'Daten · Werkzeuge · Vernetzte Abläufe', 'بيانات · أدوات · تجارب مترابطة', '数据 · 工具 · 串联体验', '資料 · 工具 · 串連體驗'],
];

export function workIndexCopy({region, path}) {
  const index = languageIndex[region.language];
  if (path !== 'work' || index === undefined) return [];
  return captions.map(row => [row[0], row[index]]);
}
