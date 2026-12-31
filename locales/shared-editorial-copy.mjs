import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {websiteGuide} from '../guides/website-guide-content.mjs';
import {guideSetA} from '../guides/service-guides-a.mjs';
import {guideSetB} from '../guides/service-guides-b.mjs';
import {relatedGuideContent} from '../guides/layouts/related-guide-content.mjs';
import {projects} from '../work/projects.mjs';
import {details} from '../work/project-details.mjs';
import {workIndexCopy} from './content/work-index-copy.mjs';
import {catalogueCopy} from './commerce.mjs';
import {editorialCaptions} from './content/editorial-captions.mjs';
import {archiveDescription} from './seo-copy.mjs';
import {journalCover} from '../journal/cover-art.mjs';

const originalGuides = {websites: {slug: 'modern-business-websites', ...websiteGuide}, ...guideSetA, ...guideSetB};
const guideBySlug = new Map(Object.entries(originalGuides).map(([id, entry]) => [entry.slug, id]));
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const [originalCatalog, workArtworkAlts] = runInNewContext(read('concept-02/service-catalog.js') + '\n;[serviceCatalog, serviceArtworkAltRows]');
// The Journal build has one source of article records. Evaluate only the static array.
const journalSource = read('journal/build.mjs');
const originalPosts = runInNewContext(journalSource.slice(
  journalSource.indexOf('const posts = ['),
  journalSource.indexOf("const journal = '/journal/';"),
) + '\n;posts');

const languageOrder = ['en', 'fa', 'es', 'de', 'ar', 'zh-cn', 'zh-tw'];
const phrasebook = [
  ['On this page','بخش‌های راهنما','En esta página','Auf dieser Seite','في هذه الصفحة','本页目录','本頁目錄'],
  ['Frequently asked questions','پرسش‌های متداول','Preguntas frecuentes','Häufige Fragen','الأسئلة الشائعة','常见问题','常見問題'],
  ['Questions and answers','پرسش و پاسخ','Preguntas y respuestas','Fragen und Antworten','أسئلة وأجوبة','问答','問答'],
  ['Let’s scope your project.','محدودهٔ پروژه را مشخص کنیم.','Definamos el alcance de tu proyecto.','Den Projektumfang gemeinsam klären.','لنحدّد نطاق مشروعك.','一起确定项目范围。','一起定義專案範圍。'],
  ['What to bring to the project','برای شروع پروژه چه بیاوریم؟','Qué preparar para el proyecto','Was Sie für das Projekt vorbereiten können','ما الذي تحضّره للمشروع','项目开始前需要准备什么','專案開始前需要準備什麼'],
  ['Start with','محدودهٔ شروع','Punto de partida','Einstieg','ابدأ بـ','先从这里开始','先從這裡開始'],
  ['Expand when','زمان گسترش','Cuándo ampliar','Wann sich eine Erweiterung lohnt','متى توسّع النطاق','何时扩展','何時擴充'],
  ['First version','نسخهٔ اول','Primera versión','Erste Version','النسخة الأولى','首版','第一版'],
  ['Next step','قدم بعد','Próximo paso','Nächster Schritt','الخطوة التالية','下一步','下一步'],
  ['Related guides','راهنماهای مرتبط','Guías relacionadas','Passende Leitfäden','أدلة مرتبطة','相关指南','相關指南'],
  ['Related products','محصولات مرتبط','Productos relacionados','Passende Produkte','منتجات مرتبطة','相关产品','相關產品'],
  ['Related templates','قالب‌های مرتبط','Plantillas relacionadas','Passende Vorlagen','قوالب مرتبطة','相关模板','相關範本'],
  ['Billing period','دورهٔ پرداخت','Periodo de facturación','Abrechnungszeitraum','فترة الفوترة','计费周期','計費週期'],
  ['Choose an issue to troubleshoot','یک مشکل را برای بررسی انتخاب کنید','Selecciona un problema para diagnosticar','Ein Problem zur Fehlersuche auswählen','اختر مشكلة لتشخيصها','选择要排查的问题','選擇要排查的問題'],
  ['Incident investigation stages','مراحل بررسی خطا','Fases de investigación de un incidente','Phasen der Störungsanalyse','مراحل التحقيق في العطل','事件排查步骤','事件排查步驟'],
  ['Contact form release check','بررسی فرم تماس قبل از انتشار','Comprobación del formulario de contacto antes de publicar','Kontaktformular vor der Veröffentlichung prüfen','اختبار نموذج التواصل قبل النشر','上线前检查联系表单','上線前檢查聯絡表單'],
  ['Request a website estimate','درخواست برآورد وب‌سایت','Pide un presupuesto para tu sitio web','Ein Angebot für Ihre Website anfragen','اطلب تقديراً لتكلفة موقعك','获取网站项目报价','索取網站專案報價'],
  ['Discuss a UI/UX project','دربارهٔ پروژهٔ UI/UX گفت‌وگو کنیم','Hablemos de tu proyecto de UI/UX','Über Ihr UI/UX-Projekt sprechen','ناقش مشروع تصميم الواجهات وتجربة المستخدم','聊聊你的 UI/UX 项目','聊聊你的 UI/UX 專案'],
  ['Discuss an interactive component','دربارهٔ یک کامپوننت تعاملی گفت‌وگو کنیم','Hablemos de tu componente interactivo','Über eine interaktive Komponente sprechen','ناقش تصميم مكوّن تفاعلي','讨论你的交互组件','討論你的互動元件'],
  ['Discuss a dashboard or admin panel','دربارهٔ داشبورد یا پنل مدیریت گفت‌وگو کنیم','Hablemos de tu panel o consola de administración','Über ein Dashboard oder einen Administrationsbereich sprechen','ناقش لوحة معلومات أو لوحة إدارة','聊聊你的仪表盘或管理后台','聊聊你的儀表板或管理後台'],
  ['Discuss a custom software project','دربارهٔ نرم‌افزار اختصاصی گفت‌وگو کنیم','Hablemos de tu proyecto de software a medida','Über Ihr individuelles Softwareprojekt sprechen','ناقش مشروع برمجيات مخصّصاً','讨论你的定制软件项目','討論你的客製軟體專案'],
  ['Scope an AI assistant','محدودهٔ یک دستیار هوش مصنوعی را مشخص کنیم','Define el alcance de tu asistente de IA','Den Umfang eines KI-Assistenten klären','حدّد نطاق عمل مساعد الذكاء الاصطناعي','明确 AI 助手的项目范围','釐清 AI 助理的專案範圍'],
  ['Plan a workflow automation','برای اتوماسیون گردش‌کار برنامه‌ریزی کنیم','Planifica la automatización de tu flujo de trabajo','Eine Workflow-Automatisierung planen','خطّط لأتمتة سير العمل','规划工作流自动化','規劃工作流程自動化'],
  ['Scope a mobile app','محدودهٔ اپلیکیشن موبایل را مشخص کنیم','Define el alcance de tu aplicación móvil','Den Umfang Ihrer mobilen App klären','حدّد نطاق تطبيق الهاتف','明确移动应用的项目范围','釐清行動 App 的專案範圍'],
  ['Request a technical diagnosis','درخواست بررسی فنی','Solicita un diagnóstico técnico','Eine technische Diagnose anfragen','اطلب تشخيصاً تقنياً','申请技术诊断','申請技術診斷'],
  ['What to get right at launch.','موقع انتشار حواسمان به چه باشد؟','Qué dejar listo para el lanzamiento.','Was zum Start stimmen muss.','ما الذي ينبغي ضبطه عند الإطلاق؟','上线前要做对的事。','上線前要做對的事。'],
  ['What should you build first?','اول چه چیزی بسازید؟','¿Qué conviene construir primero?','Was sollten Sie zuerst umsetzen?','ما الذي ينبغي بناؤه أولاً؟','应该先做什么？','應該先做什麼？'],
  ['Follow one enquiry.','یک درخواست را قدم‌به‌قدم دنبال کنید.','Sigue el recorrido de una consulta.','Eine Anfrage Schritt für Schritt verfolgen.','تتبّع مسار استفسار واحد.','跟进一次完整的咨询。','跟進一次完整的詢問。'],
  ['Three things to bring to a project.','سه چیز که برای شروع پروژه لازم است.','Tres cosas que conviene preparar para el proyecto.','Drei Dinge, die Sie zum Projekt mitbringen sollten.','ثلاثة أمور تحضّرها للمشروع.','启动项目要准备的三样东西。','啟動專案要準備的三樣東西。'],
  ['Explore related guides','راهنماهای مرتبط را ببینید','Explora las guías relacionadas','Passende Leitfäden entdecken','استكشف الأدلة المرتبطة','浏览相关指南','瀏覽相關指南'],
  ['Reference','مرجع','Referencia','Referenz','مرجع','参考','參考'],
  ['Example','نمونه','Ejemplo','Beispiel','مثال','示例','範例'],
  ['Before','قبل','Antes','Vorher','قبل','修改前','修改前'],
  ['After','بعد','Después','Nachher','بعد','修改后','修改後'],
  ['Start over','شروع دوباره','Volver a empezar','Neu starten','ابدأ من جديد','重新开始','重新開始'],
  ['Reset','بازنشانی','Restablecer','Zurücksetzen','إعادة الضبط','重置','重設'],
  ['Next action','قدم بعدی','Siguiente acción','Nächste Aktion','الإجراء التالي','下一步操作','下一步操作'],
  ['Before you commit','پیش از شروع','Antes de decidir','Vor der Entscheidung','قبل اتخاذ القرار','开始前先确认','開始前先確認'],
  ['Customer','مشتری','Cliente','Kunde','العميل','客户','客戶'],
  ['Assistant','دستیار','Asistente','Assistent','المساعد','助手','助理'],
  ['Order ID','شماره سفارش','Número de pedido','Bestellnummer','رقم الطلب','订单号','訂單編號'],
  ['Policy','سیاست مرجوعی','Política','Richtlinie','السياسة','规则','規則'],
  ['Source link','لینک منبع','Enlace a la fuente','Quellenlink','رابط المصدر','来源链接','來源連結'],
  ['Review','بازبینی','Revisión','Prüfung','المراجعة','审核','審查'],
  ['Decision record','ثبت تصمیم','Registro de la decisión','Entscheidungsprotokoll','سجل القرار','决策记录','決策紀錄'],
  ['Approval required','نیازمند تأیید','Requiere aprobación','Freigabe erforderlich','تتطلّب الموافقة','需要审批','需要核准'],
  ['Waiting for a teammate','در انتظار تصمیم تیم','A la espera del equipo','Wartet auf das Team','بانتظار أحد أعضاء الفريق','等待团队处理','等待團隊處理'],
  ['Read only','فقط خواندن','Solo lectura','Schreibgeschützt','قراءة فقط','只读','唯讀'],
  ['Draft only','پیش‌نویس','Solo borrador','Nur Entwurf','مسودّة فقط','仅草稿','僅草稿'],
  ['Customer message','پیام مشتری','Mensaje del cliente','Kundennachricht','رسالة العميل','客户消息','客戶訊息'],
  ['Intake','دریافت درخواست','Recepción','Eingang','استقبال الطلب','接收请求','接收申請'],
  ['Drafting','نوشتن پاسخ','Redacción','Entwurf erstellen','إعداد المسودة','起草回复','撰寫回覆'],
  ['Research','جست‌وجو','Consulta','Recherche','البحث','查询','查詢'],
  ['Checking','کنترل پاسخ','Comprobación','Kontrolle','التحقّق','核对','核對'],
  ['Handoff','ارجاع به تیم','Traspaso','Übergabe','الإحالة','转交','交接'],
  ['Owner','مسئول','Responsable','Verantwortlich','المسؤول','负责人','負責人'],
  ['Job','مأموریت','Tarea','Auftrag','المهمّة','任务','任務'],
  ['Promised window','زمان وعده‌داده‌شده','Franja prometida','Zugesagtes Zeitfenster','الفترة المتّفق عليها','承诺时间段','承諾時段'],
  ['Confirm arrival','تأیید رسیدن','Confirmar llegada','Ankunft bestätigen','تأكيد الوصول','确认到达','確認抵達'],
  ['Current snapshot','نمای به‌روز شیفت','Vista actual','Aktueller Stand','الوضع الحالي','当前快照','目前狀態'],
  ['Due soon','نزدیک سررسید','Vence pronto','Bald fällig','يقترب موعده','即将到期','即將到期'],
  ['Booking prototype','پروتوتایپ رزرو','Prototipo de reserva','Buchungsprototyp','نموذج الحجز','预订原型','預約原型'],
  ['Choose another time.','زمان دیگری را انتخاب کنید.','Elige otro horario.','Andere Uhrzeit wählen.','اختر موعداً آخر.','选择其他时间。','選擇其他時段。'],
  ['Continue with this time','ادامه با زمان انتخابی','Continuar con este horario','Mit dieser Uhrzeit fortfahren','المتابعة بهذا الموعد','使用此时间继续','以此時段繼續'],
  ['The chosen time is gone.','زمان انتخابی دیگر آزاد نیست.','El horario elegido ya no está disponible.','Die gewählte Uhrzeit ist nicht mehr verfügbar.','الموعد المختار لم يعد متاحاً.','所选时间已不可用。','所選時段已額滿。'],
  ['Date cleared','تاریخ پاک شد','Fecha eliminada','Datum gelöscht','مُسح التاريخ','日期已清除','日期已清除'],
  ['Confirmation receipt','رسید تأیید رزرو','Confirmación de la reserva','Buchungsbestätigung','إيصال تأكيد الحجز','预订确认','預約確認'],
  ['Your date is still selected.','تاریخ انتخابی شما حفظ شده است.','Se conserva tu fecha.','Das gewählte Datum bleibt erhalten.','ما زال التاريخ محدّداً.','已保留所选日期。','已保留選取的日期。'],
  ['Monthly','ماهانه','Mensual','Monatlich','شهري','按月','月繳'],
  ['Annual','سالانه','Anual','Jährlich','سنوي','按年','年繳'],
  ['Reduce motion','کاهش حرکت','Reducir movimiento','Bewegung reduzieren','تقليل الحركة','减少动态效果','減少動態效果'],
  ['Mobile web','وب موبایل','Web móvil','Mobile Website','موقع للهواتف','移动网站','行動版網站'],
  ['Cross-platform app','اپ چندسکویی','Aplicación multiplataforma','Plattformübergreifende App','تطبيق متعدد المنصّات','跨平台应用','跨平台 App'],
  ['Native app','اپ بومی','Aplicación nativa','Native App','تطبيق أصلي','原生应用','原生 App'],
  ['Reproduce','بازتولید','Reproducir','Reproduzieren','إعادة حدوث المشكلة','复现','重現'],
  ['Isolate','جداسازی','Aislar','Eingrenzen','عزل السبب','定位','定位'],
  ['Repair','رفع خطا','Reparar','Beheben','الإصلاح','修复','修正'],
  ['Verify','تأیید','Verificar','Überprüfen','التحقّق','验证','驗證'],
  ['No results','بدون نتیجه','Sin resultados','Keine Ergebnisse','لا نتائج','没有结果','沒有結果'],
  ['Cancel','لغو','Cancelar','Abbrechen','إلغاء','取消','取消'],
  ['Continue','ادامه','Continuar','Weiter','متابعة','继续','繼續'],
  ['Open','باز کردن','Abrir','Öffnen','فتح','打开','開啟'],
  ['Close','بستن','Cerrar','Schließen','إغلاق','关闭','關閉'],
  ['Select','انتخاب','Seleccionar','Auswählen','اختيار','选择','選取'],
  ['Play','پخش','Reproducir','Abspielen','تشغيل','播放','播放'],
  ['Pause','توقف','Pausar','Pausieren','إيقاف مؤقت','暂停','暫停'],
  ['Previous','قبلی','Anterior','Zurück','السابق','上一个','上一個'],
  ['Skip to project','رفتن به محتوای پروژه','Ir al proyecto','Zum Projekt springen','انتقل إلى المشروع','跳至项目内容','跳到專案內容'],
  ['All work','همهٔ نمونه‌کارها','Todos los trabajos','Alle Arbeiten','جميع الأعمال','全部作品','所有作品'],
  ['More work','نمونه‌کارهای دیگر','Más trabajos','Weitere Arbeiten','أعمال أخرى','更多作品','更多作品'],
  ['Project facts','اطلاعات پروژه','Datos del proyecto','Projektdaten','معلومات المشروع','项目信息','專案資訊'],
  ['Project highlights','نکات برجستهٔ پروژه','Aspectos destacados','Projektschwerpunkte','أبرز جوانب المشروع','项目要点','專案重點'],
  ['The brief.','صورت مسئله','El punto de partida.','Die Aufgabenstellung.','موجز المشروع.','项目任务。','專案重點。'],
  ['The challenge, the goal and what the work produced.','چالش، هدف و خروجی پروژه.','El problema, el objetivo y el resultado del trabajo.','Die Herausforderung, das Ziel und das Ergebnis.','التحدّي والهدف وما أسفر عنه العمل.','挑战、目标与项目输出。','挑戰、目標與專案成果。'],
  ['Inside the project.','درون پروژه','Así es el proyecto.','Ein Blick ins Projekt.','نظرة داخل المشروع.','项目内部。','專案畫面。'],
  ['Key screens and flows from the project.','نماها و مسیرهای اصلی پروژه.','Pantallas y flujos principales del proyecto.','Wichtige Ansichten und Abläufe des Projekts.','الشاشات والمسارات الأساسية للمشروع.','项目的关键界面与流程。','專案的主要畫面與操作流程。'],
  ['The story.','داستان پروژه','La historia del proyecto.','Die Projektgeschichte.','قصة المشروع.','项目过程。','專案故事。'],
  ['Role','نقش','Rol','Rolle','الدور','角色','角色'],
  ['My role','نقش من','Mi rol','Meine Rolle','دوري','我的角色','我的角色'],
  ['Focus','تمرکز','Enfoque','Schwerpunkt','التركيز','重点','重點'],
  ['Format','نوع خروجی','Formato','Format','الصيغة','形式','形式'],
  ['Challenge','چالش','Reto','Herausforderung','التحدّي','挑战','挑戰'],
  ['Goal','هدف','Objetivo','Ziel','الهدف','目标','目標'],
  ['Output','خروجی','Entregable','Ergebnis','المخرج','交付内容','交付成果'],
  ['Context','زمینه','Contexto','Ausgangslage','السياق','背景','背景'],
  ['Approach','رویکرد','Método','Vorgehen','النهج','方法','做法'],
  ['What came out of it','خروجی','Resultado','Ergebnis','النتيجة','项目结果','專案成果'],
  ['Reflection','جمع‌بندی','Reflexión','Rückblick','الخلاصة','回顾','回顧'],
  ['Tools & methods','ابزار و روش','Herramientas y método','Werkzeuge und Methoden','الأدوات والمنهج','工具与方法','工具與方法'],
  ['Practice study','مطالعهٔ طراحی','Estudio de diseño','Designstudie','دراسة تصميم','设计研究','設計研究'],
  ['Independent project','پروژهٔ مستقل','Proyecto independiente','Eigenständiges Projekt','مشروع مستقلّ','独立项目','獨立專案'],
  ['Written by','نویسنده','Por','Verfasst von','كتبها','作者','作者'],
  ['Read time','زمان خواندن','Tiempo de lectura','Lesezeit','مدة القراءة','阅读时间','閱讀時間'],
  ['1 min read','۱ دقیقه مطالعه','1 min de lectura','1 Min. Lesezeit','قراءة دقيقة واحدة','阅读约 1 分钟','閱讀約 1 分鐘'],
  ['Featured','منتخب','Destacado','Empfohlen','مميّز','精选','精選'],
  ['All posts','همهٔ نوشته‌ها','Todas las notas','Alle Beiträge','جميع المقالات','全部文章','所有文章'],
  ['Posts','نوشته‌ها','Notas','Beiträge','المقالات','文章','文章'],
  ['Journal topics','موضوع‌های مجله','Temas del diario','Themen des Journals','موضوعات اليوميات','笔记主题','筆記主題'],
  ['Breadcrumb','مسیر صفحه','Ruta de navegación','Brotkrümelnavigation','مسار التنقّل','面包屑导航','麵包屑導覽'],
  ['Yasin’s Journal','مجلهٔ یاسین','El diario de Yasin','Yasins Journal','يوميات ياسين','Yasin 的笔记','Yasin 的筆記'],
  ['Think clearly.','شفاف فکر کنیم.','Piensa con claridad.','Klar denken.','فكّر بوضوح.','先想清楚。','先想清楚。'],
  ['Build deliberately.','با هدف بسازیم.','Construye con un propósito.','Bewusst gestalten.','وابنِ بهدف.','再带着目的做。','再有方向地做。'],
  ['Think clearly. Build deliberately.','شفاف فکر کنیم؛ با هدف بسازیم.','Piensa con claridad. Construye con un propósito.','Klar denken. Bewusst gestalten.','فكّر بوضوح وابنِ بهدف.','先想清楚，再带着目的做。','先想清楚，再有方向地做。'],
  ['Latest notes.','آخرین یادداشت‌ها','Últimas notas.','Neue Notizen.','أحدث الملاحظات.','最新笔记。','最新筆記。'],
  ['Ideas in practice.','ایده‌ها در عمل','Ideas en práctica.','Ideen in der Praxis.','أفكار في التطبيق.','把想法付诸实践。','把想法付諸實踐。'],
  ['Explore all posts','دیدن همهٔ نوشته‌ها','Explorar todas las notas','Alle Beiträge entdecken','استكشف المقالات','浏览全部文章','瀏覽所有文章'],
  ['Explore by topic.','مرور موضوع‌ها','Explora por tema.','Nach Themen stöbern.','استكشف حسب الموضوع.','按主题浏览。','按主題瀏覽。'],
  ['Find notes by the kind of work you’re doing.','یادداشت‌ها را متناسب با کارتان پیدا کنید.','Encuentra notas según el trabajo que estés haciendo.','Finden Sie Notizen zu Ihrer aktuellen Aufgabe.','جد ملاحظات تناسب نوع العمل الذي تقوم به.','按正在做的事查找笔记。','依正在做的工作尋找筆記。'],
  ['About this journal','دربارهٔ این مجله','Sobre este diario','Über dieses Journal','عن هذه اليوميات','关于这些笔记','關於這些筆記'],
  ['Good systems start with a clear understanding of the work.','سیستم خوب با شناخت روشن کار شروع می‌شود.','Un buen sistema empieza por entender bien el trabajo.','Gute Systeme beginnen mit einem klaren Verständnis der Arbeit.','تبدأ الأنظمة الجيدة بفهمٍ واضح للعمل.','好的系统始于对真实工作的理解。','好的系統從理解實際工作開始。'],
  ['Meet Yasin','آشنایی با یاسین','Conoce a Yasin','Yasin kennenlernen','تعرّف إلى ياسين','认识 Yasin','認識 Yasin'],
  ['Keep reading.','به خواندن ادامه دهید.','Sigue leyendo.','Weiterlesen.','تابع القراءة.','继续阅读。','繼續閱讀。'],
  ['More notes from the journal.','یادداشت‌های دیگر مجله.','Más notas del diario.','Weitere Notizen aus dem Journal.','ملاحظات أخرى من اليوميات.','来自设计笔记的更多文章。','設計筆記的其他文章。'],
  ["Desktop monitor showing a blue dashboard with a network globe", "نمایشگر رومیزی با داشبورد آبی و کره‌ای از اتصال‌های شبکه", "Monitor de escritorio con un panel azul y un globo de conexiones", "Desktopmonitor mit blauem Dashboard und einem Globus aus Netzwerkverbindungen", "شاشة مكتبية تعرض لوحة معلومات زرقاء مع كرة من وصلات الشبكة", "桌面显示器上显示蓝色仪表盘与网络球体", "桌上型顯示器上顯示藍色儀表板與網路球體"],
  ["Tablet showing the steps of an automation as connected cards", "تبلتی که مرحله‌های اتوماسیون را به شکل کارت‌های متصل نشان می‌دهد", "Tableta que muestra los pasos de una automatización como tarjetas conectadas", "Tablet mit den Schritten einer Automatisierung als verbundene Karten", "جهاز لوحي يعرض خطوات الأتمتة في بطاقات مترابطة", "用相连的卡片显示自动化步骤的平板电脑", "以相連的卡片顯示自動化步驟的平板電腦"],
  ["Landing page with an architectural photograph on a laptop", "صفحهٔ فرودی با عکس معماری روی نمایشگر لپ‌تاپ", "Página de destino con una fotografía arquitectónica en un portátil", "Landingpage mit einem Architekturfoto auf einem Laptop", "صفحة هبوط بصورة معمارية على شاشة حاسوب محمول", "笔记本电脑上显示带有建筑照片的落地页", "筆記型電腦上顯示帶有建築照片的登陸頁"],
];

const workNotes = [
  ['Next project', 'پروژهٔ بعدی', 'Siguiente proyecto', 'Nächstes Projekt', 'المشروع التالي', '下一个项目', '下一個專案'],
  ['Previous project', 'پروژهٔ قبلی', 'Proyecto anterior', 'Vorheriges Projekt', 'المشروع السابق', '上一个项目', '上一個專案'],
  ['Open full-size view: ', 'باز کردن نمای بزرگ: ', 'Abrir a tamaño completo: ', 'Vollansicht öffnen: ', 'افتح العرض بالحجم الكامل: ', '打开大图：', '開啟原尺寸畫面：'],
  ['Platform design', 'طرح پلتفرم', 'Diseño de plataforma', 'Plattformentwurf', 'تصميم المنصّة', '平台设计', '平台設計'],
  ['Platform study', 'مطالعهٔ طراحی پلتفرم', 'Estudio de diseño de plataforma', 'Plattform-Designstudie', 'دراسة تصميم المنصّة', '平台设计研究', '平台設計研究'],
  ['Workflow study', 'مطالعهٔ گردش‌کار', 'Estudio de flujo de trabajo', 'Workflow-Studie', 'دراسة سير عمل', '工作流研究', '工作流程研究'],
  ['Interface study', 'مطالعهٔ رابط', 'Estudio de interfaz', 'Oberflächenstudie', 'دراسة واجهة', '界面研究', '介面研究'],
  ['Web design study', 'مطالعهٔ طراحی وب', 'Estudio de diseño web', 'Webdesign-Studie', 'دراسة تصميم ويب', '网页设计研究', '網頁設計研究'],
  ['Planning study', 'مطالعهٔ برنامه‌ریزی', 'Estudio de planificación', 'Planungsstudie', 'دراسة تخطيط', '规划研究', '規劃研究'],
  ['Integration study', 'مطالعهٔ یکپارچه‌سازی', 'Estudio de integración', 'Integrationsstudie', 'دراسة تكامل', '集成研究', '整合研究'],
  ['Command center','مرکز کنترل','Centro de operaciones','Leitstelle','مركز العمليات','控制中心','控制中心'],
  ['Infrastructure study','مطالعهٔ زیرساخت','Estudio de infraestructura','Infrastrukturstudie','دراسة البنية التحتية','基础设施研究','基礎架構研究'],
  ['Workflow design overview','طرح گردش‌کار','Vista del diseño del flujo','Entwurf des Arbeitsablaufs','نظرة على تصميم سير العمل','工作流设计总览','工作流程設計總覽'],
  ['Flow builder study','مطالعهٔ ابزار ساخت فرایند','Estudio del editor de flujos','Studie des Workflow-Editors','دراسة محرّر سير العمل','流程编辑器研究','流程編輯器研究'],
  ['Connected steps','مراحل متصل','Pasos conectados','Verbundene Schritte','خطوات مترابطة','相连的步骤','串接的步驟'],
  ['Assistant interface','رابط دستیار','Interfaz del asistente','Oberfläche des Assistenten','واجهة المساعد','助手界面','助理介面'],
  ['Conversation study','مطالعهٔ گفتگو','Estudio de conversación','Gesprächsstudie','دراسة محادثة','对话研究','對話研究'],
  ['System illustration','نمایی از سیستم','Ilustración del sistema','Systemdarstellung','رسم توضيحي للنظام','系统示意图','系統示意圖'],
  ['Responsive website design','طرح وب واکنش‌گرا','Diseño web adaptable','Responsiver Webentwurf','تصميم ويب متجاوب','响应式网页设计','響應式網頁設計'],
  ['Device composition','ترکیب دستگاه‌ها','Composición de dispositivos','Geräteansichten','عرض الأجهزة','设备组合展示','裝置組合展示'],
  ['System map','نقشهٔ سیستم','Mapa del sistema','Systemübersicht','خريطة النظام','系统图','系統圖'],
  ['Planning workspace','فضای برنامه‌ریزی','Espacio de planificación','Planungsumgebung','مساحة التخطيط','规划工作区','規劃工作區'],
  ['Architecture illustration','تصویر معماری','Diagrama de arquitectura','Architekturdarstellung','رسم للبنية','架构示意图','架構示意圖'],
  ['Connected systems','سیستم‌های متصل','Sistemas conectados','Verbundene Systeme','أنظمة مترابطة','互联系统','串接系統'],
  ['API testing study','مطالعهٔ تست API','Estudio de pruebas de API','API-Teststudie','دراسة اختبار API','API 测试研究','API 測試研究'],
  ['Connection illustration','تصویر مفهوم اتصال','Ilustración de conexión','Integrationsdarstellung','رسم توضيحي للربط','连接示意图','串接示意圖'],
];

const workMetadata = [
  ['Systems strategy and design','استراتژی و طراحی سیستم','Estrategia y diseño de sistemas','Systemstrategie und -design','استراتيجية الأنظمة وتصميمها','系统规划与设计','系統規劃與設計'],
  ['AI infrastructure','زیرساخت هوش مصنوعی','Infraestructura de IA','KI-Infrastruktur','البنية التحتية للذكاء الاصطناعي','AI 基础设施','AI 基礎架構'],
  ['Activity views · Approval queues · Workflow maps','نمای فعالیت‌ها، صف تأیید و نقشهٔ گردش‌کار','Vistas de actividad · Colas de aprobación · Mapas de flujo','Aktivitätsansichten · Freigabewarteschlangen · Ablaufkarten','عروض النشاط · قوائم الموافقات · خرائط سير العمل','活动视图 · 审批队列 · 流程图','活動總覽 · 核准清單 · 流程圖'],
  ['An operating view that brings activity, approvals and system health together.','یک نمای عملیاتی که فعالیت‌ها، تأییدها و سلامت سیستم را کنار هم می‌آورد.','Una vista operativa con actividad, aprobaciones y estado del sistema.','Eine operative Übersicht über Aktivitäten, Freigaben und Systemzustand.','عرض تشغيلي يجمع النشاط والموافقات وحالة الأنظمة.','在同一个运营视图里查看活动、审批与系统状态。','在同一個營運畫面查看活動、核准事項與系統狀態。'],
  ['Workflow design','طراحی گردش‌کار','Diseño de flujos','Workflow-Design','تصميم سير العمل','工作流设计','工作流程設計'],
  ['Process mapping · n8n','ترسیم فرایند و n8n','Mapeo de procesos · n8n','Prozesslandkarten · n8n','رسم العمليات · n8n','流程绘制 · n8n','流程規劃 · n8n'],
  ['n8n · Workflow maps · API connections','n8n، نقشهٔ گردش‌کار و اتصال‌های API','n8n · Mapas de flujo · Conexiones API','n8n · Ablaufkarten · API-Anbindungen','n8n · خرائط سير العمل · ربط واجهات API','n8n · 流程图 · API 连接','n8n · 流程圖 · API 串接'],
  ['A workflow map with a defined trigger, output and exception path.','نقشهٔ گردش‌کار با محرک، خروجی و مسیر استثنای مشخص.','Un mapa con un disparador, un resultado y una ruta para excepciones.','Eine Ablaufkarte mit definiertem Auslöser, Ergebnis und Ausnahmeweg.','خريطة سير عمل تحدّد المحفّز والمخرج ومسار معالجة الاستثناء.','一张标明触发条件、结果和异常路径的工作流地图。','一張標明觸發條件、結果與例外處理路徑的流程圖。'],
  ['Assistant and interface design','طراحی دستیار و رابط','Diseño de asistente e interfaz','Assistenten- und Oberflächendesign','تصميم المساعد والواجهة','助手与界面设计','助理與介面設計'],
  ['Knowledge · Tools · Human review','دانش، ابزار و بازبینی انسانی','Conocimiento · Herramientas · Revisión humana','Wissen · Werkzeuge · Menschliche Prüfung','المعرفة · الأدوات · المراجعة البشرية','知识 · 工具 · 人工审核','知識 · 工具 · 人工審查'],
  ['Knowledge sources · Example conversations · Approval rules','منابع دانش، گفتگوهای نمونه و قواعد تأیید','Fuentes de conocimiento · Conversaciones de ejemplo · Reglas de aprobación','Wissensquellen · Beispielgespräche · Freigaberegeln','مصادر المعرفة · محادثات نموذجية · قواعد الموافقة','知识来源 · 对话示例 · 审批规则','知識來源 · 對話範例 · 核准規則'],
  ['An assistant scoped around a specific task, with clear knowledge and permissions.','دستیاری برای یک کار مشخص، با منابع دانش و اختیار روشن.','Un asistente para una tarea concreta, con fuentes y permisos claros.','Ein Assistent für eine konkrete Aufgabe mit klaren Quellen und Rechten.','مساعد لمهمّة محدّدة بحدود واضحة للمعرفة والصلاحيات.','围绕一项任务设计助手，明确知识来源和权限。','為一項任務設計助理，明確列出知識來源與權限。'],
  ['Web and interface design','طراحی وب و رابط','Diseño web y de interfaces','Web- und Oberflächendesign','تصميم المواقع والواجهات','网页与界面设计','網頁與介面設計'],
  ['Responsive design · Interaction','طراحی واکنش‌گرا و تعامل','Diseño adaptable · Interacción','Responsives Design · Interaktion','تصميم متجاوب · التفاعل','响应式设计 · 交互','響應式設計 · 互動'],
  ['Figma · Responsive layouts · Interaction prototypes','فیگما، چیدمان واکنش‌گرا و نمونه‌های تعاملی','Figma · Diseños adaptables · Prototipos interactivos','Figma · Responsive Layouts · Interaktionsprototypen','Figma · تخطيطات متجاوبة · نماذج تفاعلية','Figma · 响应式布局 · 交互原型','Figma · 響應式版面 · 互動原型'],
  ['A reusable interface direction that gives visitors a clear next step.','الگویی قابل‌استفادهٔ مجدد که قدم بعدی را برای بازدیدکننده روشن می‌کند.','Un patrón reutilizable que ayuda al visitante a identificar el siguiente paso.','Eine wiederverwendbare Oberflächenlösung mit einem klaren nächsten Schritt.','نمط واجهة قابل لإعادة الاستخدام يوضّح الخطوة التالية للزائر.','可复用的界面模式，让访客知道下一步。','可共用的介面模式，讓訪客知道下一步。'],
  ['Discovery and systems planning','کشف نیاز و برنامه‌ریزی سیستم','Descubrimiento y planificación de sistemas','Anforderungsanalyse und Systemplanung','اكتشاف الاحتياجات وتخطيط الأنظمة','需求探索与系统规划','需求探索與系統規劃'],
  ['Process · Requirements · Priorities','فرایند، نیازمندی‌ها و اولویت‌ها','Proceso · Requisitos · Prioridades','Prozess · Anforderungen · Prioritäten','العمليات · المتطلبات · الأولويّات','流程 · 需求 · 优先级','流程 · 需求 · 優先順序'],
  ['Notion · Process maps · Prioritization','نوشن، نقشهٔ فرایند و اولویت‌بندی','Notion · Mapas de procesos · Priorización','Notion · Prozesslandkarten · Priorisierung','Notion · خرائط العمليات · تحديد الأولويّات','Notion · 流程图 · 优先级排序','Notion · 流程圖 · 優先順序'],
  ['A focused project scope the team can explain, prioritize and review.','محدوده‌ای مشخص که تیم می‌تواند توضیح دهد، اولویت‌بندی و بازبینی کند.','Un alcance concreto que el equipo puede explicar, priorizar y revisar.','Ein Projektumfang, den das Team erklären, priorisieren und prüfen kann.','نطاق مشروع واضح يستطيع الفريق شرحه وترتيب أولويّاته ومراجعته.','团队能解释、排序并审核的明确项目范围。','團隊能解釋、安排優先順序並檢視的專案範圍。'],
  ['Integration design','طراحی اتصال سیستم‌ها','Diseño de integraciones','Integrationsdesign','تصميم التكامل','集成设计','串接設計'],
  ['APIs · Validation · Exceptions','API، اعتبارسنجی و موارد استثنا','API · Validación · Excepciones','APIs · Validierung · Ausnahmen','واجهات API · التحقّق · الاستثناءات','API · 校验 · 异常','API · 驗證 · 例外'],
  ['Postman · Data contracts · Test examples','پست‌من، قرارداد داده و نمونه‌های تست','Postman · Contratos de datos · Casos de prueba','Postman · Datenverträge · Testbeispiele','Postman · مواصفات البيانات · أمثلة الاختبار','Postman · 数据契约 · 测试样例','Postman · 資料契約 · 測試範例'],
  ['A documented connection with testable handoffs and a recovery path.','اتصالی مستند با انتقال‌های قابل‌آزمون و مسیر بازیابی.','Una conexión documentada con traspasos verificables y una ruta de recuperación.','Eine dokumentierte Verbindung mit prüfbaren Übergaben und Wiederherstellungsweg.','ربط موثّق بنقاط تسليم قابلة للاختبار ومسار للاستعادة.','一条有文档、可测试交接并能恢复的连接。','一條有文件可查、能測試交接並能復原的串接流程。'],
];

const journalHeadings = [
  ['Observe the work first', 'اول کار را مشاهده کنید', 'Observa primero el trabajo', 'Die Arbeit zuerst beobachten', 'راقب العمل أولاً', '先观察实际工作', '先觀察實際工作'],
  ['Decide where a person steps in', 'نقش تصمیم انسانی را مشخص کنید', 'Define dónde interviene una persona', 'Den richtigen Zeitpunkt für menschliche Prüfung festlegen', 'حدّد أين يتدخّل الإنسان', '判断哪些地方需要人工介入', '判斷何時需要人工介入'],
  ['Measure the whole workflow', 'کل گردش‌کار را بسنجید', 'Mide todo el flujo', 'Den gesamten Arbeitsablauf messen', 'قِس سير العمل كاملاً', '评估整个工作流程', '評估整個工作流程'],
  ['Name the source and the destination', 'مبدأ و مقصد را مشخص کنید', 'Identifica el origen y el destino', 'Quelle und Ziel festlegen', 'حدّد المصدر والوجهة', '明确来源和目标', '找出來源與目的地'],
  ['Make retries safe', 'تلاش دوباره را امن کنید', 'Prepara reintentos seguros', 'Wiederholungen sicher gestalten', 'اجعل إعادة المحاولة آمنة', '让重试不产生重复操作', '避免重試時重複執行'],
  ['Test the cases people actually see', 'نمونه‌های واقعی را تست کنید', 'Prueba los casos que ocurren de verdad', 'Echte Fälle testen', 'اختبر الحالات التي تحدث فعلاً', '测试真实遇到的情况', '測試工作中確實會遇到的情況'],
  ['Start with the reader’s question', 'از سؤال خواننده شروع کنید', 'Empieza con la pregunta del lector', 'Mit der Frage der Lesenden beginnen', 'ابدأ بسؤال القارئ', '从访客的问题开始', '從訪客的問題開始'],
  ['Make the action specific', 'اقدام بعدی را روشن کنید', 'Define la acción con claridad', 'Die nächste Aktion konkret benennen', 'اجعل الإجراء محدّداً', '写清楚接下来可以做什么', '說清楚接下來可以做什麼'],
  ['Follow through after the click', 'بعد از کلیک هم کاربر را همراهی کنید', 'Acompaña al usuario después del clic', 'Den Ablauf nach dem Klick zu Ende denken', 'أكمل التجربة بعد النقر', '照顾好点击后的体验', '把點擊後的流程也照顧好'],
];

const guideDisplays = [
  ['Web','وب','Web','Web','ويب','网站','網站'],
  ['UX','تجربه','UX','UX','التجربة','体验','體驗'],
  ['AI','هوش مصنوعی','IA','KI','ذكاء اصطناعي','AI','AI'],
  ['Data','داده','Datos','Daten','البيانات','数据','資料'],
  ['Code','کد','Código','Code','برمجة','代码','程式'],
  ['App','اپ','App','App','تطبيق','应用','App'],
  ['Motion','موشن','Movimiento','Motion','حركة','动效','動效'],
  ['Flow','فرایند','Flujo','Ablauf','سير العمل','流程','流程'],
  ['Debug','خطا','Diagnóstico','Diagnose','التشخيص','排障','排查'],
];

const guideLabels = [
  ['Landing page','صفحهٔ فرود','Página de campaña','Landingpage','صفحة هبوط','落地页','活動頁'],
  ['Business website','وب‌سایت کسب‌وکار','Sitio de empresa','Unternehmenswebsite','موقع أعمال','企业网站','企業網站'],
  ['Connected website','وب‌سایت متصل','Sitio conectado','Vernetzte Website','موقع متصل','集成业务工具的网站','串接系統的網站'],
  ['Mobile first','موبایل اول','Primero el móvil','Mobile zuerst','الهاتف أولاً','移动端优先','優先考量手機'],
  ['Speed','سرعت','Velocidad','Geschwindigkeit','السرعة','速度','速度'],
  ['Content & search','محتوا و جست‌وجو','Contenido y búsqueda','Inhalt und Suche','المحتوى والبحث','内容与搜索','內容與搜尋'],
  ['Accessibility','دسترس‌پذیری','Accesibilidad','Barrierefreiheit','إتاحة الوصول','可访问性','無障礙'],
  ['Design system','سیستم طراحی','Sistema de diseño','Designsystem','نظام تصميم','设计系统','設計系統'],
  ['New idea','ایدهٔ تازه','Idea nueva','Neue Idee','فكرة جديدة','新想法','新構想'],
  ['Existing product','محصول موجود','Producto existente','Bestehendes Produkt','منتج قائم','现有产品','既有產品'],
  ['User goals','هدف کاربر','Objetivos del usuario','Ziele der Nutzer','أهداف المستخدم','用户目标','使用者目標'],
  ['Information design','چیدمان اطلاعات','Diseño de información','Informationsdesign','تصميم المعلومات','信息设计','資訊設計'],
  ['Screen states','وضعیت‌های رابط','Estados de pantalla','Oberflächenzustände','حالات الشاشة','界面状态','介面狀態'],
  ['Discover','جست‌وجو','Descubrir','Entdecken','استكشف','查找','探索'],
  ['Choose','انتخاب','Elegir','Auswählen','اختر','选择','選擇'],
  ['Recover','بازیابی','Recuperar','Wiederaufnehmen','استأنف','恢复','復原'],
  ['Confirm','تأیید','Confirmar','Bestätigen','أكّد','确认','確認'],
  ['Purpose','هدف','Propósito','Zweck','الهدف','目的','目的'],
  ['Continuity','پیوستگی','Continuidad','Kontinuität','الاستمرارية','连贯性','連貫性'],
  ['Interruptions','وقفه‌ها','Interrupciones','Unterbrechungen','المقاطعات','中断','中斷'],
  ['One component','یک کامپوننت','Un componente','Eine Komponente','عنصر واحد','单个组件','單一元件'],
  ['Section transition','گذار بخش','Transición de sección','Abschnittsübergang','انتقال قسم','区块过渡','區塊轉場'],
  ['Motion system','سیستم موشن','Sistema de movimiento','Bewegungssystem','نظام الحركة','动效系统','動效系統'],
  ['Compare','مقایسه','Comparar','Vergleichen','قارن','比较','比較'],
  ['Change','تغییر','Cambiar','Ändern','غيّر','切换','切換'],
  ['Interrupt','وقفه','Interrumpir','Unterbrechen','قاطع','中断','中斷'],
  ['Decisions','تصمیم‌ها','Decisiones','Entscheidungen','القرارات','决策','決策'],
  ['Definitions','تعریف‌ها','Definiciones','Definitionen','التعريفات','指标定义','指標定義'],
  ['Freshness','به‌روز بودن','Actualización','Aktualität','حداثة البيانات','更新状态','更新狀態'],
  ['Follow-through','پیگیری','Seguimiento','Nachverfolgung','المتابعة','跟进','追蹤'],
  ['Team overview','نمای تیم','Vista del equipo','Teamübersicht','نظرة عامّة للفريق','团队总览','團隊總覽'],
  ['Operations queue','صف عملیات','Cola de operaciones','Operative Warteschlange','قائمة العمليات','运营任务队列','營運待辦'],
  ['Admin panel','پنل مدیریت','Panel de administración','Verwaltungsoberfläche','لوحة الإدارة','管理后台','管理後台'],
  ['Scan','مرور','Revisar','Sichten','تصفّح','浏览','瀏覽'],
  ['Inspect','بررسی','Examinar','Prüfen','افحص','检查','檢查'],
  ['Assign','واگذاری','Asignar','Zuweisen','عيّن','指派','指派'],
  ['Handoffs','تحویل کار','Traspasos','Übergaben','تسليم العمل','任务交接','工作交接'],
  ['History','تاریخچه','Historial','Verlauf','السجل','历史记录','歷程紀錄'],
  ['Rollout','راه‌اندازی','Despliegue','Einführung','الطرح','逐步上线','分階段上線'],
  ['Configure a tool','تنظیم ابزار','Configurar una herramienta','Ein Werkzeug konfigurieren','هيّئ أداة','配置现有工具','設定現有工具'],
  ['Connect existing tools','اتصال ابزارهای فعلی','Conectar herramientas existentes','Vorhandene Werkzeuge verbinden','اربط الأدوات الحالية','连接现有工具','串接既有工具'],
  ['Build a custom app','ساخت ابزار اختصاصی','Crear una aplicación a medida','Individuelle Anwendung entwickeln','ابنِ تطبيقاً مخصّصاً','打造定制应用','打造客製 App'],
  ['Approve','تأیید','Aprobar','Freigeben','وافق','审批','核准'],
  ['Complete','تکمیل','Completar','Abschließen','أكمل','完成','完成'],
  ['Scope','محدوده','Alcance','Umfang','النطاق','范围','範圍'],
  ['Sources','منابع','Fuentes','Quellen','المصادر','知识来源','知識來源'],
  ['Permissions','دسترسی‌ها','Permisos','Berechtigungen','الصلاحيات','权限','權限'],
  ['Evaluation','ارزیابی','Evaluación','Auswertung','التقييم','评测','評估'],
  ['Knowledge assistant','دستیار دانش','Asistente de conocimiento','Wissensassistent','مساعد معرفي','知识助手','知識助理'],
  ['Drafting copilot','همکار پیش‌نویس','Asistente de redacción','Schreibassistent','مساعد صياغة','草稿助手','草稿助理'],
  ['Task assistant','دستیار انجام کار','Asistente de tareas','Aufgabenassistent','مساعد مهام','任务助手','任務助理'],
  ['Receive','دریافت','Recibir','Empfangen','استلم','接收','接收'],
  ['Check','بررسی','Comprobar','Prüfen','تحقّق','核对','核對'],
  ['Escalate','ارجاع','Derivar','Weiterleiten','أَحِل','升级处理','轉交處理'],
  ['Trigger','رویداد شروع','Disparador','Auslöser','المحفّز','触发条件','觸發條件'],
  ['Ownership','مالکیت','Responsabilidad','Zuständigkeit','المسؤولية','责任归属','權責歸屬'],
  ['Retries','تلاش دوباره','Reintentos','Wiederholungen','إعادة المحاولات','重试','重試'],
  ['Exceptions','موارد استثنا','Excepciones','Ausnahmen','الاستثناءات','例外情况','例外情況'],
  ['Sync records','همگام‌سازی داده','Sincronizar registros','Datensätze synchronisieren','زامن السجلّات','同步记录','同步紀錄'],
  ['Route requests','هدایت درخواست‌ها','Derivar solicitudes','Anfragen weiterleiten','وجّه الطلبات','分发请求','分派請求'],
  ['Run approvals','اجرای چرخهٔ تأیید','Procesar aprobaciones','Freigaben abwickeln','أدِر الموافقات','处理审批','處理核准'],
  ['Submit','ارسال','Enviar','Absenden','أرسل','提交','送出'],
  ['Validate','اعتبارسنجی','Validar','Validieren','تحقّق','校验','驗證'],
  ['Notify','اطلاع‌رسانی','Notificar','Benachrichtigen','أخطِر','通知','通知'],
  ['First task','کار اول','Primera tarea','Erste Aufgabe','المهمّة الأولى','首要任务','首要任務'],
  ['Platform','پلتفرم','Plataforma','Plattform','المنصّة','平台','平台'],
  ['Recovery','بازیابی','Recuperación','Wiederherstellung','الاستعادة','恢复','復原'],
  ['Release','انتشار','Lanzamiento','Veröffentlichung','الإطلاق','发布','發布'],
  ['Search','جست‌وجو','Buscar','Suchen','ابحث','搜索','搜尋'],
  ['Request','درخواست','Solicitar','Anfragen','اطلب','申请','申請'],
  ['Return','بازگشت','Volver','Zurückkehren','عُد','返回','返回'],
  ['Evidence','شواهد','Evidencia','Belege','الأدلّة','证据','證據'],
  ['Diagnosis','تشخیص','Diagnóstico','Diagnose','التشخيص','诊断','診斷'],
  ['Verification','راستی‌آزمایی','Verificación','Überprüfung','التحقّق','验证','驗證'],
  ['Broken interaction','تعامل خراب','Interacción que falla','Defekte Interaktion','تفاعل متعطّل','失效的交互','故障的互動'],
  ['Slow page','صفحهٔ کند','Página lenta','Langsame Seite','صفحة بطيئة','页面加载缓慢','頁面載入緩慢'],
  ['Unreliable integration','اتصال ناپایدار','Integración inestable','Unzuverlässige Integration','تكامل غير مستقرّ','不稳定的集成','不穩定的串接'],
];

const heroLines = {
  websites: [
    ['Business websites','وب‌سایت کسب‌وکار','Sitios web de empresa','Unternehmenswebsites','مواقع الأعمال','企业网站','企業網站'],
    ['built for 2027.','در سال ۲۰۲۷.','preparados para 2027.','für 2027.','مصمّمة لعام 2027.','面向 2027 年。','為 2027 年而設計。'],
  ],
  'interface-design': [
    ['A clearer path','اول مسیر کاربر را','Aclara el recorrido','Den Nutzerweg klären,','مسار أوضح','先理清界面','先把操作流程'],
    ['before you build.','روشن کنید.','antes de desarrollar.','bevor Sie entwickeln.','قبل التطوير.','再开始开发。','想清楚。'],
  ],
  motion: [
    ['Make every move','هر حرکت باید','Cada movimiento','Jede Bewegung','لكل حركة','让每个动效','讓每個動效'],
    ['mean something.','دلیلی داشته باشد.','tiene un propósito.','hat eine Aufgabe.','في الواجهة هدف.','都能解释变化。','都能說明變化。'],
  ],
  dashboards: [
    ['See what needs','کارهای نیازمند','Descubre qué necesita','Sehen, was','اعرف ما يحتاج','看见需要处理的事，','看見需要處理的事，'],
    ['your attention.','پیگیری را ببینید.','tu atención.','Aufmerksamkeit braucht.','إلى انتباهك.','再决定下一步。','再決定下一步。'],
  ],
  software: [
    ['Give the work','برای کارتان','Dale al trabajo','Ein Ort, an dem','أعطِ العمل','给业务流程','讓整個工作流程'],
    ['a place to happen.','جای مشخصی بسازید.','un lugar propio.','die Arbeit zusammenläuft.','مكاناً واضحاً.','一个专用工具。','有一個專屬工具。'],
  ],
  'ai-systems': [
    ['An AI assistant','دستیار هوش مصنوعی','Un asistente de IA','Ein KI-Assistent,','مساعد ذكاء اصطناعي','打造团队','打造團隊'],
    ['your team can trust.','که تیم‌تان به آن اعتماد کند.','en el que tu equipo pueda confiar.','dem Ihr Team vertrauen kann.','يمكن لفريقك الوثوق به.','用得放心的 AI 助手。','用得放心的 AI 助理。'],
  ],
  automation: [
    ['Make handoffs','تحویل کار را','Haz que los traspasos','Übergaben, die','دع تسليم المهام','让重复交接','讓重複交接'],
    ['work on their own.','خودکار کنید.','funcionen solos.','automatisch laufen.','يعمل تلقائياً.','自动运转。','自動運作。'],
  ],
  'mobile-apps': [
    ['A mobile app','اپلیکیشنی برای','Una aplicación móvil','Eine App für','تطبيق للهاتف','一款移动应用，','一款 App，'],
    ['built for the moment.','همان لحظه‌ای که لازم است.','para cuando hace falta.','den richtigen Moment.','في اللحظة المناسبة.','从真实使用情境开始。','從實際使用情境開始。'],
  ],
  'technical-support': [
    ['Find the cause.','علت را پیدا کنید.','Encuentra la causa.','Die Ursache finden.','اعثر على السبب.','找到原因。','找出原因。'],
    ['Verify the fix.','رفع خطا را تست کنید.','Comprueba la solución.','Die Korrektur prüfen.','تحقّق من الإصلاح.','验证修复。','驗證修正。'],
  ],
};

const componentLabels = [
  ['Bring the signals together.','نشانه‌ها را کنار هم بیاورید.','Reúne las señales.','Alle Signale zusammenführen.','اجمع الإشارات في مكان واحد.','汇总关键信号。','彙整關鍵訊號。'],
  ['Give the team a clear next step.','قدم بعدی را برای تیم روشن کنید.','Dale al equipo un siguiente paso claro.','Dem Team einen klaren nächsten Schritt geben.','أعطِ الفريق خطوة تالية واضحة.','让团队知道下一步。','讓團隊知道下一步。'],
  ['See commitments and risks together.','تعهدها و ریسک‌ها را با هم ببینید.','Ve los compromisos y los riesgos juntos.','Zusagen und Risiken gemeinsam sehen.','اعرض الالتزامات والمخاطر معاً.','在同一处查看承诺和风险。','在同一處查看承諾與風險。'],
  ['Give each role the view it needs.','برای هر نقش نمای لازم را بسازید.','Dale a cada rol la vista que necesita.','Jeder Rolle die passende Ansicht geben.','وفّر لكل دور العرض المناسب له.','为每个角色提供所需视图。','提供各角色需要的畫面。'],
  ['Confirm in demo','تأیید در نمونه','Confirmar en la demostración','In der Demo bestätigen','أكّد في العرض التجريبي','在示例中确认','在範例中確認'],
  ['Arrival confirmed.','رسیدن تأیید شد.','Llegada confirmada.','Ankunft bestätigt.','تأكّد الوصول.','到达已确认。','已確認抵達。'],
  ['Confirmation undone.','تأیید لغو شد.','Confirmación deshecha.','Bestätigung rückgängig gemacht.','أُلغِي التأكيد.','确认已撤销。','已撤銷確認。'],
  ['Check the route','بررسی مسیر','Consultar la ruta','Route prüfen','راجع المسار','检查路线','查看路線'],
  ['Check readiness','بررسی آمادگی','Comprobar la preparación','Bereitschaft prüfen','تحقّق من الجاهزية','检查准备状态','確認準備狀態'],
  ['Contact the customer','تماس با مشتری','Contactar al cliente','Kunden kontaktieren','تواصل مع العميل','联系客户','聯絡客戶'],
  ['Assign follow-up','واگذاری پیگیری','Asignar seguimiento','Nachverfolgung zuweisen','عيّن مسؤول المتابعة','指派跟进','指派追蹤'],
  ['Verify last location','تأیید آخرین موقعیت','Verificar la última ubicación','Letzten Standort prüfen','تحقّق من آخر موقع','核实最后的位置','確認最後位置'],
  ['What makes the dashboard reliable?','چه چیزی داشبورد را قابل اعتماد می‌کند؟','¿Qué hace que un panel sea fiable?','Was macht ein Dashboard zuverlässig?','ما الذي يجعل اللوحة موثوقة؟','如何让运营看板可信？','怎麼讓營運儀表板值得信賴？'],
  ['Should this metric trigger an action?','آیا این شاخص باید اقدامی را فعال کند؟','¿Esta métrica debe activar una acción?','Soll diese Kennzahl eine Aktion auslösen?','هل يدعو هذا المؤشر إلى إجراء؟','这个指标要触发处理吗？','這個指標需要觸發後續處理嗎？'],
  ['Put the process on paper first.','اول فرایند را روی کاغذ بیاورید.','Empieza por dibujar el proceso.','Den Prozess zuerst skizzieren.','ارسم العملية أولاً.','先画出业务流程。','先畫出工作流程。'],
  ['Follow one repair job.','مسیر یک تعمیر را دنبال کنید.','Sigue una reparación.','Einen Reparaturauftrag verfolgen.','تتبّع طلب إصلاح واحد.','跟踪一次维修任务。','追蹤一筆維修申請。'],
  ['Do you need a custom build?','به ساخت ابزار اختصاصی نیاز دارید؟','¿Necesitas una solución a medida?','Brauchen Sie eine individuelle Lösung?','هل تحتاج إلى تطوير مخصّص؟','需要定制开发吗？','需要客製開發嗎？'],
  ['Four questions to answer before sending a request','چهار سؤال پیش از ارسال درخواست','Cuatro preguntas antes de enviar una solicitud','Vier Fragen vor der Projektanfrage','أربعة أسئلة قبل إرسال طلب','发出请求前的四个问题','送出需求前先回答四個問題'],
  ['Play motion','پخش حرکت','Reproducir animación','Animation abspielen','تشغيل الحركة','播放动画','播放動畫'],
  ['Pause motion','توقف حرکت','Pausar animación','Animation pausieren','إيقاف الحركة مؤقتاً','暂停动画','暫停動畫'],
  ['Show the conversation before sign-up.','گفت‌وگو را پیش از ثبت‌نام نشان دهید.','Muestra la conversación antes del registro.','Das Gespräch vor der Anmeldung zeigen.','اعرض المحادثة قبل التسجيل.','注册前先展示对话。','註冊前先看看對話。'],
  ['Chat','گفت‌وگو','Chat','Chat','محادثة','对话','對話'],
  ['Builder','سازنده','Editor','Editor','محرّر','构建器','編輯器'],
  ['Add context','افزودن زمینه','Añadir contexto','Kontext ergänzen','أضف سياقاً','添加上下文','加入背景資訊'],
  ['Set the tone','تنظیم لحن','Definir el tono','Ton festlegen','حدّد النبرة','设置语气','設定語氣'],
  ['Define the format','تعریف قالب','Definir el formato','Format festlegen','حدّد الصيغة','定义格式','指定格式'],
  ['Next example','نمونهٔ بعدی','Siguiente ejemplo','Nächstes Beispiel','المثال التالي','下一个示例','下一個範例'],
  ['Meet the AI roles.','با نقش‌های دستیار آشنا شوید.','Conoce los roles de la IA.','Die Rollen der KI kennenlernen.','تعرّف إلى أدوار المساعد.','认识 AI 的不同角色。','認識 AI 的不同角色。'],
  ['How it works','نحوهٔ کار','Cómo funciona','So funktioniert es','كيف يعمل','工作方式','運作方式'],
  ['Play example','اجرای نمونه','Reproducir el ejemplo','Beispiel abspielen','شغّل المثال','演示示例','播放範例'],
  ['Read the conversation','خواندن گفتگو','Leer la conversación','Gespräch lesen','اقرأ المحادثة','阅读对话','閱讀對話'],
  ['What should the assistant do next?','دستیار در قدم بعد چه کند؟','¿Qué debería hacer ahora el asistente?','Was soll der Assistent als Nächstes tun?','ماذا ينبغي للمساعد أن يفعل الآن؟','助手接下来应该怎么做？','助理接下來該怎麼做？'],
  ['Policy match','پاسخ مستند','Respuesta respaldada','Antwort aus der Richtlinie','جواب تدعمه السياسة','符合政策','符合規則'],
  ['Missing detail','اطلاعات ناقص','Falta un dato','Fehlende Angabe','معلومة ناقصة','缺少信息','缺少資訊'],
  ['Needs review','نیازمند بازبینی','Necesita revisión','Prüfung nötig','بحاجة إلى مراجعة','需要审核','需要審查'],
  ['Set the rules before the first reply.','پیش از اولین پاسخ قواعد را تعیین کنید.','Define las reglas antes de la primera respuesta.','Regeln vor der ersten Antwort festlegen.','حدّد القواعد قبل الردّ الأول.','在第一次回复前设好规则。','第一次回覆前先訂好規則。'],
  ['One return request, from chat to review.','یک درخواست مرجوعی از گفتگو تا بازبینی.','Una devolución, desde el chat hasta la revisión.','Eine Rückgabeanfrage vom Chat bis zur Prüfung.','طلب إرجاع من المحادثة إلى المراجعة.','从聊天到人工审核的一次退货请求。','從對話到人工審查的一筆退貨申請。'],
  ['Continue as the reviewer','ادامه با نقش بازبین','Continuar como revisor','Als Prüfende fortfahren','تابع بدور المراجع','以审核者身份继续','以審查者身分繼續'],
  ['How much responsibility should it have?','چه اندازه مسئولیت داشته باشد؟','¿Qué responsabilidad debe asumir?','Wie viel Verantwortung soll der Assistent übernehmen?','ما مقدار المسؤولية المناسبة؟','应给助手多大权限？','應該給助理多大權限？'],
  ['What a workflow connects','چیزهایی که گردش‌کار به هم وصل می‌کند','Qué conecta un flujo de trabajo','Was ein Workflow verbindet','ما الذي يربطه سير العمل','工作流连接了什么','工作流程串接了什麼'],
  ['What actually happens in an automation?','در اتوماسیون چه اتفاقی می‌افتد؟','¿Qué ocurre en una automatización?','Was passiert in einer Automatisierung?','ماذا يحدث في الأتمتة فعلياً؟','自动化过程中发生了什么？','自動化流程怎麼運作？'],
  ['Where automation saves real work','جایی که اتوماسیون کار را سبک می‌کند','Dónde ahorra trabajo la automatización','Wo Automatisierung wirklich Arbeit spart','أين توفّر الأتمتة جهداً فعلياً','自动化在哪里减少实际工作','自動化在哪些地方能省下工夫'],
  ['Try one return request','یک درخواست مرجوعی را امتحان کنید','Prueba una solicitud de devolución','Eine Rückgabeanfrage ausprobieren','جرّب طلب إرجاع','试走一次退货申请','實際試跑一筆退貨申請'],
  ['Open a return case.','یک پروندهٔ مرجوعی باز کنید.','Abre un caso de devolución.','Einen Rückgabefall öffnen.','افتح حالة إرجاع.','打开退货案例。','開啟退貨案例。'],
  ['Match the item to an order.','کالا را به یک سفارش مرتبط کنید.','Asocia el artículo con un pedido.','Den Artikel einer Bestellung zuordnen.','طابق المنتج مع الطلب.','将商品与订单匹配。','將商品對應到訂單。'],
  ['Give the decision to a teammate.','تصمیم را به یکی از اعضای تیم بسپارید.','Delega la decisión a un compañero.','Die Entscheidung an das Team übergeben.','أحِل القرار إلى أحد الزملاء.','把决定交给团队成员。','將決定交由同事處理。'],
  ['Close the loop with the customer.','نتیجه را به مشتری اطلاع دهید.','Comunica el resultado al cliente.','Den Kunden über das Ergebnis informieren.','أبلغ العميل بالنتيجة.','把结果反馈给客户。','把結果通知客戶。'],
  ['Normal case','حالت عادی','Caso normal','Normalfall','الحالة المعتادة','正常情况','正常情況'],
  ['Repeated request','درخواست تکراری','Solicitud repetida','Wiederholte Anfrage','طلب متكرّر','重复请求','重複請求'],
  ['Unresolved failure','خطای حل‌نشده','Fallo sin resolver','Ungelöster Fehler','خلل لم يُحلّ','未处理的错误','尚未解決的錯誤'],
  ['Reconnect','اتصال دوباره','Reconectar','Erneut verbinden','أعِد الاتصال','重新连接','重新連線'],
  ['Play booking demo','پخش دموی رزرو','Reproducir demostración de reserva','Buchungsdemo abspielen','شغّل نموذج الحجز','播放预约演示','播放預約示範'],
  ['Show on phone','نمایش در گوشی','Ver en el móvil','Auf dem Smartphone anzeigen','اعرض على الهاتف','在手机上显示','在手機上顯示'],
  ['Where do people need your app?','کاربران کجا به اپ نیاز دارند؟','¿Dónde necesitan tu aplicación?','Wo wird Ihre App gebraucht?','أين يحتاج الناس إلى تطبيقك؟','用户需要在哪里使用你的应用？','使用者在哪些地方需要你的 App？'],
  ['Three ways to build a mobile app','سه راه برای ساخت اپ موبایل','Tres formas de desarrollar una aplicación móvil','Drei Wege zur mobilen App','ثلاث طرق لبناء تطبيق للهاتف','开发移动应用的三种方式','開發 App 的三種方式'],
  ['Focus','فوکوس','Foco','Fokus','التركيز','焦点','焦點'],
  ['Motion in practice','موشن در عمل','Movimiento en la práctica','Bewegung in der Praxis','الحركة في التطبيق','实际界面中的动效','實際介面的動效'],
  ['Why good motion feels clear','چرا موشن خوب واضح است؟','Por qué se entiende un buen movimiento','Warum gute Bewegung Orientierung gibt','لماذا توضح الحركة الجيدة ما يحدث؟','为什么好的动效一看就懂','為什麼好的動效一看就懂'],
  ['Turn on the motion','موشن را روشن کنید','Activar movimiento','Bewegung einschalten','شغّل الحركة','开启动效','開啟動效'],
  ['Motion preview','پیش‌نمایش موشن','Vista previa del movimiento','Bewegungsvorschau','معاينة الحركة','动效预览','動效預覽'],
  ['Try the motion playground','موشن را امتحان کنید','Prueba el laboratorio de movimiento','Bewegung ausprobieren','جرّب الحركة','试用动效交互','試用動效互動'],
  ['Change the billing period. Then change it back.','دورهٔ پرداخت را عوض کنید و دوباره برگردانید.','Cambia el periodo de facturación y vuelve al anterior.','Den Abrechnungszeitraum wechseln und zurückwechseln.','غيّر فترة الفوترة ثم ارجع إلى السابقة.','切换扣费周期，再切换回来。','切換付費週期，再切換回來。'],
  ['What is going wrong?','چه مشکلی پیش آمده؟','¿Qué está fallando?','Was läuft schief?','ما الذي يتعطّل؟','哪里出了问题？','哪裡出了問題？'],
  ['Make the repair repeatable.','رفع خطا را قابل تکرار کنید.','Haz que la reparación se pueda verificar.','Die Reparatur nachvollziehbar machen.','اجعل الإصلاح قابلاً للتحقّق.','让修复可以重复验证。','讓修正能反覆驗證。'],
  ['Can the team release the fix?','تیم می‌تواند اصلاح را منتشر کند؟','¿Puede el equipo publicar la corrección?','Kann das Team die Korrektur veröffentlichen?','هل يمكن للفريق نشر الإصلاح؟','团队能否上线修复？','團隊可以上線修正嗎？'],
  ['What to share when you request a fix.','برای درخواست رفع خطا چه بفرستید.','Qué compartir al pedir una corrección.','Was Sie bei einer Reparaturanfrage angeben können.','ما الذي ترسله عند طلب إصلاح؟','报修时该提供哪些信息。','回報問題時該提供哪些資料。'],
  ['Tools & Stacks','ابزارها و فناوری‌ها','Herramientas y tecnologías','Werkzeuge und Technologien','الأدوات والتقنيات','工具与技术栈','工具與技術'],
  ['Run a launch check.','آمادگی انتشار را بررسی کنید.','Comprueba si está listo para publicar.','Den Start prüfen.','نفّذ فحص الإطلاق.','做一次上线检查。','做一次上線檢查。'],
  ['Open the playground','دیدن نمونه‌های رابط','Explorar los ejemplos','Beispiele erkunden','افتح مساحة الأمثلة','打开界面演示','開啟介面示範'],
  ['Illustrative prototype','نمونهٔ پروتوتایپ','Prototipo ilustrativo','Beispielprototyp','نموذج أولي توضيحي','原型示例','原型範例'],
  ['Small decisions,','تصمیم‌های کوچک،','Pequeñas decisiones,','Kleine Entscheidungen,','قرارات صغيرة،','小小的设计选择，','小小的設計選擇，'],
  ['clearer interfaces.','رابط‌های روشن‌تر.','interfaces más claras.','klarere Oberflächen.','واجهات أوضح.','让界面更清楚。','讓介面更清楚。'],
  ['Close full-size view','بستن نمای بزرگ','Cerrar vista a tamaño completo','Vollansicht schließen','إغلاق العرض بالحجم الكامل','关闭大图','關閉原尺寸畫面'],
  ['Open original image','باز کردن تصویر اصلی','Abrir la imagen original','Originalbild öffnen','افتح الصورة الأصلية','打开原图','開啟原始圖片'],
];

const navNames = [
  ['Skip to content', 'رفتن به محتوای اصلی', 'skip'],
  ['View the service', 'دیدن جزئیات سرویس', 'service'],
  ['Read the guide', 'خواندن راهنما', 'readGuide'],
  ['Back', 'بازگشت', 'back'],
  ['Guide', 'راهنما', 'guide'],
  ['Journal', 'مجله', 'journal'],
];

const finalGuideHeadings = [
  ['Evidence to gather before making a change','شواهد لازم پیش از تغییر','Qué comprobar antes de hacer un cambio','Belege vor einer Änderung sammeln','أدلّة تُجمع قبل إجراء أي تغيير','修改前需要收集的证据','變更前要收集的證據'],
  ['Start with what you can observe.','با آنچه می‌بینید شروع کنید.','Empieza por lo que puedes observar.','Mit dem Beobachtbaren beginnen.','ابدأ بما يمكنك ملاحظته.','先从能观察到的现象开始。','先從看得到的現象開始。'],
  ['A form said “sent.” The request wasn’t there.','فرم نوشت «ارسال شد» اما درخواست نرسید.','El formulario dijo «enviado». La solicitud no llegó.','Das Formular meldete „gesendet“. Die Anfrage kam nicht an.','قال النموذج «تمّ الإرسال». لكن الطلب لم يصل.','表单显示“已发送”，请求却没有收到。','表單顯示「已寄出」，卻沒有收到申請。'],
  ['Design for the usual case and the failures.','حالت عادی و خطاها را طراحی کنید.','Diseña tanto para el caso normal como para los fallos.','Für den Normalfall und Fehler planen.','صمّم للحالة المعتادة ولحالات العطل.','同时为正常流程和失败情况做设计。','為一般流程及失敗情況做好設計。'],
  ['Inspect one return from start to finish.','یک مرجوعی را از آغاز تا پایان بررسی کنید.','Examina una devolución de principio a fin.','Eine Rückgabe vom Beginn bis zum Ende prüfen.','افحص طلب إرجاع من بدايته إلى نهايته.','逐步检查一次完整的退货流程。','逐步檢查一筆退貨從開始到結案的流程。'],
  ['Make each handoff predictable.','هر تحویل کار را قابل پیش‌بینی کنید.','Haz predecible cada traspaso.','Übergaben berechenbar machen.','اجعل كل تسليم واضحاً ومتوقّعاً.','为每个交接步骤设定清楚的规则。','替每個交接步驟訂好清楚的規則。'],
  ['Is this handoff ready to automate?','این تحویل کار برای خودکارسازی آماده است؟','¿Este traspaso se puede automatizar ya?','Ist diese Übergabe bereit für die Automatisierung?','هل هذا التسليم جاهز للأتمتة؟','这个交接环节适合自动化了吗？','這個交接環節可以開始自動化了嗎？'],
  ['Which handoff should you automate first?','اول کدام تحویل کار را خودکار کنید؟','¿Qué traspaso conviene automatizar primero?','Welche Übergabe sollten Sie zuerst automatisieren?','بأيّ تسليم تبدأ الأتمتة؟','应该先自动化哪个交接步骤？','應該先自動化哪一個交接步驟？'],
  ['Bring one real handoff.','یک تحویل کار واقعی بیاورید.','Trae un ejemplo real de traspaso.','Eine konkrete Übergabe als Beispiel mitbringen.','أحضر مثالاً حقيقياً على تسليم مهمة.','带来一个真实的交接实例。','帶一個實際的工作交接案例。'],
  ['What makes an app worth opening?','چه چیزی ارزش بازکردن اپ را دارد؟','¿Qué hace que valga la pena abrir una app?','Warum lohnt es sich, die App zu öffnen?','ما الذي يجعل التطبيق جديراً بالفتح؟','什么样的应用值得打开？','什麼樣的 App 值得打開？'],
  ['Make the first booking testable.','اولین رزرو را قابل تست کنید.','Haz comprobable la primera reserva.','Die erste Buchung testbar machen.','اجعل الحجز الأول قابلاً للاختبار.','让首次预约流程可测试。','讓第一次預約流程可以測試。'],
  ['Keep the booking through a dropped connection.','رزرو را هنگام قطع اتصال حفظ کنید.','Conserva la reserva si se pierde la conexión.','Die Buchung bei einer unterbrochenen Verbindung erhalten.','احتفظ بالحجز إذا انقطع الاتصال.','断网时也要保留预约。','網路中斷時也能保留預約。'],
  ['Test the app on the phones people use.','اپ را روی گوشی‌های واقعی کاربران تست کنید.','Prueba la app en los teléfonos que utiliza tu público.','Die App auf den Geräten der Zielgruppe testen.','اختبر التطبيق على الهواتف التي يستخدمها جمهورك.','在用户实际使用的手机上测试应用。','在使用者實際使用的手機上測試 App。'],
  ['What to check before you publish','پیش از انتشار چه بررسی کنیم؟','Qué comprobar antes de publicar','Was vor der Veröffentlichung zu prüfen ist','ما الذي تتحقّق منه قبل النشر؟','发布前要检查什么','上架前要檢查什麼'],
  ['Follow a booking through a dropped connection','مسیر رزرو در زمان قطع اتصال','Sigue una reserva cuando se pierde la conexión','Eine Buchung bei Verbindungsabbruch verfolgen','تتبّع عملية الحجز عند انقطاع الاتصال','看看断网后预约如何继续','看看斷線後如何完成預約'],
  ['What to bring to the first conversation','برای اولین گفتگو چه بیاوریم؟','Qué preparar para la primera conversación','Was Sie für das erste Gespräch vorbereiten können','ما الذي تحضّره للمحادثة الأولى؟','第一次沟通需要准备什么','第一次討論要準備什麼'],
  ['A clear view changes the next action.','نمای روشن قدم بعد را تغییر می‌دهد.','Una vista clara cambia la siguiente acción.','Eine klare Ansicht beeinflusst den nächsten Schritt.','العرض الواضح يغيّر الإجراء التالي.','清晰的视图帮助决定下一步。','清楚的畫面有助於決定下一步。'],
  ['Bring the next action into the workflow.','قدم بعد را وارد گردش‌کار کنید.','Incorpora la siguiente acción al flujo de trabajo.','Die nächste Aktion in den Ablauf einbinden.','أدخل الإجراء التالي في سير العمل.','把下一步处理直接放进工作流。','把下一步直接放進工作流程。'],
  ['From a shift opening to a resolved case.','از آغاز شیفت تا رسیدگی به پرونده.','Desde el inicio del turno hasta resolver un caso.','Vom Schichtbeginn bis zum gelösten Fall.','من بداية المناوبة إلى إغلاق الحالة.','从上班交接到处理完成。','從交班到案件結案。'],
  ['Which change earns a transition?','کدام تغییر به حرکت نیاز دارد؟','¿Qué cambio merece una transición?','Welche Änderung braucht einen Übergang?','أيّ تغيير يستحقّ انتقالاً؟','哪些变化值得用过渡动画？','哪些變化值得加上轉場？'],
  ['How much motion work do you need?','چه مقدار موشن لازم دارید؟','¿Cuánto trabajo de movimiento necesitas?','Wie viel Motion Design wird benötigt?','كم تحتاج من تصميم الحركة؟','需要设计多少动效？','需要設計多少動效？'],
  ['What to put in the motion brief','چه چیزهایی در شرح موشن بیاوریم؟','Qué incluir en el encargo de movimiento','Was ins Motion-Briefing gehört','ماذا تضع في موجز الحركة؟','动效需求说明应该包括哪些内容','動效需求說明該包含哪些內容'],
  ['Try the booking flow.','مسیر رزرو را امتحان کنید.','Prueba el proceso de reserva.','Den Buchungsablauf ausprobieren.','جرّب مسار الحجز.','体验预约流程。','試試預約流程。'],
  ['What did the prototype reveal?','پروتوتایپ کجا به اصلاح نیاز دارد؟','¿Qué reveló el prototipo?','Was zeigte der Prototyp?','ماذا كشف النموذج الأولي؟','原型测试发现了什么？','原型測試發現了什麼？'],
  ['What makes a prototype useful?','چه چیزی پروتوتایپ را مفید می‌کند؟','¿Qué hace útil a un prototipo?','Was macht einen Prototyp nützlich?','ما الذي يجعل النموذج الأولي مفيداً؟','什么样的原型才有用？','什麼樣的原型才實用？'],
  ['How much design do you need?','چقدر طراحی لازم دارید؟','¿Qué alcance de diseño necesitas?','Wie viel Design ist nötig?','ما نطاق التصميم الذي تحتاجه؟','需要多大范围的设计？','需要多大範圍的設計？'],
  ['Plan the handoff.','برای تحویل آماده شوید.','Prepara la entrega.','Die Übergabe vorbereiten.','خطّط للتسليم.','为设计交付做准备。','準備好設計交接。'],
];

const journalLead = [
  'Field notes on AI systems, automation and digital design by Yasin Sarveghad.',
  'Practical ways to design better interfaces, connect tools and decide where AI can help.',
  'Browse the full journal archive on AI assistants, workflow automation and digital product design.',
];
const journalSections = [
  ['all-posts', 'All posts', journalLead[2], originalPosts[0].image],
  ['topics/ai-systems', 'AI systems', 'Notes on designing AI assistants around a defined job, reliable source material and clear points for human review.', originalPosts[0].image],
  ['topics/automation', 'Automation', 'Practical notes on connecting tools, mapping handoffs and building workflow automations that recover when something goes wrong.', originalPosts[1].image],
  ['topics/interface-design', 'Interface design', 'Notes on website and product interface design, from choosing the next action to checking how people complete it.', originalPosts[2].image],
];

export function journalSectionPages(region, copy) {
  const strings = new Map(sharedEditorialCopy({region, copy, path: 'journal'}));
  return journalSections.map(([suffix, title, description, image]) => {
    const path = 'journal/' + suffix;
    const heading = strings.get(title) ?? title;
    return [path, {title: heading, seoTitle: heading + ' · ' + copy.ui.journal,
      description: suffix === 'all-posts' ? archiveDescription(region) : strings.get(description) ?? description,
      cover: '/journal/assets/' + image + '.webp', legacyPath: '/' + path + '/'}];
  });
}

const guideSwitchLabel = {
  en: [name => 'Show the guide on ' + name, name => 'Read the guide on ' + name],
  fa: [name => 'نمایش راهنمای ' + name, name => 'خواندن راهنمای ' + name],
  es: [name => 'Mostrar la guía sobre ' + name, name => 'Leer la guía sobre ' + name],
  de: [name => 'Leitfaden anzeigen: ' + name, name => 'Leitfaden lesen: ' + name],
  ar: [name => 'عرض الدليل: ' + name, name => 'قراءة الدليل: ' + name],
  'zh-cn': [name => '显示指南：' + name, name => '阅读指南：' + name],
  'zh-tw': [name => '顯示指南：' + name, name => '閱讀指南：' + name],
};

const workOutcomeTitles = {
  ys: ['YS Hub','مرکز کنترل'],
  automation: ['Workflow','گردش‌کار'],
  ai: ['Review','بازبینی'],
  web: ['Web UI','رابط وب'],
  strategy: ['Scope','محدودهٔ پروژه'],
  integrations: ['API','قرارداد داده'],
};

function parallelText(a, b, action) {
  if (typeof a === 'string' && typeof b === 'string') action(a, b);
  else if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const key of Object.keys(a)) {
      if (Object.hasOwn(b, key)) parallelText(a[key], b[key], action);
    }
  }
}

function guideCopy(id, region, copy, add, sourcePair, translated) {
  const guide = originalGuides[id];
  const language = region.language;
  const en = guide.en;
  const fa = guide.fa;
  const target = copy.services[id].guide;
  // Fallback languages already have original in-depth editorial copy.
  // Honor exact source structure and vocabulary wherever those records exist.
  if (language === 'en' || language === 'fa') {
    parallelText(en, fa, (english, persian) => sourcePair(english, persian, language === 'fa' ? persian : english));
  } else {
    sourcePair(en.title, fa.title, target.title);
    if (id === 'software') sourcePair('Custom software for the way your team works.', 'نرم‌افزار اختصاصی برای شیوهٔ کار تیم‌تان.', target.title);
    if (id === 'mobile-apps') add('What to plan before building a mobile app', target.title);
    if (id === 'motion') sourcePair(en.hero.join(' '), fa.hero.join(' '), heroLines.motion.map(translated).join(' '));
    sourcePair(en.lead, fa.lead, target.description);
    en.hero?.forEach((line, index) => sourcePair(line, fa.hero[index], translated(heroLines[id][index])));
    if (id === 'websites') {
      for (const line of heroLines.websites) sourcePair(line[0], line[1], translated(line));
    }
    sourcePair(en.secondary, fa.secondary, copy.ui.service);
  }

  const readingDate = iso => new Intl.DateTimeFormat(iso, {dateStyle:'long',calendar:'gregory',timeZone:'UTC'});
  const modified = new Set(['motion', 'automation', 'technical-support']).has(id) ? '2026-12-04' : '2026-12-02';
  const date = new Date(modified);
  sourcePair(readingDate('en-US').format(date), readingDate('fa-IR').format(date), readingDate(region.code).format(date));

  originalCatalog.forEach(([service, labelEn, labelFa], index) => {
    const name = copy.services[service].name;
    const editorial = copy.services[service].guide;
    const related = relatedGuideContent[service];
    sourcePair(labelEn, labelFa, name);
    guideSwitchLabel[language].forEach((label, i) =>
      sourcePair(guideSwitchLabel.en[i](labelEn), guideSwitchLabel.fa[i](labelFa), label(name)));
    if (language === 'en' || language === 'fa') {
      parallelText(related.en, related.fa, (english, persian) => sourcePair(english, persian, language === 'fa' ? persian : english));
    } else {
      sourcePair(related.en.title, related.fa.title, name);
      sourcePair(related.en.detail, related.fa.detail, editorial.description);
    }
    const display = guideDisplays[index];
    sourcePair(related.en.display, related.fa.display, translated(display));
  });

  const catalogue = catalogueCopy[language];
  sourcePair('Related products', 'محصولات مرتبط', catalogue.relatedProducts);
  sourcePair('View template', 'دیدن قالب', copy.store.showcase);
  sourcePair('View product', 'دیدن محصول', copy.store.showcase);
}

const caseUi = [
  ['The challenge','چالش','El reto','Die Herausforderung','التحدي','项目挑战','專案挑戰'],
  ['The approach','رویکرد','El enfoque','Der Ansatz','النهج','项目方法','專案方法'],
  ['Verified delivery','خروجی و شواهد','Entrega verificada','Verifizierte Umsetzung','التسليم الموثق','已核实的交付','已核實的交付'],
  ['Illustrative product views and system flows.','نماهای نمونه محصول و مسیرهای سیستم.','Vistas ilustrativas del producto y flujos del sistema.','Illustrative Produktansichten und Systemabläufe.','تصورات توضيحية للمنتج ومسارات النظام.','产品与系统流程的示意视图。','產品與系統流程的示意視圖。'],
  ['Narrative illustrations use synthetic or public project material and do not show confidential business records.','تصاویر روایی از داده‌های نمونه یا دارایی‌های عمومی پروژه استفاده می‌کنند و شامل داده‌های محرمانه نیستند.','Las ilustraciones utilizan datos sintéticos o recursos públicos del proyecto y no muestran registros confidenciales.','Die Illustrationen verwenden synthetisches oder öffentliches Projektmaterial und zeigen keine vertraulichen Geschäftsdaten.','تستخدم الرسوم مواد نموذجية أو عامة من المشروع ولا تعرض سجلات أعمال سرية.','插图采用模拟数据或公共项目素材，不展示保密业务记录。','插圖採用模擬資料或公開專案素材，不展示機密業務紀錄。'],
  ['Project capabilities','قابلیت‌های پروژه','Capacidades del proyecto','Projektfunktionen','إمكانات المشروع','项目功能','專案功能'],
  ['Build something with a clear purpose.','با هدف روشن چیزی بسازیم.','Construyamos con un propósito claro.','Lassen Sie uns etwas mit klarem Ziel bauen.','لنبنِ شيئاً بهدف واضح.','一起打造有明确目标的产品。','一起打造有明確目標的產品。'],
  ['Tell me about your project and the outcome you want to achieve.','درباره پروژه و نتیجه‌ای که می‌خواهید به آن برسید با من صحبت کنید.','Cuéntame sobre tu proyecto y el resultado que buscas.','Erzählen Sie mir von Ihrem Projekt und dem gewünschten Ergebnis.','أخبرني عن مشروعك والنتيجة التي تريد تحقيقها.','告诉我你的项目及希望实现的结果。','告訴我你的專案及希望實現的結果。'],
];
function workCopy(slug, copy, region, sourcePair, translated) {
  const language=region.language;
  for(const project of projects){
    const target=project[language]??project.en;
    for(const key of ['title','caption','intro']) sourcePair(project.en[key],project.fa[key],target[key]);
    sourcePair(project.en.alts[0],project.fa.alts[0],target.alts[0]);
    if(project.slug!==slug) continue;
    const visit=(en,fa,local)=>{
      if(typeof en==='string' && typeof fa==='string' && typeof local==='string') sourcePair(en,fa,local);
      else if(en&&fa&&local&&typeof en==='object') for(const key of Object.keys(en)) if(Object.hasOwn(fa,key)&&Object.hasOwn(local,key))visit(en[key],fa[key],local[key]);
    };
    visit(project.en,project.fa,target);
    const open=workNotes[2];
    for(let i=0;i<project.en.views.length;i++) sourcePair(open[0]+project.en.views[i],open[1]+project.fa.views[i],translated(open)+target.views[i]);
  }
}

function journalCopy(region, copy, add) {
  for (const phrase of journalLead) add(phrase, copy.journal.lead);
  add('← Journal', (region.dir === 'rtl' ? '→ ' : '← ') + copy.ui.journal);
  add('Latest notes. Ideas in practice.', copy.journal.title);
  originalPosts.forEach((post, idx) => {
    const [title, lead, paragraphs] = copy.journal.entries[idx];
    const localName = [copy.services['ai-systems'].name, copy.services.automation.name, copy.services['interface-design'].name][idx];
    add(post.category, localName);
    add(post.title, title);
    add(post.summary, lead);
    add(post.alt, journalCover(post.slug,region.language)?.alt);
    post.sections.forEach(([, body], index) => add(body, paragraphs[index]));
  });
}

// Exact original text to replacement text. The overlay owns whitespace and HTML
// entity normalization and applies these only to source-document content.
export function sharedEditorialCopy({region, copy, path}) {
  const [section, slug] = path.split('/');
  if (!['guides', 'work', 'journal'].includes(section)) return [];
  const index = languageOrder.indexOf(region.language);
  const words = new Map();
  const translated = line => line[index];
  const add = (source, target) => {
    if (typeof source !== 'string' || !source.trim() || typeof target !== 'string') return;
    words.set(source, target);
  };
  const sourcePair = (en, fa, text) => {
    add(en, text);
    add(fa, text);
  };
  const apply = rows => rows.forEach(row => sourcePair(row[0], row[1], translated(row)));
  apply(phrasebook);
  apply(componentLabels);
  navNames.forEach(([en, fa, field]) => sourcePair(en, fa, copy.ui[field]));
  if (section === 'guides') {
    apply(guideLabels);
    apply(finalGuideHeadings);
    const id = guideBySlug.get(slug);
    if (id) guideCopy(id, region, copy, add, sourcePair, translated);
  } else if (section === 'work') {
    apply(workNotes);
    apply(workMetadata);
    apply(caseUi);
    workCopy(slug, copy, region, sourcePair, translated);
    workIndexCopy({region, path}).forEach(([source, target]) => add(source, target));
    if (slug) {
      apply(editorialCaptions);

    }
  } else {
    apply(journalHeadings);
    journalCopy(region, copy, add);
    apply(editorialCaptions.slice(0, 4));
  }
  return [...words].filter(([source, target]) => source !== target);
}
