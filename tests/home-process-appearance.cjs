const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const source = readFileSync(path.join(__dirname,'..','concept-02','home-process-contact.css'),'utf8')
const marker = '/* Approved Process card appearance'
const approved = source.slice(source.indexOf(marker))

test('approved light and dark Process cards have distinct accessible palettes',()=>{
  assert.ok(source.includes(marker));
  assert.match(approved,/--process-paper:#fdfdfe; --process-ink:#20242d; --process-muted:#626c7c;/)
  assert.match(approved,/html\[data-theme=dark\] #main #process :is\(#process-front,#process-back\)\{\s*--process-paper:#22252b; --process-ink:#f3f5fa; --process-muted:#aab1be;/)
  assert.match(approved,/--process-live-clip:linear-gradient\(112deg,#eef6ff 0%,#dceaff 48%,#e0deff 100%\)/)
  assert.match(approved,/--process-live-clip:linear-gradient\(112deg,#304867 0%,#344b77 50%,#494370 100%\)/)
})
test('new selectors affect only Process front, playhead and delivered card',()=>{
  for (const match of approved.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{([^{}]*)\}/g)){
    const selector=match[1].trim()
    assert.match(selector,/^(?:html\[data-theme=dark\]\s+)?#main #process\s+/)
    assert.match(selector,/#process-(?:front|back|playhead)\b/)
    for (const declaration of match[2].split(';').map(s=>s.trim()).filter(Boolean)){
      const property=declaration.split(':',1)[0].trim();
      assert.match(property,/^(?:--.+|background(?:-color)?|box-shadow|border|color|opacity)$/)
      if(property==='opacity') assert.match(selector,/#process-badge::before$/)
    }
  }
  assert.doesNotMatch(approved,/\b(?:transform|animation|transition|position|width|height|margin|padding|display|grid-template-columns)\s*:/)
  assert.doesNotMatch(approved,/#process-card\b|\[data-framer-name="Flip Stage"\]|\[data-framer-name="Clip Slot"\]/)
})
test('existing animation-safe mobile layout remains and appearance uses theme variables',()=>{
  const base=source.slice(0,source.indexOf(marker))
  assert.match(base,/grid-template-columns: repeat\(6, minmax\(0, 1fr\)\)/)
  assert.match(base,/\(prefers-reduced-motion: reduce\)/)
  assert.match(approved,/--border-color:var\(--process-live-border\)!important/)
  assert.match(approved,/background:var\(--process-badge-fill\)!important/)
  assert.match(approved,/#process-badge::before\{opacity:0!important\}/)
})
