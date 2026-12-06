import {catalogueCopy} from './commerce.mjs';
import {storeCollections} from './store-collections.mjs';
import arabic from './content/ar-store.mjs';
import german from './content/de-store.mjs';
import spanish from './content/es-store.mjs';
import simplifiedChinese from './content/zh-cn-store.mjs';
import traditionalChinese from './content/zh-tw-store.mjs';

// Source labels come from the original Store and order preview. The runtime
// renders these strings inside the same controls and keeps provider IDs and
// currency values stable when the selected language changes.
const phrases = `Buy|Kaufen|Comprar|شراء|购买|購買
View|Ansehen|Ver|عرض|查看|查看
Editor sections|Bearbeitungsbereiche|Secciones del editor|أقسام المحرّر|编辑器分区|編輯器區段
Preview device|Vorschaugerät|Dispositivo de vista previa|جهاز المعاينة|预览设备|預覽裝置
Logo|Logo|Logotipo|الشعار|标志|標誌
System font|Systemschrift|Tipografía del sistema|خط النظام|系统字体|系統字體
MM / YY|MM / JJ|MM / AA|الشهر / السنة|月 / 年|月 / 年
Grid|Raster|Cuadrícula|شبكة|网格|格線
Spectrum|Farbspektrum|Espectro|طيف|色谱|色譜
Sliders|Schieberegler|Deslizadores|أشرطة تمرير|滑块|滑桿
Yellow|Gelb|Amarillo|أصفر|黄色|黃色
Sell products|Produkte verkaufen|Vender productos|بيع المنتجات|销售商品|銷售商品
Get enquiries|Anfragen erhalten|Recibir consultas|استقبال الاستفسارات|获取咨询|接收詢問
Showcase the brand|Die Marke präsentieren|Presentar la marca|عرض العلامة|展示品牌|展示品牌
Start with Aspectly Pro for a Framer storefront, Shoply Pro for a Webflow shop, Coachly for a service site, or MindSpring for a software launch.|Sehen Sie sich Aspectly Pro für einen Framer-Shop, Shoply Pro für einen Webflow-Shop, Coachly für eine Dienstleistungswebsite oder MindSpring für eine Softwareeinführung an.|Para una tienda en Framer, empieza por Aspectly Pro. Para Webflow, prueba Shoply Pro. Para un sitio de servicios, mira Coachly y, para presentar software, MindSpring.|ابدأ بـ Aspectly Pro لمتجر على Framer، أو Shoply Pro لمتجر على Webflow، أو Coachly لموقع خدمات، أو MindSpring لإطلاق منتج برمجي.|Framer 店铺可以从 Aspectly Pro 开始，Webflow 店铺可以考虑 Shoply Pro。服务网站可选 Coachly，软件发布则可以考虑 MindSpring。|Framer 商店可從 Aspectly Pro 開始，Webflow 商店可參考 Shoply Pro。服務網站可選 Coachly，推出軟體可參考 MindSpring。
Are you building a storefront, a service site, or a software landing page? Which platform do you prefer?|Planen Sie einen Onlineshop, eine Dienstleistungswebsite oder eine Landingpage für Software? Welche Plattform bevorzugen Sie?|¿Estás creando una tienda, un sitio de servicios o una página para presentar software? ¿Qué plataforma prefieres?|هل تبني متجراً أم موقع خدمات أم صفحة تعريف بمنتج برمجي؟ ما المنصّة التي تفضّلها؟|您要做网店、服务网站，还是软件产品落地页？您更喜欢哪个平台？|您要建立網路商店、服務網站，還是軟體產品到達頁？您偏好哪個平台？
For repeated questions, start with a knowledge-based assistant. If it needs to change records or contact customers, start with human approval for those actions.|Für wiederkehrende Fragen eignet sich ein Assistent mit freigegebenen Wissensquellen. Änderungen an Daten oder Nachrichten an Kunden sollten zunächst von einer Person freigegeben werden.|Para preguntas repetidas, empieza con un asistente conectado a tus fuentes. Si necesita modificar registros o contactar a clientes, incorpora primero una aprobación humana.|للأسئلة المتكرّرة، ابدأ بمساعد يستند إلى مصادر معرفتك. إذا احتاج إلى تعديل السجلات أو التواصل مع العملاء، اشترط الموافقة البشرية أولاً.|对于重复问题，可从基于知识库的助手做起。如果需要修改记录或联系客户，先为此类操作加上人工审批。|遇到重複問題，可由連接知識庫的助理開始。如果需要修改紀錄或聯絡顧客，先安排人工核准這些操作。
What is the first task the assistant should handle, and where will people use it?|Welche Aufgabe soll der Assistent zuerst übernehmen und wo wird er genutzt?|¿Cuál será la primera tarea del asistente y dónde lo usarán las personas?|ما أول مهمة تريد أن يتولاها المساعد، وأين سيستخدمه الجمهور؟|您希望助手先处理什么任务？人们会在哪里使用它？|您希望助理先處理什麼任務？大家會在哪裡使用它？
Begin with fixed rules in a tool such as n8n for repeatable steps. Add AI only where a step genuinely needs to interpret or classify information.|Beginnen Sie mit festen Regeln in einem Werkzeug wie n8n. Setzen Sie KI dort ein, wo Informationen eingeordnet oder interpretiert werden müssen.|Empieza con reglas fijas en una herramienta como n8n. Incorpora IA en los pasos que necesiten interpretar o clasificar información.|ابدأ بقواعد ثابتة في أداة مثل n8n للخطوات المتكرّرة. أضف الذكاء الاصطناعي للخطوات التي تحتاج فعلاً إلى تفسير المعلومات أو تصنيفها.|重复步骤可以从 n8n 等工具中的固定规则做起。需要理解或分类信息时，再加入 AI。|重複步驟可從 n8n 等工具的固定規則著手。需要解讀或分類資訊時，再加入 AI。
What starts the process today, which tools does it touch, and what should be ready at the end?|Was startet den Ablauf, welche Werkzeuge sind beteiligt und was soll am Ende bereitstehen?|¿Qué inicia el proceso hoy, qué herramientas intervienen y qué resultado debe quedar listo?|ما الذي يبدأ العملية اليوم، وما الأدوات التي تمرّ بها، وما النتيجة المطلوبة؟|当前流程如何触发，会涉及哪些工具，最后需要得到什么结果？|目前流程如何觸發、會經過哪些工具，最後需要得到什麼成果？
Choose an interactive prototype if you still need to test the workflow. Choose an MVP when the main task is clear and users need to do it with real data.|Ein interaktiver Prototyp eignet sich zum Testen des Ablaufs. Eine erste funktionsfähige Version passt, wenn die Kernaufgabe feststeht und mit echten Daten erledigt werden soll.|Usa un prototipo interactivo para probar el flujo. Si la tarea principal está clara y requiere datos reales, desarrolla una primera versión funcional.|اختر نموذجاً تفاعلياً إذا كنت ما زلت تختبر سير العمل. وإذا كانت المهمة الأساسية واضحة وتحتاج إلى بيانات حقيقية، فابدأ بنسخة أولية قابلة للاستخدام.|还需要测试流程时，可以选择交互原型。主要任务明确并需要真实数据时，可以开发首个可用版本。|還需要測試流程時，可選擇互動原型。核心任務明確且需要真實資料時，可開發第一個可用版本。
Who is the main user, and what is the one task the first version must support?|Wer soll das Produkt hauptsächlich nutzen und welche Aufgabe muss die erste Version unterstützen?|¿Quién usará el producto y qué tarea debe resolver la primera versión?|من المستخدم الأساسي، وما المهمة التي يجب أن تدعمها النسخة الأولى؟|谁是主要用户？首个版本必须支持哪一项任务？|誰是主要使用者？第一個版本必須支援哪一項任務？
Get started|Beginnen|Empezar|البدء|开始|開始
View {product}|{product} ansehen|Ver {product}|عرض {product}|查看{product}|查看 {product}
View product: {product}|Produkt ansehen: {product}|Ver producto: {product}|عرض المنتج: {product}|查看商品：{product}|查看商品：{product}
View product|Produkt ansehen|Ver producto|عرض المنتج|查看商品|查看商品
Search templates|Vorlagen suchen|Buscar plantillas|البحث عن قوالب|搜索模板|搜尋版型
Try searching SaaS, startup, business…|Nach SaaS, Start-ups oder Unternehmen suchen …|Buscar SaaS, startups o negocios…|ابحث عن البرمجيات أو الشركات الناشئة…|搜索 SaaS、创业公司、企业…|搜尋 SaaS、新創公司、企業…
Explore collections|Kollektionen ansehen|Explorar colecciones|استكشاف المجموعات|浏览系列|瀏覽系列
Explore templates|Vorlagen entdecken|Explorar plantillas|استكشاف القوالب|浏览模板|瀏覽版型
Product categories|Produktkategorien|Categorías de productos|فئات المنتجات|产品类别|產品類別
Ask Kai for advice|Kai um Rat fragen|Pedir consejo a Kai|اطلب نصيحة كاي|请 Kai 提供建议|請 Kai 提供建議
Ask Kai|Kai fragen|Preguntar a Kai|اسأل كاي|询问 Kai|詢問 Kai
Website templates|Website-Vorlagen|Plantillas web|قوالب المواقع|网站模板|網站版型
Platform|Plattform|Plataforma|المنصّة|平台|平台
Category|Kategorie|Categoría|الفئة|分类|類別
Type|Typ|Tipo|النوع|类型|類型
Reset filters|Filter zurücksetzen|Restablecer filtros|إعادة ضبط عوامل التصفية|重置筛选|重設篩選
No matching templates|Keine passenden Vorlagen|No hay plantillas que coincidan|لا توجد قوالب مطابقة|没有符合条件的模板|沒有符合條件的版型
Try a different search or clear the filters.|Versuchen Sie einen anderen Suchbegriff oder setzen Sie die Filter zurück.|Prueba otra búsqueda o elimina los filtros.|جرّب بحثاً آخر أو أزل عوامل التصفية.|请尝试其他关键词或清除筛选条件。|請試試其他關鍵字或清除篩選條件。
Clear filters|Filter entfernen|Quitar filtros|مسح عوامل التصفية|清除筛选|清除篩選
Load more|Mehr Vorlagen anzeigen|Cargar más|عرض المزيد|加载更多|載入更多
Visual study {number}|Designansicht {number}|Vista de diseño {number}|عرض التصميم {number}|设计预览 {number}|設計預覽 {number}
{visible} of {count} templates|{visible} von {count} Vorlagen|{visible} de {count} plantillas|{visible} من أصل {count} قالب|已显示 {visible} 个，共 {count} 个模板|已顯示 {visible} 個，共 {count} 個版型
{count} templates|{count} Vorlagen|{count} plantillas|عدد القوالب: {count}|{count} 个模板|{count} 個版型
{count} template|{count} Vorlage|{count} plantilla|عدد القوالب: {count}|{count} 个模板|{count} 個版型
That template is not here.|Diese Vorlage wurde nicht gefunden.|No se encontró la plantilla.|لم يتم العثور على القالب.|未找到该模板。|找不到這個版型。
Back to the collection|Zurück zur Kollektion|Volver a la colección|العودة إلى المجموعة|返回系列|返回系列
Single page|Einzelseite|Una página|صفحة واحدة|单页|單頁
Multipage|Mehrseitig|Varias páginas|عدّة صفحات|多页|多頁
Product information|Produktinformationen|Información del producto|معلومات المنتج|商品信息|商品資訊
Format|Format|Formato|الصيغة|格式|格式
Digital|Digital|Digital|رقمي|数字版|數位版
Website|Website|Sitio web|موقع إلكتروني|网站|網站
A {platform} website template.|Eine Website-Vorlage für {platform}.|Plantilla web para {platform}.|قالب موقع لمنصّة {platform}.|适用于 {platform} 的网站模板。|適用於 {platform} 的網站版型。
Choose a license|Lizenz auswählen|Elegir una licencia|اختر الترخيص|选择授权|選擇授權
One project|Ein Projekt|Un proyecto|مشروع واحد|单个项目|單一專案
Multiple projects|Mehrere Projekte|Varios proyectos|عدّة مشاريع|多个项目|多個專案
Make it yours|Vorlage anpassen|Personalizar la plantilla|خصّص القالب|个性化设置|個人化設定
Use the template as-is.|Die Vorlage unverändert verwenden.|Usa la plantilla tal como está.|استخدم القالب كما هو.|直接使用模板原版。|直接使用原版版型。
We’ll apply your logo, colors, and typography.|Wir passen Logo, Farben und Schrift an Ihre Marke an.|Adaptaremos el logotipo, los colores y la tipografía a tu marca.|نطبّق شعار علامتك وألوانها وخطوطها.|我们将应用您的标志、配色和字体。|我們會套用您的標誌、色彩和字體。
Product overview|Produktübersicht|Descripción del producto|نظرة عامة على المنتج|商品概览|商品概覽
About the template|Über diese Vorlage|Acerca de la plantilla|عن القالب|关于模板|關於版型
What’s included|Was enthalten ist|Qué incluye|ماذا يشمل|包含内容|包含內容
License & delivery|Lizenz und Bereitstellung|Licencia y entrega|الترخيص والتسليم|授权与交付|授權與交付
Personal covers one project. Studio covers multiple projects. Checkout currently saves an order draft on this device.|Die persönliche Lizenz gilt für ein Projekt, die Studio-Lizenz für mehrere. Im Bestellablauf wird derzeit ein Entwurf auf diesem Gerät gespeichert.|La licencia personal cubre un proyecto y la de estudio, varios. El proceso permite guardar un borrador del pedido en este dispositivo.|الترخيص الشخصي لمشروع واحد، وترخيص الاستوديو لعدّة مشاريع. يمكنك حالياً حفظ مسودة الطلب على هذا الجهاز.|个人版授权适用于单个项目，工作室版适用于多个项目。当前结账流程可在本机保存订单草稿。|個人版授權適用於單一專案，工作室版適用於多個專案。現階段可將訂單草稿儲存在這部裝置上。
Required|Erforderlich|Obligatorio|مطلوب|必填|必填
Optional|Optional|Opcional|اختياري|选填|選填
Continue with free license|Mit kostenloser Lizenz fortfahren|Continuar con la licencia gratuita|متابعة باستخدام الترخيص المجاني|使用免费授权继续|使用免費授權繼續
Buy for {price}|Für {price} kaufen|Comprar por {price}|شراء بمبلغ {price}|以 {price} 购买|以 {price} 購買
Self setup|Selbst einrichten|Configurar por mi cuenta|الإعداد الذاتي|自行设置|自行設定
Personal|Persönlich|Personal|شخصي|个人版|個人版
Studio|Studio|Estudio|استوديو|工作室版|工作室版
Order summary|Bestellübersicht|Resumen del pedido|ملخّص الطلب|订单摘要|訂單摘要
Setup quote pending|Angebot zur Einrichtung ausstehend|Presupuesto de configuración pendiente|عرض سعر الإعداد قيد الانتظار|定制报价待确认|客製報價待確認
License price|Lizenzpreis|Precio de la licencia|سعر الترخيص|授权价格|授權價格
Total|Gesamt|Total|الإجمالي|合计|總計
Brand|Marke|Marca|العلامة التجارية|品牌|品牌
Layout|Layout|Diseño|التخطيط|布局|版面
Content|Inhalt|Contenido|المحتوى|内容|內容
Brand identity|Markenidentität|Identidad de marca|هوية العلامة|品牌形象|品牌識別
Brand name|Markenname|Nombre de la marca|اسم العلامة|品牌名称|品牌名稱
Website or reference URL|Website oder Referenz-URL|URL del sitio o referencia|رابط الموقع أو المرجع|网站或参考链接|網站或參考連結
Business category|Branche|Sector empresarial|قطاع النشاط|行业|產業
Select a category|Branche auswählen|Seleccionar sector|اختر القطاع|选择行业|選擇產業
Country|Land|País|البلد|国家或地区|國家或地區
Select a country|Land auswählen|Seleccionar país|اختر البلد|选择国家或地区|選擇國家或地區
Search countries|Länder suchen|Buscar países|البحث عن بلد|搜索国家或地区|搜尋國家或地區
No countries found|Keine Länder gefunden|No se encontraron países|لم يتم العثور على بلدان|未找到国家或地区|找不到國家或地區
Team size|Teamgröße|Tamaño del equipo|حجم الفريق|团队规模|團隊規模
Select team size|Teamgröße auswählen|Seleccionar tamaño del equipo|اختر حجم الفريق|选择团队规模|選擇團隊規模
Contact email|Kontakt-E-Mail|Correo de contacto|البريد الإلكتروني للتواصل|联系邮箱|聯絡電子郵件
Contact details|Kontaktdaten|Datos de contacto|بيانات التواصل|联系信息|聯絡資料
Brand assets|Markenmaterial|Materiales de marca|ملفات العلامة|品牌素材|品牌素材
About brand assets|Informationen zum Markenmaterial|Sobre los materiales de marca|حول ملفات العلامة|关于品牌素材|關於品牌素材
Add your logo, product images or brand guidelines. Only file names are saved in this draft.|Fügen Sie Ihr Logo, Produktbilder oder Markenrichtlinien hinzu. Der Entwurf speichert nur die Dateinamen.|Añade tu logotipo, imágenes de productos o guía de marca. El borrador guarda solo los nombres de los archivos.|أضف شعارك أو صور منتجاتك أو دليل العلامة. لا تُحفظ في المسودة إلا أسماء الملفات.|可添加标志、商品图片或品牌指南。草稿仅保存文件名。|可加入標誌、商品圖片或品牌指南。草稿只會儲存檔名。
Delivery preference|Bevorzugte Bereitstellung|Preferencia de entrega|خيار التسليم|交付偏好|交付偏好
Standard|Standard|Estándar|عادي|标准|標準
Priority|Bevorzugt|Prioritaria|أولوية|优先|優先
Subject to availability|Je nach Verfügbarkeit|Sujeto a disponibilidad|حسب التوفّر|视可用情况而定|視可用情況而定
Digital delivery · No shipping address needed.|Digitale Bereitstellung · Keine Lieferadresse erforderlich.|Entrega digital · No se requiere dirección de envío.|تسليم رقمي · لا حاجة إلى عنوان شحن.|数字交付 · 无需收货地址。|數位交付 · 不需要收件地址。
Set up your store|Richten Sie Ihren Shop ein|Configura tu tienda|جهّز متجرك|设置您的店铺|設定您的商店
Review order|Bestellung prüfen|Revisar pedido|مراجعة الطلب|查看订单|檢視訂單
Next|Weiter|Siguiente|التالي|下一步|下一步
Review your order|Prüfen Sie Ihre Bestellung|Revisa tu pedido|راجع طلبك|查看您的订单|檢視您的訂單
Continue to payment|Weiter zur Zahlungsvorschau|Ir a la vista previa de pago|المتابعة إلى معاينة الدفع|继续查看支付预览|繼續查看付款預覽
Payment|Zahlung|Pago|الدفع|支付|付款
Save order draft|Bestellentwurf speichern|Guardar borrador del pedido|حفظ مسودة الطلب|保存订单草稿|儲存訂單草稿
Customize your brand|Ihre Marke gestalten|Personaliza tu marca|خصّص علامتك التجارية|定制您的品牌|客製您的品牌
Checkout progress|Fortschritt der Bestellung|Progreso del pedido|تقدّم الطلب|结账进度|結帳進度
{step} of {total}|{step} von {total}|{step} de {total}|{step} من {total}|第 {step} 步，共 {total} 步|第 {step} 步，共 {total} 步
Customize|Anpassen|Personalizar|التخصيص|定制|客製
Review|Prüfen|Revisar|المراجعة|核对|檢視
Brand name and contact email are required. All other details are optional.|Markenname und Kontakt-E-Mail sind erforderlich. Die übrigen Angaben sind optional.|El nombre de la marca y el correo de contacto son obligatorios. Los demás datos son opcionales.|اسم العلامة والبريد الإلكتروني للتواصل مطلوبان. بقية التفاصيل اختيارية.|品牌名称及联系邮箱为必填项，其他信息选填。|品牌名稱及聯絡電子郵件為必填欄位，其他資料可選填。
All customization fields are optional. You can continue with the defaults.|Alle Angaben zur Anpassung sind optional. Sie können mit den Standardeinstellungen fortfahren.|Todos los campos de personalización son opcionales. Puedes seguir con la configuración predeterminada.|جميع حقول التخصيص اختيارية. يمكنك المتابعة باستخدام الإعدادات الافتراضية.|个性化字段均可选填，您也可以使用默认设置继续。|所有個人化欄位皆為選填，也可以使用預設設定繼續。
All design preferences are optional. Share only what matters to your brand.|Alle Designangaben sind optional. Teilen Sie mit, was für Ihre Marke wichtig ist.|Todas las preferencias de diseño son opcionales. Comparte lo que importa para tu marca.|خيارات التصميم اختيارية. شارك ما يهمّ علامتك فقط.|所有设计偏好均可选填。分享对您的品牌重要的信息即可。|所有設計偏好皆為選填。提供與品牌有關的重要資訊即可。
A contact email is required for digital delivery.|Für die digitale Bereitstellung ist eine Kontakt-E-Mail erforderlich.|La entrega digital requiere un correo de contacto.|يتطلّب التسليم الرقمي بريداً إلكترونياً للتواصل.|数字交付需要联系邮箱。|數位交付需要聯絡電子郵件。
Payment preview · Save your preferred method with your draft.|Zahlungsvorschau · Speichern Sie Ihre bevorzugte Methode im Entwurf.|Vista previa del pago · Guarda tu método preferido en el borrador.|معاينة الدفع · احفظ طريقتك المفضّلة في المسودة.|支付预览 · 将偏好的支付方式随草稿保存。|付款預覽 · 將偏好的付款方式隨草稿儲存。
Tell us how the template should look and work for your brand.|Beschreiben Sie, wie die Vorlage für Ihre Marke aussehen und funktionieren soll.|Cuéntanos cómo quieres que la plantilla se vea y funcione para tu marca.|أخبرنا كيف تريد أن يبدو القالب ويعمل لعلامتك.|请说明您希望模板如何呈现品牌及其功能。|請說明您希望版型如何呈現品牌與功能。
Use defaults|Standardeinstellungen verwenden|Usar valores predeterminados|استخدام الإعدادات الافتراضية|使用默认设置|使用預設設定
Draft saved on this device. Nothing was sent or charged.|Der Entwurf wurde auf diesem Gerät gespeichert. Es wurde nichts übermittelt oder berechnet.|El borrador se ha guardado en este dispositivo. No se envió nada ni se hizo ningún cargo.|حُفظت المسودة على هذا الجهاز. لم يُرسل شيء ولم يُخصم أي مبلغ.|草稿已保存在此设备上，未发送信息，也未发生扣款。|草稿已儲存在這部裝置上，未送出資料，也未收取費用。
This browser could not save your draft.|Dieser Browser konnte Ihren Entwurf nicht speichern.|El navegador no pudo guardar el borrador.|تعذّر على المتصفح حفظ المسودة.|浏览器未能保存您的草稿。|瀏覽器無法儲存您的草稿。
Enter your brand name.|Geben Sie Ihren Markennamen ein.|Introduce el nombre de tu marca.|أدخل اسم علامتك التجارية.|请输入品牌名称。|請輸入品牌名稱。
Enter a valid email address.|Gib eine gültige E-Mail-Adresse ein.|Introduce una dirección de correo válida.|أدخل عنوان بريد إلكتروني صالحاً.|请输入有效的电子邮件地址。|請輸入有效的電子郵件地址。
Enter an HTTP or HTTPS link without a username or password.|Gib einen HTTP- oder HTTPS-Link ohne Benutzername und Passwort ein.|Introduce un enlace HTTP o HTTPS sin nombre de usuario ni contraseña.|أدخل رابط HTTP أو HTTPS بدون اسم مستخدم أو كلمة مرور.|请输入不含用户名和密码的 HTTP 或 HTTPS 链接。|請輸入不含使用者名稱及密碼的 HTTP 或 HTTPS 連結。
Choose your preferred payment method.|Wählen Sie Ihre bevorzugte Zahlungsmethode.|Elige tu método de pago preferido.|اختر طريقة الدفع المفضّلة لديك.|选择您偏好的支付方式。|選擇您偏好的付款方式。
Payment is not connected yet|Zahlungsfunktion noch nicht aktiv|El pago aún no está conectado|الدفع غير متصل بعد|支付功能尚未开通|付款功能尚未啟用
You can choose a method and save an order draft. No payment will be collected. Brand setup pricing must be confirmed before purchase.|Sie können eine Methode wählen und einen Entwurf speichern. Es wird kein Betrag eingezogen. Der Preis der Markenanpassung muss vor dem Kauf bestätigt werden.|Puedes elegir un método y guardar un borrador. No se efectuará ningún cobro. El precio de la adaptación de marca se confirma antes de comprar.|يمكنك اختيار طريقة وحفظ مسودة الطلب. لن يُحصّل أي مبلغ. يجب تأكيد سعر تهيئة العلامة قبل الشراء.|您可以选择方式并保存草稿，当前不会收款。品牌定制价格须在购买前确认。|您可以選擇方式並儲存草稿，目前不會收款。品牌客製價格須在購買前確認。
CHECKOUT|BESTELLVORSCHAU|VISTA PREVIA DEL PEDIDO|معاينة الطلب|订单预览|訂單預覽
How would you like to pay?|Wie möchten Sie bezahlen?|¿Cómo quieres pagar?|كيف تفضّل الدفع؟|您希望如何支付？|您希望如何付款？
Payment method|Zahlungsmethode|Método de pago|طريقة الدفع|支付方式|付款方式
Not connected|Nicht verbunden|Sin conectar|غير متصل|未连接|未連線
No account or payment information is requested here.|Hier werden keine Konto- oder Zahlungsdaten abgefragt.|Aquí no se solicita información de cuenta ni de pago.|لا تُطلب هنا معلومات الحساب أو الدفع.|此处不需要账户或支付信息。|此處不需要帳戶或付款資訊。
Credit or debit card|Kredit- oder Debitkarte|Tarjeta de crédito o débito|بطاقة ائتمان أو خصم|信用卡或借记卡|信用卡或簽帳金融卡
Wallet|Wallet|Billetera digital|محفظة رقمية|数字钱包|數位錢包
Card details|Kartendaten|Datos de la tarjeta|بيانات البطاقة|银行卡信息|卡片資料
Field preview · Card entry opens after a secure payment provider is connected.|Feldvorschau · Die Karteneingabe wird nach Anbindung eines sicheren Zahlungsdienstes verfügbar.|Vista previa de los campos · La tarjeta se podrá introducir cuando se conecte un proveedor seguro.|معاينة الحقول · يتاح إدخال بيانات البطاقة بعد ربط مزوّد دفع آمن.|字段预览 · 接入安全支付服务后方可填写银行卡信息。|欄位預覽 · 串接安全付款服務後才能輸入卡片資料。
Card details preview|Vorschau der Kartendaten|Vista previa de los datos de la tarjeta|معاينة بيانات البطاقة|银行卡信息预览|卡片資料預覽
Card number|Kartennummer|Número de tarjeta|رقم البطاقة|卡号|卡號
Expiration date|Ablaufdatum|Fecha de vencimiento|تاريخ الانتهاء|有效期|有效期限
Security code|Sicherheitscode|Código de seguridad|رمز الأمان|安全码|安全碼
Billing details|Rechnungsdaten|Datos de facturación|بيانات الفوترة|账单信息|帳單資料
Name on card|Name auf der Karte|Nombre en la tarjeta|الاسم على البطاقة|持卡人姓名|持卡人姓名
Full name|Vollständiger Name|Nombre completo|الاسم الكامل|全名|全名
Billing country or region|Rechnungsland oder -region|País o región de facturación|بلد أو منطقة الفوترة|账单国家或地区|帳單國家或地區
Select country or region|Land oder Region auswählen|Seleccionar país o región|اختر البلد أو المنطقة|选择国家或地区|選擇國家或地區
Billing address|Rechnungsadresse|Dirección de facturación|عنوان الفوترة|账单地址|帳單地址
Street address|Straße und Hausnummer|Calle y número|عنوان الشارع|街道地址|街道地址
Apartment, suite or unit|Wohnung, Büro oder Einheit|Apartamento, oficina o unidad|الشقة أو المكتب أو الوحدة|公寓、套房或单元|公寓、套房或單位
Address line 2|Adresszusatz|Segunda línea de dirección|السطر الثاني من العنوان|地址第二行|地址第二行
City|Ort|Ciudad|المدينة|城市|城市
Postal code|Postleitzahl|Código postal|الرمز البريدي|邮政编码|郵遞區號
A connected wallet will show your available balance and request your confirmation.|Ein verbundenes Wallet zeigt Ihr verfügbares Guthaben und fordert eine Bestätigung an.|La billetera conectada mostrará el saldo disponible y pedirá tu confirmación.|تُظهر المحفظة المتصلة رصيدك المتاح وتطلب تأكيدك.|连接钱包后将显示可用余额并请求您确认。|連結錢包後會顯示可用餘額，並請您確認。
Authorize your payment securely with your selected provider. Availability depends on your device, region and payment provider.|Bestätigen Sie die Zahlung sicher beim ausgewählten Anbieter. Die Verfügbarkeit hängt von Gerät, Region und Anbieter ab.|Autoriza el pago de forma segura con el proveedor seleccionado. La disponibilidad depende del dispositivo, la región y el proveedor.|اعتمد الدفع بأمان عبر المزوّد المحدّد. يتوقّف التوفّر على جهازك ومنطقتك ومزوّد الدفع.|请通过所选服务商安全授权支付。可用性取决于设备、地区和支付服务商。|請透過所選服務商安全授權付款。可用性取決於裝置、地區及付款服務商。
Featured|Empfohlen|Destacado|مختار|精选|精選
For storefronts|Für Onlineshops|Para tiendas en línea|للمتاجر الإلكترونية|适用于网店|適用於網路商店
Recommended|Unsere Empfehlung|Recomendado|موصى به|推荐|推薦
Trend|Im Trend|En tendencia|رائج|热门|熱門
General|Allgemein|General|عام|常规|一般
Question category|Fragenkategorie|Categoría de preguntas|فئة الأسئلة|问题类别|問題類別
Questions to ask when choosing a storefront, service website or SaaS template.|Fragen zur Wahl einer Vorlage für einen Shop, eine Dienstleistungswebsite oder ein SaaS-Produkt.|Preguntas para elegir una plantilla de tienda, servicios o SaaS.|أسئلة تساعدك على اختيار قالب لمتجر أو موقع خدمات أو منتج برمجي.|选择网店、服务网站或 SaaS 模板时常见的问题。|挑選網路商店、服務網站或 SaaS 版型時常見的問題。
Which template category should I start with?|Welche Vorlagenkategorie passt zu mir?|¿Por qué categoría de plantillas conviene empezar?|بأيّ فئة من القوالب أبدأ؟|我该从哪类模板开始？|我該從哪類版型開始？
Start with what a visitor needs to do. Choose E-Commerce to browse or select products, Service to understand an offer and get in touch, or SaaS to explore software and take the next step. Then use the platform filter if you already know which tool you want to use.|Gehen Sie von der Aufgabe Ihrer Besucher aus. Wählen Sie E-Commerce für die Produktauswahl, Dienstleistungen für Angebote und Anfragen oder SaaS zur Softwarevorstellung. Filtern Sie anschließend nach Ihrer bevorzugten Plattform.|Parte de lo que necesita hacer el visitante. Elige Comercio electrónico para explorar productos, Servicios para conocer una oferta y contactar, o SaaS para descubrir un software. Si ya tienes una plataforma, usa el filtro.|ابدأ بما يريد الزائر إنجازه. اختر التجارة الإلكترونية لتصفّح المنتجات، والخدمات لفهم العرض والتواصل، أو البرمجيات للتعرّف إلى المنتج. استخدم عامل تصفية المنصّة إذا حدّدتها مسبقاً.|先从访客任务出发。浏览商品选电商，了解服务并联系选服务，了解软件并采取下一步行动选 SaaS。确定工具后可按平台筛选。|從訪客想完成的任務出發。瀏覽商品選電子商務，了解服務並聯絡選服務，認識軟體並進行下一步選 SaaS。確認工具後可依平台篩選。
What is included with a template?|Was ist in einer Vorlage enthalten?|¿Qué incluye una plantilla?|ماذا يشمل القالب؟|模板包含哪些内容？|版型包含哪些內容？
Each product page shows its preview, platform, layouts and sample license options. Final downloadable files will be connected when the store is ready to sell.|Die Produktseite zeigt Vorschau, Plattform, Layouts und Beispiel-Lizenzen. Downloads werden mit dem Verkaufsstart freigeschaltet.|Cada ficha indica la plataforma, las vistas previas, los diseños y las licencias de ejemplo. Los archivos descargables se habilitarán al iniciar las ventas.|تعرض صفحة المنتج معاينته والمنصّة والتخطيطات ونماذج التراخيص. ستُتاح الملفات القابلة للتنزيل عند بدء البيع.|每个商品页展示预览、适用平台、页面布局和示例授权。正式可下载文件将在店铺开售后开放。|每個商品頁會顯示預覽、適用平台、版面和授權範例。正式下載檔案會在商店開始販售後開放。
Can I use it for a client project?|Kann ich die Vorlage für ein Kundenprojekt nutzen?|¿Puedo usarla en un proyecto para un cliente?|هل يمكن استخدامه في مشروع عميل؟|可以用于客户项目吗？|可以用於客戶專案嗎？
Choose a personal or studio license in the order preview. The final usage terms must be confirmed before a real purchase.|Wählen Sie in der Bestellvorschau eine persönliche oder eine Studio-Lizenz. Vor einem Kauf gelten die noch zu bestätigenden Bedingungen.|Elige una licencia personal o de estudio en la vista previa. Las condiciones finales de uso se confirman antes de una compra real.|اختر ترخيصاً شخصياً أو ترخيص الاستوديو في معاينة الطلب. يجب تأكيد شروط الاستخدام النهائية قبل الشراء الفعلي.|可在订单预览中选择个人版或工作室版授权。实际购买前需确认最终使用条款。|可在訂單預覽中選擇個人版或工作室版授權。實際購買前須確認最終使用條款。
Can I customize the design?|Kann ich das Design anpassen?|¿Puedo personalizar el diseño?|هل يمكن تخصيص التصميم؟|可以定制设计吗？|可以客製設計嗎？
The collection is organized around editable layouts, typography and reusable components. Check the platform on each product before choosing.|Die Kollektion umfasst anpassbare Layouts und Schriften sowie wiederverwendbare Komponenten. Prüfen Sie vor der Auswahl die Plattform des Produkts.|La colección incluye diseños y tipografía editables, además de componentes reutilizables. Comprueba la plataforma indicada antes de elegir.|تعتمد المجموعة على تخطيطات وخطوط قابلة للتعديل ومكوّنات قابلة لإعادة الاستخدام. راجع منصّة كل منتج قبل الاختيار.|这套模板采用可编辑的布局、字体和可复用组件。选择前请查看商品注明的平台。|這套版型採用可編輯的版面、字體和可重複使用的元件。選擇前請查看商品標示的平台。
How does ordering work?|Wie läuft die Bestellung ab?|¿Cómo funciona el pedido?|كيف يتم الطلب؟|如何下单？|如何下訂？
You can prepare and save an order draft on this browser. Nothing is sent, no payment is taken, and no order is confirmed with Yasin.|In diesem Browser können Sie einen Bestellentwurf vorbereiten und speichern. Es werden keine Daten gesendet und keine Zahlungen oder Bestellungen ausgelöst.|Puedes preparar y guardar un borrador en este navegador. No se envía el pedido, no se cobra y Yasin no recibe ninguna confirmación.|يمكنك إعداد مسودة الطلب وحفظها في هذا المتصفح. لن تُرسل بيانات أو تُحصّل دفعة أو يُؤكّد طلب لدى ياسين.|您可以在此浏览器中准备并保存订单草稿。不会发送数据、扣款或确认订单。|您可以在這個瀏覽器中準備並儲存訂單草稿。系統不會送出資料、收款或成立訂單。
Can I ask for help choosing?|Kann ich mir bei der Auswahl helfen lassen?|¿Puedo pedir ayuda para elegir?|هل يمكن طلب المساعدة في الاختيار؟|可以咨询如何选择吗？|可以詢問如何選擇嗎？
Open the companion in the corner for a guided local demo, or use the contact page to prepare a project inquiry.|Über den Assistenten in der Ecke öffnen Sie eine interaktive Vorschau. Über die Kontaktseite bereiten Sie eine Projektanfrage vor.|Abre el asistente de la esquina para ver una demo guiada o usa la página de contacto para preparar una consulta.|افتح المساعد في زاوية الصفحة لتجربة إرشادية، أو استخدم صفحة التواصل لإعداد استفسار عن مشروعك.|可打开页面角落的助手查看引导示例，也可通过联系页面准备项目咨询。|可開啟頁面角落的助理查看引導示範，也可透過聯絡頁面準備專案詢問。
A storefront design for showing what you sell, grouping products into collections, and giving shoppers a clear route from discovery to the product page.|Ein Shop-Design für die Präsentation von Sortimenten, Produktsammlungen und einem klaren Weg bis zur Produktseite.|Diseño de tienda para presentar productos, agruparlos en colecciones y facilitar el acceso a cada ficha.|تصميم متجر لعرض المنتجات وتنظيمها في مجموعات، مع مسار واضح من التصفّح إلى صفحة المنتج.|用于展示商品、按系列分类，并帮助访客从浏览顺利进入商品详情页的网店设计。|適合展示商品、依系列分類，並引導訪客從瀏覽進入商品詳情頁的網路商店設計。
A service website design for explaining your offer, presenting selected work, and making the next step clear to a potential client.|Ein Website-Design für Dienstleistungsangebote, ausgewählte Projekte und einen klaren nächsten Schritt für Interessierte.|Diseño para explicar tus servicios, mostrar trabajos seleccionados y orientar al cliente hacia el siguiente paso.|تصميم موقع لشرح الخدمات وعرض أعمال مختارة وتوضيح الخطوة التالية للعميل المحتمل.|用于介绍服务、展示代表作品，并让潜在客户清楚下一步的服务网站设计。|適合介紹服務、展示精選作品，並讓潛在客戶清楚下一步的服務網站設計。
A software website design for explaining a product, showing how it works, and introducing the next step to new visitors.|Ein Website-Design, das Software vorstellt, ihre Anwendung zeigt und neuen Besuchern den nächsten Schritt erklärt.|Diseño para presentar un producto de software, mostrar cómo funciona y explicar al visitante el siguiente paso.|تصميم موقع يشرح منتجاً برمجياً وطريقة عمله والخطوة التالية للزائر الجديد.|用于介绍软件产品、说明使用方式，并为新访客指明下一步的网站设计。|適合介紹軟體產品、說明使用方式，並為新訪客指出下一步的網站設計。
Storefront homepage|Shop-Startseite|Inicio de la tienda|الصفحة الرئيسية للمتجر|店铺首页|商店首頁
Collection and catalog|Kollektion und Katalog|Colección y catálogo|المجموعة والكتالوج|系列与目录|系列與型錄
Product detail|Produktdetails|Ficha del producto|تفاصيل المنتج|商品详情|商品詳情
Service homepage|Startseite für Dienstleistungen|Inicio de servicios|الصفحة الرئيسية للخدمات|服务首页|服務首頁
Service presentation|Leistungsübersicht|Presentación de servicios|عرض الخدمات|服务介绍|服務介紹
Work and contact|Projekte und Kontakt|Trabajos y contacto|الأعمال والتواصل|作品与联系|作品與聯絡
Product introduction|Produktvorstellung|Presentación del producto|مقدمة المنتج|产品介绍|產品介紹
Feature sections|Funktionsbereiche|Secciones de funciones|أقسام الميزات|功能版块|功能區塊
Calls to action and contact|Handlungsaufforderungen und Kontakt|Llamadas a la acción y contacto|الدعوة لاتخاذ إجراء والتواصل|行动入口与联系方式|行動入口與聯絡方式
Previous image|Vorheriges Bild|Imagen anterior|الصورة السابقة|上一张图片|上一張圖片
Next image|Nächstes Bild|Imagen siguiente|الصورة التالية|下一张图片|下一張圖片
AI agents|KI-Agenten|Agentes de IA|وكلاء الذكاء الاصطناعي|AI 智能体|AI 代理
Assistants that answer from your own knowledge, guide customers, or help your team complete tasks inside tools you already use.|Assistenten nutzen Ihre Wissensquellen, unterstützen Kunden und helfen Ihrem Team bei Aufgaben in vorhandenen Werkzeugen.|Asistentes que usan tus fuentes para responder, orientar a clientes o ayudar al equipo con sus herramientas habituales.|مساعدون يستندون إلى معرفتك للإجابة وإرشاد العملاء ومساعدة الفريق داخل الأدوات التي يستخدمها.|基于您的资料回答问题、引导客户，或帮助团队在现有工具中完成任务。|根據您的資料回答問題、引導客戶，或協助團隊在既有工具中完成任務。
Platforms & web apps|Plattformen und Webanwendungen|Plataformas y aplicaciones web|منصّات وتطبيقات الويب|平台与 Web 应用|平台與網頁應用程式
Design a digital product or build a web app around its core workflow, from a prototype to a working first release.|Entwerfen Sie ein digitales Produkt rund um seinen wichtigsten Ablauf, vom Prototyp bis zur ersten nutzbaren Version.|Diseña un producto digital o construye una aplicación web alrededor de su flujo esencial, del prototipo a una primera versión funcional.|صمّم منتجاً رقمياً أو تطبيق ويب حول سير العمل الأساسي، من النموذج الأولي إلى إصدار أول يعمل.|围绕核心流程设计数字产品或开发 Web 应用，从原型到第一个可用版本。|圍繞核心流程設計數位產品或開發網頁應用程式，從原型到第一個可用版本。
Brand colors|Markenfarben|Colores de marca|ألوان العلامة|品牌配色|品牌色彩
No color preference yet|Noch keine Farbwahl|Sin preferencia de color todavía|لم يُحدّد لون بعد|尚未选择配色|尚未選擇色彩
No preference yet|Noch keine Präferenz|Sin preferencia todavía|لم يُحدّد خيار بعد|尚无偏好|尚無偏好
Custom color|Benutzerdefinierte Farbe|Color personalizado|لون مخصّص|自定义颜色|自訂色彩
Preferred font|Bevorzugte Schrift|Tipografía preferida|الخط المفضّل|偏好的字体|偏好的字體
Pick a color from your screen|Farbe vom Bildschirm aufnehmen|Elegir un color de la pantalla|التقاط لون من الشاشة|从屏幕拾取颜色|從螢幕擷取色彩
Colors|Farben|Colores|الألوان|颜色|色彩
Color controls|Farbeinstellungen|Controles de color|عناصر التحكّم بالألوان|颜色控件|色彩控制項
Color spectrum. Use arrow keys to adjust.|Farbspektrum. Mit den Pfeiltasten anpassen.|Espectro de color. Usa las flechas para ajustar.|طيف الألوان. استخدم مفاتيح الأسهم للضبط.|色谱。使用方向键调整。|色譜。使用方向鍵調整。
System color picker|System-Farbauswahl|Selector de color del sistema|منتقي الألوان في النظام|系统取色器|系統選色器
Hex Color|Hex-Farbe|Color hexadecimal|لون سداسي عشري|十六进制颜色|十六進位色彩
Saved colors|Gespeicherte Farben|Colores guardados|الألوان المحفوظة|已保存颜色|已儲存色彩
Add color|Farbe hinzufügen|Añadir color|أضف لوناً|添加颜色|新增色彩
Main site goal|Hauptziel der Website|Objetivo principal del sitio|الهدف الرئيسي للموقع|网站主要目标|網站主要目標
Must-have pages or features|Benötigte Seiten oder Funktionen|Páginas o funciones imprescindibles|الصفحات أو الميزات الأساسية|必需的页面或功能|必要頁面或功能
e.g. Shop, FAQ, booking|z. B. Shop, FAQ, Buchung|p. ej., tienda, preguntas frecuentes, reservas|مثل المتجر والأسئلة الشائعة والحجز|例如店铺、常见问题、预约|例如商店、常見問題、預約
Hero layout|Layout des Einstiegsbereichs|Diseño de la cabecera|تخطيط القسم الافتتاحي|首屏布局|首屏版面
Split|Nebeneinander|En dos columnas|جانبي|左右分栏|左右分欄
Stacked|Untereinander|En vertical|عمودي|上下排列|上下排列
Products per row|Produkte pro Zeile|Productos por fila|المنتجات في كل صف|每行商品数|每列商品數
Show product grid|Produktraster anzeigen|Mostrar cuadrícula de productos|عرض شبكة المنتجات|显示商品网格|顯示商品格線
Who is the site for?|Für wen ist die Website gedacht?|¿A quién se dirige el sitio?|لمن هذا الموقع؟|网站面向哪些用户？|網站適合哪些使用者？
Copy and photos|Texte und Fotos|Textos e imágenes|النصوص والصور|文案与图片|文案與圖片
Hero headline|Hauptüberschrift|Título de la cabecera|عنوان القسم الافتتاحي|首屏标题|首屏標題
Button label|Schaltflächenbeschriftung|Texto del botón|نص الزر|按钮文字|按鈕文字
Store name|Shopname|Nombre de la tienda|اسم المتجر|店铺名称|商店名稱
Logo (optional)|Logo (optional)|Logotipo (opcional)|الشعار (اختياري)|标志（选填）|標誌（選填）
Accent color|Akzentfarbe|Color de acento|لون التمييز|强调色|輔助色
Typography|Typografie|Tipografía|الخطوط|字体|字體
Website template|Website-Vorlage|Plantilla web|قالب موقع|网站模板|網站版型
Shop now|Zum Shop|Ir a la tienda|تسوّق الآن|立即选购|立即選購
Customize your storefront|Passen Sie Ihren Shop an|Personaliza tu tienda|خصّص متجرك|定制您的店铺|客製您的商店
These settings update your preview and are saved with your draft.|Die Einstellungen aktualisieren die Vorschau und werden mit dem Entwurf gespeichert.|Estos ajustes se reflejan en la vista previa y se guardan con tu borrador.|تُحدّث هذه الإعدادات المعاينة وتُحفظ مع المسودة.|这些设置会更新预览，并随草稿保存。|這些設定會更新預覽，並隨草稿儲存。
Storefront preview|Shop-Vorschau|Vista previa de la tienda|معاينة المتجر|店铺预览|商店預覽
Desktop|Desktop|Escritorio|سطح المكتب|桌面端|桌面版
Mobile|Mobil|Móvil|الهاتف|移动端|行動版
Visual identity|Visuelle Identität|Identidad visual|الهوية البصرية|视觉识别|視覺識別
Homepage layout|Layout der Startseite|Diseño de la página de inicio|تخطيط الصفحة الرئيسية|首页布局|首頁版面
Product catalog|Produktkatalog|Catálogo de productos|كتالوج المنتجات|商品目录|商品型錄
Copy and imagery|Texte und Bilder|Textos e imágenes|النصوص والصور|文案与图片|文案與圖片
What should we customize?|Was möchten Sie anpassen?|¿Qué quieres adaptar?|ما الذي ترغب في تخصيصه؟|您希望定制哪些部分？|您希望客製哪些部分？
Website preferences|Wünsche für die Website|Preferencias del sitio|تفضيلات الموقع|网站偏好|網站偏好
Setup notes|Hinweise zur Einrichtung|Notas de configuración|ملاحظات الإعداد|设置说明|設定備註
About setup notes|Informationen zu den Einrichtungshinweisen|Sobre las notas de configuración|حول ملاحظات الإعداد|关于设置说明|關於設定備註
Share the pages you want to change, examples you like, or anything that should stay as it is.|Nennen Sie Seiten, die Sie ändern möchten, passende Beispiele oder Elemente, die unverändert bleiben sollen.|Comparte las páginas que quieres cambiar, ejemplos que te gusten o elementos que quieras conservar.|اذكر الصفحات المطلوب تعديلها أو أمثلة أعجبتك أو عناصر تريد الاحتفاظ بها.|分享想要修改的页面、喜欢的示例或希望保留的内容。|分享想要修改的頁面、喜歡的範例或希望保留的內容。
Pages, references, or special requirements|Seiten, Referenzen oder besondere Anforderungen|Páginas, referencias o requisitos especiales|صفحات أو مراجع أو متطلّبات خاصة|页面、参考或特殊要求|頁面、參考或特殊需求
Edit|Bearbeiten|Editar|تعديل|编辑|編輯
Design preview|Designvorschau|Vista previa del diseño|معاينة التصميم|设计预览|設計預覽
Order & next step|Bestellung und nächster Schritt|Pedido y siguiente paso|الطلب والخطوة التالية|订单及下一步|訂單與下一步
Setup quote|Angebot für die Einrichtung|Presupuesto de configuración|عرض سعر الإعداد|设置报价|設定報價
Pending|Offen|Pendiente|قيد الانتظار|待确认|待確認
Edit brand details|Markenangaben bearbeiten|Editar datos de la marca|تعديل تفاصيل العلامة|编辑品牌信息|編輯品牌資訊
Choose a payment method and save your draft in the next step.|Wählen Sie im nächsten Schritt eine Zahlungsmethode aus und speichern Sie den Entwurf.|En el siguiente paso puedes elegir un método de pago y guardar el borrador.|اختر طريقة دفع واحفظ المسودة في الخطوة التالية.|在下一步选择支付方式并保存草稿。|在下一步選擇付款方式並儲存草稿。
Your headline|Ihre Überschrift|Tu título|عنوانك|您的标题|您的標題
Color and type shape your brand layer.|Farben und Schriften prägen den Markenauftritt.|El color y la tipografía definen tu identidad visual.|تشكّل الألوان والخطوط مظهر العلامة.|色彩和字体塑造品牌视觉。|色彩和字體塑造品牌視覺。
Arrange the header and product grid.|Ordnen Sie Kopfbereich und Produktraster an.|Organiza la cabecera y la cuadrícula de productos.|رتّب رأس الصفحة وشبكة المنتجات.|安排页眉和商品网格。|安排頁首和商品格線。
See your headline and button in place.|Sehen Sie Überschrift und Schaltfläche im Layout.|Mira cómo quedan el título y el botón en el diseño.|عاين العنوان والزر في موضعهما.|查看标题和按钮的实际位置。|查看標題和按鈕的實際位置。
Delivery|Bereitstellung|Entrega|التسليم|交付|交付
Digital access|Digitaler Zugang|Acceso digital|وصول رقمي|数字访问|數位存取
Enter a six-digit HEX color.|Geben Sie einen sechsstelligen Hex-Farbwert ein.|Introduce un color hexadecimal de seis dígitos.|أدخل رمز لون HEX من ست خانات.|请输入六位十六进制颜色值。|請輸入六位十六進位色彩值。
Ready to use|Einsatzbereit|Listos para usar|جاهزة للاستخدام|可直接使用|可直接使用
Some are ready|Teilweise verfügbar|Algunos están listos|بعضها جاهز|部分已准备好|部分已準備好
I need help creating them|Ich brauche Hilfe bei der Erstellung|Necesito ayuda para prepararlos|أحتاج إلى مساعدة في إعدادها|我需要协助制作|我需要協助製作
Retail & e-commerce|Einzelhandel und E-Commerce|Comercio minorista y electrónico|التجزئة والتجارة الإلكترونية|零售与电子商务|零售與電子商務
Technology & software|Technologie und Software|Tecnología y software|التقنية والبرمجيات|科技与软件|科技與軟體
Professional services|Professionelle Dienstleistungen|Servicios profesionales|الخدمات المهنية|专业服务|專業服務
Design & media|Design und Medien|Diseño y medios|التصميم والإعلام|设计与媒体|設計與媒體
Food & hospitality|Gastronomie und Gastgewerbe|Alimentación y hostelería|الأغذية والضيافة|食品与餐旅|食品與餐旅
Health & wellness|Gesundheit und Wohlbefinden|Salud y bienestar|الصحة والعافية|健康与保健|健康與保健
Education|Bildung|Educación|التعليم|教育|教育
Manufacturing & industry|Fertigung und Industrie|Fabricación e industria|التصنيع والصناعة|制造与工业|製造與工業
Other|Andere|Otro|أخرى|其他|其他
Just me|Nur ich|Solo yo|أنا فقط|仅我一人|只有我一人
2–10 people|2–10 Personen|2–10 personas|2–10 أشخاص|2–10 人|2–10 人
11–50 people|11–50 Personen|11–50 personas|11–50 شخصاً|11–50 人|11–50 人
51–200 people|51–200 Personen|51–200 personas|51–200 شخص|51–200 人|51–200 人
201+ people|201 Personen oder mehr|201 personas o más|201 شخصاً فأكثر|201 人或以上|201 人或以上
Black|Schwarz|Negro|أسود|黑色|黑色
White|Weiß|Blanco|أبيض|白色|白色
Blue|Blau|Azul|أزرق|蓝色|藍色
Green|Grün|Verde|أخضر|绿色|綠色
Orange|Orange|Naranja|برتقالي|橙色|橘色
Red|Rot|Rojo|أحمر|红色|紅色
Purple|Violett|Morado|أرجواني|紫色|紫色
Pink|Rosa|Rosa|وردي|粉色|粉紅色
Product and order preview|Produkt- und Bestellvorschau|Vista previa del producto y el pedido|معاينة المنتج والطلب|商品及订单预览|商品與訂單預覽
Enlarge {name}|Vergrößern: {name}|Ampliar {name}|تكبير {name}|放大{name}|放大 {name}
What should I check for products with variants?|Was sollte ich bei Produkten mit Varianten prüfen?|¿Qué debo revisar si vendo productos con variantes?|ما الذي أتحقّق منه عند بيع منتجات بخيارات مختلفة؟|有多种规格的产品需要检查什么？|商品有不同規格時要檢查哪些內容？
Look at where sizes, colors, availability and delivery information would appear. Try the layout with your own longest product name and smallest phone size.|Prüfen Sie, wie Größen, Farben, Verfügbarkeit und Lieferinformationen angezeigt werden. Testen Sie das Layout mit Ihrem längsten Produktnamen auf einem kleinen Display.|Revisa cómo aparecen las tallas, los colores, la disponibilidad y la entrega. Prueba el diseño con el nombre de producto más largo y en un teléfono pequeño.|راجع موضع المقاسات والألوان والتوفّر ومعلومات التوصيل. جرّب التخطيط بأطول اسم منتج لديك وعلى شاشة هاتف صغيرة.|检查尺码、颜色、库存状态和配送信息的位置。用最长的商品名称在小屏手机上试试版面。|確認尺寸、色彩、庫存與配送資訊的位置。用最長的商品名稱在小螢幕手機上測試版面。
Where do payment and inventory fit in?|Wie werden Zahlung und Bestand eingebunden?|¿Dónde se configuran el pago y el inventario?|أين تُضبط المدفوعات والمخزون؟|如何接入支付与库存？|如何串接付款和庫存？
Check the product’s listed platform and preview. Payment, stock tracking and shipping need to be configured and tested with the commerce tools your store uses.|Sehen Sie sich Plattform und Produktvorschau an. Zahlung, Bestandsverwaltung und Versand müssen mit den Systemen Ihres Shops eingerichtet und dort getestet werden.|Consulta la plataforma y la vista previa. Configura y prueba los pagos, el inventario y los envíos con las herramientas que usa tu tienda.|راجع منصّة المنتج ومعاينته. يلزم إعداد الدفع وتتبع المخزون والشحن واختبارها بأدوات التجارة المستخدمة في متجرك.|查看商品注明的平台及预览。支付、库存跟踪与配送要通过店铺所使用的电商工具配置和测试。|查看商品標示的平台及預覽。付款、庫存追蹤與配送需透過商店使用的電子商務工具設定和測試。
What should a service website explain first?|Was sollte eine Dienstleistungswebsite zuerst erklären?|¿Qué debe explicar primero un sitio de servicios?|ما أول ما ينبغي توضيحه في موقع خدمات؟|服务型网站首先应该说明什么？|服務網站首先應該說明什麼？
Show who the service is for, what it helps them accomplish and how to take the next step. Then use an example or portfolio piece to make that offer concrete.|Erklären Sie, an wen sich das Angebot richtet, wobei es hilft und wie Interessierte den nächsten Schritt machen. Zeigen Sie anschließend ein konkretes Beispiel.|Explica para quién es el servicio, qué ayuda a conseguir y cuál es el siguiente paso. Ilustra la oferta con un ejemplo o un trabajo del portafolio.|وضّح لمن تقدّم الخدمة وما الذي تساعده على إنجازه وكيف ينتقل إلى الخطوة التالية. اعرض مثالاً عملياً أو عملاً سابقاً يدعم العرض.|先说明服务对象、可以解决的问题及下一步，再用具体案例或作品展示服务。|先說明服務對象、可以解決的問題與下一步，再用具體案例或作品展示服務。
What should I check before adding a booking or enquiry form?|Was sollte ich vor dem Einbau eines Buchungs- oder Anfrageformulars prüfen?|¿Qué debo revisar antes de añadir un formulario de reserva o consulta?|ما الذي أتحقّق منه قبل إضافة نموذج للحجز أو الاستفسار؟|添加预约或咨询表单前应该检查什么？|加入預約或詢問表單前應該檢查什麼？
Check where the form fits in the preview and which tools the listed platform can connect to. Test how enquiries are received and what confirmation the visitor sees.|Prüfen Sie, wo das Formular ins Layout passt und welche Werkzeuge die Plattform anbinden kann. Testen Sie den Eingang der Anfrage und die Bestätigung für Besucher.|Comprueba el lugar del formulario en la vista previa y qué herramientas admite la plataforma. Prueba cómo recibes las consultas y qué confirmación ve el visitante.|تحقّق من مكان النموذج في المعاينة والأدوات التي تتصل بها المنصّة. جرّب استقبال الاستفسار ورسالة التأكيد التي يراها الزائر.|查看预览中表单的合适位置及平台可连接的工具。测试咨询如何送达，以及访客会看到什么确认信息。|查看預覽中表單的適當位置及平台可串接的工具。測試詢問如何送達，以及訪客會看到什麼確認資訊。
What if I am still validating the product?|Was ist sinnvoll, wenn ich das Produkt noch validiere?|¿Y si todavía estoy validando el producto?|ماذا لو كنت لا أزال أختبر فكرة المنتج؟|还在验证产品时怎么选模板？|還在驗證產品時要怎麼挑選版型？
Choose a layout that gives one audience a clear explanation and one useful action. Check for space to show an example, collect interest and learn what visitors ask about.|Wählen Sie ein Layout mit klarer Erklärung und einer Aktion für eine konkrete Zielgruppe. Planen Sie Platz für ein Beispiel, Interessensbekundungen und Fragen ein.|Elige un diseño que explique el producto a un público y proponga una acción útil. Comprueba que haya espacio para un ejemplo, captar interés y conocer las preguntas de los visitantes.|اختر تخطيطاً يقدّم شرحاً واضحاً وخطوة مفيدة لجمهور محدّد. ابحث عن مساحة لعرض مثال وتسجيل المهتمين وفهم أسئلة الزوار.|选择能针对一类受众清楚解释产品并提供一个具体行动的布局。留出展示示例、收集意向和了解访客问题的空间。|選擇能針對一類受眾清楚解釋產品並提供一項具體行動的版面。保留展示範例、收集意向和了解訪客問題的空間。
How does the marketing site connect to the app?|Wie wird die Marketingwebsite mit der Anwendung verbunden?|¿Cómo se conecta el sitio de marketing con la aplicación?|كيف يتصل الموقع التسويقي بالتطبيق؟|营销网站如何连接到应用？|行銷網站如何連接到應用程式？
Use the template for the public website and link its actions to your app, demo or signup flow. Set up and verify accounts, billing and product data through the systems that handle them.|Verwenden Sie die Vorlage für den öffentlichen Webauftritt und verknüpfen Sie Aktionen mit Anwendung, Demo oder Anmeldung. Richten Sie Konten, Abrechnung und Produktdaten in den jeweiligen Systemen ein.|Usa la plantilla para el sitio público y enlaza sus acciones a la aplicación, la demo o el registro. Configura y verifica cuentas, facturación y datos en los sistemas que los gestionan.|استخدم القالب للموقع العام واربط أزراره بالتطبيق أو العرض التوضيحي أو التسجيل. اضبط الحسابات والفوترة وبيانات المنتج وتحقّق منها داخل أنظمتها.|将模板用于公开网站，并把操作入口连接到应用、演示或注册流程。账号、计费和产品数据须在负责这些功能的系统中配置并验证。|將版型用於公開網站，並把行動入口連到應用程式、示範或註冊流程。帳號、計費及產品資料須在相關系統中設定並驗證。`.split('\n').map(line => line.split('|'));

const columns = {de: 1, es: 2, ar: 3, 'zh-cn': 4, 'zh-tw': 5};
const categoryCopy = [
  ['E-commerce templates', 'Explore storefront and product-page layouts built around browsing collections and choosing what to buy.', 'Explore storefronts'],
  ['Service website templates', 'Find layouts that explain what you do, show relevant work and give visitors a clear way to get in touch.', 'Explore service templates'],
  ['SaaS website templates', 'Compare software marketing layouts for explaining a product, showing how it works and inviting visitors to try it.', 'Explore SaaS templates'],
];

const categoryFAQs = [
  ['How do I choose a storefront template?', 'Start with your assortment. Compare how the previews organize collections, show product details and guide a shopper from discovery to a decision.'],
  ['How do I choose between a one-service page and a larger website?', 'Use a focused page when visitors share one goal and one way to enquire. Look for navigation and room for separate service pages when you serve distinct audiences.'],
  ['What should a SaaS landing page say up front?', 'Show which user problem the product solves and what someone can do with it. An actual screen or short example helps people decide whether to try it, request a demo or join a waitlist.'],
];

const supplemental = {ar: arabic, de: german, es: spanish, 'zh-cn': simplifiedChinese, 'zh-tw': traditionalChinese};

export function sharedStoreCopy({region, copy, path}) {
  if (path !== undefined && !/^templates(?:\/|$)/.test(path)) return [];
  if (region.language === 'fa' || region.language === 'en') return [];
  const i = columns[region.language];
  const commerce = catalogueCopy[region.language];
  const collections = storeCollections[region.language];
  const [retail, services, software] = copy.store.groups;
  const pairs = [
    ...phrases.map(line => [line[0], line[i]]),
    ...(supplemental[region.language] || []),
    ['Store', copy.ui.store], ['Yasin Store', copy.ui.store + ' · Yasin'],
    ['Close', copy.ui.close], ['Back', copy.ui.back],
    ['Yasin’s Template Store', copy.store.title],
    ['Explore website templates for your next project in Framer, Webflow, or Figma.', copy.store.lead],
    ['Ready-to-customize Framer, Webflow, and Figma layouts for storefronts, service sites, and software launches.', copy.store.lead],
    ['Frequently Asked Questions', collections.FAQHeading],
    ['Workflow automation', copy.services.automation.name],
    ['Connect forms, CRMs, and other tools so repeatable work moves from its trigger to the right outcome, with clear handling for exceptions.', copy.services.automation.summary],
    ['E-Commerce', retail], ['E-commerce', retail], ['Service', services], ['SaaS', software],
    ['Storefront and product layouts', commerce.descriptions[0]],
    ['Service and portfolio layouts', commerce.descriptions[1]],
    ['Software and landing page layouts', commerce.descriptions[2]],
    ['License', commerce.license], ['Setup', commerce.setup], ['Brand setup', commerce.branding], ['Template only', commerce.template],
    ['Free', commerce.free], ['Order preview', commerce.preview],
  ];
  categoryCopy.forEach(([title, description, action], index) => {
    const collection = collections.collections[index];
    const [question, answer] = categoryFAQs[index];
    pairs.push([title, collection.title], [description, collection.description], [action, collections.cta],
      [question, collection.faq[0]], [answer, collection.faq[1]]);
  });
  return [...new Map(pairs.filter(([, label]) => typeof label === 'string' && label.length)
    .map(([source, label]) => [source, region.code === 'de-CH' ? label.replaceAll('ß', 'ss') : label]))];
}
