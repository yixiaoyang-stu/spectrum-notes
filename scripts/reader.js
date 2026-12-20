import QRCode from 'qrcode'
const endpoint='https://spectrum-notes-reading.glacialdrift5.chatgpt.site'
const site='https://yixiaoyang-stu.github.io/spectrum-notes/'
const root=location.origin===endpoint?site:'./'
const repo='https://github.com/yixiaoyang-stu/spectrum-notes'
const onPage=document.body.dataset
const local=(key,v)=>{try{if(v===undefined)return localStorage.getItem('sn:'+key);localStorage.setItem('sn:'+key,v)}catch{}}
const off=()=>local('optout')==='1'||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'
function ref(){
 if(new URLSearchParams(location.search).get('from')==='rss')return 'RSS'
 if(!document.referrer)return '直接'
 const host=new URL(document.referrer).hostname
 if(host===location.hostname)return '站内'
 for(const [pattern,label] of [['github','GitHub'],['google','Google'],['bing','Bing'],['baidu','百度'],['zhihu','知乎'],['juejin','掘金'],['weixin','微信'],['t.co','X'],['x.com','X']])if(host.split('.').includes(pattern)||host===pattern)return label
 return '其他'
}
const send=async data=>{
 const r=await fetch(endpoint+'/stats',{credentials:'omit',referrerPolicy:'origin',keepalive:true,signal:AbortSignal.timeout(8500),...(data?{method:'POST',body:JSON.stringify(data)}:{})})
 if(!r.ok)throw Error()
 return r.json()
}
let current=null,counts='正在获取访问量…',activeAt=Date.now(),modal=false
function renderCount(v){
 if(v&&Number.isInteger(v.total)&&Number.isInteger(v.today))counts='累计 '+v.total.toLocaleString()+' 次浏览　·　今日 '+v.today.toLocaleString()+' 次'
 if(!v)counts='暂时无法获取访问量'
 document.querySelectorAll('.sn-count').forEach(el=>el.textContent=counts)
}
function pulse(){
 const seconds=Math.round((Date.now()-activeAt)/1000)
 activeAt=Date.now()
 if(!off()&&current&&seconds>0)send({...current,pulse:Math.min(65,seconds)}).catch(()=>{})
}
function track(page,topic){
 pulse()
 if(off()||![new URL(site).origin,endpoint].includes(location.origin)||navigator.webdriver||!crypto.randomUUID){current=null;send().then(renderCount).catch(()=>renderCount(null));return}
 const user=local('visitor')||crypto.randomUUID()
 local('visitor',user)
 current={id:crypto.randomUUID(),user}
 const device=/iPad|Tablet/i.test(navigator.userAgent)?'平板':/Android|iPhone|Mobile/i.test(navigator.userAgent)?'手机':'电脑'
 send({...current,page,topic,source:page==='home'||onPage.page?ref():'站内',device}).then(renderCount).catch(()=>renderCount(null))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pulse();activeAt=Date.now()})
setInterval(()=>{if(!document.hidden)pulse()},60000)
track(onPage.page||'home',onPage.topic||'首页')
const share=(el,id)=>{
 const filename=id==='home'?'':id==='directory'?'library.html':'read-'+id+'.html'
 const url=site+filename
 el.innerHTML='<div class="sn-links"><button class="copy">复制链接</button><button class="qr" aria-expanded="false">二维码</button><a href="'+endpoint+'/talk?id='+id+'" target="_blank" rel="noreferrer">点赞 · 评价 · 留言 ↗</a></div><div hidden class="sn-code"><canvas></canvas><a></a></div>'
 const box=el.querySelector('.sn-code'),btn=el.querySelector('.qr'),link=box.querySelector('a')
 link.href=url;link.textContent=url
 el.querySelector('.copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(url);b.textContent='已复制';setTimeout(()=>b.textContent='复制链接',2000)}catch{box.hidden=false;link.focus();btn.setAttribute('aria-expanded','true')}}
 QRCode.toCanvas(box.querySelector('canvas'),url,{width:176,margin:3,color:{dark:'#24183e'}}).catch(()=>{})
 btn.onclick=()=>{box.hidden=!box.hidden;btn.setAttribute('aria-expanded',String(!box.hidden))}
}
const custom=(name,init,exit=()=>{})=>customElements.define(name,class extends HTMLElement{
 connectedCallback(){init(this)}disconnectedCallback(){exit(this)}
})
custom('sn-paper',el=>{
 const id=el.dataset.slug
 if(!/^[a-z0-9.-]+$/.test(id))return
 el.innerHTML='<a class="sn-deep" target="_blank" rel="noopener" href="'+root+'read-'+id+'.html">打开独立阅读页 ↗</a><div></div>'
 share(el.lastElementChild,id);modal=current;track(id,el.dataset.topic)
},()=>{pulse();current=modal||null;activeAt=Date.now()})
custom('sn-series',el=>{
 el.innerHTML='<div class="sn-heading"><b>从课本到前沿</b><a href="'+root+'library.html">全部文章 ↗</a></div><div class="sn-list">'+[['fourier-5g','傅里叶与 5G'],['ofdm','子载波为何能重叠'],['laplace','极点与滤波器'],['amplifier','功放与 6G'],['isac','基站如何测距']].map(([id,title],i)=>'<a href="'+root+'read-'+id+'.html"><span>0'+(i+1)+'</span>'+title+'</a>').join('')+'</div>'
})
custom('sn-footer',el=>{
 el.innerHTML='<div class="sn-links"><a href="'+root+'library.html">文章目录</a><a href="'+root+'rss.xml">订阅 RSS</a><a href="'+repo+'/releases">每周精选 ↗</a><a href="'+endpoint+'/talk">选题投票 · 推荐论文</a><a href="'+repo+'">GitHub ↗</a></div><div class="sn-sharing"></div><p class="sn-count"></p><details><summary>访问统计与隐私</summary><p>按北京时间统计公开页面及文库导读的打开次数。浏览器随机标识用于估算访客和回访。记录公开条目编号、方向、来源类别、设备类型、可用的国家或地区代码及前台停留时间。不写入 IP、完整来源网址、搜索词或私人手记。保留近 90 个自然日的访问明细，随新访问清理，保留每日汇总。尊重浏览器的 GPC 和禁止跟踪设置。</p><label><input type="checkbox"> 在此浏览器停止统计</label></details>'
 el.querySelector('.sn-count').textContent=counts
 share(el.querySelector('.sn-sharing'),onPage.page||'home')
 const box=el.querySelector('input')
 box.checked=off();box.disabled=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'
 box.onchange=()=>{local('optout',box.checked?'1':'0');if(off()){current=null;local('visitor','')}box.checked=off()}
})
const knob=document.querySelector('#knob')
if(knob){
 const sinc=x=>Math.abs(x)<1e-8?1:Math.abs(Math.sin(Math.PI*x)/(Math.PI*x))
 const render=()=>{
 const v=+knob.value,pi=Math.PI, f=15*2**v, pa=x=>(Math.cos(2*pi*x)+Math.cos(6*pi*x)+Math.cos(8*pi*x))/3
 const [a,b,result,range=1]=({
 'fourier-5g':[x=>Math.cos(2*pi*x),x=>Math.cos(4*pi*x),f+' kHz　·　有效时长 '+(1000/f).toFixed(2)+' μs',15/f],
 ofdm:[x=>sinc(x*5-2),x=>sinc(x*5-3-v),v.toFixed(2)+' 格　·　泄漏幅度 '+(100*sinc(1+v)).toFixed(2)+'%'],
 laplace:[x=>1-Math.exp(-50*x/v),x=>Math.exp(-50*x/v),v+' μs　·　截止频率 '+(1000/(2*pi*v)).toFixed(2)+' kHz'],
 amplifier:[x=>Math.min(v,Math.max(-v,pa(x))),pa,v.toFixed(2)+'　·　峰值削减 '+(100*Math.max(0,1-v)).toFixed(0)+'%'],
 isac:[x=>sinc((60*x-30)*v/150),x=>sinc((60*x-34)*v/150),v+' MHz　·　距离分辨率约 '+(150/v).toFixed(2)+' m']
 })[onPage.page]
 const bipolar=['fourier-5g','amplifier'].includes(onPage.page)
 ;[a,b].forEach((fn,i)=>document.querySelector('#curve'+i).setAttribute('points',Array.from({length:801},(_,j)=>{const x=j/800;return (16+568*x*range).toFixed(2)+','+((bipolar?100:178)-(bipolar?76:152)*fn(x)).toFixed(2)}).join(' ')))
 document.querySelector('output').textContent=result
 }
 knob.oninput=render;render()
}
