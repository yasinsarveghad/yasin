const serviceCatalog = [
  ['websites', 'Custom websites', 'طراحی و ساخت وب‌سایت اختصاصی',
    'Give visitors a clear path from the first impression to an enquiry or a sale, with a site you can build on as your business grows.',
    'از اولین بازدید تا تماس یا خرید، مسیر روشنی برای مشتری بسازید. وب‌سایت هم می‌تواند همراه با کسب‌وکارتان رشد کند.',
    'Web · CMS', 'web'],
  ['interface-design', 'UI/UX design', 'طراحی رابط و تجربهٔ کاربری',
    'Try your website, digital product or campaign page before development. See where people hesitate and refine the design while changes are easy.',
    'وب‌سایت، محصول دیجیتال یا صفحهٔ کمپین‌تان را پیش از توسعه امتحان کنید. زودتر می‌بینید کاربر کجا مکث می‌کند و اصلاح طرح ساده‌تر است.',
    'UI · UX', 'web'],
  ['ai-systems', 'AI assistants & systems', 'ساخت دستیار و سیستم هوش مصنوعی',
    'Give your team a dedicated assistant for tasks like answering common questions, sorting requests or drafting a response.',
    'یک دستیار اختصاصی برای کارهایی مثل پاسخ به سؤال‌های پرتکرار، دسته‌بندی درخواست‌ها یا آماده‌کردن پیش‌نویس پاسخ داشته باشید.',
    'AI · Agents', 'ai'],
  ['dashboards', 'Dashboards & admin panels', 'ساخت داشبورد و پنل مدیریت',
    'Bring reports from different tools into one view so your team can see what’s happening and what needs attention.',
    'گزارش‌های چند ابزار را یک‌جا ببینید تا تیم بداند چه خبر است و کدام مورد به پیگیری نیاز دارد.',
    'Data · Dashboards', 'strategy'],
  ['software', 'Custom software', 'توسعهٔ نرم‌افزار اختصاصی',
    'Give a process that relies on spreadsheets and scattered messages a dedicated tool with clear steps and responsibilities.',
    'برای فرایندی که بین فایل‌ها و پیام‌ها پخش شده، ابزاری اختصاصی بسازید که مراحل و مسئول هر کار را مشخص کند.',
    'Software', 'ys'],
  ['mobile-apps', 'Mobile app development', 'طراحی و ساخت اپلیکیشن',
    'Give people a simple way to use your product or service on their phones, with screens built around what they need on the move.',
    'محصول یا خدمت‌تان را با تجربه‌ای در دسترس کاربران گوشی قرار دهید که بر اساس کارهای اصلی آن‌ها طراحی شده باشد.',
    'Mobile Apps', 'ai'],
  ['motion', 'Interactive components & motion', 'ساخت کامپوننت تعاملی و موشن رابط',
    'Make a key moment easier to understand, from comparing plans to exploring a product or seeing that a form went through.',
    'تعامل مهمی مثل مقایسهٔ پلن‌ها، دیدن جزئیات محصول یا تأیید ارسال فرم را برای کاربر روشن‌تر کنید.',
    'Motion', 'ys'],
  ['automation', 'Workflow automation', 'اتوماسیون گردش‌کار',
    'Let connected tools move information and send updates automatically so your team spends less time copying data and chasing handoffs.',
    'انتقال اطلاعات و ارسال اعلان‌ها را به ابزارهای متصل بسپارید تا تیم وقت کمتری برای ورود داده و پیگیری دستی بگذارد.',
    'n8n · Workflows', 'automation'],
  ['technical-support', 'Technical fixes & improvements', 'رفع مشکلات فنی و بهبود سیستم',
    'Get a specific issue diagnosed and fixed, whether it’s a broken form, a slow page or a connection that keeps failing.',
    'علت یک مشکل مشخص را پیدا کنید و برطرفش کنید، از فرم خراب و صفحهٔ کند تا اتصالی که مدام قطع می‌شود.',
    'Debugging · Performance', 'integrations'],
];

// Keep existing consultation request links usable outside the public catalog.
const legacyConsultation = ['consulting', 'Systems consulting', 'مشاورهٔ طراحی سیستم'];
const findService = slug => serviceCatalog.find(([id]) => id === slug)
  ?? (slug === legacyConsultation[0] ? legacyConsultation : undefined);

const servicePlanNames = [
  ['essential','Essential','پایه'],
  ['professional','Professional','حرفه‌ای'],
  ['custom','Custom','سفارشی'],
];
