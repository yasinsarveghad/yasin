// Each option keeps a stable value for submissions and localized text for the form.
const web = {
  goals: [
    ['enquiries', 'Get enquiries', 'دریافت درخواست'],
    ['showcase', 'Showcase work', 'نمایش نمونه‌کار'],
    ['explain', 'Explain services', 'معرفی خدمات'],
  ],
  scope: [
    ['pages', 'Service pages', 'صفحه‌های خدمات'],
    ['contact', 'Contact form', 'فرم تماس'],
    ['portfolio', 'Portfolio', 'نمونه‌کارها'],
    ['cms', 'CMS', 'مدیریت محتوا'],
  ],
};

export const requestOptions = {
  websites: web,
  'interface-design': {
    goals: [['flow', 'Improve a user flow', 'بهبود مسیر کاربر'], ['launch', 'Design a new interface', 'طراحی رابط تازه'], ['refresh', 'Redesign an interface', 'بازطراحی رابط']],
    scope: [['research', 'User flows', 'مسیرهای کاربر'], ['wireframes', 'Wireframes', 'وایرفریم'], ['components', 'UI components', 'اجزای رابط'], ['prototype', 'Prototype', 'نمونهٔ تعاملی']],
  },
  'ai-systems': {
    goals: [['support', 'Support customers', 'پشتیبانی مشتریان'], ['team', 'Help my team', 'کمک به تیم'], ['product', 'Add AI to a product', 'افزودن هوش مصنوعی به محصول']],
    scope: [['knowledge', 'Knowledge sources', 'منابع دانش'], ['tools', 'Tool connections', 'اتصال ابزارها'], ['review', 'Human approval', 'تأیید انسانی'], ['evaluation', 'Evaluation', 'ارزیابی']],
  },
  dashboards: {
    goals: [['visibility', 'Track operations', 'پیگیری عملیات'], ['data', 'Bring data together', 'یکپارچه‌سازی داده'], ['mvp', 'Build an MVP', 'ساخت نسخهٔ اولیه']],
    scope: [['views', 'Dashboard views', 'نماهای داشبورد'], ['roles', 'Roles and access', 'نقش‌ها و دسترسی'], ['data', 'Data integrations', 'اتصال داده‌ها'], ['prototype', 'Prototype', 'نمونهٔ تعاملی']],
  },
  motion: {
    goals: [['guide', 'Guide users', 'راهنمایی کاربر'], ['feedback', 'Show feedback', 'نمایش بازخورد'], ['transitions', 'Refine transitions', 'بهبود گذارها']],
    scope: [['states', 'Interaction states', 'حالت‌های تعاملی'], ['screen', 'Page transitions', 'گذار بین صفحه‌ها'], ['prototype', 'Motion prototype', 'نمونهٔ موشن'], ['handoff', 'Motion specs', 'مشخصات موشن']],
  },
  automation: {
    goals: [['repeat', 'Reduce manual work', 'کاهش کار دستی'], ['sync', 'Sync tools', 'همگام‌سازی ابزارها'], ['approval', 'Improve approvals', 'بهبود تأییدها']],
    scope: [['triggers', 'Triggers and rules', 'محرک‌ها و قواعد'], ['tools', 'Tool connections', 'اتصال ابزارها'], ['review', 'Human review', 'بازبینی انسانی'], ['errors', 'Error handling', 'مدیریت خطا']],
  },
  consulting: {
    goals: [['process', 'Improve a process', 'بهبود یک فرایند'], ['scope', 'Define a project', 'تعیین محدودهٔ پروژه'], ['options', 'Compare options', 'مقایسهٔ گزینه‌ها']],
    scope: [['mapping', 'Process mapping', 'ترسیم فرایند'], ['workshop', 'Team workshop', 'جلسهٔ تیمی'], ['roadmap', 'Roadmap', 'نقشهٔ راه'], ['metrics', 'Success measures', 'معیارهای موفقیت']],
  },
};
