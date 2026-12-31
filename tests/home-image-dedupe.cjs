const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const root=path.join(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ids=["3cc018ed3dc8a0de", "1929d526d2e91a62", "a06713a095848c0f", "b9de9d23025128b1", "b50198eaf483ae83", "958643fa0ae3a1ab", "38f8ecba4d045aac", "a06cc7b08c5efaad", "ed3936cd1a43e4de", "9884baeb1eefce3a", "5fccf2f2d0e34fe2", "fb4f7efa26f4e7b0"];
test('Home-only runtime reuses identical local poster URLs and keeps responsive descriptors',()=>{
 const file='kaviyan-concept/runtime/portfolio-home.mjs',s=read(file);assert.equal(s,read('dist/'+file));
 for(const id of ids){const src='assets/'+id+'.png';assert.equal(s.split(src+'?').length-1,0,id);assert.match(s,new RegExp('pixelHeight:1104,pixelWidth:736,src:`'+src.replace('.','\\.')+'`,srcSet:`'+src.replace('.','\\.')+' 682w,'+src.replace('.','\\.')+' 736w`'),id);const image=fs.readFileSync(path.join(root,'kaviyan-concept',src));assert.equal(image.readUInt32BE(16),736);assert.equal(image.readUInt32BE(20),1104);assert.deepEqual(image,fs.readFileSync(path.join(root,'dist/kaviyan-concept',src)));}
 const markets=fs.readdirSync(path.join(root,'dist')).filter(x=>/^[a-z]{2}-[a-z]{2}$/.test(x));assert.equal(markets.length,20);
 for(const f of ['concept-02/home.html',...markets.map(x=>'dist/'+x+'/index.html')]){const html=read(f);for(const id of ids){assert.ok(html.includes('assets/'+id+'.png'),f+' '+id);assert.ok(!html.includes('assets/'+id+'.png?'),f+' '+id);}}
});
