const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const lum=hex=>[.2126,.7152,.0722].reduce((sum,w,i)=>{let x=parseInt(hex.slice(2*i,2*i+2),16)/255;return sum+w*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)},0);
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
test('dark contact placeholder uses approved readable muted color',()=>{
 const css=read('concept-02/connect-card.css');assert.equal(css,read('dist/concept-02/connect-card.css'));
 assert.match(css,/:is\(body\.dark,html\[data-theme="dark"\]\) \.connect-card \.connect-field :is\(input,textarea\)::placeholder \{color:var\(--connect-muted\); opacity:1;\}/);
 const dark=css.match(/body\.dark \.connect-card, html\[data-theme="dark"\] \.connect-card \{([^}]+)\}/)[1]; const bg=dark.match(/--connect-input: #([0-9a-f]{6})/)[1];const fg=dark.match(/--connect-muted: #([0-9a-f]{6})/)[1];assert.ok(contrast(fg,bg)>=4.5);
});
test('dark expanded navigation uses readable existing nav ink',()=>{
 const css=read('kaviyan-concept/portfolio-nav.css');assert.equal(css,read('dist/kaviyan-concept/portfolio-nav.css'));
 assert.match(css,/\.nav-skin\.dark \.dock-extra button\{color:var\(--nav-ink\)\}/);
 const dark=css.match(/\.nav-skin\.dark\{([^}]+)\}/)[1];const fg=dark.match(/--nav-ink:#([0-9a-f]{6})/)[1];assert.ok(contrast(fg,'333338')>=3);
});
