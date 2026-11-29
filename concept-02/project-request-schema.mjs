// Each question belongs to a checkout step, a preview layer and, when needed, a visibility condition.
const option = (id, en, fa) => ({id, label:[en,fa]});
const unknown = option('unknown','Not sure yet','هنوز مشخص نیست');
const yes = option('yes','Yes','بله');
const no = option('no','No','خیر');
const team = option('team','Internal team','تیم داخلی');
const customers = option('customers','Customers','مشتریان');
const field = (id,en,fa,settings={}) => ({id,label:[en,fa],type:'text',...settings});
const select = (id,en,fa,options,settings={}) => field(id,en,fa,{type:'select',required:true,options,...settings});
const area = (id,en,fa,settings={}) => field(id,en,fa,{type:'textarea',...settings});
const tab = (id,en,fa,fields) => ({id,label:[en,fa],fields});
const existing = ['prototype','live','redesign'];
const canAct = values => ['approval','independent'].includes(values.authority);
const building = values => ['mvp','extend'].includes(values.deliverable);

export const shared = [
  field('project','Project name','نام پروژه',{required:true,limit:100}),
  field('email','Contact email','ایمیل تماس',{type:'email',required:true,limit:180}),
  field('timing','Target timing','زمان مدنظر',{hint:['For example, within six weeks','مثلاً تا شش هفتهٔ دیگر']}),
];

export const categories = {
  agent: {
    name:['Agent development','ایجنت‌سازی'],
    titles:[['What should the agent do?','ایجنت چه کاری انجام می‌دهد؟'],['Shape your agent','ایجنت را شخصی‌سازی کنید']],
    first:[
      area('purpose','What should the agent help with?','ایجنت قرار است چه کمکی کند؟',{required:true,hint:['For example, help customers find order status and refer special cases to support.','مثلاً به مشتری کمک کند وضعیت سفارش را پیدا کند و موارد خاص را به پشتیبانی ارجاع دهد.']}),
      select('audience','Who will use it?','چه کسانی از آن استفاده می‌کنند؟',[customers,team,option('both','Both','هر دو')]),
      select('channel','Where will it be used?','ایجنت کجا استفاده می‌شود؟',[
        option('website','Website','وب‌سایت'),option('messaging','Messaging app','پیام‌رسان'),option('product','Inside a product','داخل محصول'),option('internal','Internal tool','ابزار داخلی'),unknown]),
      select('authority','What can it do?','ایجنت تا چه حد اختیار دارد؟',[
        option('answer','Answer only','فقط پاسخ می‌دهد'),option('draft','Suggest or draft','پیشنهاد یا پیش‌نویس می‌سازد'),
        option('approval','Act after approval','با تأیید اقدام می‌کند'),option('independent','Run selected actions independently','بعضی کارها را مستقل انجام می‌دهد'),option('unknown','I need guidance','به راهنمایی نیاز دارم')]),
      area('success','How will you know it works?','چه نتیجه‌ای یعنی ایجنت درست کار می‌کند؟'),
    ],
    tabs:[
      tab('knowledge','Knowledge','دانش و یادگیری',[
        select('sources','What should the agent learn from?','ایجنت باید از چه اطلاعاتی استفاده کند؟',[
          option('docs','Documents','مستندات'),option('pages','Website pages','صفحات وب‌سایت'),option('base','Knowledge base','پایگاه دانش'),option('data','Connected data','دادهٔ متصل'),option('unknown','Sources are not ready yet','منابع هنوز آماده نیستند')],{type:'checks'}),
        field('sourceLink','Link to source material','لینک منابع',{type:'url'}),
        area('examples','Example questions and answers','نمونهٔ سؤال و جواب'),
        area('updates','How is the information updated?','اطلاعات چطور به‌روز می‌شود؟'),
        area('feedback','How should feedback improve replies?','بازخورد چطور به اصلاح پاسخ‌ها کمک کند؟'),
      ]),
      tab('behavior','Behavior','رفتار و ارجاع',[
        select('fallback','What if the agent is unsure?','وقتی ایجنت پاسخ مطمئن ندارد چه کند؟',[
          option('ask','Ask a follow-up question','سؤال تکمیلی بپرسد'),option('handoff','Hand off to a person','به انسان ارجاع دهد'),option('state','Say it has insufficient information','اعلام کند اطلاعات کافی ندارد'),unknown]),
        field('languages','Supported languages','زبان‌های موردنیاز'),
        field('tone','Preferred tone','لحن دلخواه'),
        area('sample','Example of a good response','نمونهٔ پاسخ مطلوب'),
      ]),
      tab('tools','Tools & access','ابزارها و اختیار',[
        area('action','What action should it take?','چه اقدامی انجام دهد؟',{required:true,when:canAct}),
        field('system','Which system should it use?','در کدام سیستم؟',{required:true,when:canAct}),
        select('needsApproval','Do any actions still need human approval?','آیا اقدامی همچنان به تأیید انسان نیاز دارد؟',[yes,no,unknown],{when:values=>values.authority==='independent'}),
        area('approvalRules','Which actions need human approval?','کدام اقدام‌ها به تأیید انسان نیاز دارند؟',{
          required:true,when:values=>values.authority==='approval' || (values.authority==='independent' && values.needsApproval==='yes')}),
        select('widget','Do you need a custom widget?','ویجت اختصاصی لازم دارید؟',[yes,no,unknown],{required:false}),
        area('widgetAppearance','How should the widget look?','ویجت چه ظاهری داشته باشد؟',{when:values=>values.widget==='yes'}),
      ]),
    ],
  },
  automation: {
    name:['Automation','اتوماسیون'],
    titles:[['What should be automated?','کدام فرایند باید خودکار شود؟'],['Design the workflow','گردش‌کار را طراحی کنید']],
    first:[
      area('process','How does it work today?','این کار امروز چطور انجام می‌شود؟',{required:true,
        hint:['For example, a form arrives, the team checks it and adds a CRM record.','مثلاً درخواست از فرم می‌آید، تیم آن را بررسی می‌کند و نتیجه را در CRM ثبت می‌کند.']}),
      select('trigger','What starts it?','چه چیزی فرایند را شروع می‌کند؟',[
        option('form','Form or message','فرم یا پیام'),option('schedule','Schedule','زمان‌بندی'),option('change','System change','تغییر در یک سیستم'),option('manual','Manual start','شروع دستی'),unknown]),
      area('output','What should it produce?','در پایان چه خروجی‌ای باید آماده باشد؟',{required:true,
        hint:['For example, create a record, send a report, or assign a request.','مثلاً ساخت رکورد، ارسال گزارش یا ارجاع درخواست.']}),
      select('tools','Which tools are involved today?','الان کدام ابزارها درگیرند؟',[
        option('forms','Forms','فرم‌ها'),option('email','Email','ایمیل'),option('sheets','Spreadsheets','صفحه‌گسترده'),option('crm','CRM','CRM'),
        option('messages','Messaging','پیام‌رسان'),option('internal','Internal tools','ابزار داخلی'),option('other','Other','سایر'),unknown],{type:'checks'}),
      field('frequency','How often does it run?','این فرایند چند بار تکرار می‌شود؟'),
    ],
    tabs:[
      tab('rules','Process rules','قواعد فرایند',[
        select('logic','Where does it need judgment?','کدام مرحله به تشخیص یا تصمیم نیاز دارد؟',[
          option('fixed','Fixed rules throughout','همهٔ مراحل طبق قواعد ثابت'),option('mixed','Rules and judgment','ترکیب قواعد و تشخیص'),option('judgment','Judgment is central','تشخیص بخش اصلی فرایند است'),option('unknown','We need to review this','نیاز به بررسی داریم')]),
        area('ruleSteps','Which steps follow rules or need judgment?','کدام مراحل طبق قواعد اجرا می‌شوند و کدام به تشخیص نیاز دارند؟',{required:true,when:values=>Boolean(values.logic && values.logic!=='unknown')}),
        area('decision','Example decision and expected result','نمونهٔ تصمیم و نتیجهٔ درست',{when:values=>['mixed','judgment'].includes(values.logic)}),
        area('exceptions','Special cases or alternate paths','شرایط خاص یا مسیرهای متفاوت'),
        area('exampleIO','Sample input and output','نمونهٔ ورودی و خروجی'),
      ]),
      tab('systems','Systems & data','سیستم‌ها و داده',[
        field('inputSystem','Where should it read data?','از کجا اطلاعات بخواند؟',{required:true,hint:['You can enter “Not sure yet”.','می‌توانید بنویسید «هنوز مشخص نیست».']}),
        field('destination','Where should it write the result?','نتیجه را کجا ثبت کند؟',{required:true,hint:['You can enter “Not sure yet”.','می‌توانید بنویسید «هنوز مشخص نیست».']}),
        select('implementation','Implementation preference','ترجیح فنی',[
          option('n8n','n8n','n8n'),option('existing','Existing automation','اتوماسیون فعلی'),option('agent','Agent-based system','سیستم ایجنت‌محور'),unknown],{required:false}),
        field('access','Access readiness','وضعیت دسترسی به ابزارها'),
      ]),
      tab('failure','Approval & errors','تأیید و خطا',[
        select('failureHandling','What if execution stops or data is missing?','اگر اجرا متوقف شد یا اطلاعات ناقص بود چه شود؟',[
          option('notify','Notify the owner','به مسئول اطلاع دهد'),option('review','Send to team review','برای بررسی ارجاع دهد'),option('unknown','Decide during scoping','در برآورد تصمیم می‌گیریم')]),
        select('human','Does any step need human approval?','آیا مرحله‌ای به تأیید انسان نیاز دارد؟',[yes,no,unknown]),
        field('approvalStep','Which step requires approval?','کدام مرحله تأیید می‌خواهد؟',{required:true,when:values=>values.human==='yes'}),
        field('approvalOwner','Who should approve it?','چه کسی تأیید کند؟',{required:true,when:values=>values.human==='yes'}),
      ]),
    ],
  },
  platform: {
    name:['Platforms & web apps','پلتفرم و وب‌اپلیکیشن'],
    titles:[['What are you building?','چه محصولی برای چه کسی ساخته می‌شود؟'],['Scope the first release','نسخهٔ اول را مشخص کنید']],
    first:[
      area('problem','What problem does it solve?','محصول چه مشکلی را حل می‌کند؟',{required:true}),
      field('primaryUser','Who is the primary user?','کاربر اصلی محصول کیست؟',{required:true,hint:['For example, an operations specialist or customer.','مثلاً کارشناس عملیات یا مشتری.']}),
      area('coreTask','What must the user be able to do?','مهم‌ترین کاری که کاربر باید بتواند انجام دهد چیست؟',{required:true}),
      select('maturity','What stage is the product at?','محصول الان در چه مرحله‌ای است؟',[
        option('idea','Idea','ایده'),option('prototype','Prototype','نمونهٔ اولیه'),option('live','Existing product','نسخهٔ موجود'),option('redesign','Redesign','بازطراحی')]),
      select('deliverable','What do you need from this project?','برای این مرحله چه خروجی‌ای می‌خواهید؟',[
        option('design','UX and interface design','طراحی تجربه و رابط'),option('demo','Interactive prototype','نمونهٔ تعاملی'),option('mvp','Build an MVP','ساخت MVP'),
        option('extend','Extend or redesign a product','توسعه یا بازطراحی محصول موجود'),option('unknown','Help define the scope','نیاز به تعیین محدوده')]),
      field('existingLink','Link to the current version or design','لینک نسخهٔ فعلی یا طرح‌ها',{type:'url',when:values=>existing.includes(values.maturity)}),
    ],
    tabs:[
      tab('release','First release','نسخهٔ اول',[
        field('feature1','Must-have feature 1','قابلیت ضروری اول',{required:true}),
        field('feature2','Must-have feature 2','قابلیت ضروری دوم'),
        field('feature3','Must-have feature 3','قابلیت ضروری سوم'),
        area('later','Features for a later release','قابلیت‌های مراحل بعد'),
        field('metric','How will you measure success?','موفقیت را چطور می‌سنجید؟'),
      ]),
      tab('roles','Users & access','کاربران و دسترسی',[
        select('signIn','Is sign-in required?','آیا ورود لازم است؟',[yes,no,unknown]),
        select('roles','Are there different access roles?','آیا نقش‌ها دسترسی متفاوت دارند؟',[yes,no,unknown]),
        area('accessRules','Who can view or edit what?','چه کسی چه چیزی را می‌بیند یا ویرایش می‌کند؟',{required:true,when:values=>values.roles==='yes'}),
      ]),
      tab('data','Data & interface','داده و رابط',[
        select('integration','Does existing data or a system need to connect or migrate?','آیا داده یا سیستم موجودی باید وصل یا منتقل شود؟',[yes,no,unknown]),
        area('integrationDetails','Which systems and data are involved?','کدام سیستم‌ها و داده‌ها درگیرند؟',{required:building,when:values=>values.integration==='yes'}),
        field('devices','Device requirements','محدودیت یا نیاز دستگاه'),
        area('accessibility','Accessibility requirements','نیازهای دسترس‌پذیری'),
        field('designSystem','Brand or design system link','لینک برند یا Design System',{type:'url'}),
      ]),
    ],
  },
};

export const previewFields = {
  agent:{purpose:'role',audience:'role',channel:'role',authority:'gate',sources:'sources',sourceLink:'sources',examples:'sources',updates:'sources',feedback:'sources',fallback:'role',languages:'role',tone:'role',sample:'role',action:'gate',system:'gate',needsApproval:'gate',approvalRules:'gate',widget:'role',widgetAppearance:'role'},
  automation:{process:'trigger',trigger:'trigger',output:'result',tools:'result',frequency:'trigger',logic:'rules',ruleSteps:'rules',decision:'rules',exceptions:'exception',exampleIO:'rules',inputSystem:'rules',destination:'result',implementation:'result',access:'result',failureHandling:'exception',human:'exception',approvalStep:'exception',approvalOwner:'exception'},
  platform:{problem:'task',primaryUser:'task',coreTask:'task',maturity:'task',deliverable:'release',existingLink:'task',feature1:'release',feature2:'release',feature3:'release',later:'release',metric:'release',signIn:'access',roles:'access',accessRules:'access',integration:'data',integrationDetails:'data',devices:'release',accessibility:'release',designSystem:'release'},
};
