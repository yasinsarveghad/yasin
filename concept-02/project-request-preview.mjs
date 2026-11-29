const group = (id, shapes, pending = false) => `<g class="pr-piece" data-piece="${id}" ${pending ? 'data-pending' : ''}>${shapes}</g>`;
const plate = (x,y,width,height,contents,tint='') => `
  <g transform="translate(${x} ${y})" class="${tint}">
    <rect class="pr-face-side" x="3" y="5" width="${width}" height="${height}" rx="9"/>
    <rect class="pr-face" width="${width}" height="${height}" rx="9"/>
    ${contents}
  </g>`;
const connection = (layer,shape) => `<g class="pr-connection" data-piece="${layer}" data-pending>${shape}</g>`;
const faceText = (key,x,y) => `<text data-svg-label="${key}" x="${x}" y="${y}" text-anchor="middle"></text>`;
const strokes = (x,y,width) => `<path class="pr-detail" d="M${x} ${y}h${width}m-${width} 8h${Math.round(width*.7)}"/>`;
const icon = (x,y,path) => `<path class="pr-icon" transform="translate(${x} ${y})" d="${path}"/>`;
const base = '<path class="pr-base-edge" d="M24 175l59 28 251-37v7L83 211l-59-29z"/><path class="pr-base" d="M24 175l251-36 59 27-251 37z"/>';
const documentIcon = 'M2 1h9l4 4v13H2z M11 1v5h4M5 10h7M5 14h6';
const lockIcon = 'M4 8V5a4 4 0 0 1 8 0v3M2 8h12v10H2zM8 12v2';
const agent = () => `${base}
  ${connection('sources','<path class="pr-connector" d="M96 74h12 M104 123h4"/>')}
  ${group('sources',`
    ${plate(17,52,79,43,`${icon(12,11,documentIcon)}${strokes(35,16,27)}`)}
    ${plate(25,102,79,43,`${icon(12,11,documentIcon)}${strokes(35,16,27)}`)}`,true)}
  ${group('role',`<g transform="translate(108 43) skewY(-7)">
    ${plate(0,0,126,125,`<path class="pr-bar" d="M1 10a9 9 0 0 1 9-9h106a9 9 0 0 1 9 9v12H1z"/>
      <path class="pr-window-dots" d="M12 11h1m6 0h1m6 0h1"/>
      <rect class="pr-wash" x="14" y="36" width="72" height="23" rx="8"/>
      ${strokes(24,46,44)}
      <rect class="pr-wash-strong" x="28" y="68" width="85" height="34" rx="8"/>
      ${strokes(39,81,59)}
      ${faceText('channel',63,115)}`,'pr-tint')}
    </g>`)}
  ${connection('gate','<path class="pr-connector" d="M234 114h13m55 0h7"/><path class="pr-connector pr-flow-line" d="M234 114h13m55 0h7"/>')}
  ${group('gate',`
    ${plate(247,84,55,55,`${icon(19,9,lockIcon)}${faceText('gate',27,43)}`,'pr-tint')}
    ${plate(309,106,24,27,'<path class="pr-icon" d="M6 9l6-3 6 3v9l-6 3-6-3z"/>')}`,true)}`;
const automation = () => `${base}
  <path class="pr-connector pr-track" d="M67 175L278 145"/>
  ${connection('trigger','<path class="pr-connector pr-dashed pr-warm" d="M67 118V175"/><circle class="pr-port pr-warm" cx="67" cy="175" r="4"/>')}
  ${group('trigger',`
    ${plate(22,66,87,52,`${icon(35,7,documentIcon)}${faceText('trigger',43,41)}`,'pr-warm')}`)}
  ${connection('rules','<path class="pr-connector pr-dashed" d="M174 102V160"/><circle class="pr-port" cx="174" cy="160" r="4"/>')}
  ${group('rules',`
    ${plate(131,50,87,52,`${icon(35,7,'M2 9l5 5L17 3 M4 17h12')}${faceText('logic',43,41)}`)}`,true)}
  ${connection('result','<path class="pr-connector pr-dashed pr-teal" d="M278 85V145"/><circle class="pr-port pr-teal" cx="278" cy="145" r="4"/>')}
  ${connection('result','<path class="pr-connector pr-teal" d="M67 175L278 145"/><path class="pr-connector pr-flow-line pr-teal" d="M67 175L278 145"/>')}
  ${group('result',`
    ${plate(233,33,90,52,`${icon(37,7,'M1 4c0-4 16-4 16 0v12c0 4-16 4-16 0z M1 4c0 4 16 4 16 0M1 10c0 4 16 4 16 0')}${faceText('destination',45,41)}`,'pr-teal')}`,true)}
  ${connection('exception','<path class="pr-connector pr-dashed pr-warm" d="M174 160v30q0 7 14 7h38"/><path class="pr-connector pr-warm pr-exception-path" d="M174 160v30q0 7 14 7h38"/>')}
  ${group('exception',`
    ${plate(226,181,99,31,`${faceText('failureHandling',49,19)}`,'pr-warm')}`,true)}`;
const platform = () => `${base}
  ${group('data',`<path class="pr-connector pr-dashed" d="M64 154v31m221-43v12"/>
    <path class="pr-base" d="M45 173l231-34 38 17-230 34z"/>`,true)}
  <g transform="translate(32 62) skewY(-7)">
    ${plate(0,0,292,121,'<path class="pr-bar" d="M1 10a9 9 0 0 1 9-9h272a9 9 0 0 1 9 9v16H1z"/><path class="pr-window-dots" d="M13 13h1m7 0h1m7 0h1"/>','pr-tint')}
    ${group('task',plate(12,34,88,74,`${faceText('primaryUser',44,18)}
      <rect class="pr-wash" x="9" y="26" width="69" height="10" rx="3"/>${strokes(10,48,61)}`,'pr-tint'))}
    ${group('release',plate(111,34,104,74,`${faceText('feature1',52,18)}${strokes(12,32,63)}
      <rect class="pr-bar" x="13" y="49" width="77" height="12" rx="5"/>`,'pr-tint'),true)}
    ${group('access',plate(225,34,54,74,`
      <g class="pr-lock">${icon(19,13,lockIcon)}</g><g class="pr-check">${icon(19,13,'M1 9l5 5L17 3')}</g>
      ${faceText('access',27,52)}`,'pr-tint'),true)}
  </g>`;

const drawings = {agent, automation, platform};
const strings = {
  agent:{title:['Agent preview','پیش‌نمایش ایجنت'],empty:['Choose where it will be used and how much it can do.','محل استفاده و سطح اختیار ایجنت را مشخص کنید.']},
  automation:{title:['Workflow preview','پیش‌نمایش گردش‌کار'],empty:['Choose a trigger to start building the route.','یک محرک انتخاب کنید تا مسیر شکل بگیرد.']},
  platform:{title:['Platform preview','پیش‌نمایش پلتفرم'],empty:['Describe the main task to start assembling the first release.','کار اصلی را شرح دهید تا نسخهٔ اول شکل بگیرد.']},
};

export function previewCard(category,t) {
  return `<section class="ap-card pr-preview" data-preview-category="${category}" aria-labelledby="pr-preview-title">
    <header><h2 id="pr-preview-title" tabindex="-1">${t(...strings[category].title)}</h2><span>${t('Simulation','شبیه‌سازی')}</span></header>
    <div class="pr-scene"><svg viewBox="0 0 358 228" aria-hidden="true" focusable="false">${drawings[category]()}</svg></div>
    <p class="pr-caption" data-caption>${t(...strings[category].empty)}</p>
    <div class="pr-try" data-preview-actions hidden role="group" aria-label="${t('Preview controls','کنترل‌های پیش‌نمایش')}">
      ${category==='platform'
        ? `<button type="button" data-sim="operator" aria-pressed="true">${t('Operator','اپراتور')}</button><button type="button" data-sim="manager" aria-pressed="false">${t('Manager','مدیر')}</button>`
        : category==='automation' ? `<button type="button" data-sim="normal" aria-pressed="true">${t('Normal run','اجرای عادی')}</button><button type="button" data-sim="exception" aria-pressed="false">${t('Missing data','دادهٔ ناقص')}</button>`
        : `<button type="button" data-sim="question" aria-expanded="false" aria-controls="pr-sim-status">${t('Preview a reply','دیدن پاسخ نمونه')}</button>`}
    </div>
    <p class="pr-example" id="pr-sim-status" data-sim-status role="status" hidden></p>
    <dl class="pr-summary" data-preview-summary></dl>
    <button type="button" class="ap-quiet pr-preview-jump" data-form-jump>${t('Back to form','بازگشت به فرم')}</button>
  </section>`;
}

export function previewState(category, values, label, t, simulation) {
  const v = values;
  const text = (key, fallback) => label(key) || t(...fallback);
  const summary = (labelText,key) => [t(...labelText),label(key) || t('Not set','مشخص نشده')];
  switch (category) {
    case 'agent': {
      const ready = v.sources?.some(id=>id!=='unknown') || Boolean(v.sourceLink);
      const gate = v.authority==='approval' || (v.authority==='independent' && v.needsApproval==='yes');
      return {pieces:{role:Boolean(v.purpose || v.channel || v.audience),sources:ready,gate},
        controls:Boolean(v.purpose),locked:false,
        labels:{channel:text('channel',['Conversation','گفت‌وگو']),gate:t('Approval','تأیید')},
        caption:ready ? (label('sources') || t('Source link added','لینک منبع اضافه شد')) : t(...strings.agent.empty),
        status:simulation==='question' ? (v.sample || (v.fallback==='handoff'
          ? t('Sample: I’ll refer this to a teammate for review.','نمونه: این مورد را برای بررسی به همکارم ارجاع می‌دهم.')
          : v.fallback==='state' ? t('Sample: I don’t have enough information to answer.','نمونه: اطلاعات کافی برای پاسخ ندارم.')
          : t('Sample: Could you share a little more detail?','نمونه: می‌توانید کمی بیشتر توضیح دهید؟'))) : '',
        summary:[summary(['Channel','محل استفاده'],'channel'),summary(['Authority','سطح اختیار'],'authority')]};
    }
    case 'automation': {
      const trigger=Boolean(v.trigger);
      const result=Boolean(v.output || v.destination);
      const exception=Boolean(v.failureHandling && v.failureHandling!=='unknown');
      return {pieces:{trigger,rules:Boolean(v.logic || v.inputSystem || (trigger&&result)),result,exception},
        controls:trigger&&result,locked:false,
        labels:{trigger:text('trigger',['Trigger','محرک']),logic:t('Validate','بررسی'),destination:text('destination',['Output','خروجی']),failureHandling:v.failureHandling==='notify'?t('Notify owner','اعلان به مسئول'):t('Team review','بررسی تیم')},
        caption:trigger&&result?t('The trigger and the output define your main route.','محرک و خروجی، مسیر اصلی را مشخص می‌کنند.'):t(...strings.automation.empty),
        status:simulation==='exception'&&exception ? label('failureHandling') : simulation==='normal' ? t('Sample run reaches the configured output.','در اجرای نمونه، مسیر به خروجی انتخاب‌شده می‌رسد.') : '',
        summary:[summary(['Trigger','محرک'],'trigger'),summary(['Output','خروجی'],'output')]};
    }
    case 'platform': {
      const scoped=Boolean(v.feature1 || v.feature2 || v.feature3);
      const access=v.roles==='yes';
      const locked=access && simulation!=='manager';
      const features=[v.feature1,v.feature2,v.feature3].filter(Boolean);
      return {pieces:{task:Boolean(v.coreTask || v.primaryUser),release:scoped,access,data:v.integration==='yes'},
        controls:access,locked,labels:{primaryUser:text('coreTask',['Core task','کار اصلی']),feature1:features[0] || t('First release','نسخهٔ اول'),
          access:locked?t('Restricted','محدود'):t('Edit','ویرایش')},
        caption:scoped?t('Your must-have features assemble into the first release.','قابلیت‌های ضروری، نسخهٔ اول را شکل می‌دهند.'):t(...strings.platform.empty),
        status:access ? (locked?t('Example: operator can view; editing is restricted.','مثال: اپراتور می‌بیند؛ ویرایش محدود است.'):t('Example: manager can view and edit.','مثال: مدیر می‌بیند و ویرایش می‌کند.')) : '',
        summary:[summary(['Primary user','کاربر اصلی'],'primaryUser'),[t('First release','نسخهٔ اول'),features.join(' · ') || t('Not set','مشخص نشده')]]};
    }
  }
}
