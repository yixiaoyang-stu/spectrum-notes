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
  if(item.guide)for(const k of ['title','summary','finding','application','prereq','question','course','intro'])assert.ok(item.guide[k].length>1)
 }
 for(const a of data.industry)assert.match(a.url,/^https:\/\/(www\.3gpp\.org\/news-events\/|news\.google\.com\/rss\/articles\/)/)
})
test('project-relative assets, no private work files',()=>{
 const html=read('index.html'),css=read('main.css')
 assert.doesNotMatch(html,/(src|href)="\//)
 assert.ok(css.includes('observatory.webp')&&!css.includes('url(/observatory'))
 for(const name of readdirSync('dist'))assert.match(name,/^[a-z-]+\.(webp|svg|html|css|js|json)$/)
 for(const name of ['index.html','main.js','main.css','feed.json'])assert.doesNotMatch(read(name),/appgprj_|@qq\.com|@gmail\.com|github_pat_|BEGIN PRIVATE KEY|\.github\.io\//i)
})
