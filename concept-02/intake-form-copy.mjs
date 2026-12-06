const columns = ['en', 'fa', 'es', 'de', 'ar', 'zh-cn', 'zh-tw'];
const phrases = {
  sendMessage: ['Send message', 'ارسال پیام', 'Enviar mensaje', 'Nachricht senden', 'إرسال الرسالة', '发送消息', '傳送訊息'],
  sendRequest: ['Send request', 'ارسال درخواست', 'Enviar solicitud', 'Anfrage senden', 'إرسال الطلب', '提交需求', '送出需求'],
  prepareEmail: ['Prepare an email draft', 'آماده‌کردن پیش‌نویس ایمیل', 'Preparar un borrador de correo', 'E-Mail-Entwurf vorbereiten', 'إعداد مسودة بريد', '准备邮件草稿', '準備電子郵件草稿'],
  messageReceived: ['Message received.', 'پیامتان دریافت شد.', 'Mensaje recibido.', 'Nachricht erhalten.', 'تم استلام رسالتك.', '消息已收到。', '已收到你的訊息。'],
  requestReceived: ['Request received.', 'درخواستتان دریافت شد.', 'Solicitud recibida.', 'Anfrage erhalten.', 'تم استلام طلبك.', '需求已收到。', '已收到你的需求。'],
  reply: ['I’ll reply to the email address you provided.', 'به نشانی ایمیلی که وارد کردید پاسخ می‌دهم.', 'Responderé a la dirección de correo que indicaste.', 'Ich antworte an die angegebene E-Mail-Adresse.', 'سأردّ على عنوان البريد الذي أدخلته.', '我会通过你填写的邮箱回复。', '我會透過你填寫的電子郵件回覆。'],
  receipt: ['Reference number', 'شمارهٔ پیگیری', 'Número de referencia', 'Referenznummer', 'الرقم المرجعي', '参考编号', '參考編號'],
  failed: ['I couldn’t confirm delivery. Try again or prepare an email draft.', 'دریافت درخواست تأیید نشد. دوباره تلاش کنید یا پیش‌نویس ایمیل آماده کنید.', 'No pude confirmar el envío. Inténtalo de nuevo o prepara un borrador de correo.', 'Die Zustellung konnte nicht bestätigt werden. Versuche es erneut oder bereite einen E-Mail-Entwurf vor.', 'تعذّر تأكيد التسليم. حاول مجدداً أو أعدّ مسودة بريد.', '无法确认送达。请重试或准备邮件草稿。', '無法確認送達。請再試一次或準備電子郵件草稿。'],
  paused: ['Online requests are paused for this item. You can prepare an email draft.', 'ثبت آنلاین درخواست برای این مورد متوقف است. می‌توانید پیش‌نویس ایمیل آماده کنید.', 'Las solicitudes en línea están pausadas para esta opción. Puedes preparar un borrador de correo.', 'Online-Anfragen für dieses Angebot sind pausiert. Du kannst einen E-Mail-Entwurf vorbereiten.', 'طلبات هذا الخيار معلّقة حالياً. يمكنك إعداد مسودة بريد.', '此项目暂不接受在线申请。你可以准备邮件草稿。', '此項目暫不接受線上申請。你可以準備電子郵件草稿。'],
  completeQuestions: ['Check the additional questions before sending.', 'پیش از ارسال، پاسخ سؤال‌های تکمیلی را بررسی کنید.', 'Revisa las preguntas adicionales antes de enviar.', 'Prüfe die zusätzlichen Angaben vor dem Absenden.', 'راجع إجابات الأسئلة الإضافية قبل الإرسال.', '发送前请检查附加问题。', '送出前請檢查補充問題。'],
  sending: ['Sending…', 'در حال ارسال…', 'Enviando…', 'Wird gesendet…', 'جارٍ الإرسال…', '正在发送…', '傳送中…'],
  another: ['Send another message', 'ارسال پیام دیگر', 'Enviar otro mensaje', 'Weitere Nachricht senden', 'إرسال رسالة أخرى', '发送另一条消息', '傳送另一則訊息'],
  product: ['Product enquiry', 'درخواست دربارهٔ محصول', 'Consulta sobre un producto', 'Produktanfrage', 'استفسار عن منتج', '产品咨询', '產品諮詢'],
  productPreferences: ['Your setup and design preferences are included when you send this request.', 'با ارسال درخواست، تنظیمات راه‌اندازی و ترجیحات طراحی شما هم فرستاده می‌شود.', 'Al enviar la solicitud se incluyen tus preferencias de configuración y diseño.', 'Beim Absenden werden deine Einrichtungs- und Designwünsche mitgeschickt.', 'عند إرسال الطلب، سنستلم أيضاً خيارات الإعداد وتفضيلات التصميم التي اخترتها.', '提交申请时，你选择的设置和设计偏好也会一并发送。', '送出需求時，你選擇的設定和設計偏好也會一併傳送。'],
  timingAndBudget: ['Add a timeline or budget', 'افزودن زمان‌بندی یا بودجه', 'Añadir plazo o presupuesto', 'Zeitrahmen oder Budget hinzufügen', 'إضافة موعد أو ميزانية', '添加时间或预算', '新增時間或預算'],
  timeline: ['Timeline', 'زمان‌بندی', 'Plazo', 'Zeitrahmen', 'الجدول الزمني', '时间安排', '時間安排'],
  budget: ['Budget', 'بودجه', 'Presupuesto', 'Budget', 'الميزانية', '预算', '預算'],
};

export function intakeFormText(key, language) {
  const locale = String(language ?? '').toLowerCase();
  const column = columns.includes(locale) ? columns.indexOf(locale) : columns.indexOf(locale.split('-')[0]);
  return phrases[key][Math.max(0, column)];
}
