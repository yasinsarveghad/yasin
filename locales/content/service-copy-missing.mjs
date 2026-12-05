import {requestOptions} from '../../concept-02/service-request-options.mjs';

const requestLabels = [
  'Service request · Yasin', 'Request sent · Yasin', 'Request sent.', 'Thanks for sharing your project.',
  'Your consultation', 'I’ll email you within 24 hours to discuss your project and next steps.',
  'Tell me about your project', 'Share what you have in mind. I’ll reply by email.',
  'Project details', 'Project goal', 'What should be included?', 'About your project',
  'What should work better? Share an example if you can.', 'Name', 'Email',
  'Add a reference link', 'Reference link', 'I’ll use your email to reply.',
  'Review and send the draft in your email app.', '{plan} plan', 'Goal', 'Scope',
  'What happens next', 'I’ll review your brief', 'You’ll get a reply with next steps',
  'Not selected yet', 'Enter a value.', 'Use a link that starts with https:// or http://.',
  'We couldn’t confirm delivery. Try again.', 'Choose a service plan',
  'Service request for {service}', 'Service', 'Plan', 'Reference',
  'Yasin · Home', 'Back to plans', 'Back to services', 'Service request', 'Optional', 'Required',
  'Continue to email', 'Send request', 'Sending…', 'Send the draft from your email app to complete your request.',
  'Change', 'Your request', 'Enter a valid email address.', 'Choose a project goal.',
];

const requestText = {
  es: [
    'Solicitud de servicio · Yasin', 'Solicitud enviada · Yasin', 'Solicitud enviada.', 'Gracias por contarme tu proyecto.',
    'Tu consulta', 'Te escribiré en un plazo de 24 horas para comentar tu proyecto y los pasos siguientes.',
    'Cuéntame sobre tu proyecto', 'Cuéntame lo que tienes en mente. Te responderé por correo.',
    'Detalles del proyecto', 'Objetivo del proyecto', '¿Qué necesitas incluir?', 'Sobre tu proyecto',
    '¿Qué debería funcionar mejor? Si puedes, comparte un ejemplo.', 'Nombre', 'Correo electrónico',
    'Añadir un enlace de referencia', 'Enlace de referencia', 'Usaré tu correo para responderte.',
    'Revisa y envía el borrador en tu aplicación de correo.', 'Plan {plan}', 'Objetivo', 'Alcance',
    'Qué sigue', 'Revisaré tu solicitud', 'Recibirás una respuesta con los siguientes pasos',
    'Aún sin seleccionar', 'Completa este campo.', 'Usa un enlace que empiece por https:// o http://.',
    'No pude confirmar la entrega. Inténtalo de nuevo.', 'Elige un plan de servicio',
    'Solicitud de servicio para {service}', 'Servicio', 'Plan', 'Referencia',
    'Yasin · Inicio', 'Volver a los planes', 'Volver a servicios', 'Solicitud de servicio', 'Opcional', 'Obligatorio',
    'Continuar al correo', 'Enviar solicitud', 'Enviando…', 'Envía el borrador desde tu aplicación de correo para completar la solicitud.',
    'Cambiar', 'Tu solicitud', 'Introduce un correo electrónico válido.', 'Elige un objetivo para el proyecto.',
  ],
  de: [
    'Leistungsanfrage · Yasin', 'Anfrage gesendet · Yasin', 'Anfrage gesendet.', 'Danke für die Informationen zu Ihrem Projekt.',
    'Ihre Beratung', 'Ich schreibe Ihnen innerhalb von 24 Stunden, um Ihr Projekt und die nächsten Schritte zu besprechen.',
    'Erzählen Sie mir von Ihrem Projekt', 'Beschreiben Sie Ihr Vorhaben. Ich antworte Ihnen per E-Mail.',
    'Projektdetails', 'Projektziel', 'Was soll enthalten sein?', 'Ihr Projekt',
    'Was soll besser funktionieren? Nennen Sie möglichst ein Beispiel.', 'Name', 'E-Mail',
    'Referenzlink hinzufügen', 'Referenzlink', 'Ich nutze Ihre E-Mail-Adresse für meine Antwort.',
    'Prüfen und versenden Sie den Entwurf in Ihrer E-Mail-App.', 'Paket {plan}', 'Ziel', 'Umfang',
    'So geht es weiter', 'Ich prüfe Ihre Anfrage', 'Sie erhalten eine Antwort mit den nächsten Schritten',
    'Noch nicht ausgewählt', 'Füllen Sie dieses Feld aus.', 'Verwenden Sie einen Link, der mit https:// oder http:// beginnt.',
    'Die Zustellung konnte nicht bestätigt werden. Versuchen Sie es erneut.', 'Leistungspaket wählen',
    'Leistungsanfrage für {service}', 'Leistung', 'Paket', 'Referenz',
    'Yasin · Startseite', 'Zurück zu den Paketen', 'Zurück zu den Leistungen', 'Leistungsanfrage', 'Optional', 'Erforderlich',
    'Weiter zur E-Mail-App', 'Anfrage senden', 'Wird gesendet…', 'Senden Sie den Entwurf aus Ihrer E-Mail-App, um die Anfrage abzuschließen.',
    'Ändern', 'Ihre Anfrage', 'Geben Sie eine gültige E-Mail-Adresse ein.', 'Wählen Sie ein Projektziel.',
  ],
  ar: [
    'طلب خدمة · ياسين', 'أُرسل الطلب · ياسين', 'أُرسل الطلب.', 'شكراً لمشاركتك تفاصيل مشروعك.',
    'استشارتك', 'سأراسلك خلال 24 ساعة لمناقشة مشروعك والخطوات التالية.',
    'أخبرني عن مشروعك', 'شاركني ما تفكّر فيه. سأرد عليك عبر البريد الإلكتروني.',
    'تفاصيل المشروع', 'هدف المشروع', 'ما الذي تريد تضمينه؟', 'نبذة عن مشروعك',
    'ما الذي تريد أن يعمل بشكل أفضل؟ أضف مثالاً إن أمكن.', 'الاسم', 'البريد الإلكتروني',
    'أضف رابطاً مرجعياً', 'الرابط المرجعي', 'سأرد على عنوان البريد الإلكتروني الذي تزوّدني به.',
    'راجع المسودة وأرسلها من تطبيق البريد الإلكتروني.', 'باقة {plan}', 'الهدف', 'النطاق',
    'ما الخطوات التالية؟', 'سأراجع طلبك', 'ستتلقى رداً يتضمن الخطوات التالية',
    'لم يُحدّد بعد', 'أكمل هذا الحقل.', 'استخدم رابطاً يبدأ بـ https:// أو http://.',
    'تعذّر تأكيد التسليم. حاول مجدداً.', 'اختر باقة خدمة',
    'طلب خدمة {service}', 'الخدمة', 'الباقة', 'المرجع',
    'ياسين · الرئيسية', 'العودة إلى الباقات', 'العودة إلى الخدمات', 'طلب خدمة', 'اختياري', 'مطلوب',
    'المتابعة إلى البريد الإلكتروني', 'إرسال الطلب', 'جارٍ الإرسال…', 'أرسل المسودة من تطبيق البريد الإلكتروني لإكمال الطلب.',
    'تغيير', 'طلبك', 'أدخل عنوان بريد إلكتروني صالحاً.', 'اختر هدف المشروع.',
  ],
  'zh-cn': [
    '服务咨询 · Yasin', '需求已提交 · Yasin', '需求已提交。', '感谢分享你的项目。',
    '你的项目咨询', '我会在 24 小时内发送邮件，与你讨论项目和后续步骤。',
    '聊聊你的项目', '告诉我你的想法。我会通过邮件回复。',
    '项目详情', '项目目标', '希望包含哪些内容？', '关于你的项目',
    '你希望哪些地方更好用？可以的话，请举个例子。', '姓名', '电子邮箱',
    '添加参考链接', '参考链接', '我会通过你提供的邮箱联系你。',
    '请在邮件应用中检查并发送草稿。', '{plan}方案', '目标', '范围',
    '接下来会怎样', '我会查看项目需求', '你将收到包含后续步骤的回复',
    '尚未选择', '请填写此项。', '请使用以 https:// 或 http:// 开头的链接。',
    '未能确认送达，请重试。', '请选择服务方案',
    '{service}服务咨询', '服务', '方案', '参考资料',
    'Yasin · 首页', '返回方案列表', '返回服务列表', '服务咨询', '选填', '必填',
    '转到邮件应用', '提交需求', '正在发送…', '请在邮件应用中发送草稿，以完成咨询。',
    '更改', '你的需求', '请输入有效的邮箱地址。', '请选择项目目标。',
  ],
  'zh-tw': [
    '服務詢問 · Yasin', '需求已送出 · Yasin', '需求已送出。', '謝謝你分享專案資訊。',
    '你的專案詢問', '我會在 24 小時內寄信，與你討論專案和後續步驟。',
    '聊聊你的專案', '告訴我你的想法。我會透過電子郵件回覆。',
    '專案詳情', '專案目標', '希望包含哪些內容？', '關於你的專案',
    '你希望哪些地方更好用？如果方便，請分享一個例子。', '姓名', '電子郵件',
    '新增參考連結', '參考連結', '我會透過你提供的電子郵件聯繫你。',
    '請在電子郵件應用程式中檢查並寄出草稿。', '{plan}方案', '目標', '範圍',
    '接下來會怎樣', '我會查看你的專案需求', '你會收到包含後續步驟的回覆',
    '尚未選取', '請填寫此欄。', '請使用以 https:// 或 http:// 開頭的連結。',
    '目前無法確認是否送達，請再試一次。', '請選擇服務方案',
    '{service}服務詢問', '服務', '方案', '參考資料',
    'Yasin · 首頁', '返回方案列表', '返回服務列表', '服務詢問', '選填', '必填',
    '前往電子郵件應用程式', '送出需求', '正在寄送…', '請在電子郵件應用程式中寄出草稿，完成詢問。',
    '變更', '你的需求', '請輸入有效的電子郵件地址。', '請選擇專案目標。',
  ],
};

const choices = {
  es: {
    websites: ['Recibir consultas', 'Mostrar proyectos', 'Explicar servicios', 'Páginas de servicios', 'Formulario de contacto', 'Portafolio', 'Edición de contenido', 'Temas claro y oscuro', 'Varios idiomas', 'Conexiones con herramientas o datos'],
    'interface-design': ['Mejorar un recorrido de usuario', 'Diseñar una interfaz nueva', 'Rediseñar una interfaz', 'Recorridos de usuario', 'Esquemas de pantalla', 'Kit de interfaz a medida', 'Prototipo'],
    'ai-systems': ['Atender a clientes', 'Ayudar a mi equipo', 'Añadir IA a un producto', 'Fuentes de conocimiento', 'Conexiones con herramientas', 'Aprobación humana', 'Evaluación'],
    dashboards: ['Hacer seguimiento de las operaciones', 'Reunir datos', 'Crear un panel de administración', 'Vistas del panel', 'Roles y permisos', 'Integración de datos', 'Prototipo', 'Filtros y vistas de detalle'],
    software: ['Crear una herramienta interna', 'Lanzar un producto para clientes', 'Sustituir un proceso manual', 'Flujos principales', 'Roles de usuario', 'Conexiones de sistemas', 'Configuración y entrega'],
    'mobile-apps': ['Lanzar una app nueva', 'Ampliar un sitio web existente', 'Mejorar la experiencia móvil', 'iOS', 'Android', 'Conectar los sistemas actuales', 'Preparar el lanzamiento'],
    'technical-support': ['Corregir un error', 'Mejorar el rendimiento', 'Restablecer una conexión', 'Formulario o navegación', 'Diseño o comportamiento adaptable', 'Integración', 'Pruebas de regresión'],
    motion: ['Guiar a los usuarios', 'Dar respuesta visual a las acciones', 'Afinar las transiciones', 'Estados de interacción', 'Transiciones entre páginas', 'Prototipo de animación', 'Especificaciones de animación'],
    automation: ['Reducir el trabajo manual', 'Sincronizar herramientas', 'Mejorar las aprobaciones', 'Disparadores y reglas', 'Conexiones con herramientas', 'Revisión humana', 'Gestión de errores'],
    consulting: ['Mejorar un proceso', 'Definir un proyecto', 'Comparar alternativas', 'Mapa del proceso', 'Taller de equipo', 'Hoja de ruta', 'Indicadores de éxito'],
  },
  de: {
    websites: ['Anfragen erhalten', 'Projekte präsentieren', 'Leistungen erklären', 'Leistungsseiten', 'Kontaktformular', 'Portfolio', 'Inhalte bearbeiten', 'Helles und dunkles Design', 'Mehrere Sprachen', 'Anbindung von Werkzeugen oder Daten'],
    'interface-design': ['Einen Benutzerablauf verbessern', 'Neue Oberfläche gestalten', 'Eine Oberfläche überarbeiten', 'Benutzerabläufe', 'Wireframes', 'Individuelles UI-Kit', 'Prototyp'],
    'ai-systems': ['Kunden betreuen', 'Mein Team unterstützen', 'Ein Produkt um KI erweitern', 'Wissensquellen', 'Anbindung von Werkzeugen', 'Menschliche Freigabe', 'Evaluation'],
    dashboards: ['Betrieb im Blick behalten', 'Daten zusammenführen', 'Administrationsbereich erstellen', 'Dashboard-Ansichten', 'Rollen und Zugriff', 'Datenintegration', 'Prototyp', 'Filter und Detailansichten'],
    software: ['Internes Werkzeug entwickeln', 'Produkt für Kunden einführen', 'Manuellen Prozess ersetzen', 'Kernabläufe', 'Benutzerrollen', 'Systemanbindungen', 'Einrichtung und Übergabe'],
    'mobile-apps': ['Neue App veröffentlichen', 'Eine vorhandene Website erweitern', 'Ein mobiles Erlebnis verbessern', 'iOS', 'Android', 'Vorhandene Systeme anbinden', 'Veröffentlichung vorbereiten'],
    'technical-support': ['Fehler beheben', 'Leistung verbessern', 'Verbindung wiederherstellen', 'Formular oder Navigation', 'Layout oder responsives Verhalten', 'Integration', 'Regressionstests'],
    motion: ['Nutzer führen', 'Rückmeldung anzeigen', 'Übergänge verbessern', 'Interaktionszustände', 'Seitenübergänge', 'Bewegungsprototyp', 'Spezifikationen zur Animation'],
    automation: ['Manuelle Arbeit verringern', 'Werkzeuge synchronisieren', 'Freigaben verbessern', 'Auslöser und Regeln', 'Anbindung von Werkzeugen', 'Menschliche Prüfung', 'Fehlerbehandlung'],
    consulting: ['Einen Prozess verbessern', 'Projektumfang bestimmen', 'Optionen vergleichen', 'Prozess abbilden', 'Teamworkshop', 'Fahrplan', 'Erfolgskriterien'],
  },
  ar: {
    websites: ['تلقي طلبات العملاء', 'عرض الأعمال', 'شرح الخدمات', 'صفحات الخدمات', 'نموذج التواصل', 'معرض الأعمال', 'تحرير المحتوى', 'الوضع الفاتح والداكن', 'لغات متعددة', 'ربط الأدوات أو البيانات'],
    'interface-design': ['تحسين مسار المستخدم', 'تصميم واجهة جديدة', 'إعادة تصميم واجهة', 'مسارات المستخدم', 'مخططات أولية للواجهة', 'مكوّنات واجهة مخصصة', 'نموذج أولي'],
    'ai-systems': ['دعم العملاء', 'مساعدة فريقي', 'إضافة الذكاء الاصطناعي إلى منتج', 'مصادر المعرفة', 'ربط الأدوات', 'موافقة بشرية', 'التقييم'],
    dashboards: ['متابعة العمليات', 'جمع البيانات في مكان واحد', 'إنشاء لوحة إدارة', 'واجهات لوحة المتابعة', 'الأدوار وصلاحيات الوصول', 'تكامل البيانات', 'نموذج أولي', 'المرشحات وعروض التفاصيل'],
    software: ['إنشاء أداة داخلية', 'إطلاق منتج للعملاء', 'استبدال إجراء يدوي', 'مسارات العمل الرئيسية', 'أدوار المستخدمين', 'ربط الأنظمة', 'الإعداد والتسليم'],
    'mobile-apps': ['إطلاق تطبيق جديد', 'توسعة موقع حالي', 'تحسين تجربة الهاتف', 'iOS', 'أندرويد', 'ربط الأنظمة الحالية', 'الاستعداد للنشر'],
    'technical-support': ['إصلاح خلل', 'تحسين الأداء', 'استعادة الاتصال', 'نموذج أو تنقّل', 'تخطيط أو تجاوب الواجهة', 'تكامل', 'اختبارات عدم تكرار الخلل'],
    motion: ['إرشاد المستخدمين', 'عرض استجابة الواجهة', 'تحسين الانتقالات', 'حالات التفاعل', 'الانتقالات بين الصفحات', 'نموذج لحركة الواجهة', 'مواصفات الحركة'],
    automation: ['تقليل العمل اليدوي', 'مزامنة الأدوات', 'تحسين الموافقات', 'المحفّزات والقواعد', 'ربط الأدوات', 'مراجعة بشرية', 'معالجة الأخطاء'],
    consulting: ['تحسين إجراء', 'تحديد نطاق مشروع', 'مقارنة الخيارات', 'رسم مسار العمل', 'ورشة للفريق', 'خارطة الطريق', 'مؤشرات النجاح'],
  },
  'zh-cn': {
    websites: ['接收业务咨询', '展示案例', '介绍服务', '服务页面', '联系表单', '作品展示', '编辑内容', '浅色与深色主题', '多语言', '连接工具或数据'],
    'interface-design': ['优化用户操作流程', '设计新界面', '重新设计现有界面', '用户流程', '线框图', '定制界面组件库', '原型'],
    'ai-systems': ['为客户提供支持', '为团队提供帮助', '为产品添加 AI', '知识来源', '连接工具', '人工审批', '评估'],
    dashboards: ['跟踪运营', '汇总数据', '搭建管理后台', '仪表盘视图', '角色与访问权限', '数据集成', '原型', '筛选器与明细视图'],
    software: ['开发内部工具', '发布面向客户的产品', '替代手动流程', '核心工作流', '用户角色', '系统连接', '部署与交接'],
    'mobile-apps': ['发布新应用', '扩展现有网站', '改善移动端体验', 'iOS', 'Android', '接入现有系统', '发布准备'],
    'technical-support': ['修复故障', '改善性能', '恢复连接', '表单或导航', '布局或响应式行为', '集成', '回归检查'],
    motion: ['引导用户操作', '显示操作反馈', '优化过渡效果', '交互状态', '页面切换过渡', '动效原型', '动效规范'],
    automation: ['减少手动工作', '同步工具', '改善审批流程', '触发条件与规则', '连接工具', '人工审核', '错误处理'],
    consulting: ['改善现有流程', '明确项目范围', '比较不同方案', '梳理流程', '团队研讨', '路线图', '成功衡量指标'],
  },
  'zh-tw': {
    websites: ['接收商務詢問', '展示案例', '介紹服務', '服務頁面', '聯絡表單', '作品集', '編輯內容', '淺色與深色主題', '多語言', '串接工具或資料'],
    'interface-design': ['改善使用者操作流程', '設計新介面', '重新設計現有介面', '使用者流程', '線框稿', '客製介面元件庫', '原型'],
    'ai-systems': ['提供客戶支援', '協助團隊', '為產品新增 AI', '知識來源', '串接工具', '人工核准', '評估'],
    dashboards: ['追蹤營運', '彙整資料', '建立管理後台', '儀表板檢視', '角色與存取權限', '資料整合', '原型', '篩選與檢視明細'],
    software: ['開發內部工具', '推出面向客戶的產品', '替代手動流程', '核心工作流程', '使用者角色', '系統串接', '部署與移交'],
    'mobile-apps': ['推出新應用程式', '擴充現有網站', '改善行動裝置體驗', 'iOS', 'Android', '串接現有系統', '發布準備'],
    'technical-support': ['修正錯誤', '改善效能', '恢復連線', '表單或導覽', '版面或響應式行為', '系統整合', '回歸檢查'],
    motion: ['引導使用者操作', '顯示操作回饋', '調整轉場效果', '互動狀態', '頁面轉場', '動畫原型', '動畫規格'],
    automation: ['減少手動工作', '同步工具', '改善核准流程', '觸發條件與規則', '串接工具', '人工審核', '錯誤處理'],
    consulting: ['改善現有流程', '確定專案範圍', '比較不同方案', '整理流程', '團隊工作坊', '路線圖', '成功衡量指標'],
  },
};

const demoLabels = [
  'One-time card', 'Welcome, Jeff', 'Cards', 'Stocks', 'Cryptos', 'Cashback',
  'Personal Account', 'Balance', 'Cash', 'Dollar', 'Euro', '{count} stocks',
  'Main', 'Gold', 'Black', 'Debit', 'Virtual', 'Credit', 'Featured', '{rate} cashback',
  'Test', 'Prepare', 'Release', 'Bank tab Overview', 'Bank tab Cards', 'Bank tab Stocks', 'Bank tab Cryptos', 'Bank tab Cashback',
];

const demoText = {
  fa: [
    'کارت یک‌بارمصرف', 'جف، خوش آمدید', 'کارت‌ها', 'سهام', 'رمزارزها', 'بازگشت وجه',
    'حساب شخصی', 'موجودی', 'وجه نقد', 'دلار', 'یورو', '{count} سهم',
    'اصلی', 'طلایی', 'مشکی', 'برداشت', 'مجازی', 'اعتباری', 'پیشنهادهای ویژه', '{rate} بازگشت وجه',
    'تست', 'آماده‌سازی', 'انتشار', 'خانه', 'کارت‌ها', 'سهام', 'رمزارز', 'بازگشت',
  ],
  es: [
    'Tarjeta de un solo uso', 'Hola, Jeff', 'Tarjetas', 'Acciones', 'Criptomonedas', 'Reembolsos',
    'Cuenta personal', 'Saldo', 'Efectivo', 'Dólar', 'Euro', '{count} acciones',
    'Principal', 'Oro', 'Negra', 'Débito', 'Virtual', 'Crédito', 'Destacados', '{rate} de reembolso',
    'Probar', 'Preparar', 'Publicar', 'Inicio', 'Tarjetas', 'Bolsa', 'Cripto', 'Reembolso',
  ],
  de: [
    'Einmalkarte', 'Hallo, Jeff', 'Karten', 'Aktien', 'Kryptowährungen', 'Cashback',
    'Privatkonto', 'Guthaben', 'Bargeld', 'Dollar', 'Euro', '{count} Aktien',
    'Hauptkarte', 'Gold', 'Schwarz', 'Debit', 'Virtuell', 'Kredit', 'Ausgewählt', '{rate} Cashback',
    'Testen', 'Vorbereiten', 'Veröffentlichen', 'Start', 'Karten', 'Aktien', 'Krypto', 'Bonus',
  ],
  ar: [
    'بطاقة للاستخدام مرة واحدة', 'مرحباً، جيف', 'البطاقات', 'الأسهم', 'العملات الرقمية', 'استرداد نقدي',
    'الحساب الشخصي', 'الرصيد', 'نقد', 'دولار', 'يورو', '{count} أسهم',
    'الرئيسية', 'ذهبية', 'سوداء', 'خصم', 'افتراضية', 'ائتمان', 'عروض مميزة', 'استرداد نقدي {rate}',
    'اختبار', 'إعداد', 'نشر', 'ملخص', 'بطاقات', 'أسهم', 'كريبتو', 'استرداد',
  ],
  'zh-cn': [
    '一次性卡片', '你好，Jeff', '卡片', '股票', '加密货币', '返现',
    '个人账户', '余额', '现金', '美元', '欧元', '{count} 只股票',
    '主卡', '金卡', '黑卡', '借记', '虚拟卡', '信用卡', '精选', '返现 {rate}',
    '测试', '准备', '发布', '总览', '卡片', '股票', '加密', '返现',
  ],
  'zh-tw': [
    '一次性卡片', '你好，Jeff', '卡片', '股票', '加密貨幣', '現金回饋',
    '個人帳戶', '餘額', '現金', '美元', '歐元', '{count} 檔股票',
    '主卡', '金卡', '黑卡', '簽帳金融卡', '虛擬卡', '信用卡', '精選', '現金回饋 {rate}',
    '測試', '準備', '發布', '總覽', '卡片', '股票', '加密', '回饋',
  ],
};

function rows(english, translations) {
  if (english.length !== translations.length) throw new Error('The service copy and its translation need matching labels.');
  return english.map((phrase, index) => [phrase, translations[index]]);
}

export function missingServiceCopy(language, path) {
  if (path === 'services/mobile-apps' && demoText[language]) return rows(demoLabels, demoText[language]);
  if (path !== 'services/request' || !requestText[language]) return [];
  const labels = rows(requestLabels, requestText[language]);
  for (const [id, {goals, scope}] of Object.entries(requestOptions)) {
    labels.push(...rows([...goals, ...scope].map(([, phrase]) => phrase), choices[language][id]));
  }
  return labels;
}
