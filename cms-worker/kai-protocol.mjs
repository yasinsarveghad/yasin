export const MAX_BODY=8192;
export const LANGS=['en','fa','ar','de','es','zh-cn','zh-tw'];
const len=s=>Array.from(s).length;
export function languageOf(message,requested='en'){
 const value=String(requested).toLowerCase().replace('_','-');
 let lang=value.startsWith('fa')?'fa':value.startsWith('ar')?'ar':value.startsWith('de')?'de':value.startsWith('es')?'es':value.startsWith('zh')?(value.includes('tw')||value.includes('hant')?'zh-tw':'zh-cn'):'en';
 if(/(?:in english|به انگلیسی)/i.test(message))return'en';
 if(/(?:in persian|به فارسی)/i.test(message))return'fa';
 if(/[\u0600-\u06ff]/u.test(message))return lang==='ar'&&!/[پچژگکی]/u.test(message)?'ar':'fa';
 if(/[\u3400-\u9fff]/u.test(message))return lang==='zh-tw'?'zh-tw':'zh-cn';
 if(/(?:\b(?:qué|cómo|hola|precio|servicios)\b)/i.test(message))return'es';
 if(/(?:\b(?:hallo|welche|kosten|dienstleistungen)\b)/i.test(message))return'de';
 if(/^[\x00-\x7f]+$/.test(message)&&/\b(?:what|how|hello|who|tell|which|can|price|where)\b/i.test(message))return'en';
 return lang;
}
export function normalizeInput(obj){
 if(!obj||typeof obj!=='object'||Array.isArray(obj)||typeof obj.message!=='string')throw new Error('invalid');
 const message=obj.message.normalize('NFC').trim();
 if(!message||len(message)>600||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(message))throw new Error('invalid');
 const history=obj.history??[];
 if(!Array.isArray(history)||history.length>6||history.length%2)throw new Error('invalid');
 let count=0;
 const clean=history.map((h,i)=>{
  if(!h||h.role!==(i%2?'assistant':'user')||typeof h.content!=='string')throw new Error('invalid');
  const content=h.content.normalize('NFC').trim();count+=len(content);
  if(!content||len(content)>1800||count>2000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(content))throw new Error('invalid');
  return {role:h.role,content};
 });
 return {message,language:languageOf(message,typeof obj.language==='string'?obj.language:typeof obj.locale==='string'?obj.locale:'en'),history:clean};
}
const messages={
 en:{unavailable:"I'm here to help, but chat is temporarily unavailable. Please try again later.",limited:"We've reached the chat limit for now. Please try again later.",invalid:"Please send a short message of up to 600 characters.",private:"I can help with public YS information, but please don't share passwords, private records, or personal contact details here.",hello:"Hi! I'm Kai, the AI guide for YS. What would you like to explore?",thanks:"You're welcome! I'm here if you have another question.",unknown:"I don't have a verified answer to that yet. I can help you explore YS services, products, or published work.",answer:"Here's what I found on the YS website:",recommend:"These published options may be useful for your project:",clarify:"Could you tell me a little more about what you'd like to build? Here are some relevant starting points:",contact:"For the exact details, the official YS contact page is the best place to start."},
 fa:{unavailable:"فعلاً گفتگو در دسترس نیست. لطفاً کمی بعد دوباره امتحان کنید.",limited:"به محدودیت موقت گفتگو رسیده‌ایم. لطفاً بعداً دوباره امتحان کنید.",invalid:"لطفاً یک پیام کوتاه تا ۶۰۰ نویسه بفرستید.",private:"می‌تونم درباره اطلاعات عمومی YS کمک کنم؛ لطفاً رمز عبور، سوابق خصوصی یا اطلاعات تماس شخصی اینجا نفرستید.",hello:"سلام! من کای، راهنمای هوش مصنوعی YS هستم. دوست داری درباره چی صحبت کنیم؟",thanks:"خواهش می‌کنم! اگر سؤال دیگه‌ای داری، در خدمتم.",unknown:"هنوز پاسخ تأییدشده‌ای برای این سؤال ندارم. می‌تونم درباره خدمات، محصولات و نمونه‌کارهای منتشرشده YS کمک کنم.",answer:"این اطلاعات رو در وب‌سایت رسمی YS پیدا کردم:",recommend:"این گزینه‌های منتشرشده ممکنه برای پروژه‌ات مناسب باشن:",clarify:"یکم بیشتر درباره چیزی که می‌خوای بسازی بگو. این گزینه‌ها نقطه شروع خوبی هستن:",contact:"برای جزئیات دقیق، صفحه تماس رسمی YS بهترین راهه."},
 ar:{unavailable:"المحادثة غير متاحة مؤقتًا. حاول مرة أخرى لاحقًا.",limited:"وصلت المحادثة إلى الحد المؤقت. حاول لاحقًا.",invalid:"يرجى إرسال رسالة قصيرة لا تتجاوز 600 حرف.",private:"يمكنني شرح المعلومات العامة عن YS. لا تشارك كلمات المرور أو المعلومات الخاصة هنا.",hello:"مرحبًا! أنا كاي، دليل YS بالذكاء الاصطناعي. كيف أساعدك؟",thanks:"على الرحب والسعة!",unknown:"لا أملك إجابة موثقة عن هذا بعد. يمكنني مساعدتك في استكشاف خدمات ومنتجات وأعمال YS المنشورة.",answer:"وجدت هذه المعلومات في موقع YS الرسمي:",recommend:"قد تكون هذه الخيارات المنشورة مفيدة لمشروعك:",clarify:"أخبرني المزيد عن مشروعك. هذه نقاط بداية مناسبة:",contact:"للتفاصيل الدقيقة، يمكنك زيارة صفحة التواصل الرسمية."},
 de:{unavailable:"Der Chat ist vorübergehend nicht verfügbar. Bitte versuche es später erneut.",limited:"Das Chat-Limit ist vorübergehend erreicht.",invalid:"Bitte sende eine Nachricht mit höchstens 600 Zeichen.",private:"Ich kann öffentliche YS-Informationen erklären. Bitte teile keine privaten Daten oder Passwörter.",hello:"Hallo! Ich bin Kai, der KI-Guide von YS. Wie kann ich helfen?",thanks:"Gern geschehen!",unknown:"Dazu habe ich noch keine bestätigte Antwort. Ich kann dir öffentliche YS-Dienste, Produkte und Projekte zeigen.",answer:"Das habe ich auf der offiziellen YS-Website gefunden:",recommend:"Diese veröffentlichten Optionen könnten hilfreich sein:",clarify:"Erzähl mir mehr über dein Projekt. Hier sind erste Anhaltspunkte:",contact:"Für genaue Details nutze bitte die offizielle Kontaktseite."},
 es:{unavailable:"El chat no está disponible temporalmente. Inténtalo más tarde.",limited:"Se alcanzó el límite temporal del chat.",invalid:"Envía un mensaje de hasta 600 caracteres.",private:"Puedo ayudarte con información pública de YS. No compartas contraseñas ni datos privados.",hello:"¡Hola! Soy Kai, la guía de IA de YS. ¿Cómo puedo ayudarte?",thanks:"¡De nada!",unknown:"Aún no tengo una respuesta verificada. Puedo ayudarte a explorar los servicios, productos y proyectos públicos de YS.",answer:"Encontré esto en la web oficial de YS:",recommend:"Estas opciones publicadas podrían ser útiles:",clarify:"Cuéntame un poco más sobre tu proyecto. Estos son buenos puntos de partida:",contact:"Para los detalles exactos, visita la página oficial de contacto."},
 'zh-cn':{unavailable:"聊天暂时不可用，请稍后重试。",limited:"暂时达到聊天次数上限，请稍后重试。",invalid:"请发送不超过600个字符的消息。",private:"我可以帮助你了解YS的公开信息，请不要分享密码或私人资料。",hello:"你好！我是Kai，YS的AI向导。你想了解什么？",thanks:"不客气！",unknown:"我还没有经过验证的答案，但可以帮你了解YS公开的服务、产品和案例。",answer:"这是我在YS官方网站找到的信息：",recommend:"这些已发布的服务可能适合你的项目：",clarify:"请告诉我更多项目细节。这些是不错的起点：",contact:"如需准确详情，请访问官方网站的联系页面。"},
 'zh-tw':{unavailable:"聊天暫時無法使用，請稍後重試。",limited:"暫時達到聊天次數上限，請稍後重試。",invalid:"請傳送不超過600個字元的訊息。",private:"我可以協助你了解YS的公開資訊，請不要分享密碼或私人資料。",hello:"你好！我是Kai，YS的AI導覽。你想了解什麼？",thanks:"不客氣！",unknown:"我還沒有經過驗證的答案，但可以協助你了解YS公開的服務、產品和案例。",answer:"這是我在YS官方網站找到的資訊：",recommend:"這些已發布的服務可能適合你的專案：",clarify:"請告訴我更多專案細節。這些是不錯的起點：",contact:"如需準確詳情，請造訪官方網站的聯絡頁面。"}
};
export function say(lang,key){return (messages[lang]??messages.en)[key]??messages.en[key]??messages.en.unknown;}
export function response(language,status,reply,citations=[],extra={}){
 return {ok:['answered','grounded_fallback'].includes(status),reply,citations,status,language,...extra};
}
export function safeCitation(url){
 try{const u=new URL(url);return u.protocol==='https:'&&['helloyasin.com','www.helloyasin.com'].includes(u.hostname)&&!u.username&&!u.password&&!u.port&&!u.hash&&!/(?:^|\/)(?:cms|api|admin|dashboard|private)(?:\/|$)/i.test(u.pathname)?u.href:null;}catch{return null;}
}
export async function boundedJSON(request,max=MAX_BODY){
 if(!request.body)throw new Error('invalid');
 const header=request.headers.get('content-length');if(header&&(!/^\d+$/.test(header)||Number(header)>max))throw new Error('invalid');
 const reader=request.body.getReader(),chunks=[];let total=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){await reader.cancel();throw new Error('invalid');}chunks.push(value);}}
 finally{reader.releaseLock();}
 const buf=new Uint8Array(total);let at=0;for(const c of chunks){buf.set(c,at);at+=c.length;}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf));
}
