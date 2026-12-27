import fs from 'node:fs';
import {lettering} from './template-lettering.mjs';
const out=new URL('./svg/',import.meta.url);fs.mkdirSync(out,{recursive:true});
const C={bg:'#F5F5F7',ink:'#1D1D25',muted:'#737780',line:'#E3E4EA',blue:'#0A84FF',violet:'#875BEE',pink:'#EE79C8',cyan:'#37D6D1',green:'#30D158',mint:'#71E3AF',peach:'#FFB28F',orange:'#FF7A18'};
const rect=(x,y,w,h,r=10,fill='#fff',extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const tx=(x,y,text,size=15,weight=550,fill=C.ink,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${extra}>${text.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`;
const p=(d,stroke=C.line,width=1.5,extra='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const cir=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
let n=0;const mesh=(x,y,w,h,r=10,f='blue')=>{let id='mesh'+n++;let cols={blue:['#62B8FF','#875BEE','#EE79C8','#37D6D1','#F8DBE7'],green:['#71E3AF','#10BFC5','#DEEB67','#3C9CFF','#E7F9D9'],violet:['#BB96F6','#875BEE','#FF82C2','#54A1FF','#FFD5B9'],peach:['#FFC8AA','#FF7E83','#EF79AD','#75CFEF','#FFDBAF']}[f];return`<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath>${cols.map((c,i)=>`<radialGradient id="${id}g${i}" cx="${[.03,.75,.98,.14,.48][i]}" cy="${[.16,.94,.05,.92,.03][i]}" r="${[.88,.9,.66,.54,.7][i]}"><stop stop-color="${c}"/><stop offset=".38" stop-color="${c}" stop-opacity=".8"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs><g clip-path="url(#${id})">${rect(x,y,w,h,r,cols[0])}${cols.map((c,i)=>rect(x,y,w,h,r,`url(#${id}g${i})`)).join('')}</g>`};
const SH=(id,sd,dy,opacity)=>`<filter id="${id}" x="-30%" y="-40%" width="160%" height="190%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${sd}" result="blur"/><feOffset in="blur" dy="${dy}" result="offset"/><feFlood flood-color="#303746" flood-opacity="${opacity}" result="shadowColor"/><feComposite in="shadowColor" in2="offset" operator="in" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const svg=(body,w=600,h=400)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Inter, DejaVu Sans, Arial, sans-serif"><defs>${SH('shadow',11,11,.12)}${SH('lift',5.5,5,.16)}${SH('subtle',3,3,.09)}</defs><rect width="${w}" height="${h}" fill="${C.bg}"/>${body}</svg>`;
const card=(x,y,w,h,r=20,fx='shadow',fill='#fff')=>rect(x,y,w,h,r,fill,`stroke="#E1E2E7" stroke-width="1" filter="url(#${fx})"`);
const rule=(x,y,w)=>p(`M${x} ${y}h${w}`,C.line);
const dots=(x,y)=>['#FF625F','#FFBD4A','#2DCB72'].map((c,i)=>cir(x+i*13,y,3.7,c)).join('');
const shell=(x,y,w,h,title='Workspace')=>card(x,y,w,h,20)+dots(x+20,y+21)+tx(x+w/2,y+25,title,12,600,C.muted,'text-anchor="middle"')+rule(x+1,y+42,w-2);
const lines=(x,y,widths,gap=16,c='#E5E6EB')=>widths.map((w,i)=>rect(x,y+i*gap,w,5,2.5,c)).join('');
const iconPaths={
check:'M4 12l5 5L20 6',spark:'M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8Z',bolt:'M13 2 4 14h7l-1 8 10-12h-7z',layers:'M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5',globe:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M2 12h20M12 2c-6 6-6 14 0 20M12 2c6 6 6 14 0 20',arrow:'M4 12h16m-6-6 6 6-6 6',doc:'M5 3h9l5 5v13H5z M14 3v6h5 M8 13h8M8 17h7',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',cursor:'M5 3l14 12-7 1-3 6z',chat:'M4 4h16v12h-8l-5 5v-5H4z',phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2z M10 19h4',code:'M8 6l-6 6 6 6m8-12 6 6-6 6m-3-15-2 18',clock:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M12 6v6l4 2',search:'M15 15l6 6M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14',chart:'M3 20h18M5 16l5-6 5 3 5-9',shield:'M12 2l9 4v6c0 5-9 10-9 10s-9-5-9-10V6z M8 12l3 3 5-6',play:'M8 4l13 8-13 8z',cloud:'M7 18a5 5 0 0 1 0-10 6 6 0 0 1 11-1 5.5 5.5 0 0 1 0 11z',person:'M12 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M4 21v-2q0-6 8-6t8 6v2'};
const ic=(type,x,y,size=20,color=C.ink)=>`<g transform="translate(${x} ${y}) scale(${size/24})">${p(iconPaths[type],color,1.8)}</g>`;
const tint=(hex,a=.12)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*a+255*(1-a)).toString(16).padStart(2,'0')).join('');
const tile=(type,x,y,col,size=48)=>rect(x,y,size,size,12,tint(col))+ic(type,x+(size-24)/2,y+(size-24)/2,24,col);
const pill=(x,y,w,label,col='#0A84FF',fill=col+'12')=>rect(x,y,w,25,12.5,fill.length===9?tint(col):fill)+tx(x+w/2,y+17,label,11,650,col,'text-anchor="middle"');
const check=(x,y,r=10)=>cir(x,y,r,'#E2F8E9')+ic('check',x-r*.62,y-r*.62,r*1.24,'#198A4B');
// iPhone 18 Pro, original vector reconstructed from published dimensions, not a vendor image.
// https://www.apple.com/iphone-18-pro/specs/ — 71.9 × 150.0 mm, 1206 × 2622 px, 6.3-inch display.
// 402 × 874 pt, measured safe area 62 / 34 pt and 94.67 × 36.67 pt Dynamic Island:
// https://safearea.info/iphone-18-pro — actual simulator measurements; all app content is illustrative.
const BODY_W = 434.04, BODY_H = BODY_W * 150 / 71.9;
const SCREEN_W = 402, SCREEN_H = 874, INSET_X = (BODY_W-SCREEN_W)/2, INSET_Y=(BODY_H-SCREEN_H)/2;
const status18=()=>tx(48,40,'9:41',17,700,'#16171A')+
  [6,9,12,15].map((h,i)=>rect(290+i*5,41-h,3.4,h,1.1,'#14171B')).join('')+
  p('M315 30q9-8 18 0m-15 4q6-5 12 0m-9 4q3-3 6 0','#14171B',1.9)+cir(324,41,1.35,'#14171B')+
  rect(340,29,25,12,3.5,'none','stroke="#14171B" stroke-width="1.2"')+rect(342,31,21,8,2,'#14171B')+rect(366,32.5,2,5,1,'#14171B')+
  rect((402-94.67)/2,14,94.67,36.67,18.335,'#090A0C')+cir(232,32.3,4.2,'#161E2D')+cir(230.7,31.2,1.25,'#3A526F');
const home18=()=>rect(134,856,134,5,2.5,'#16171A');
const device18=(x,y,w,content,finish='silver')=>{
 let id='phone18'+n++,scale=w/BODY_W;
 const metal=finish==='navy'?['#8FA7BD','#4C627B','#25354A','#7590A8']:['#F3F5F7','#C6CDD4','#8A939E','#EBEEF0'];
 return `<defs><linearGradient id="${id}rim" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${metal[0]}"/><stop offset=".26" stop-color="${metal[1]}"/><stop offset=".70" stop-color="${metal[2]}"/><stop offset="1" stop-color="${metal[3]}"/></linearGradient><clipPath id="${id}screen"><rect x="0" y="0" width="402" height="874" rx="62"/></clipPath></defs>
 <g transform="translate(${x} ${y}) scale(${scale})">
  ${rect(-2,154,5,38,2.5,metal[2])}${rect(-2,218,5,67,2.5,metal[2])}${rect(-2,305,5,67,2.5,metal[2])}
  ${rect(BODY_W-3,245,5,100,2.5,metal[2])}
  ${rect(0,0,BODY_W,BODY_H,78,`url(#${id}rim)`,'filter="url(#shadow)" stroke="#7B8490" stroke-width="1"')}
  ${rect(2.6,2.6,BODY_W-5.2,BODY_H-5.2,75.4,'none','stroke="#FFFFFF" stroke-width="1.4" stroke-opacity=".8"')}
  ${rect(7.2,7.2,BODY_W-14.4,BODY_H-14.4,71,'#101114')}
  <g transform="translate(${INSET_X} ${INSET_Y})" clip-path="url(#${id}screen)">
  ${rect(0,0,402,874,62,'#fff')}${content}${status18()}${home18()}
  </g>
 </g>`;
};
const glassBar=(items,active=0)=>{
 const x=22,y=755,w=358;
 return card(x,y,w,78,39,'lift','#FDFDFE')+items.map(([key,label],i)=>{
  const cx=x+(i+.5)*w/items.length;
  return (active===i?rect(cx-39,y+5,78,66,32,'#EAF2FF'):'')+
   ic(key,cx-13,y+14,26,active===i?C.blue:C.muted)+tx(cx,y+59,label,12,650,active===i?C.blue:C.muted,'text-anchor="middle"');
 }).join('');
};
const websiteScreen18=()=>rect(0,61,402,690,0,'#FCFCFE')+
 tx(26,112,'FORMA.',28,750)+p('M349 94h24M349 102h24','#293144',2.4)+rule(24,132,354)+
 mesh(21,154,360,274,24,'blue')+tx(43,224,'Made for',40,720,'#1D2B44')+tx(43,267,'what’s next.',40,720,'#1D2B44')+
 rect(43,303,119,43,21,'#233654')+tx(103,330,'Explore',17,650,'#fff','text-anchor="middle"')+
 tx(26,480,'Selected work',27,700)+rect(24,500,354,125,18,'#F0F2F6')+
 mesh(36,511,128,103,14,'violet')+tx(181,544,'Design system',18,650)+lines(181,568,[148,105],18)+
 rect(24,645,354,69,15,'#fff','stroke="#E4E5EC"')+tx(41,674,'About Forma',17,650)+lines(41,690,[212],12)+
 card(18,744,366,83,35,'lift','#FDFDFE')+ic('arrow',34,775,21,C.blue)+rect(67,758,263,37,18,'#F0F1F4')+
 ic('shield',82,766,20,C.muted)+tx(199,783,'forma.example',15,600,C.ink,'text-anchor="middle"')+ic('layers',342,768,24,C.blue);
const appHome18=()=>rect(0,61,402,778,0,'#F7F7FA')+
 tx(25,106,'Workspace',17,600,C.muted)+tx(25,153,'Today',43,750)+cir(350,126,25,'#E5EEFF')+ic('person',337,113,26,C.blue)+
 mesh(24,180,354,191,23,'blue')+tx(48,222,'Your focus',19,650,'#1C2D47')+tx(48,281,'3 tasks',49,750,'#1C2D47')+
 rect(48,309,141,39,19,'#FFFFFF','fill-opacity=".88"')+tx(119,334,'View tasks',15,650,'#253654','text-anchor="middle"')+
 tx(26,422,'Your activity',28,700)+
 [['doc','Review report','Today',C.blue],['clock','Team sync','14:00',C.violet],['check','Project handoff','Done','#198A4B']].map(([k,label,detail,col],i)=>{
 let y=445+i*93;return card(24,y,354,76,17,'subtle')+tile(k,38,y+15,col,46)+tx(100,y+31,label,19,650)+tx(100,y+54,detail,15,500,C.muted)+(i===2?check(352,y+37,12):p(`M347 ${y+30}l6 7-6 7`,C.muted,1.7));
 }).join('')+glassBar([['grid','Today'],['chart','Activity'],['person','Profile']],0);
const appProgress18=()=>rect(0,61,402,778,0,'#F7F7FA')+
 tx(25,106,'Your workspace',17,600,C.muted)+tx(25,153,'Progress',43,750)+pill(25,174,121,'Example view',C.muted,'#ECEEF2')+
 card(24,218,354,232,24,'subtle')+
 cir(201,328,77,'none','stroke="#E4E8EA" stroke-width="19"')+
 `<circle cx="201" cy="328" r="77" fill="none" stroke="#25B86B" stroke-width="19" stroke-linecap="round" stroke-dasharray="348.34 483.81" transform="rotate(-90 201 328)"/>`+
 tx(201,336,'72%',43,750,C.ink,'text-anchor="middle"')+tx(201,363,'Completed',17,550,C.muted,'text-anchor="middle"')+
 tx(25,497,'Milestones',27,700)+
 [['Design','Completed'],['Development','Completed'],['Review','Up next']].map(([label,sub],i)=>{
 let y=518+i*67;return rect(24,y,354,57,13,'#fff','stroke="#E7E8EC"')+(i<2?check(45,y+29,12):cir(45,y+29,12,'#E9EAF0'))+tx(68,y+25,label,17,650)+tx(68,y+43,sub,13,500,C.muted);
 }).join('')+glassBar([['grid','Today'],['chart','Activity'],['person','Profile']],1);
const file=(name,body,w=600,h=400)=>fs.writeFileSync(new URL(name+'.svg',out),svg(body,w,h));
const sidebar=(x,y,h,selected='grid')=>rect(x,y,48,h,0,'#F8F8FA')+['grid','layers','doc','chart'].map((i,j)=> (i===selected?rect(x+8,y+12+j*46,32,32,9,'#E9F2FF'):'')+ic(i,x+16,y+20+j*46,16,i===selected?C.blue:C.muted)).join('');
// 01 web: responsive preview on two real screens. Content-mesh only.
file('websites',shell(47,58,438,286,'Website preview')+
rect(60,107,412,219,8,'#FAFAFC')+tx(76,127,'FORMA.',13,750)+tx(233,126,'Work    About    Contact',10,500,C.muted)+
mesh(72,142,384,115,9,'blue')+tx(84,180,'Made for',29,720,'#202943')+tx(84,210,'what’s next.',29,720,'#202943')+
rect(84,224,76,19,9,'#233654')+tx(122,237,'Explore',9,650,'white','text-anchor="middle"')+
rect(78,271,116,40,6,'#fff','stroke="#E2E3E8"')+rect(205,271,116,40,6,'#fff','stroke="#E2E3E8"')+rect(332,271,112,40,6,'#fff','stroke="#E2E3E8"')+
lines(87,285,[65,85],10)+lines(214,285,[53,76],10)+lines(341,285,[59,72],10)+
device18(422,85,123,websiteScreen18(),'navy')+
pill(70,42,105,'Responsive',C.blue,'#FFFFFF'));
// 02 design: selection, handles and UI inspector
file('interface-design',shell(49,55,502,286,'Design system')+sidebar(50,97,243,'layers')+
rect(109,114,292,204,13,'#F0F1F4')+rect(128,128,254,174,7,'#fff')+
mesh(142,142,226,95,7,'violet')+lines(144,251,[132,174,84],13)+
rect(137,137,236,105,3,'none','stroke="#0A84FF" stroke-width="2"')+
[[137,137],[373,137],[137,242],[373,242]].map(([x,y])=>rect(x-4,y-4,8,8,1,'#fff','stroke="#0A84FF" stroke-width="1.5"')).join('')+
rect(410,109,128,211,12,'#fff','stroke="#E7E8ED"')+tx(426,132,'Properties',13,700)+rule(421,142,106)+tx(426,165,'Layout',12,600,C.muted)+rect(425,175,97,21,5,'#F3F4F7')+tx(434,189,'Auto layout',10,500)+tx(426,216,'Fill',12,600,C.muted)+mesh(425,225,97,27,7,'violet')+
['#875BEE','#FF82C2','#62B8FF'].map((c,i)=>cir(436+i*30,275,8,c)).join('')+
card(211,275,117,37,10,'lift')+ic('cursor',224,284,18,C.blue)+tx(247,298,'Selected',12,650,C.blue));
// 03 AI: real conversational UI, connected source cards
file('ai-systems',shell(94,51,412,298,'AI workspace')+
rect(110,106,45,225,12,'#F4F5F8')+['chat','doc','layers','grid'].map((k,i)=>ic(k,124,123+i*48,18,i===0?C.blue:C.muted)).join('')+
tile('spark',170,112,C.violet,38)+tx(220,128,'How can I help?',19,700)+tx(220,148,'Ready when you are.',11,500,C.muted)+
rect(238,164,248,50,14,'#E8F3FF')+tx(251,184,'Summarize this report',14,600)+tx(251,201,'and suggest next steps.',13,500)+
card(169,226,306,68,14,'subtle')+check(187,246,9)+tx(204,247,'Summary is ready',15,650)+lines(204,263,[230,179],11)+
rect(170,309,318,25,12,'#F5F5F7')+tx(184,325,'Ask anything…',11,500,C.muted)+ic('arrow',463,313,15,C.blue)+
card(364,75,174,35,13,'lift')+ic('doc',375,84,17,C.cyan)+tx(399,97,'Report connected',11,650)+cir(524,92,4,C.green));
// 04 dashboard: sample metrics, illustrative no claim
file('dashboards',shell(51,53,500,297,'Overview')+sidebar(52,96,253,'chart')+
tx(116,123,'Activity overview',19,700)+pill(408,108,124,'Example data',C.muted,'#F3F3F6')+
card(116,139,193,69,11,'subtle')+tx(131,159,'Requests',12,550,C.muted)+tx(131,186,'128',30,700)+ic('chart',273,158,23,C.blue)+
card(321,139,211,69,11,'subtle')+tx(337,159,'Resolved',12,550,C.muted)+tx(337,186,'96',30,700)+pill(451,168,67,'75%', '#14834F','#E4F8EB')+
rect(116,221,416,114,12,'#F9FAFC')+
[249,275,302].map(y=>p(`M130 ${y}H519`,'#E5E7ED',1)).join('')+
`<path d="M132 308C159 293 167 302 188 289S225 301 258 271 315 295 347 254 381 273 419 245 465 265 516 237L516 320H132Z" fill="#71E3AF" opacity=".24"/>`+
p('M132 308C159 293 167 302 188 289S225 301 258 271 315 295 347 254 381 273 419 245 465 265 516 237','#24AC76',3.2)+cir(347,254,5.5,'white','stroke="#24AC76" stroke-width="2.8"')+card(307,220,80,27,9,'subtle')+tx(347,238,'Resolved',10,650,'#14834F','text-anchor="middle"'));
// 05 software: task operations with selected handoff
file('software',shell(48,55,503,288,'Operations workspace')+sidebar(49,97,245,'grid')+
tx(118,125,'Projects',23,700)+pill(427,107,108,'All projects',C.blue,'#EAF3FF')+
[0,1,2].map((i)=>{let x=116+i*140;let label=['To do','In progress','Done'][i],color=[C.muted,C.blue,'#1B9560'][i];return rect(x,146,130,177,12,'#F5F5F7')+cir(x+13,164,4,color)+tx(x+23,169,label,12,650)+
[0,1].map(j=>rect(x+8,181+j*63,114,54,7,'#fff','stroke="#E6E7EC"')+lines(x+19,194+j*63,[78,58],11)+(i===2?check(x+103,222+j*63,7):rect(x+19,218+j*63,40,6,3,tint(color,.35)))).join('')}).join('')+
card(264,181,125,58,9,'lift')+rect(270,187,113,46,7,'#E8F3FF')+tx(280,206,'Build module',13,650)+tx(280,223,'In progress',11,500,C.blue)+
ic('cursor',373,229,23,C.blue));
// 06 mobile: app screens; coherent mobile UI uses example values only
file('mobile-apps',
device18(124,39,147,appHome18(),'silver')+
device18(319,39,147,appProgress18(),'navy'));
// 07 motion
// Interactive states, timing graph, selected control
file('motion',shell(53,49,494,304,'Motion inspector')+
tx(79,120,'Component states',18,700)+tx(79,139,'Smooth transitions',11,500,C.muted)+
[0,1,2].map(i=>{let x=79+i*154;return card(x,156,143,69,15,i===2?'lift':'subtle',i===2?'#F1EDFF':'#fff')+tx(x+12,176,['Default','Hover','Pressed'][i],11,650,i===2?C.violet:C.muted)+rect(x+15,187,113,26,13,i===2?C.violet:i===1?'#E8DBFE':'#F1F2F4')+tx(x+71.5,205,'Continue',12,650,i===2?'#fff':'#393744','text-anchor="middle"')}).join('')+
rect(79,243,441,92,12,'#F6F6F9')+
p('M97 317H503M97 258V317','#DCDDE5',1)+p('M98 315C173 315 176 259 247 259S317 315 382 315 447 269 502 267',C.violet,3.2)+
[[98,315],[247,259],[382,315],[502,267]].map(([x,y])=>cir(x,y,4,'#fff','stroke="#875BEE" stroke-width="2"')).join('')+
pill(400,76,121,'Soft spring',C.violet,'#F2ECFF')+ic('cursor',490,219,25,C.violet));
// 08 automation: meaningful node flow and state
file('automation',rect(48,61,503,276,21,'#fff','stroke="#E3E4EA"')+tx(75,91,'Workflow',18,700)+pill(418,72,108,'Active', '#16834B','#E8F8EE')+
p('M130 206H240M359 206H469','#C9D2E1',3)+[185,414].map(x=>ic('arrow',x-10,195,22,C.blue)).join('')+
[0,1,2].map(i=>{let x=[70,238,406][i],col=[C.violet,C.blue,'#1BA56A'][i],label=['Trigger','Process','Action'][i],desc=['New request','Route data','Notify team'][i];return card(x,133,125,127,17,'lift')+tile(['bolt','layers','check'][i],x+39,147,col,47)+tx(x+62.5,216,label,17,700,C.ink,'text-anchor="middle"')+tx(x+62.5,235,desc,11,500,C.muted,'text-anchor="middle"')+cir(x+109,146,4,col)}).join('')+
p('M301 260V281Q301 293 312 293H448','#AACCD5',1.8,'stroke-dasharray="4 5"')+card(263,282,170,27,10,'subtle')+check(279,295,7)+tx(293,299,'Run completed',11,650,'#198A4B'));
// 09 diagnostics: from issue to fix
file('technical-support',shell(62,54,476,296,'System health')+
tx(87,123,'Diagnostics',21,700)+pill(412,108,103,'Verified', '#16834B','#E6F8EC')+
[['Performance','chart'],['Broken link','search'],['Accessibility','shield']].map(([s,k],i)=>{let y=145+i*50;return rect(87,y,425,43,11,'#F8F8FA','stroke="#E8E9ED"')+tile(k,96,y+5,i===1?C.orange:C.blue,33)+tx(145,y+26,s,15,620)+check(491,y+22,11)}).join('')+
card(87,303,425,32,10,'subtle','#E7F8ED')+ic('check',98,308,20,'#198A4B')+tx(128,324,'All issues resolved',14,650,'#197845'));
// CTA in 16:9, distinct visual stories
function template18(x,y,w,h,brand,palette,title,action){
 const innerX=x+14,innerW=w-28,heroY=y+43,heroH=h-95;
 return card(x,y,w,h,17,'lift')+tx(x+16,y+25,brand,13,750)+p(`M${x+w-31} ${y+18}h14m-14 6h14`,'#737780',1.7)+
  mesh(innerX,heroY,innerW,heroH,11,palette)+
  title.map((line,i)=>{
    const v=lettering[line], scale=Math.min(35/v.units,(innerW-30)/v.width);
    const x=innerX+15-v.left*scale, y=heroY+45+i*29;
    return `<g aria-label="${line}" transform="translate(${x} ${y}) scale(${scale})"><path d="${v.d}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="38" stroke-linejoin="round" paint-order="stroke fill"/></g>`;
  }).join('')+
  rect(innerX+15,heroY+heroH-42,Math.min(115,innerW-30),29,14.5,'#233654')+
  tx(innerX+15+Math.min(115,innerW-30)/2,heroY+heroH-22,action,12,650,'#FFFFFF','text-anchor="middle"')+
  lines(innerX+6,y+h-37,[innerW-18,innerW-54],13);
}
file('next-step-template-store',
template18(52,104,212,235,'ATLAS','green',['A better','day.'],'Explore')+
template18(282,70,236,303,'NIMBUS','violet',['Build what’s','next.'],'View design')+
template18(536,104,212,235,'FIELD','peach',['Make it','yours.'],'Explore')+
card(304,379,192,38,19,'lift')+ic('check',323,388,20,C.blue)+tx(354,403,'Template selected',13,620,C.blue),800,450);
file('next-step-collaboration',shell(82,76,494,296,'Shared design')+sidebar(83,118,253,'layers')+
rect(142,132,411,221,13,'#F3F4F7')+mesh(166,152,363,147,10,'blue')+
rect(160,146,375,159,3,'none','stroke="#0A84FF" stroke-width="2"')+
[[160,146],[535,146],[160,305],[535,305]].map(([x,y])=>rect(x-4,y-4,8,8,1,'#FFF','stroke="#0A84FF" stroke-width="1.5"')).join('')+
lines(168,322,[165,230],12)+card(448,102,264,72,17,'lift')+
tile('person',461,117,C.violet,42)+tx(514,133,'Design feedback',14,700)+tx(514,152,'Can we refine the hero?',12,500,C.muted)+
card(478,220,235,76,17,'lift')+tile('person',490,235,C.blue,43)+tx(543,251,'Updated',14,700)+tx(543,271,'Ready for review.',12,500,C.muted)+check(693,281,9)+
p('M446 140H429Q418 140 418 151V163',' #A6B7D4'.trim(),2,'stroke-dasharray="4 4"')+ic('cursor',414,177,22,C.blue),800,450);
