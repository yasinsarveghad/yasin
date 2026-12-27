import en from './content/en.mjs';
import {projects} from '../work/projects.mjs';

// ES, DE, AR, simplified Chinese, Traditional Chinese, FA.
const languages = ['es', 'de', 'ar', 'zh-cn', 'zh-tw', 'fa'];
const rows = block => block.trim().split('\n').map(line => line.split('¦'));

const contact = rows(`
Project¦Proyecto¦Projekt¦المشروع¦项目¦專案¦پروژه
What would you¦¿Qué te gustaría¦Was möchten Sie¦ما الذي تريد¦你想¦你想¦چه چیزی را
like to improve?¦mejorar?¦verbessern?¦تحسينه؟¦改善什么？¦改善什麼？¦می‌خواهید بهتر کنید؟
What would you like to improve?¦¿Qué te gustaría mejorar?¦Was möchten Sie verbessern?¦ما الذي تريد تحسينه؟¦你希望改善什么？¦你想改善什麼？¦چه چیزی را می‌خواهید بهتر کنید؟
Share what you want to build or where the work gets stuck. One example is enough to get started.¦Cuéntame qué quieres crear o en qué punto se atasca el trabajo. Basta con un ejemplo para empezar.¦Beschreiben Sie, was Sie entwickeln möchten oder wo der Ablauf stockt. Ein Beispiel reicht für den Einstieg.¦أخبرني بما تريد بناءه أو أين يتعطّل العمل. يكفي مثال واحد لنبدأ.¦说说你想做什么，或工作卡在了哪里。一个例子就足够开始。¦說說你想做什麼，或工作卡在哪裡。一個例子就足夠開始。¦بگویید چه چیزی می‌خواهید بسازید یا کار کجا گیر می‌کند. برای شروع یک مثال کافی است.
Design & development¦Diseño y desarrollo¦Design und Entwicklung¦التصميم والتطوير¦设计与开发¦設計與開發¦طراحی و توسعه
Your name¦Tu nombre¦Ihr Name¦اسمك¦你的姓名¦你的姓名¦نام شما
Message¦Mensaje¦Nachricht¦الرسالة¦留言¦留言¦پیام
Send a message.¦Envía un mensaje.¦Schreiben Sie mir.¦أرسل رسالة.¦发一条消息¦傳送訊息¦پیام بفرستید.
Write your message…¦Escribe tu mensaje…¦Schreiben Sie Ihre Nachricht …¦اكتب رسالتك…¦写下你的留言…¦寫下你的留言…¦پیامتان را بنویسید…
Quick contact¦Contacto rápido¦Kurze Nachricht¦تواصل سريع¦快速联系¦快速聯絡¦تماس سریع
Project consultation¦Consulta de proyecto¦Projektberatung¦استشارة حول مشروع¦项目咨询¦專案諮詢¦مشاورهٔ پروژه
Contact options¦Opciones de contacto¦Kontaktoptionen¦خيارات التواصل¦联系方式¦聯絡方式¦گزینه‌های ارتباط
Direct collaboration¦Colaboración directa¦Direkte Zusammenarbeit¦تعاون مباشر¦直接合作¦直接合作¦همکاری مستقیم
Prepare message¦Preparar mensaje¦Nachricht vorbereiten¦تجهيز الرسالة¦准备消息草稿¦準備訊息草稿¦آماده‌سازی پیام
Prepare project brief¦Preparar el resumen del proyecto¦Projektbeschreibung vorbereiten¦تجهيز ملخّص المشروع¦准备项目说明¦準備專案說明¦آماده‌سازی شرح پروژه
Review the draft, then send it from your email app.¦Revisa el borrador y envíalo desde tu aplicación de correo.¦Prüfen Sie den Entwurf und senden Sie ihn aus Ihrem E-Mail-Programm.¦راجع المسوّدة ثم أرسلها من تطبيق البريد الإلكتروني.¦检查草稿，再从邮件应用发送。¦檢查草稿，再從電子郵件應用程式寄出。¦پیش‌نویس را بازبینی کنید و بعد از برنامهٔ ایمیل خود بفرستید.
Send the draft from your email app.¦Envía el borrador desde tu aplicación de correo.¦Senden Sie den Entwurf aus Ihrem E-Mail-Programm.¦أرسل المسوّدة من تطبيق البريد الإلكتروني.¦请从邮件应用发送草稿。¦請從電子郵件應用程式寄出草稿。¦پیش‌نویس را از برنامهٔ ایمیل خود ارسال کنید.
Open email app¦Abrir aplicación de correo¦E-Mail-Programm öffnen¦فتح تطبيق البريد الإلكتروني¦打开邮件应用¦開啟電子郵件應用程式¦باز کردن برنامهٔ ایمیل
Message ready.¦El mensaje está listo.¦Die Nachricht ist vorbereitet.¦الرسالة جاهزة.¦消息草稿已准备好¦訊息草稿已準備好¦پیام آماده است.
Project brief ready.¦El resumen está listo.¦Die Projektbeschreibung ist vorbereitet.¦ملخّص المشروع جاهز.¦项目说明已准备好¦專案說明已準備好¦شرح پروژه آماده است.
Copy draft¦Copiar borrador¦Entwurf kopieren¦نسخ المسوّدة¦复制草稿¦複製草稿¦کپی پیش‌نویس
Draft copied.¦Borrador copiado.¦Entwurf kopiert.¦تم نسخ المسوّدة.¦草稿已复制¦草稿已複製¦پیش‌نویس کپی شد.
Could not copy. Open the email draft to continue.¦No se pudo copiar. Abre el borrador de correo para continuar.¦Der Entwurf konnte nicht kopiert werden. Öffnen Sie ihn in Ihrem E-Mail-Programm.¦تعذّر النسخ. افتح مسوّدة البريد للمتابعة.¦未能复制。请打开邮件草稿继续。¦無法複製。請開啟電子郵件草稿繼續。¦کپی نشد. برای ادامه پیش‌نویس را در برنامهٔ ایمیل باز کنید.
Portfolio enquiry¦Consulta de contacto¦Kontaktanfrage¦استفسار من معرض الأعمال¦作品集咨询¦作品集詢問¦درخواست ارتباط با یاسین سروقد
Request¦Solicitud¦Anfrage¦الطلب¦需求¦需求¦درخواست
Tell me about the project.¦Cuéntame sobre el proyecto.¦Erzählen Sie mir von Ihrem Projekt.¦حدّثني عن المشروع.¦说说你的项目¦說說你的專案¦از پروژه‌تان بگویید.
Help me choose a service¦Ayúdame a elegir un servicio¦Ich brauche Hilfe bei der Auswahl¦ساعدني في اختيار خدمة¦帮我选择服务¦協助我選擇服務¦برای انتخاب خدمت کمک می‌خواهم
Project overview¦Descripción del proyecto¦Projektüberblick¦نبذة عن المشروع¦项目概况¦專案概況¦معرفی پروژه
What would you like to build?¦¿Qué te gustaría crear?¦Was möchten Sie entwickeln?¦ما الذي تريد بناءه؟¦你想做什么？¦你想做什麼？¦دوست دارید چه چیزی بسازید؟
Goals¦Objetivos¦Ziele¦الأهداف¦目标¦目標¦هدف‌ها
Define the goals.¦Define los objetivos.¦Legen Sie die Ziele fest.¦حدّد الأهداف.¦明确目标¦明確定義目標¦هدف‌ها را مشخص کنید.
Current situation¦Situación actual¦Ausgangslage¦الوضع الحالي¦当前情况¦目前狀況¦وضعیت فعلی
What happens today?¦¿Cómo funciona hoy?¦Wie läuft es heute ab?¦كيف يسير العمل اليوم؟¦现在是怎么做的？¦現在是怎麼做的？¦الان کار چطور پیش می‌رود؟
Desired outcome¦Resultado esperado¦Gewünschtes Ergebnis¦النتيجة المطلوبة¦预期结果¦預期成果¦نتیجهٔ موردنظر
What should work better?¦¿Qué debería funcionar mejor?¦Was soll besser funktionieren?¦ما الذي ينبغي أن يعمل بشكل أفضل؟¦你想改善哪个环节？¦你想改善哪個環節？¦چه چیزی باید بهتر شود؟
Scope¦Alcance¦Umfang¦النطاق¦范围¦範圍¦محدوده
Set the project scope.¦Define el alcance del proyecto.¦Legen Sie den Projektumfang fest.¦حدّد نطاق المشروع.¦确定项目范围¦確認專案範圍¦محدودهٔ پروژه را مشخص کنید.
Company or project¦Empresa o proyecto¦Unternehmen oder Projekt¦اسم الشركة أو المشروع¦公司或项目名称¦公司或專案名稱¦نام شرکت یا پروژه
Your company or project¦Tu empresa o proyecto¦Ihr Unternehmen oder Projekt¦شركتك أو مشروعك¦你的公司或项目¦你的公司或專案¦شرکت یا پروژهٔ شما
Project stage¦Fase del proyecto¦Projektphase¦مرحلة المشروع¦项目阶段¦專案階段¦مرحلهٔ پروژه
Exploring an idea¦Estoy explorando una idea¦Eine Idee prüfen¦استكشاف فكرة¦正在探索想法¦正在探索構想¦در حال بررسی یک ایده
Improving an existing system¦Quiero mejorar un sistema existente¦Ein bestehendes System verbessern¦تحسين نظام قائم¦正在改进现有系统¦正在改善現有系統¦در حال بهبود یک سیستم فعلی
Ready to start¦Todo listo para empezar¦Bereit für den Start¦جاهز للبدء¦可以开始了¦已準備開始¦آمادهٔ شروع
Timeline¦Plazos¦Zeitrahmen¦الجدول الزمني¦时间安排¦時程¦زمان‌بندی
Flexible / let’s discuss¦Flexible, podemos hablarlo¦Flexibel, nach Absprache¦مرن، لنتحدث عنه¦灵活，可商议¦可彈性討論¦زمان انعطاف‌پذیر است
Within a month¦En menos de un mes¦Innerhalb eines Monats¦خلال شهر¦一个月内¦一個月內¦تا یک ماه آینده
In 1–3 months¦En 1–3 meses¦In 1–3 Monaten¦خلال شهر إلى ثلاثة أشهر¦1 至 3 个月内¦1 至 3 個月內¦۱ تا ۳ ماه آینده
Later¦Más adelante¦Später¦لاحقاً¦之后再说¦之後再說¦بعدتر
Budget¦Presupuesto¦Budget¦الميزانية¦预算¦預算¦بودجه
Not sure yet¦Aún no lo sé¦Noch offen¦لم أحدّد بعد¦尚未确定¦尚未確定¦هنوز مشخص نیست
Under $2,500¦Menos de 2.500 USD¦Unter 2.500 USD¦أقل من ٢٬٥٠٠ دولار أمريكي¦低于 2,500 美元¦低於 2,500 美元¦کمتر از ۲٬۵۰۰ دلار
$2,500–$5,000¦2.500–5.000 USD¦2.500–5.000 USD¦٢٬٥٠٠–٥٬٠٠٠ دولار أمريكي¦2,500 至 5,000 美元¦2,500 至 5,000 美元¦۲٬۵۰۰ تا ۵٬۰۰۰ دلار
$5,000–$10,000¦5.000–10.000 USD¦5.000–10.000 USD¦٥٬٠٠٠–١٠٬٠٠٠ دولار أمريكي¦5,000 至 10,000 美元¦5,000 至 10,000 美元¦۵٬۰۰۰ تا ۱۰٬۰۰۰ دلار
$10,000+¦10.000 USD o más¦10.000 USD oder mehr¦١٠٬٠٠٠ دولار أمريكي فأكثر¦10,000 美元及以上¦10,000 美元以上¦۱۰٬۰۰۰ دلار یا بیشتر
Reference link¦Enlace de referencia¦Referenzlink¦رابط مرجعي¦参考链接¦參考連結¦لینک مرجع
Review¦Revisión¦Überprüfung¦المراجعة¦核对¦確認¦بازبینی
Review and send.¦Revisa y envía.¦Prüfen und senden.¦راجع ثم أرسل.¦核对后发送¦確認後寄出¦بازبینی و ارسال
Update brief¦Actualizar resumen¦Projektbeschreibung aktualisieren¦تحديث الملخّص¦更新项目说明¦更新專案說明¦به‌روزرسانی شرح پروژه
Edit project¦Editar proyecto¦Projekt bearbeiten¦تعديل المشروع¦编辑项目¦編輯專案¦ویرایش پروژه
Edit goals¦Editar objetivos¦Ziele bearbeiten¦تعديل الأهداف¦编辑目标¦編輯目標¦ویرایش هدف‌ها
Edit scope¦Editar alcance¦Umfang bearbeiten¦تعديل النطاق¦编辑范围¦編輯範圍¦ویرایش محدوده
Choose a service to continue.¦Elige un servicio para continuar.¦Wählen Sie eine Leistung aus, um fortzufahren.¦اختر خدمة للمتابعة.¦请选择一项服务以继续。¦請選擇一項服務以繼續。¦برای ادامه یک خدمت انتخاب کنید.
Please complete this field.¦Completa este campo.¦Füllen Sie dieses Feld aus.¦يرجى إكمال هذا الحقل.¦请填写此项。¦請填寫此欄位。¦این فیلد را پر کنید.
Enter a valid email.¦Escribe un correo electrónico válido.¦Geben Sie eine gültige E-Mail-Adresse ein.¦أدخل عنوان بريد إلكتروني صالحاً.¦请输入有效的电子邮箱。¦請輸入有效的電子郵件地址。¦یک نشانی ایمیل معتبر وارد کنید.
Enter a valid reference link.¦Introduce un enlace válido.¦Geben Sie einen gültigen Link ein.¦أدخل رابطاً مرجعياً صالحاً.¦请输入有效的参考链接。¦請輸入有效的參考連結。¦یک لینک معتبر وارد کنید.
`);

const about = rows(`
Focus¦Especialidad¦Schwerpunkt¦التركيز¦专注方向¦專注方向¦تمرکز
Practice¦Áreas de trabajo¦Tätigkeitsfelder¦مجالات العمل¦业务领域¦工作領域¦حوزهٔ کاری
Approach¦Enfoque¦Arbeitsweise¦طريقة العمل¦工作方法¦工作方法¦روش کار
Experience¦Experiencia¦Erfahrung¦الخبرة¦经验¦經驗¦تجربه
AI & automation¦IA y automatización¦KI und Automatisierung¦الذكاء الاصطناعي والأتمتة¦AI 与自动化¦AI 與自動化¦هوش مصنوعی و اتوماسیون
Digital product development¦Desarrollo de productos digitales¦Digitale Produktentwicklung¦تطوير المنتجات الرقمية¦数字产品开发¦數位產品開發¦توسعهٔ محصول دیجیتال
Design around real work¦Diseño a partir del trabajo real¦Gestaltung aus dem Arbeitsalltag¦التصميم انطلاقاً من العمل الفعلي¦围绕实际工作设计¦以實際工作為基礎的設計¦طراحی بر اساس کار واقعی
From first click to follow-up¦Del primer clic al seguimiento¦Vom ersten Klick bis zur Bearbeitung¦من أول نقرة إلى متابعة الطلب¦从首次点击到后续跟进¦從第一次點擊到後續追蹤¦از اولین برخورد تا پیگیری
When a customer lands on your site, it should be easy to find the right option and know what to do next. When they send a request, your team should have the information it needs to follow up. Yasin designs and develops that whole journey.¦Tu cliente debe encontrar la opción adecuada y saber qué hacer después. Cuando envíe una solicitud, tu equipo debe recibir lo necesario para darle seguimiento. Yasin diseña y desarrolla ese recorrido completo.¦Ihre Kundschaft soll die passende Option finden und den nächsten Schritt erkennen. Nach einer Anfrage braucht Ihr Team die nötigen Informationen zur Bearbeitung. Yasin gestaltet und entwickelt diesen gesamten Ablauf.¦عند وصول العميل إلى موقعك، ينبغي أن يجد الخيار المناسب ويفهم الخطوة التالية بسهولة. بعد إرسال الطلب، يحتاج فريقك إلى معلومات كافية للمتابعة. يصمّم ياسين هذه الرحلة كاملة ويطوّرها.¦客户访问网站时，应该容易找到适合的选项，并知道下一步怎么做。提交请求后，团队也应该收到跟进所需的信息。Yasin 设计并开发这条完整流程。¦客戶造訪網站時，應能輕鬆找到合適的選項，並知道下一步怎麼做。送出需求後，團隊也應取得後續追蹤所需的資訊。Yasin 設計並開發這整段流程。¦وقتی مشتری وارد سایت‌تان می‌شود، باید راحت بفهمد چه چیزی به دردش می‌خورد و قدم بعدی چیست. وقتی درخواستش را می‌فرستد، تیم‌تان باید بتواند با اطلاعات کافی پیگیری را شروع کند. کار یاسین سروقد طراحی و توسعهٔ همین مسیر است.
Applied AI & assistant development¦IA aplicada y desarrollo de asistentes¦Angewandte KI und Entwicklung von Assistenten¦تطبيقات الذكاء الاصطناعي وتطوير المساعدات¦AI 应用与助手开发¦AI 應用與助理開發¦هوش مصنوعی کاربردی و توسعهٔ دستیار
Find a task that benefits from AI, connect the right sources and tools, and decide where the team needs to stay involved.¦Identifica una tarea que pueda mejorar con IA, conecta las fuentes y herramientas adecuadas y decide en qué momentos debe intervenir el equipo.¦Finden Sie eine Aufgabe, bei der KI hilft, verbinden Sie passende Quellen und Werkzeuge und legen Sie fest, wann das Team beteiligt bleibt.¦حدّد مهمة تستفيد من الذكاء الاصطناعي، واربط المصادر والأدوات الملائمة، وقرّر متى ينبغي للفريق أن يتدخل.¦找出适合借助 AI 的任务，连接相关数据和工具，并明确团队在哪些环节需要参与。¦找出適合借助 AI 的任務，串接合適的資料與工具，並判斷團隊在哪些環節需要介入。¦یک کاربرد مفید برای هوش مصنوعی پیدا می‌کنیم، منابع و ابزارهای مناسب را وصل می‌کنیم و مشخص می‌کنیم تیم کجا باید در تصمیم‌گیری بماند.
Workflows & integrations¦Flujos de trabajo e integraciones¦Arbeitsabläufe und Integrationen¦سير العمل وتكامل الأدوات¦工作流程与集成¦工作流程與串接¦گردش‌کارها و یکپارچه‌سازی
Mapping processes and connecting tools through APIs, with clear handoffs and review points.¦Trazar procesos y conectar herramientas mediante API, con traspasos y puntos de revisión claros.¦Abläufe erfassen und Werkzeuge über APIs verbinden, mit klaren Übergaben und Prüfschritten.¦رسم العمليات وربط الأدوات عبر واجهات API، مع تحديد خطوات التسليم والمراجعة.¦梳理流程，通过 API 连接工具，明确交接和审核环节。¦梳理流程，透過 API 串接工具，清楚定義交接與審核環節。¦ترسیم فرایندها و اتصال ابزارها از طریق API، با نقاط مشخص برای تحویل کار و بازبینی.
Web experiences¦Experiencias en la web¦Web-Erlebnisse¦تجارب الويب¦网站体验¦網站體驗¦تجربه‌های وب
Interface design & build¦Diseño y desarrollo de interfaces¦Design und Umsetzung von Benutzeroberflächen¦تصميم الواجهات وتطويرها¦界面设计与开发¦介面設計與開發¦طراحی و ساخت رابط کاربری
Designing responsive websites and interfaces where the information and next action are easy to find.¦Diseñar sitios e interfaces adaptables donde la información y el siguiente paso sean fáciles de encontrar.¦Responsive Websites und Oberflächen gestalten, auf denen Informationen und nächste Schritte leicht zu finden sind.¦تصميم مواقع وواجهات متجاوبة يسهل فيها إيجاد المعلومات ومعرفة الخطوة التالية.¦设计响应式网站和界面，让信息和下一步操作都容易找到。¦設計響應式網站與介面，讓資訊和下一步操作都容易找到。¦طراحی وب‌سایت‌ها و رابط‌های واکنش‌گرا که اطلاعات و قدم بعدی در آن‌ها به‌راحتی پیدا می‌شود.
Applied AI¦IA aplicada¦Angewandte KI¦الذكاء الاصطناعي التطبيقي¦AI 应用¦AI 應用¦هوش مصنوعی کاربردی
From the customer experience to the system behind it¦De la experiencia del cliente al sistema que la sostiene¦Vom Kundenerlebnis zum System dahinter¦من تجربة العميل إلى النظام الذي يدعمها¦从客户体验到背后的系统¦從客戶體驗到背後的系統¦از تجربهٔ مشتری تا سیستمی که پشت آن کار می‌کند
Yasin helps you choose where AI can make a real difference for your business. An assistant can use your approved information to answer common questions and pass more complex requests to your team with a conversation summary.¦Yasin te ayuda a identificar qué tareas pueden mejorar con IA. Un asistente puede responder preguntas frecuentes con información aprobada y derivar las solicitudes más complejas a tu equipo junto con un resumen de la conversación.¦Yasin hilft Ihnen zu erkennen, bei welchen Aufgaben KI Ihrem Unternehmen hilft. Ein Assistent kann häufige Fragen anhand freigegebener Informationen beantworten und komplexere Anfragen samt Gesprächszusammenfassung an Ihr Team übergeben.¦يساعدك ياسين في تحديد المهام التي تستفيد من الذكاء الاصطناعي. يستطيع المساعد الإجابة عن الأسئلة الشائعة باستخدام المعلومات المعتمدة، وإحالة الطلبات الأكثر تعقيداً إلى فريقك مع ملخّص المحادثة.¦Yasin 帮你判断哪些业务任务能通过 AI 改善。助手可以依据经过确认的信息回答常见问题，并把复杂请求连同对话摘要交给团队。¦Yasin 協助你判斷哪些業務任務適合用 AI 改善。助理可以依照核准的資訊回答常見問題，再把較複雜的需求連同對話摘要交給團隊。¦ارزش تخصص یاسین در هوش مصنوعی این است که کمک می‌کند کاربرد درستش را برای کسب‌وکارتان پیدا کنید. مثلاً یک دستیار می‌تواند از روی اطلاعات معتبر شما به سؤال‌های پرتکرار جواب بدهد و درخواست‌های پیچیده‌تر را با خلاصهٔ گفت‌وگو به تیم برساند.
Customers get answers sooner. Your team can pick up where the conversation left off and stay in control of decisions that need human judgment.¦Los clientes reciben respuestas antes. Tu equipo puede retomar la conversación donde quedó y conserva el control de las decisiones que requieren criterio humano.¦Kunden erhalten schneller eine Antwort. Ihr Team kann das Gespräch nahtlos fortsetzen und behält die Kontrolle über Entscheidungen, die menschliches Urteil erfordern.¦يحصل العملاء على إجابات في وقت أقرب. يستطيع فريقك متابعة المحادثة من حيث توقفت، وتظل لديه القرارات التي تتطلّب حكماً بشرياً.¦客户能更快得到答复，团队无需从头了解情况，并保留对需要人工判断的决定的控制。¦客戶能更快取得答覆，團隊可以接續原先的對話，並掌握需要人工判斷的決策。¦مشتری جوابش را زودتر می‌گیرد و تیم برای پیگیری، گفت‌وگو را از اول شروع نمی‌کند. تصمیم‌هایی که به بررسی انسانی نیاز دارند هم در اختیار تیم می‌مانند.
Let’s build something useful.¦Hagamos algo útil.¦Lassen Sie uns etwas Nützliches entwickeln.¦لنبنِ شيئاً مفيداً.¦一起做点有用的事¦一起做些有用的事¦با هم چیزی کاربردی بسازیم.
Tell me what you’re building and what you want to improve. Choose quick contact or tell me more about your project.¦Cuéntame qué estás creando y qué quieres mejorar. Puedes enviarme un mensaje breve o darme más detalles de tu proyecto.¦Beschreiben Sie, was Sie entwickeln und was sich verbessern soll. Schreiben Sie mir kurz oder erzählen Sie mehr über Ihr Projekt.¦أخبرني بما تبنيه وبما تريد تحسينه. يمكنك إرسال رسالة قصيرة أو مشاركة مزيد من التفاصيل عن المشروع.¦告诉我你正在做什么，以及想改进哪里。可以发一条简短消息，也可以介绍项目详情。¦告訴我你正在做什麼、想改善什麼。你可以簡短留言，也可以多介紹一些專案細節。¦بگویید چه می‌سازید و چه چیزی باید بهتر شود. برای یک پیام کوتاه یا مشاورهٔ پروژه، گزینهٔ مناسب را انتخاب کنید.
Portrait gallery¦Galería de retratos¦Porträtgalerie¦معرض الصور الشخصية¦人物照片集¦人物照片集¦گالری پرتره
Yasin Sarveghad in a gray blazer¦Yasin Sarveghad con chaqueta gris¦Yasin Sarveghad in einem grauen Sakko¦ياسين سروقد يرتدي سترة رمادية¦身穿灰色西装外套的 Yasin Sarveghad¦身穿灰色西裝外套的 Yasin Sarveghad¦یاسین سروقد با کت خاکستری
Side portrait of Yasin in a navy blazer¦Retrato de perfil de Yasin con chaqueta azul marino¦Profilbild von Yasin im dunkelblauen Sakko¦صورة جانبية لياسين بسترة كحلية¦身穿深蓝西装外套的 Yasin 侧面照¦身穿深藍西裝外套的 Yasin 側面照¦پرترهٔ نیم‌رخ یاسین با کت سرمه‌ای
Yasin seated in a brown hoodie and cap¦Yasin sentado con sudadera marrón y gorra¦Yasin sitzend in braunem Hoodie und Kappe¦ياسين جالس بسترة بنية بقلنسوة وقبعة¦穿棕色连帽衫、戴帽子的 Yasin 坐姿照¦穿棕色連帽上衣、戴帽子的 Yasin 坐姿照¦یاسین نشسته با هودی قهوه‌ای و کلاه
Side portrait of Yasin in a mint shirt¦Retrato de perfil de Yasin con camisa verde menta¦Profilbild von Yasin im mintgrünen Hemd¦صورة جانبية لياسين بقميص أخضر فاتح¦身穿薄荷绿衬衫的 Yasin 侧面照¦身穿薄荷綠襯衫的 Yasin 側面照¦پرترهٔ نیم‌رخ یاسین با پیراهن سبز روشن
`);

const home = rows(`
AI & Product Development¦Desarrollo de IA y productos digitales¦KI- und Produktentwicklung¦تطوير المنتجات والذكاء الاصطناعي¦AI 与产品开发¦AI 與產品開發¦توسعهٔ هوش مصنوعی و محصول
Show the portrait scene¦Ver los retratos¦Porträts ansehen¦عرض الصور الشخصية¦查看人物照片¦查看人物照¦نمایش تصویر یاسین
Show the studio film¦Ver el vídeo del estudio¦Studiofilm ansehen¦عرض فيديو الاستوديو¦观看工作室视频¦觀看工作室影片¦نمایش ویدئوی استودیو
Show the plant scene¦Ver la escena de la planta¦Pflanzenszene ansehen¦عرض مشهد النبتة¦查看绿植场景¦查看植栽場景¦نمایش صحنهٔ گیاه
Choose a hero scene¦Elige una escena¦Szene auswählen¦اختر مشهداً¦选择场景¦選擇場景¦انتخاب صحنه
Play hero previews¦Reproducir vistas previas¦Vorschauen abspielen¦تشغيل المعاينات¦播放预览¦播放預覽¦پخش پیش‌نمایش‌ها
Pause hero previews¦Pausar vistas previas¦Vorschauen anhalten¦إيقاف المعاينات مؤقتاً¦暂停预览¦暫停預覽¦توقف پیش‌نمایش‌ها
Yasin in a black leather jacket¦Yasin con chaqueta negra de cuero¦Yasin in schwarzer Lederjacke¦ياسين يرتدي سترة جلدية سوداء¦身穿黑色皮夹克的 Yasin¦身穿黑色皮夾克的 Yasin¦یاسین با کت چرم مشکی
Yasin working in a dark suit¦Yasin trabajando con traje oscuro¦Yasin im dunklen Anzug bei der Arbeit¦ياسين يعمل مرتدياً بدلة داكنة¦身穿深色西装、正在工作的 Yasin¦身穿深色西裝、正在工作的 Yasin¦یاسین در حال کار با کت‌وشلوار تیره
Creative team working together in a studio¦Equipo creativo trabajando en un estudio¦Kreativteam bei der gemeinsamen Arbeit im Studio¦فريق إبداعي يعمل معاً في استوديو¦在工作室协作的创意团队¦在工作室協作的創意團隊¦تیم خلاق در حال کار در استودیو
A sculptural plant in a bright minimal studio¦Una planta escultural en un estudio luminoso¦Eine skulpturale Pflanze in einem hellen Studio¦نبتة بتكوين فني في استوديو مشرق¦明亮简约的工作室里的一株造型植物¦明亮簡約的工作室裡的一株造型植物¦گیاهی با فرم مجسمه‌وار در استودیویی روشن
Better experiences¦Mejores experiencias¦Bessere Erlebnisse¦تجارب أفضل¦更好的体验¦更好的體驗¦تجربهٔ بهتر
built¦pensadas¦entwickelt¦مصمّمة¦专门打造¦專為¦برای
for customers.¦para tus clientes.¦für Ihre Kundschaft.¦لعملائك.¦为你的客户。¦你的客戶打造。¦مشتری شما
Give your customers a clearer path to the next step and give your team more room for important work. Product design, software and AI work together to make both possible.¦Facilita el siguiente paso a tus clientes y libera tiempo de tu equipo para el trabajo importante. El diseño de producto, el software y la IA hacen que ambas cosas sean posibles.¦Machen Sie Ihrer Kundschaft den nächsten Schritt leichter und geben Sie Ihrem Team mehr Zeit für wichtige Arbeit. Produktdesign, Software und KI greifen dabei ineinander.¦سهّل على عملائك اتخاذ الخطوة التالية، وأتح لفريقك وقتاً أكبر للعمل المهم. يلتقي تصميم المنتج والبرمجيات والذكاء الاصطناعي لتحقيق الأمرين.¦让客户更清楚地迈出下一步，也让团队有更多时间做重要的工作。产品设计、软件和 AI 可以一起做到。¦讓客戶更清楚下一步該怎麼做，也讓團隊有更多時間處理重要工作。產品設計、軟體和 AI 可以共同做到。¦به مشتری‌تان کمک کنید راحت‌تر قدم بعدی را بردارد و به تیم‌تان فرصت بدهید روی کارهای مهم‌تر تمرکز کند. طراحی محصول، توسعهٔ نرم‌افزار و هوش مصنوعی در خدمت همین تجربه‌اند.
Give customers a clear next step, connect your team’s tools, and let AI handle the repetitive work.¦Ofrece a los clientes un siguiente paso claro, conecta las herramientas de tu equipo y deja a la IA las tareas repetitivas.¦Zeigen Sie Ihrer Kundschaft den nächsten Schritt, verbinden Sie die Werkzeuge Ihres Teams und lassen Sie KI wiederkehrende Aufgaben übernehmen.¦وضّح الخطوة التالية للعملاء، واربط أدوات فريقك، ودع الذكاء الاصطناعي يتولى المهام المتكررة.¦让客户了解下一步，打通团队工具，让 AI 处理重复工作。¦讓客戶知道下一步、串接團隊工具，並讓 AI 處理重複的工作。¦به مشتری مسیر روشنی بدهید، ابزارهای تیم را وصل کنید و کارهای تکراری را به هوش مصنوعی بسپارید.
An interactive look at five ways AI can help.¦Cinco formas de usar IA, en una experiencia interactiva.¦Fünf Möglichkeiten für KI im interaktiven Überblick.¦نظرة تفاعلية على خمس طرق يمكن أن يساعد بها الذكاء الاصطناعي.¦互动了解 AI 能帮忙的五个场景。¦以互動方式了解 AI 能幫上忙的五種情境。¦نمونه‌ای تعاملی از پنج کاربرد هوش مصنوعی.
Meet the five example assistants.¦Conoce los cinco asistentes de ejemplo.¦Lernen Sie fünf Beispielassistenten kennen.¦تعرّف إلى خمسة نماذج للمساعدات.¦看看这五种助手示例。¦認識這五個助理範例。¦با پنج دستیار نمونه آشنا شوید.
Character illustrating request intake¦Personaje que ilustra la recepción de solicitudes¦Figur zur Veranschaulichung der Anfrageerfassung¦شخصية توضح استقبال الطلبات¦代表请求受理的角色¦代表受理需求的角色¦شخصیتی که دریافت درخواست را نشان می‌دهد
Character illustrating knowledge search¦Personaje que ilustra la búsqueda de información¦Figur zur Veranschaulichung der Wissenssuche¦شخصية توضح البحث عن المعلومات¦代表知识检索的角色¦代表知識查詢的角色¦شخصیتی که جست‌وجوی دانش را نشان می‌دهد
Character illustrating draft writing¦Personaje que ilustra la preparación de borradores¦Figur zur Veranschaulichung der Entwurfserstellung¦شخصية توضح كتابة المسودات¦代表撰写草稿的角色¦代表撰寫草稿的角色¦شخصیتی که تهیهٔ پیش‌نویس را نشان می‌دهد
Character illustrating request classification¦Personaje que ilustra la clasificación de solicitudes¦Figur zur Veranschaulichung der Klassifizierung von Anfragen¦شخصية توضح تصنيف الطلبات¦代表请求分类的角色¦代表需求分類的角色¦شخصیتی که دسته‌بندی درخواست‌ها را نشان می‌دهد
Character illustrating a team handoff¦Personaje que ilustra la derivación al equipo¦Figur zur Veranschaulichung der Übergabe ans Team¦شخصية توضح إحالة الطلب إلى الفريق¦代表将请求转交团队的角色¦代表將需求轉交團隊的角色¦شخصیتی که ارجاع درخواست به تیم را نشان می‌دهد
Request intake¦Recepción de solicitudes¦Anfragen erfassen¦استقبال الطلبات¦接收请求¦接收需求¦دریافت درخواست
Knowledge search¦Búsqueda de información¦Wissenssuche¦البحث في المعرفة¦知识检索¦知識查詢¦جست‌وجوی دانش
Drafting assistant¦Asistente de redacción¦Entwurfsassistent¦مساعد الصياغة¦文案助手¦草稿助理¦دستیار پیش‌نویس
Classification assistant¦Asistente de clasificación¦Klassifizierungsassistent¦مساعد التصنيف¦分类助手¦分類助理¦دستیار دسته‌بندی
Team handoff¦Derivación al equipo¦Übergabe ans Team¦الإحالة إلى الفريق¦转交团队¦轉交團隊¦ارجاع به تیم
Intake¦Recepción¦Eingang¦الاستقبال¦接收¦接收¦دریافت
Knowledge¦Información¦Wissen¦المعرفة¦知识¦知識¦دانش
Draft¦Borrador¦Entwurf¦المسوّدة¦草稿¦草稿¦پیش‌نویس
Sort¦Clasificar¦Sortieren¦التصنيف¦分类¦分類¦دسته‌بندی
Handoff¦Derivación¦Übergabe¦الإحالة¦转交¦轉交¦ارجاع
5 examples¦5 ejemplos¦5 Beispiele¦٥ أمثلة¦5 个示例¦5 個範例¦۵ نمونه
Three ways to get started.¦Tres formas de empezar.¦Drei Wege für den Einstieg.¦ثلاث طرق للبدء.¦三种开始方式¦三種開始方式¦سه راه برای شروع
Products¦Productos¦Produkte¦المنتجات¦产品¦產品¦محصولات
Start with a ready-made template and make it yours.¦Parte de una plantilla y adáptala a tu proyecto.¦Starten Sie mit einer Vorlage und passen Sie sie an Ihr Projekt an.¦ابدأ بقالب جاهز وكيّفه مع مشروعك.¦从现成模板开始，改成你自己的设计。¦從現成範本出發，調整成適合你的設計。¦با یک قالب آماده شروع کن و اون رو برای خودت شخصی‌سازی کن.
Find the right service for your website, AI agent, workflow or platform.¦Encuentra el servicio adecuado para tu sitio web, agente de IA, flujo de trabajo o plataforma.¦Finden Sie die passende Leistung für Ihre Website, Ihren KI-Agenten, Ihren Workflow oder Ihre Plattform.¦اعثر على الخدمة المناسبة لموقعك أو وكيل الذكاء الاصطناعي أو سير العمل أو المنصّة.¦为你的网站、AI 智能体、工作流程或平台找到合适的服务。¦為你的網站、AI 代理、工作流程或平台找到適合的服務。¦برای وب‌سایت، ایجنت، اتوماسیون یا پلتفرمت خدمات مناسب رو پیدا کن.
Already working on a project? Get help with a specific part of design or development.¦¿Ya tienes un proyecto en marcha? Cuenta conmigo para una parte concreta del diseño o el desarrollo.¦Ihr Projekt läuft bereits? Holen Sie sich Unterstützung für einen konkreten Teil des Designs oder der Entwicklung.¦هل تعمل على مشروع قائم؟ احصل على مساعدة في جزء محدّد من التصميم أو التطوير.¦项目已经开始了？可以一起完成某个具体的设计或开发任务。¦專案已經展開了？我們可以一起完成某項具體的設計或開發工作。¦پروژه‌ای در حال اجرا دارید؟ برای یک بخش مشخص از طراحی یا توسعه کمک بگیرید.
Expand Products¦Ampliar productos¦Produkte öffnen¦عرض المنتجات بالتفصيل¦展开产品¦展開產品¦باز کردن کارت محصولات
Expand Services¦Ampliar servicios¦Leistungen öffnen¦عرض الخدمات بالتفصيل¦展开服务¦展開服務¦باز کردن کارت خدمات
Expand Direct collaboration¦Ampliar colaboración directa¦Direkte Zusammenarbeit öffnen¦عرض التعاون المباشر بالتفصيل¦展开直接合作¦展開直接合作¦باز کردن کارت همکاری مستقیم
CONNECTED WORKFLOWS¦FLUJOS DE TRABAJO CONECTADOS¦VERNETZTE ARBEITSABLÄUFE¦سير عمل متصل¦互联工作流程¦串接工作流程¦گردش‌کارهای متصل
Your tools, connected.¦Tus herramientas, conectadas.¦Ihre Werkzeuge arbeiten zusammen.¦أدواتك تعمل معاً.¦让现有工具连起来¦讓現有工具串接起來¦ابزارهای شما، متصل به هم
A request can move from your site to the tools your team already uses. The system can organise the details and show who needs to act next.¦Una solicitud puede pasar de tu sitio a las herramientas que tu equipo ya utiliza. El sistema organiza los datos e indica quién debe actuar después.¦Eine Anfrage kann von Ihrer Website in die Werkzeuge fließen, die Ihr Team bereits nutzt. Das System ordnet die Angaben und zeigt, wer als Nächstes zuständig ist.¦يمكن أن ينتقل الطلب من موقعك إلى الأدوات التي يستخدمها فريقك بالفعل. يرتّب النظام التفاصيل ويوضّح من يتولى الخطوة التالية.¦网站收到请求后，可以把它交给团队正在使用的工具。系统会整理详情，并标明下一步由谁处理。¦網站收到需求後，可以把資料交給團隊現有的工具。系統會整理細節，並標示下一步由誰處理。¦درخواست می‌تواند از سایت به ابزارهایی برسد که تیم همین حالا با آن‌ها کار می‌کند. سیستم جزئیات را مرتب می‌کند و نشان می‌دهد قدم بعدی با چه کسی است.
Collect the details once and send them where they belong.¦Recoge los datos una vez y envíalos al lugar adecuado.¦Erfassen Sie die Angaben einmal und leiten Sie sie an die richtige Stelle weiter.¦اجمع البيانات مرة واحدة وأرسلها إلى وجهتها الصحيحة.¦信息只收集一次，自动送到对应位置。¦資料只收集一次，自動送到正確位置。¦اطلاعات را یک بار بگیرید و به مقصد درست بفرستید.
Use AI to sort requests or prepare draft replies.¦Usa la IA para clasificar solicitudes o preparar borradores de respuesta.¦Nutzen Sie KI, um Anfragen zu sortieren oder Antwortentwürfe vorzubereiten.¦استخدم الذكاء الاصطناعي لتصنيف الطلبات أو إعداد مسوّدات الردود.¦用 AI 对请求分类或准备回复草稿。¦使用 AI 分類需求或準備回覆草稿。¦برای دسته‌بندی درخواست‌ها یا آماده‌کردن پیش‌نویس پاسخ از هوش مصنوعی کمک بگیرید.
Keep reviews and approvals with the people responsible.¦Deja la revisión y la aprobación en manos de las personas responsables.¦Lassen Sie Prüfungen und Freigaben bei den zuständigen Personen.¦أبقِ المراجعة والموافقة بيد الأشخاص المسؤولين.¦由负责的同事保留审核和批准权限。¦由負責的同事保留審核和核准權限。¦بازبینی و تأیید را به افراد مسئول بسپارید.
Selected work in AI, automation and digital design.¦Proyectos seleccionados de IA, automatización y diseño digital.¦Ausgewählte Arbeiten zu KI, Automatisierung und digitalem Design.¦أعمال مختارة في الذكاء الاصطناعي والأتمتة والتصميم الرقمي.¦AI、自动化和数字设计精选作品¦AI、自動化與數位設計精選作品¦نمونه‌کارهای منتخب در هوش مصنوعی، اتوماسیون و طراحی دیجیتال.
Explore how each project frames the problem and develops a solution.¦Explora cómo se define el problema y se desarrolla una solución en cada proyecto.¦Erfahren Sie, wie jedes Projekt eine Aufgabe beschreibt und eine Lösung entwickelt.¦اكتشف كيف يحدّد كل مشروع المشكلة ويطوّر حلاً لها.¦了解每个项目如何定义问题并设计解决方案。¦了解每個專案如何定義問題並設計解法。¦ببینید هر پروژه چطور مسئله را تعریف می‌کند و به راه‌حل می‌رسد.
Design and build for how you work.¦Diseño y desarrollo para tu forma de trabajar.¦Design und Entwicklung für Ihre Arbeitsweise.¦تصميم وتطوير يناسبان طريقة عملك.¦围绕实际工作方式设计和开发¦依照實際工作方式設計與開發¦طراحی و ساخت برای شیوهٔ کار شما.
Explore website design, AI systems, automation and digital product services.¦Explora servicios de diseño web, sistemas de IA, automatización y productos digitales.¦Entdecken Sie Leistungen rund um Webdesign, KI-Systeme, Automatisierung und digitale Produkte.¦استكشف خدمات تصميم المواقع وأنظمة الذكاء الاصطناعي والأتمتة والمنتجات الرقمية.¦探索网站设计、AI 系统、自动化和数字产品服务。¦探索網站設計、AI 系統、自動化與數位產品服務。¦خدمات طراحی وب، هوش مصنوعی، اتوماسیون و محصول دیجیتال را بررسی کنید.
Share what you want to improve so we can work out the right scope together.¦Cuéntame qué quieres mejorar para que definamos juntos el alcance adecuado.¦Sagen Sie mir, was sich verbessern soll. Gemeinsam legen wir den passenden Umfang fest.¦أخبرني بما تريد تحسينه لنحدّد معاً نطاق العمل المناسب.¦告诉我你想改进什么，我们一起确定合适的范围。¦告訴我你想改善什麼，我們一起確認適合的範圍。¦بگویید چه چیزی باید بهتر شود تا با هم محدودهٔ مناسب را مشخص کنیم.
After scoping¦Tras definir el alcance¦Nach Umfangsklärung¦بعد تحديد النطاق¦确认范围后确定¦確認範圍後決定¦بعد از تعیین محدوده
Starting price¦Precio inicial¦Preis ab¦السعر المبدئي¦起步价格¦起始價格¦قیمت شروع
Case study¦Caso de estudio¦Fallstudie¦دراسة حالة¦案例研究¦案例研究¦مطالعهٔ موردی
Process¦Proceso¦Ablauf¦طريقة العمل¦工作过程¦工作流程¦فرایند
Phase¦Fase¦Phase¦المرحلة¦阶段¦階段¦مرحله
Discover¦Descubrir¦Verstehen¦الاستكشاف¦了解现状¦了解現況¦شناخت
Design¦Diseñar¦Entwerfen¦التصميم¦设计¦設計¦طراحی
Build¦Desarrollar¦Entwickeln¦التطوير¦开发¦開發¦ساخت
Handover¦Entregar¦Übergeben¦التسليم¦交付¦交付¦تحویل
See what’s being decided, built and reviewed along the way. The timeline below is an example.¦Mira qué se decide, desarrolla y revisa en cada etapa. El calendario es un ejemplo.¦Sehen Sie, was geplant, umgesetzt und geprüft wird. Der Zeitplan unten dient als Beispiel.¦تعرّف إلى ما يُحدّد ويُطوّر ويُراجع في كل مرحلة. الجدول أدناه مثال.¦了解每个阶段如何决策、开发和审核。下方时间表仅作示例。¦了解每個階段如何決策、開發與審查。下方時程表為示例。¦ببینید در هر مرحله چه چیزی مشخص، ساخته و بازبینی می‌شود. تایم‌لاین پایین یک نمونه است.
Review your current setup and agree on what should improve.¦Revisamos tu situación actual y acordamos qué debe mejorar.¦Wir prüfen Ihren aktuellen Stand und legen fest, was sich verbessern soll.¦نراجع الوضع الحالي ونتفق على ما ينبغي تحسينه.¦查看当前情况，并确定要改进的内容。¦檢視目前狀況，並確認要改善的內容。¦وضعیت فعلی را بررسی می‌کنیم و مشخص می‌کنیم چه چیزی باید بهتر شود.
Review the key screens, workflow or prototype before building.¦Revisamos las pantallas clave, el flujo de trabajo o el prototipo antes del desarrollo.¦Wir prüfen die wichtigsten Ansichten, den Ablauf oder den Prototyp vor der Umsetzung.¦نراجع الشاشات الرئيسية أو سير العمل أو النموذج قبل التطوير.¦开发前先审核关键页面、工作流程或原型。¦開發前先檢視重要畫面、工作流程或原型。¦صفحه‌های اصلی، مسیر کار یا نمونهٔ اولیه را پیش از اجرا مرور می‌کنیم.
Build the agreed scope and test it with realistic examples.¦Desarrollamos lo acordado y lo probamos con casos realistas.¦Wir setzen den vereinbarten Umfang um und testen mit realistischen Beispielen.¦ننّفذ النطاق المتفق عليه ونختبره بأمثلة واقعية.¦按约定范围开发，并用贴近实际的例子测试。¦依照約定範圍開發，並用貼近實際的案例測試。¦محدودهٔ توافق‌شده را اجرا می‌کنیم و با نمونه‌های واقعی می‌آزماییم.
Review the result together and walk through how to use it.¦Revisamos juntos el resultado y vemos cómo se utiliza.¦Wir prüfen gemeinsam das Ergebnis und gehen die Nutzung durch.¦نراجع النتيجة معاً ونشرح طريقة استخدامها.¦一起检查结果，并了解具体用法。¦一起檢視成果，並說明具體用法。¦نتیجه را با هم مرور می‌کنیم و شیوهٔ استفاده را توضیح می‌دهیم.
Handover complete¦Entrega completada¦Übergabe abgeschlossen¦اكتمل التسليم¦交付完成¦交付完成¦تحویل انجام شد
Your team knows how to use what was delivered and where to start if it needs to change.¦Tu equipo sabe cómo usar lo entregado y por dónde empezar si necesita un cambio.¦Ihr Team weiß, wie es das Ergebnis nutzt und wo es ansetzt, wenn Änderungen nötig sind.¦يعرف فريقك كيف يستخدم ما تمّ تسليمه وأين يبدأ إذا احتاج إلى تغييره.¦团队知道如何使用交付成果，之后需要调整时也知道从哪里开始。¦團隊知道如何使用交付成果，之後需要調整時也知道從哪裡開始。¦تیم‌تان می‌داند چطور از خروجی استفاده کند و اگر به تغییر نیاز داشت از کجا شروع کند.
Timing depends on the agreed scope and review points.¦El plazo depende del alcance acordado y de los puntos de revisión.¦Der Zeitrahmen hängt vom vereinbarten Umfang und den Prüfschritten ab.¦يتوقف التوقيت على النطاق المتفق عليه ومواعيد المراجعة.¦时间取决于确认的项目范围和审核节点。¦時程取決於確認的專案範圍及審查節點。¦زمان اجرا بر اساس محدودهٔ توافق‌شده و نوبت‌های بازبینی مشخص می‌شود.
Questions, answered.¦Preguntas frecuentes¦Häufige Fragen¦الأسئلة الشائعة¦常见问题¦常見問題¦پرسش‌های متداول
Ideas you can put to work.¦Ideas que puedes aplicar.¦Ideen für die Praxis.¦أفكار يمكنك تطبيقها.¦可付诸实践的想法¦可以付諸實踐的想法¦ایده‌هایی که می‌توانید به کار بگیرید
Need help choosing a starting point? Send a short note about your project.¦¿No sabes por dónde empezar? Envíame un mensaje breve sobre tu proyecto.¦Brauchen Sie Hilfe beim Einstieg? Schreiben Sie mir kurz zu Ihrem Projekt.¦هل تحتاج إلى مساعدة في تحديد نقطة البداية؟ أرسل رسالة قصيرة عن مشروعك.¦需要帮忙确定起点？简短说说你的项目。¦需要協助找到切入點？簡短說說你的專案。¦برای انتخاب نقطهٔ شروع به کمک نیاز دارید؟ یک پیام کوتاه دربارهٔ پروژه‌تان بفرستید.
A short note is enough. Share what you want to build or where the work gets stuck.¦Basta con un mensaje breve. Cuéntame qué quieres crear o en qué punto se atasca el trabajo.¦Eine kurze Nachricht genügt. Beschreiben Sie, was Sie entwickeln möchten oder wo der Ablauf stockt.¦تكفي رسالة قصيرة. أخبرني بما تريد بناءه أو أين يتعطّل العمل.¦发条简短消息，说说你想做什么，或工作卡在了哪里。¦簡短留言說說你想做什麼，或工作卡在哪裡。¦یک پیام کوتاه کافی است. بگویید چه چیزی می‌خواهید بسازید یا کار کجا گیر می‌کند.
Example project conversation¦Ejemplo de conversación sobre un proyecto¦Beispiel für ein Projektgespräch¦مثال على محادثة حول مشروع¦项目沟通示例¦專案溝通範例¦نمونهٔ گفت‌وگو دربارهٔ پروژه
We’d like to simplify how our team handles incoming requests.¦Nos gustaría simplificar la forma en que nuestro equipo gestiona las solicitudes.¦Wir möchten die Bearbeitung eingehender Anfragen für unser Team vereinfachen.¦نريد تسهيل طريقة تعامل فريقنا مع الطلبات الواردة.¦我们想简化团队处理新请求的流程。¦我們想簡化團隊處理新需求的流程。¦می‌خواهیم رسیدگی تیم به درخواست‌های ورودی ساده‌تر شود.
Let’s look at how requests come in and decide what we can simplify first.¦Veamos cómo llegan las solicitudes y decidamos qué podemos simplificar primero.¦Sehen wir uns an, wie die Anfragen eingehen und was sich als Erstes vereinfachen lässt.¦لنراجع كيف تصل الطلبات ونحدّد ما يمكننا تبسيطه أولاً.¦先看看请求是怎么进来的，再决定从哪一步开始简化。¦先看看需求是怎麼進來的，再決定從哪一步開始簡化。¦بیایید مسیر دریافت درخواست‌ها را بررسی کنیم و ببینیم اول چه چیزی را می‌شود ساده‌تر کرد.
Yasin Sarveghad · Example reply¦Yasin Sarveghad · Ejemplo de respuesta¦Yasin Sarveghad · Beispielantwort¦ياسين سروقد · مثال على الرد¦Yasin Sarveghad · 回复示例¦Yasin Sarveghad · 回覆範例¦یاسین سروقد · پاسخ نمونه
Bring a design or development task to an existing project.¦Trae una tarea de diseño o desarrollo de un proyecto en marcha.¦Bringen Sie eine Design- oder Entwicklungsaufgabe aus einem laufenden Projekt mit.¦شارك مهمة تصميم أو تطوير ضمن مشروع قائم.¦可以就现有项目里的某项设计或开发任务联系。¦可以就既有專案中的某項設計或開發工作聯絡。¦برای بخشی از طراحی یا توسعهٔ پروژهٔ در حال اجرا کمک بگیرید.
Open the contact page to send a note or share a project brief.¦Abre la página de contacto para enviar un mensaje o resumir tu proyecto.¦Öffnen Sie die Kontaktseite für eine Nachricht oder eine kurze Projektbeschreibung.¦افتح صفحة التواصل لإرسال رسالة أو مشاركة ملخّص مشروع.¦打开联系页面，发条消息或提交项目说明。¦開啟聯絡頁，留言或分享專案說明。¦برای پیام کوتاه یا شرح پروژه به صفحهٔ تماس بروید.
Quick message¦Mensaje breve¦Kurze Nachricht¦رسالة قصيرة¦简短留言¦簡短留言¦پیام کوتاه
Project brief¦Resumen del proyecto¦Projektbeschreibung¦ملخّص المشروع¦项目说明¦專案說明¦شرح پروژه
Have something in mind?¦¿Tienes algo en mente?¦Haben Sie schon etwas im Sinn?¦هل لديك فكرة في ذهنك؟¦有什么想法？¦有什麼想法？¦ایده‌ای در ذهن دارید؟
Explore ready-made templates or talk through a custom project.¦Explora plantillas listas para usar o hablemos de un proyecto a medida.¦Entdecken Sie fertige Vorlagen oder besprechen Sie ein individuelles Projekt.¦استكشف القوالب الجاهزة أو ناقش مشروعاً مخصّصاً.¦看看现成的模板，或聊聊你的定制项目。¦看看現成的範本，或一起討論你的客製化專案。¦قالب‌های آماده را ببینید یا دربارهٔ یک پروژهٔ اختصاصی گفت‌وگو کنید.
`);

const homeCoverage = rows(`
JOURNAL¦ARTÍCULOS¦ARTIKEL¦المقالات¦文章¦文章¦مجله
Customer stories¦Artículos¦Artikel¦المقالات¦文章¦文章¦مجله
Selected work¦Proyectos seleccionados¦Ausgewählte Arbeiten¦الأعمال المختارة¦精选作品¦精選作品¦نمونه‌کارهای منتخب
Start creating free¦Explorar plantillas¦Vorlagen ansehen¦استكشف القوالب¦探索模板¦探索範本¦دیدن قالب‌ها
Talk to sales¦Hablar sobre un proyecto¦Ein Projekt besprechen¦ناقش مشروعك¦聊聊项目¦聊聊專案¦گفت‌وگو دربارهٔ پروژه
Project delivered.¦Proyecto entregado.¦Projekt übergeben.¦اكتمل تسليم المشروع.¦项目已交付¦專案已交付¦پروژه تحویل شد
Week 6 · Handover complete¦Entrega completada¦Übergabe abgeschlossen¦اكتمل التسليم¦交付完成¦交付完成¦تحویل انجام شد
Send a quick note or share the details of your project.¦Envía un mensaje breve o comparte los detalles de tu proyecto.¦Schreiben Sie eine kurze Nachricht oder teilen Sie die Eckdaten Ihres Projekts.¦أرسل رسالة قصيرة أو شارك تفاصيل مشروعك.¦发条简短消息，或分享项目详情。¦傳一則簡短訊息，或分享專案細節。¦پیام کوتاهی بفرستید یا جزئیات پروژه‌تان را بگویید.
More ways to reach Yasin¦Más formas de contactar con Yasin¦Weitere Kontaktmöglichkeiten für Yasin¦طرق أخرى للتواصل مع ياسين¦联系 Yasin 的其他方式¦聯絡 Yasin 的其他方式¦راه‌های دیگر ارتباط با یاسین
All 5 agents are online and ready to edit.¦Cinco ejemplos de cómo puede ayudarte la IA.¦Fünf Beispiele für den Einsatz von KI.¦خمسة أمثلة على استخدام الذكاء الاصطناعي.¦五个 AI 应用示例¦五個 AI 應用範例¦پنج نمونه از کاربرد هوش مصنوعی
Hover The Agents to See Who They Are.¦Conoce los cinco asistentes de ejemplo.¦Lernen Sie fünf Beispielassistenten kennen.¦تعرّف إلى خمسة نماذج للمساعدين.¦认识五个示例助手¦認識五個範例助理¦با پنج دستیار نمونه آشنا شوید.
Cut, the editing agent¦Asistente de recepción de solicitudes¦Assistent zur Anfrageerfassung¦مساعد استقبال الطلبات¦请求接收助手¦需求接收助理¦دستیار دریافت درخواست
Hue, the color agent¦Asistente de búsqueda de información¦Assistent für die Wissenssuche¦مساعد البحث في المعرفة¦知识检索助手¦知識查詢助理¦دستیار جست‌وجوی دانش
Nova, the generation agent¦Asistente de redacción¦Entwurfsassistent¦مساعد الصياغة¦文案助手¦草稿助理¦دستیار پیش‌نویس
Echo, the sound agent¦Asistente de clasificación¦Klassifizierungsassistent¦مساعد التصنيف¦分类助手¦分類助理¦دستیار دسته‌بندی
Flow, the motion agent¦Asistente de derivación al equipo¦Assistent für die Teamübergabe¦مساعد الإحالة إلى الفريق¦团队转交助手¦團隊轉交助理¦دستیار ارجاع به تیم
Projects¦Proyectos¦Projekte¦المشاريع¦项目¦專案¦پروژه‌ها
Stories¦Artículos¦Artikel¦المقالات¦文章¦文章¦مجله
Gallery¦Galería¦Galerie¦المعرض¦图库¦圖庫¦گالری
`);

const actions = rows(`
AI systems¦Sistemas de IA¦KI-Systeme¦أنظمة الذكاء الاصطناعي¦AI 系统¦AI 系統¦سیستم‌های هوش مصنوعی
Automation¦Automatización¦Automatisierung¦الأتمتة¦自动化¦自動化¦اتوماسیون
About Yasin¦Sobre Yasin¦Über Yasin¦عن ياسين¦关于 Yasin¦關於 Yasin¦دربارهٔ یاسین
Explore services¦Explorar servicios¦Leistungen ansehen¦استكشف الخدمات¦探索服务¦探索服務¦مشاهدهٔ خدمات
View selected work¦Ver proyectos seleccionados¦Ausgewählte Arbeiten ansehen¦عرض الأعمال المختارة¦查看精选作品¦查看精選作品¦مشاهدهٔ نمونه‌کارها
Explore the portfolio¦Explorar el portafolio¦Portfolio ansehen¦استكشف معرض الأعمال¦探索作品集¦探索作品集¦مشاهدهٔ پرتفولیو
Explore the journal¦Explorar los artículos¦Artikel ansehen¦استكشف المقالات¦查看文章¦查看文章¦مشاهدهٔ مجله
Explore the store¦Explorar la tienda¦Shop ansehen¦استكشف المتجر¦浏览商店¦瀏覽商店¦مشاهدهٔ فروشگاه
Explore Store¦Explorar la tienda¦Shop ansehen¦استكشف المتجر¦浏览商店¦瀏覽商店¦مشاهدهٔ فروشگاه
Read the article¦Leer el artículo¦Artikel lesen¦اقرأ المقال¦阅读文章¦閱讀文章¦خواندن یادداشت
Read the story¦Leer más¦Mehr lesen¦اقرأ المزيد¦阅读更多¦閱讀更多¦بیشتر بخوانید
View all posts¦Ver todos los artículos¦Alle Artikel ansehen¦عرض كل المقالات¦查看全部文章¦查看所有文章¦دیدن همهٔ مطالب
All projects¦Todos los proyectos¦Alle Projekte¦كل المشاريع¦全部项目¦所有專案¦همهٔ پروژه‌ها
All services¦Todos los servicios¦Alle Leistungen¦كل الخدمات¦全部服务¦所有服務¦همهٔ خدمات
Contact support¦Contactar con soporte¦Support kontaktieren¦تواصل مع الدعم¦联系支持¦聯絡支援¦تماس با پشتیبانی
Get in touch¦Ponte en contacto¦Kontakt aufnehmen¦تواصل معي¦联系我¦聯絡我¦در تماس باشیم
Explore my work¦Ver mis proyectos¦Meine Arbeiten ansehen¦استكشف أعمالي¦查看我的作品¦查看我的作品¦دیدن نمونه‌کارها
Start a project¦Iniciar un proyecto¦Projekt starten¦ابدأ مشروعاً¦启动项目¦啟動專案¦شروع پروژه
View product¦Ver producto¦Produkt ansehen¦عرض المنتج¦查看产品¦查看產品¦مشاهدهٔ محصول
Studio offerings¦Servicios y productos del estudio¦Leistungen und Produkte des Studios¦خدمات ومنتجات الاستوديو¦工作室服务和产品¦工作室服務與產品¦خدمات و محصولات استودیو
Studio services¦Servicios del estudio¦Leistungen des Studios¦خدمات الاستوديو¦工作室服务¦工作室服務¦خدمات استودیو
Featured products¦Productos destacados¦Ausgewählte Produkte¦منتجات مختارة¦精选产品¦精選產品¦محصولات منتخب
Product pages¦Páginas de productos¦Produktseiten¦صفحات المنتجات¦产品页面¦產品頁面¦صفحه‌های محصولات
Storefront layouts¦Diseños de tienda en línea¦Layouts für Onlineshops¦تصاميم واجهات المتاجر¦网店布局¦網路商店版型¦چیدمان فروشگاه
Software website template¦Plantilla para sitio de software¦Vorlage für eine Software-Website¦قالب موقع برمجيات¦软件网站模板¦軟體網站範本¦قالب وب‌سایت نرم‌افزار
SaaS landing page¦Página de presentación de SaaS¦SaaS-Landingpage¦صفحة هبوط لمنتج برمجي¦SaaS 落地页¦SaaS 到達頁面¦صفحهٔ فرود نرم‌افزار
Service layouts in Figma¦Diseños de servicios en Figma¦Layouts für Leistungen in Figma¦تصاميم لعرض الخدمات في Figma¦Figma 服务网站布局¦Figma 服務網站版型¦چیدمان خدمات در فیگما
Webflow storefront¦Tienda en Webflow¦Onlineshop in Webflow¦واجهة متجر على Webflow¦Webflow 网店¦Webflow 網路商店¦فروشگاه وب‌فلو
Coaching website template¦Plantilla para sitio de coaching¦Vorlage für eine Coaching-Website¦قالب موقع للتدريب¦教练网站模板¦教練網站範本¦قالب وب‌سایت کوچینگ
Service and portfolio layouts¦Diseños de servicios y portafolio¦Layouts für Leistungen und Portfolio¦تصاميم للخدمات ومعرض الأعمال¦服务与作品集布局¦服務與作品集版型¦چیدمان خدمات و نمونه‌کار
Wellness website template¦Plantilla para sitio de bienestar¦Vorlage für eine Wellness-Website¦قالب موقع للصحة والعافية¦健康网站模板¦健康網站範本¦قالب وب‌سایت سلامت
E-commerce template¦Plantilla de comercio electrónico¦E-Commerce-Vorlage¦قالب متجر إلكتروني¦电子商务模板¦電子商務範本¦قالب فروشگاه آنلاین
Explore¦Explorar¦Entdecken¦استكشف¦探索¦探索¦کاوش
Connect¦Contacto¦Kontakt¦تواصل¦联系¦聯絡¦ارتباط
AI systems.¦Sistemas de IA.¦KI-Systeme.¦أنظمة الذكاء الاصطناعي.¦AI 系统。¦AI 系統。¦سیستم‌های هوش مصنوعی.
Digital design.¦Diseño digital.¦Digitales Design.¦التصميم الرقمي.¦数字设计。¦數位設計。¦طراحی دیجیتال.
Automation, websites and interfaces by Yasin Sarveghad.¦Automatización, sitios web e interfaces de Yasin Sarveghad.¦Automatisierung, Websites und Benutzeroberflächen von Yasin Sarveghad.¦الأتمتة والمواقع والواجهات من تصميم ياسين سروقد وتطويره.¦自动化、网站和界面由 Yasin Sarveghad 设计开发。¦自動化、網站和介面由 Yasin Sarveghad 設計開發。¦اتوماسیون، وب‌سایت و طراحی رابط کاربری از یاسین سروقد.
Social media¦Redes sociales¦Soziale Medien¦وسائل التواصل الاجتماعي¦社交媒体¦社群媒體¦شبکه‌های اجتماعی
Independent designer & developer¦Diseñador y desarrollador independiente¦Unabhängiger Designer und Entwickler¦مصمّم ومطوّر مستقل¦独立设计师与开发者¦獨立設計師與開發者¦طراح و توسعه‌دهندهٔ مستقل
AI systems, automation and interface design.¦Sistemas de IA, automatización y diseño de interfaces.¦KI-Systeme, Automatisierung und Oberflächendesign.¦أنظمة الذكاء الاصطناعي والأتمتة وتصميم الواجهات.¦AI 系统、自动化和界面设计。¦AI 系統、自動化與介面設計。¦سیستم‌های هوش مصنوعی، اتوماسیون و طراحی رابط کاربری.
CURRENT FOCUS¦ENFOQUE ACTUAL¦AKTUELLER SCHWERPUNKT¦التركيز الحالي¦当前重点¦目前重點¦تمرکز فعلی
AI systems and connected workflows¦Sistemas de IA y flujos de trabajo conectados¦KI-Systeme und vernetzte Arbeitsabläufe¦أنظمة الذكاء الاصطناعي وسير العمل المتصل¦AI 系统和互联工作流程¦AI 系統與串接工作流程¦سیستم‌های هوش مصنوعی و گردش‌کارهای متصل
Got a project that should work more simply?¦¿Tienes un proyecto que podría funcionar mejor?¦Könnte ein Projekt einfacher ablaufen?¦هل لديك مشروع يمكن أن يعمل بطريقة أبسط؟¦有个想简化的项目？¦有個想簡化的專案？¦پروژه‌ای داری که باید ساده‌تر کار کند؟
Start a service¦Elegir un servicio¦Leistung auswählen¦اختر خدمة¦选择服务¦選擇服務¦یک سرویس را شروع کنید
Get a free consultation¦Solicitar una consulta gratuita¦Kostenloses Erstgespräch anfragen¦اطلب استشارة مجانية¦预约免费咨询¦預約免費諮詢¦دریافت مشاوره رایگان
Every engagement runs on one timeline.¦Un calendario para todo el proyecto.¦Ein Zeitplan für das ganze Projekt.¦جدول زمني واحد لكل مشروع.¦每个项目都使用统一时间表¦每個專案都使用統一時程表¦هر همکاری، یک تایم‌لاین مشترک.
Need something that isn’t on the list?¦¿Necesitas algo que no aparece en la lista?¦Brauchen Sie etwas außerhalb der Liste?¦هل تحتاج إلى خدمة غير مدرجة؟¦需要列表之外的服务？¦需要清單之外的服務？¦به خدمتی خارج از این فهرست نیاز دارید؟
More ways to reach us¦Otras formas de contacto¦Weitere Kontaktmöglichkeiten¦طرق أخرى للتواصل¦其他联系方式¦其他聯絡方式¦راه‌های دیگر ارتباط
1 week¦1 semana¦1 Woche¦أسبوع واحد¦1 周¦1 週¦۱ هفته
2 weeks¦2 semanas¦2 Wochen¦أسبوعان¦2 周¦2 週¦۲ هفته
3 weeks¦3 semanas¦3 Wochen¦٣ أسابيع¦3 周¦3 週¦۳ هفته
You · 09:12¦Tú · 09:12¦Sie · 09:12¦أنت · ٠٩:١٢¦你 · 09:12¦你 · 09:12¦شما · ۰۹:۱۲
`);

const faq = rows(`
Where should I start?¦¿Por dónde empiezo?¦Wo fange ich an?¦من أين أبدأ؟¦我该从哪里开始？¦我該從哪裡開始？¦از کجا شروع کنم؟
Pick one thing you’d like to improve and bring an example. That’s enough to decide whether the next step is a website, a workflow or a tool for your team.¦Elige algo que quieras mejorar y comparte un ejemplo. Es suficiente para saber si el siguiente paso es un sitio web, un flujo de trabajo o una herramienta para tu equipo.¦Wählen Sie eine Sache aus, die sich verbessern soll, und bringen Sie ein Beispiel mit. So lässt sich klären, ob eine Website, ein Arbeitsablauf oder ein Werkzeug für Ihr Team der nächste Schritt ist.¦اختر جانباً تريد تحسينه وشارك مثالاً. يكفي ذلك لنقرّر هل الخطوة التالية موقع أم سير عمل أم أداة لفريقك.¦选一个想改善的地方，提供一个实际例子。这样就能判断下一步更适合做网站、工作流程还是团队工具。¦選一個想改善的地方，分享一個實際範例。這樣就能判斷下一步適合做網站、工作流程還是團隊工具。¦یک مورد را که می‌خواهید بهتر شود انتخاب کنید و یک مثال بیاورید. همین برای بررسی قدم بعدی کافی است، چه وب‌سایت باشد، چه گردش‌کار یا ابزاری برای تیم.
Can you work with what we already use?¦¿Puedes trabajar con lo que ya usamos?¦Können Sie mit unseren bestehenden Werkzeugen arbeiten?¦هل يمكنك العمل بالأدوات التي نستخدمها بالفعل؟¦可以继续用我们现有的网站和工具吗？¦可以繼續用我們現有的網站和工具嗎？¦می‌شود از سایت و ابزارهای فعلی استفاده کرد؟
Yes. An existing site, app or set of tools can be the starting point. What can be reused depends on how it’s built and what access is available.¦Sí. Podemos partir de un sitio, una aplicación o un conjunto de herramientas que ya tienes. Lo que se puede aprovechar depende de cómo esté construido y del acceso disponible.¦Ja. Eine bestehende Website, App oder Werkzeugsammlung kann der Ausgangspunkt sein. Was sich weiterverwenden lässt, hängt vom Aufbau und den verfügbaren Zugängen ab.¦نعم، يمكن البدء من موقع أو تطبيق أو أدوات موجودة. ما يمكن إعادة استخدامه يتوقف على طريقة بنائها والصلاحيات المتاحة.¦可以。现有网站、应用或工具都可以作为起点。哪些部分能复用，取决于原本的结构和访问权限。¦可以。現有網站、應用程式或工具都可以當作起點。哪些部分能沿用，取決於既有架構和存取權限。¦بله. سایت، اپ یا ابزارهای فعلی می‌توانند نقطهٔ شروع باشند. اینکه چه بخش‌هایی قابل‌استفاده‌اند به ساختار سیستم و دسترسی‌های موجود بستگی دارد.
When is AI a good fit?¦¿Cuándo tiene sentido usar IA?¦Wann ist KI sinnvoll?¦متى يكون الذكاء الاصطناعي مناسباً؟¦什么时候适合使用 AI？¦什麼時候適合使用 AI？¦چه زمانی هوش مصنوعی انتخاب مناسبی است؟
Start with a task that repeats and has useful examples. An assistant can answer common questions or sort requests, while your team reviews anything that needs judgment.¦Empieza con una tarea repetida de la que tengas buenos ejemplos. Un asistente puede contestar preguntas frecuentes o clasificar solicitudes, y tu equipo revisa lo que requiere criterio.¦Beginnen Sie mit einer wiederkehrenden Aufgabe und aussagekräftigen Beispielen. Ein Assistent kann häufige Fragen beantworten oder Anfragen sortieren. Ihr Team prüft, was eine Entscheidung erfordert.¦ابدأ بمهمة متكررة تتوفر لها أمثلة مفيدة. يستطيع المساعد الرد على الأسئلة الشائعة أو فرز الطلبات، ويراجع فريقك ما يحتاج إلى تقدير بشري.¦从有实例的重复任务开始。助手可以回答常见问题或整理请求，团队则审核需要人工判断的内容。¦從有範例的重複任務開始。助理可以回答常見問題或整理需求，團隊則審查需要人工判斷的內容。¦از کاری تکراری شروع کنید که نمونه‌های مشخصی دارد. دستیار می‌تواند به سؤال‌های رایج پاسخ دهد یا درخواست‌ها را دسته‌بندی کند و موارد نیازمند تصمیم‌گیری را به تیم بسپارد.
How are price and timeline decided?¦¿Cómo se definen el precio y el plazo?¦Wie werden Preis und Zeitrahmen festgelegt?¦كيف يتحدد السعر والجدول الزمني؟¦如何确定价格和工期？¦如何確定價格和時程？¦قیمت و زمان چطور مشخص می‌شوند؟
They’re based on the work you need, the tools involved and what’s included in the handover. You can review the proposed scope before deciding.¦Se definen según el trabajo que necesites, las herramientas implicadas y lo que deba incluir la entrega. Puedes revisar la propuesta antes de decidir.¦Das hängt von der nötigen Arbeit, den beteiligten Werkzeugen und den vereinbarten Ergebnissen ab. Vor der Entscheidung können Sie den vorgeschlagenen Umfang prüfen.¦يعتمدان على العمل المطلوب، والأدوات المعنية، وما يشمله التسليم. يمكنك مراجعة النطاق المقترح قبل اتخاذ قرارك.¦这取决于需要完成的工作、涉及的工具和要交付的内容。决定前可以先看拟定的项目范围。¦這取決於所需的工作、涉及的工具和交付內容。你可以先確認建議的專案範圍，再做決定。¦بر اساس کار موردنیاز، ابزارهای درگیر و موارد تحویلی مشخص می‌شوند. پیش از تصمیم‌گیری می‌توانید محدودهٔ پیشنهادی را بررسی کنید.
How can we work together?¦¿Cómo podemos trabajar juntos?¦Wie können wir zusammenarbeiten?¦كيف يمكننا العمل معاً؟¦我们可以怎样合作？¦我們可以怎麼合作？¦چطور می‌توانیم همکاری کنیم؟
Use the store if you want a starting design, explore services for a custom project, or send a collaboration request if your team needs help with work already in progress.¦Visita la tienda si necesitas un punto de partida, explora los servicios para un proyecto a medida o solicita una colaboración para una tarea que ya esté en marcha.¦Im Shop finden Sie Vorlagen als Ausgangspunkt. Für ein individuelles Projekt sehen Sie sich die Leistungen an. Für laufende Arbeiten können Sie eine Zusammenarbeit anfragen.¦تصفّح المتجر إذا أردت قالباً للبداية، أو راجع الخدمات لمشروع مخصّص، أو أرسل طلب تعاون إذا احتاج فريقك إلى دعم في عمل جارٍ.¦需要现成设计可以逛商店，需要定制项目可以看服务，团队已有项目需要帮忙也可以发合作请求。¦需要現成設計可以瀏覽商店，若有客製化專案可以查看服務，團隊已有專案需要協助也能提出合作需求。¦برای طرح آماده به فروشگاه بروید، برای پروژهٔ اختصاصی خدمات را ببینید و اگر پروژه‌ای در حال اجرا دارید، درخواست همکاری بفرستید.
`);

const progressIn = {
  es: (step, total) => `${step} de ${total}`,
  de: (step, total) => `${step} von ${total}`,
  ar: (step, total) => `${step} من ${total}`,
  'zh-cn': (step, total) => `第 ${step} 步，共 ${total} 步`,
  'zh-tw': (step, total) => `第 ${step} 步，共 ${total} 步`,
  fa: (step, total) => `${step} از ${total}`,
};

const productPageIn = {
  es: (page, total) => `Productos, página ${page} de ${total}`,
  de: (page, total) => `Produkte, Seite ${page} von ${total}`,
  ar: (page, total) => `المنتجات، الصفحة ${page} من ${total}`,
  'zh-cn': (page, total) => `产品，第 ${page} 页，共 ${total} 页`,
  'zh-tw': (page, total) => `產品，第 ${page} 頁，共 ${total} 頁`,
  fa: (page, total) => `محصولات، صفحهٔ ${page} از ${total}`,
};

const names = {
  ar: ['ياسين', 'ياسين سروقد'],
  fa: ['یاسین', 'یاسین سروقد'],
};
const uiKeys = {
  Home: 'home', Services: 'services', Guides: 'guides', Store: 'store', Work: 'work',
  Journal: 'journal', JOURNAL: 'journal', About: 'about', Contact: 'contact', Menu: 'menu',
  'Skip to content': 'skip', 'Light mode': 'light', 'Dark mode': 'dark', Next: 'next',
  Back: 'back', Project: 'project', Service: 'service', 'Privacy Policy': 'privacy',
  'Discuss your project': 'project', 'By quote': 'byQuote',
};
const progressLabels = ['Project', 'Goals', 'Scope', 'Review'];
const primaryWorkNames = {
  'ys-ai-syndicate': 'AI operations workspace',
};
const homeJournalLeads = [
  'A useful AI system starts with a task you can explain and examples you can test.',
  'Clarify what moves between tools and who handles it when the usual process breaks.',
  'Help people understand what you offer and know what will happen when they act.',
];

export function sharedProfileCopy({region, copy, path = ''}) {
  const language = region.language;
  const column = languages.indexOf(language) + 1;
  if (!column) return [];
  const route = path.replace(/^\/+|\/+$/g, '').split('/')[0];
  const [name, fullName] = names[language] ?? ['Yasin', 'Yasin Sarveghad'];
  const messages = new Map([
    ...Object.entries(uiKeys).map(([phrase, key]) => [phrase, copy.ui[key]]),
    ...actions.map(row => [row[0], row[column]]),
    ['Yasin', name],
    ['Yasin Sarveghad', fullName],
    ['Name', copy.request.name],
    ['Email', copy.request.email],
    ['(optional)', '(' + copy.request.optional + ')'],
    ...Object.entries(en.services).flatMap(([id, original]) => [
      [original.name, copy.services[id].name], [original.summary, copy.services[id].summary],
    ]),
  ]);
  for (const row of contact) messages.set(row[0], row[column]);
  messages.set('Request: ', messages.get('Request') + ': ');
  if (!route) {
    for (const row of [...home, ...homeCoverage, ...faq]) messages.set(row[0], row[column]);
    en.journal.entries.forEach(([heading, lead], index) => {
      const [nextHeading, nextLead] = copy.journal.entries[index];
      messages.set(heading, nextHeading);
      messages.set(lead, nextLead);
      messages.set(homeJournalLeads[index], nextLead);
    });
    messages.set('Explore the journal.', messages.get('Explore the journal'));
    messages.set('Practical notes on AI systems, automation and digital design.', copy.journal.lead);
  }
  if (route === 'about') {
    for (const row of about) messages.set(row[0], row[column]);
    messages.set('Designer and developer of digital products and AI systems.', copy.about.lead);
  }
  if (!route || route === 'work') {
    for (const entry of projects) {
      const target = entry[language]??entry.en;
      messages.set(entry.en.caption,target.caption);
      const next = copy.work.entries[entry.slug];
      if (!next) continue;
      const [title, lead] = next;
      messages.set(entry.en.title, title);
      if (primaryWorkNames[entry.slug]) messages.set(primaryWorkNames[entry.slug], title);
      messages.set(entry.en.intro, lead);
    }
  }
  const format = new Intl.NumberFormat(region.code);
  if (!route) {
    messages.set('Product page {page} of {total}', productPageIn[language]('{page}', '{total}'));
    for (let week = 1; week <= 6; week++) {
      const numeral = format.format(week);
      const label = {
        es: 'S' + numeral, de: 'W' + numeral, ar: 'أ' + numeral,
        'zh-cn': numeral + '周', 'zh-tw': numeral + '週', fa: 'ه‍' + numeral,
      };
      messages.set('W' + week, label[language]);
    }
  }
  progressLabels.forEach((step, index) => {
    const number = format.format(index + 1);
    const count = format.format(progressLabels.length);
    messages.set(`${index + 1} of ${progressLabels.length} · ${step}`, `${progressIn[language](number, count)} · ${messages.get(step)}`);
  });

  // The Swiss spelling rule also applies to this adapter's own legacy phrases.
  const swiss = region.code === 'de-CH';
  return Array.from(messages, ([key, value]) => [key, swiss ? value?.replaceAll('ß', 'ss').replaceAll('ẞ', 'SS') : value])
    .filter(([key, value]) => value && key !== value);
}
