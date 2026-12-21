import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
const read=name=>readFileSync('dist/'+name,'utf8')
const data=JSON.parse(read('feed.json'))
test('public feed contains only public records and source links',()=>{
 assert.ok(data.at>0&&data.items.length>0)
 assert.equal(new Set(data.items.map(a=>a.id)).size,data.items.length)
 for(const item of data.items){
  assert.match(item.id,/^[a-z0-9.-]{1,160}$/)
  assert.match(item.url,/^https:\/\/(arxiv\.org\/abs\/|doi\.org\/)/)
  assert.ok(item.title&&item.topics.length&&item.authors)
  assert.ok(['preprint','unverified'].includes(item.type))
  assert.ok(!item.abstract&&!item.note&&!item.owner)
  assert.ok(!Number.isNaN(Date.parse(item.date)))
  if(item.guide)for(const k of ['title','summary'])assert.ok(item.guide[k].length>1)
 }
 for(const a of data.industry)assert.match(a.url,/^https:\/\/(www\.3gpp\.org\/news-events\/|news\.google\.com\/rss\/articles\/)/)
})
test('project-relative assets, no private work files',()=>{
 const html=read('index.html'),css=read('main.css')
 assert.doesNotMatch(html,/(src|href)="\//)
 assert.ok(css.includes('observatory.webp')&&!css.includes('url(/observatory'))
 for(const name of readdirSync('dist'))assert.match(name,/^[a-z0-9.-]+\.(webp|svg|html|css|js|json|xml)$/)
 for(const name of ['index.html','main.js','main.css','feed.json'])assert.doesNotMatch(read(name).replaceAll('https://yixiaoyang-stu.github.io/spectrum-notes/',''),/appgprj_|@qq\.com|@gmail\.com|github_pat_|BEGIN PRIVATE KEY|\.github\.io\//i)
})
test('discoverable pages and anonymous statistics',()=>{
 for(const name of readdirSync('dist').filter(n=>n.endsWith('.html'))){
 const file=read(name)
 assert.ok(file.includes('rel="canonical"')&&/src="\.\/reader-[a-f0-9]{16}\.js"/.test(file))
 assert.ok(read('sitemap.xml').includes(name==='index.html'?'spectrum-notes/</loc>':name+'</loc>'))
 assert.doesNotMatch(file,/appgprj_|@qq\.com|@gmail\.com|github_pat_|BEGIN PRIVATE KEY/i)
 }
 for(const p of data.items)assert.ok(read('read-'+p.id+'.html').includes('进入书房阅读'))
 for(const id of ['fourier-5g','ofdm','laplace','amplifier','isac'])assert.ok(read('read-'+id+'.html').includes('进入书房阅读'))
 assert.match(read('rss.xml'),/<item>/)
 assert.ok(!readdirSync('dist').includes('history.json'))
})

test('public pages only expose previews',()=>{
 const sensitive=['intro','application','finding','course','prereq','question','answer','scene','math']
 for(const name of readdirSync('dist')){
  if(name.startsWith('read-')&&name.endsWith('.html')){
   assert.ok(read(name).includes('https://spectrum-notes-reading.glacialdrift5.chatgpt.site/'+name))
   assert.ok(!read(name).includes('id="knob"'))
  }
  if(name.startsWith('entry-')&&name.endsWith('.json')){
   const {guide}=JSON.parse(read(name))
   if(guide)assert.ok(guide.sealed?.cipher&&!sensitive.some(k=>guide[k]))
  }
 }
 for(const f of [data.items,JSON.parse(readFileSync('public/history.json')).papers]){
  for(const p of f)if(p.guide)assert.deepEqual(Object.keys(p.guide).sort(),['sealed','summary','title'])
 }
})
test('homepage always selects the current preview bundle',()=>{
 const bundle=read('index.html').match(/src="\.\/(main-[a-f0-9]{16}\.js)"/)?.[1]
 assert.ok(bundle)
 assert.equal(read(bundle),read('main.js'))
})
