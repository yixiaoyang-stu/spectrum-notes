import fs from 'node:fs'
import {build} from 'esbuild'
import {lessons} from './lessons.mjs'
import {feature} from '../lib/papers.ts'
const site='https://yixiaoyang-stu.github.io/spectrum-notes/'
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')), write=(p,s)=>fs.writeFileSync('dist/'+p,s)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;')
const feed=read('public/feed.json')
const old=fs.existsSync('public/history.json')?read('public/history.json'):{papers:[],weeks:[]}
const papers=new Map(old.papers.map(p=>[p.id,p]))
for(const p of feed.items)papers.set(p.id,p)
const all=[...lessons,feature,...read('lib/catalog.json'),...[...papers.values()].sort((a,b)=>b.date.localeCompare(a.date))]
const title=p=>p.guide?.title||p.title
const url=p=>'read-'+p.id+'.html'
const topics=p=>p.topic||p.topics[0]
const kinds={preprint:'预印本 · 未核实同行评审',peer:'同行评审论文',unverified:'出版记录 · 评审状态待核实'}
const line=p=>'<a class="entry" href="./'+url(p)+'"><small>'+esc(p.n?'第 0'+p.n+' 讲 · '+p.topic:p.date+' · '+topics(p)+' · '+kinds[p.type])+'</small>'+esc(title(p))+'</a>'
const page=(name,desc,file,extra='')=>'<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f8f8fb"><meta name="referrer" content="strict-origin"><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; connect-src \'self\' https://spectrum-notes-reading.glacialdrift5.chatgpt.site; object-src \'none\'; base-uri \'none\'; form-action \'none\'; frame-src \'none\'"><title>'+esc(name)+'</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+site+file+'"><meta property="og:title" content="'+esc(name)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+site+file+'"><meta property="og:image" content="'+site+'observatory.webp"><meta name="twitter:card" content="summary_large_image"><link rel="alternate" type="application/rss+xml" title="频域手记 · 每周精选" href="./rss.xml"><link rel="icon" href="./favicon.svg">'+extra+'<link rel="stylesheet" href="./reader.css"><script defer src="./reader.js"></script></head>'
const nav='<header><a href="./">◁　频域手记</a><a href="./library.html">文章目录</a></header>'
const end='</article><sn-footer></sn-footer></body></html>'
const series=lessons.map(line).join('')
const intro='从信号与系统出发，阅读通信论文导读，动手调整 OFDM、滤波器和通感一体化示例，追踪 5G、6G 与无线通信研究。'
write('index.html',page('频域手记 · 无线通信与信号处理',intro,'','<link rel="stylesheet" href="./main.css"><script defer src="./main.js"></script>')+'<body><div id="root"></div><noscript><h1>频域手记</h1><p>'+intro+'</p>'+series+'<p><a href="./library.html">阅读全部论文与课程</a></p></noscript></body></html>')
write('library.html',page('文章目录 · 频域手记',intro,'library.html')+'<body class="leaf" data-page="directory" data-topic="目录">'+nav+'<article><h1>从课本到前沿</h1>'+series+'<h2>论文与导读</h2><p>含历次更新的公开条目。点击标题，查看原文和阅读线索。</p>'+all.filter(p=>!p.n).map(line).join('')+end)
const ids=new Set(),titles={home:'研究文库',directory:'文章目录'}
for(const p of all){
 if(!/^[a-z0-9-][a-z0-9.-]{0,159}$/.test(p.id)||p.id.includes('..')||ids.has(p.id))throw Error('Invalid id')
 ids.add(p.id);titles[p.id]=title(p)
 const article=p.guide||p,desc=article.summary||p.title+' · '+p.source,link=url(p)
 let body='<body class="leaf" data-page="'+p.id+'" data-topic="'+esc(topics(p))+'">'+nav+'<article><small>'+esc(p.n?'从课本到前沿　/　0'+p.n+'　'+p.topic:kinds[p.type]+'　·　'+p.date)+'</small><h1>'+esc(title(p))+'</h1>'
 if(article.summary)body+='<p class="abstract">'+esc(desc)+'</p>'
 if(p.n){
 const [label,min,max,value,step]=p.knob
 const axis=['amplifier','fourier-5g'].includes(p.id)?100:178
 body+='<p>'+esc(p.scene)+'</p><div class="formula">'+esc(p.math)+'</div><p>'+esc(p.explain)+'</p><h2>动手试一试</h2><figure><label>'+label+'<input id="knob" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label><output for="knob"></output><svg viewBox="0 0 600 200" role="img" aria-label="'+esc(p.caption)+'"><path d="M16 15V180 M16 '+axis+'H584" fill="none" stroke="#aea8b9"/>'+(p.id==='ofdm'?'<path d="M243.2 12V180" stroke="#746c88" stroke-dasharray="6 5"/>':'')+'<polyline id="curve1" fill="none" stroke="#14917d" stroke-width="4"/><polyline id="curve0" fill="none" stroke="#7653c1" stroke-width="3"/></svg><figcaption>'+esc(p.caption)+'</figcaption></figure><p>'+esc(p.example)+'</p><details><summary>'+esc(p.ask)+'</summary>'+esc(p.answer)+'</details><div class="ref">延伸阅读　<a rel="noreferrer" href="'+esc(p.source)+'">'+esc(p.ref)+' ↗</a></div>'
 const rel=all.find(v=>v.id===p.related);if(rel)body+=line(rel)
 body+='<h2>继续学习</h2>'+line(lessons[p.n%5])
 }else{
 if(!/^https:\/\/(doi\.org\/|arxiv\.org\/abs\/|www\.nature\.com\/articles\/|ieeexplore\.ieee\.org\/)/.test(p.url))throw Error(p.url)
 body+='<div>'+esc(p.originalTitle||p.title)+'</div><small>'+esc(p.authors)+' · '+esc(p.source)+'</small><p><a rel="noreferrer" href="'+esc(p.url)+'">查阅论文原文 ↗</a></p>'
 if(p.guide)body+='<p><small>AI 根据公开摘要生成导读，实验条件与结论请以原文为准。</small></p>'
 for(const [k,h] of Object.entries({prereq:'阅读准备',intro:'入门解释',finding:'主要发现',application:'工程应用',course:'课程连接',question:'想一想'}))if(article[k])body+='<h2>'+h+'</h2><p>'+esc(article[k])+'</p>'
 if(!article.intro)body+='<p>尚无中文导读。读原文时，先找出研究目标、实验假设、对照方法和评价指标。</p>'
 body+='<h2>相关课程</h2>'+line(lessons.find(l=>l.topic===topics(p))||lessons[1])
 }
 write(link,page(title(p)+' · 频域手记',desc.slice(0,150),link)+body+end)
}
write('titles.json',JSON.stringify(titles))
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','library.html',...all.map(url)].map(p=>'<url><loc>'+site+p+'</loc></url>').join('')+'</urlset>')
const now=new Date(Date.now()+28800000)
now.setUTCDate(now.getUTCDate()-now.getUTCDay())
const week=now.toISOString().slice(0,10)
const past=new Set(old.weeks.slice(0,4).flatMap(w=>w.ids))
const seeds=feed.items.filter(p=>!past.has(p.id)).sort((a,b)=>Number(!!b.guide)-Number(!!a.guide)).slice(0,3)
const weeks=old.weeks.slice()
if(!weeks.some(w=>w.week===week))weeks.unshift({week,ids:[lessons[weeks.length%5].id,...seeds.map(p=>p.id)]})
const selection=w=>w.ids.map(id=>all.find(p=>p.id===id)).filter(Boolean)
const clean=s=>s.replace(/[^\p{L}\p{N} ，。、“”？（）·+-]/gu,' ').slice(0,125)
const release=selection(weeks[0]).map(p=>'### ['+clean(title(p))+']('+site+url(p)+')\n\n'+(p.n?'互动课':kinds[p.type])+' · '+clean(p.guide?.summary||p.summary||p.title)).join('\n\n')
fs.writeFileSync('weekly.md','# 频域手记 · '+weeks[0].week+'\n\n'+release+'\n\n[继续阅读]('+site+') · [订阅 RSS]('+site+'rss.xml)\n\n论文包含预印本或出版记录。AI 导读用于辅助阅读，请以原文为准。\n')
fs.writeFileSync('public/history.json',JSON.stringify({papers:[...papers.values()],weeks})+'\n')
fs.rmSync('dist/history.json',{force:true})
write('rss.xml','<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>频域手记 · 每周精选</title><link>'+site+'</link><description>'+intro+'</description><language>zh-CN</language>'+weeks.slice(0,26).map(w=>'<item><guid isPermaLink="false">sn-'+w.week+'</guid><title>'+w.week+' · '+esc(title(selection(w)[0]))+'</title><link>'+site+'library.html?from=rss</link><pubDate>'+new Date(w.week+'T00:00:00Z').toUTCString()+'</pubDate><description>'+esc(selection(w).map(p=>'<p><a href="'+site+url(p)+'?from=rss">'+esc(title(p))+'</a> · '+esc(p.guide?.summary||p.summary||kinds[p.type])+'</p>').join(''))+'</description></item>').join('')+'</channel></rss>')
fs.copyFileSync('scripts/reader.css','dist/reader.css')
await build({entryPoints:['scripts/reader.js'],outfile:'dist/reader.js',bundle:true,target:'es2020',minify:true})
