'use client';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {Cloud,Activity,AudioLines,BookOpen,Bookmark,CalendarDays,Check,CheckCheck,ChevronDown,Clock3,Compass,ExternalLink,FlaskConical,GraduationCap,Layers3,Library,NotebookPen,Radio,Search,SlidersHorizontal,Sparkles,SquarePen,X,Rss,RotateCw,History,CheckCircle2,ChartNoAxesColumnIncreasing,Filter} from 'lucide-react';
import {feature,topics,type Lead,type Paper} from '../lib/papers';
import rawCatalog from '../lib/catalog.json';
import {ManualPaper} from './manual-paper';
import {rowKey,type Field} from '../lib/reading';
import {Account,Updates,toPaper,dateTime} from './extras';
import type {Feed,Item} from '../lib/papers';
import {useReading,cloud,cloudUrl} from '../lib/use-reading';

const catalog=[...(rawCatalog as Paper[]),feature];
const arts:Record<string,string>={'constellation-isac':'wave','optical-links':'optics','cooperative-radio':'cells','fm-ofdm':'spectrum','campus-channel':'network','backscatter-radar':'radar','photonic-spectrum':'spectrum','adaptive-metasurface':'array','time-coded-surface':'constellation','isac-review':'radar'};
const topicNames:Record<string,string>={'智能无线系统':'智能无线'};
const statuses:Record<string,string>={unread:'未标记',later:'待了解',read:'已读'};
const tabs=[{id:'library',label:'研究工作台',Icon:Compass},{id:'saved',label:'我的收藏',Icon:Bookmark},{id:'notes',label:'学习手记',Icon:NotebookPen}] as const;
const fmtDate=(d:string)=>d.replaceAll('-','.');
const dateCN=(d:number)=>new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric'}).format(d);
type Tab=typeof tabs[number]['id'];
type Overlay={type:'paper',id:string}|{type:'course'}|{type:'discover'|'account'|'news'}|{type:'lead',lead:Lead}|null;
function Tag({type}:{type:Paper['type']|'unverified'}){if(type==='unverified')return <span className="review"><BookOpen size={13}/>评审待核实</span>;return <span className={'review '+type}>{type==='peer'?<CheckCircle2 size={13}/>:<FlaskConical size={13}/>} {type==='peer'?'同行评审':'预印本'}</span>}
function Drop({label,value,change,options,icon}:{label:string,value:string,change:(s:string)=>void,options:[string,string][],icon?:React.ReactNode}){return <label className="drop">{icon}<select aria-label={label} value={value} onChange={e=>change(e.target.value)}>{options.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select><ChevronDown size={13}/></label>}
function Modal({title,close,children}:{title:string,close:()=>void,children:React.ReactNode}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const el=ref.current;el?.showModal();const overflow=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=overflow;el?.close();};},[]);
 return <dialog ref={ref} className="modal" aria-label={title} onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}}><div className="modalbar"><span><BookOpen size={17}/>{title}</span><button aria-label="关闭" className="iconbtn" onClick={close}><X size={19}/></button></div>{children}</dialog>
}
function NoteEditor({initial,onSave,placeholder}:{initial:string,onSave:(v:string)=>void,placeholder:string}){
 const [draft,setDraft]=useState(initial),[saved,setSaved]=useState(false);
 const old=useRef(initial);useEffect(()=>{if(draft===old.current)setDraft(initial);old.current=initial;},[initial]);
 return <div className="editor"><textarea aria-label="学习方向" rows={3} maxLength={3500} placeholder={placeholder} value={draft} onChange={e=>{setDraft(e.target.value);setSaved(false);}}/><div className="editor-foot"><small>{draft.length} / 3500</small><button className="primary" onClick={()=>{onSave(draft.trim());setDraft(draft.trim());setSaved(true);}} disabled={draft===initial}>{saved?<Check size={15}/>:<SquarePen size={15}/>} {saved?'已保存':'保存手记'}</button></div></div>
}
function StatusButtons({value,change}:{value:string,change:(s:string)=>void}){return <div className="statusgroup" aria-label="阅读状态">{[['later','待了解',Clock3],['read','已读',CheckCheck]].map(([v,label,I])=>{const Icon=I as typeof Clock3;return <button key={v as string} aria-pressed={value===v} className={value===v?'on':''} onClick={()=>change(value===v?'unread':v as string)}><Icon size={16}/>{label as string}</button>})}</div>}
function Course({filter}:{filter:(v:string)=>void}){
 const [a,setA]=useState(1);const xmax=5;
 function points(mode:'t'|'w'){return Array.from({length:181},(_,i)=>{const x=i/180*xmax,y=mode==='t'?Math.exp(-a*x):a/Math.sqrt(a*a+x*x);return (28+x/xmax*280).toFixed(1)+','+(105-y*80).toFixed(1);}).join(' ');}
 return <div className="modalbody course"><span className="pill">课程连接</span><h2>从拉普拉斯到傅里叶</h2><p>看一个一阶低通系统。固定直流增益为 1，改变参数 a，观察衰减速度与带宽之间的关系。</p><div className="formula">H(s) = a / (s + a) <span>·</span> H(jω) = a / (a + jω)</div><p>当 a &gt; 0，因果系统的收敛域 Re(s) &gt; −a 包含虚轴。把 s 换成 jω，就能从传递函数得到频率响应。</p><label className="slider-label">衰减参数 a <strong>{a.toFixed(1)} s⁻¹</strong><input type="range" min=".3" max="3" step=".1" value={a} onChange={e=>setA(+e.target.value)}/></label><div className="plotpair">{(['t','w'] as const).map(m=><figure key={m}><figcaption>{m==='t'?'归一化冲激响应 h(t)/a':'幅频响应 |H(jω)|'}</figcaption><svg role="img" aria-label={m==='t'?'在零时刻起指数衰减':'幅度随角频率下降'} viewBox="0 0 330 130"><path d="M28 20V105H308" stroke="#b7adc7" fill="none"/>{[25,65].map(n=><path key={n} d={'M28 '+n+'H308'} stroke="#ded7ed" strokeDasharray="3 4"/>)}<polyline points={points(m)} stroke={m==='t'?'#7753bd':'#258b75'} strokeWidth="3" fill="none"/><g fill="#6f687d" fontSize="10"><text x="17" y="29">1</text><text x="19" y="119">0</text><text x="247" y="120">{m==='t'?'t = 5 s':'ω = 5 rad/s'}</text></g></svg></figure>)}</div><p>此时 −3 dB 截止角频率为 <b>{a.toFixed(1)} rad/s</b>。试着增大 a，对照左图更快的衰减和右图更宽的通带。</p><button className="softbtn" onClick={()=>filter('信号处理')}><Library size={16}/>查看信号处理研究</button></div>
}
function BadgeTopic({topic}:{topic:string}){const i=topics.indexOf(topic);return <span className={'topic-tag tone'+i}>{topicNames[topic]||topic}</span>}
export default function Desk(){
 const {rows,change,sync,restore,refresh}=useReading();
 const [digest,setDigest]=useState<Feed>({at:0,items:[],industry:[],stats:{}}),[failed,setFailed]=useState(false),[mode,setMode]=useState('guide');
 async function reload(){
  try{
   const r=await fetch('./feed.json',{cache:'no-store'});if(!r.ok)throw Error();
   const d=await r.json();if(!Array.isArray(d.items)||!Array.isArray(d.industry)||!d.at)throw Error();
   setDigest(d);setFailed(false)
  }catch{setFailed(true)}
 }
 useEffect(()=>{void reload();const id=setInterval(()=>{if(!document.hidden){void reload();setNow(Date.now())}},900000);return()=>clearInterval(id)},[]);
 const [tab,setTab]=useState<Tab>('library'),[topic,setTopic]=useState('全部主题'),[source,setSource]=useState('all'),[time,setTime]=useState('all'),[readFilter,setReadFilter]=useState('all'),[sort,setSort]=useState('new'),[query,setQuery]=useState(''),[overlay,setOverlay]=useState<Overlay>(null),[more,setMore]=useState(6),[noteView,setNoteView]=useState('directions'),[now,setNow]=useState<number>(0);
 const search=useRef<HTMLInputElement>(null),feed=useRef<HTMLElement>(null);
 const value=(id:string,field:Field,fallback='')=>rows[rowKey(id,field)]?.value??fallback;
 const stored=useMemo(()=>Object.values(rows).filter(r=>r.field==='link').flatMap(r=>{try{return [JSON.parse(r.value) as Lead];}catch{return [];}}),[rows]);
 const live=useMemo(()=>{
  const index=new Map<string,Item>();
  for(const a of digest.items)index.set(a.id,a);
  for(const l of stored)if(l.article&&!index.has(l.id))index.set(l.id,l.article);
  return index
 },[digest,stored])
 const papers=useMemo(()=>[...catalog,...Array.from(live.values(),toPaper)],[live]);
 const leads=stored.filter(l=>!live.has(l.id));
 function remember(id:string){
  const a=live.get(id);if(!a)return;
  const record:Lead={...a,abstract:'',topic:a.topics[0],article:a};
  const next=JSON.stringify(record);if(value(id,'link')!==next)change(id,'link',next)
 }
 const savedCount=Object.values(rows).filter(r=>r.field==='saved'&&r.value==='1').length;
 const readCount=Object.values(rows).filter(r=>r.field==='status'&&r.value==='read').length;
 const laterCount=Object.values(rows).filter(r=>r.field==='status'&&r.value==='later').length;
 const visitRows=Object.values(rows).filter(r=>r.field==='visit').sort((a,b)=>b.stamp-a.stamp);
 const last=visitRows[0];
 function clearFilters(){setMode('all');setTopic('全部主题');setSource('all');setTime('all');setReadFilter('all');setQuery('');setMore(6);}
 function navigate(t:Tab){setTab(t);clearFilters();if(t==='library')setMode('guide');setOverlay(null);if(typeof window!=='undefined'){history.replaceState(null,'','#'+t);window.scrollTo({top:0,behavior:'instant'});}}
 function openPaper(id:string){remember(id);change(id,'visit','1');setOverlay({type:'paper',id});}
 function openLead(l:Lead){
   const asDoi=(url:string)=>url.replace('https://www.nature.com/articles/','https://doi.org/10.1038/').toLowerCase();
   const existing=papers.find(p=>asDoi(p.url)===asDoi(l.url));if(existing){openPaper(existing.id);return;}
   const prior=leads.find(p=>p.id===l.id);
   const record=prior?{...prior,...l,abstract:l.abstract||prior.abstract,date:l.date||prior.date,authors:l.authors||prior.authors}:l;
   change(record.id,'link',JSON.stringify(record));change(record.id,'visit','1');setOverlay({type:'lead',lead:record});
 }
 function openItem(id:string){if(papers.some(p=>p.id===id))openPaper(id);else{const l=leads.find(p=>p.id===id);if(l)openLead(l);}}
 function nameOf(id:string){return papers.find(p=>p.id===id)?.title||leads.find(l=>l.id===id)?.title||'论文手记';}
 const toggleSaved=(id:string)=>{remember(id);change(id,'saved',value(id,'saved')==='1'?'0':'1')};
 function filterStatus(s:string){navigate('library');setMode('all');setReadFilter(s);setTimeout(()=>feed.current?.scrollIntoView({behavior:'smooth',block:'start'}),25);}
 useEffect(()=>{setNow(Date.now());const fromHash=()=>{const hash=location.hash.slice(1);if(tabs.some(t=>t.id===hash))setTab(hash as Tab);};fromHash();window.addEventListener('hashchange',fromHash);const key=(e:KeyboardEvent)=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement)?.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();search.current?.focus();}};window.addEventListener('keydown',key);return()=>{window.removeEventListener('keydown',key);window.removeEventListener('hashchange',fromHash);};},[]);
 useEffect(()=>setMore(6),[tab,topic,source,time,readFilter,sort,query,mode]);
 const monthLimit=time==='week'?7:time==='month'?30:time==='year'?365:0;
 const matches=(id:string,title:string,desc:string,date:string,tags:string[],type:string)=>{const q=query.trim().toLowerCase();return (tab!=='saved'||value(id,'saved')==='1')&&(topic==='全部主题'||tags.includes(topic))&&(source==='all'||source===type)&&(readFilter==='all'||value(id,'status','unread')===readFilter)&&(!monthLimit||(Date.parse(date.length===7?date+'-01':date)>=((now||Date.now())-monthLimit*86400000)))&&(!q||[title,desc,...tags].join(' ').toLowerCase().includes(q));};
 const byMode=(p:Paper)=>tab==='saved'||!!query||mode==='all'||(mode==='guide'&&(!p.live||p.guide))||(mode==='recent'&&p.live);
 const filtered=[...papers.filter(p=>byMode(p)&&matches(p.id,p.title,[p.originalTitle,p.summary,p.course,p.source,p.authors].join(' '),p.date,p.topics,p.type)).map(p=>({id:p.id,date:p.date,paper:p,lead:null as Lead|null})),...leads.filter(l=>(tab==='saved'||!!query||mode!=='guide')&&matches(l.id,l.title,l.authors+' '+l.source,l.date,[l.topic],l.source==='DOI'?'unverified':'preprint')).map(l=>({id:l.id,date:l.date,paper:null as Paper|null,lead:l}))].sort((a,b)=>sort==='old'?a.date.localeCompare(b.date):sort==='visit'?(rows[rowKey(b.id,'visit')]?.stamp||0)-(rows[rowKey(a.id,'visit')]?.stamp||0):b.date.localeCompare(a.date));
 const activePaper=overlay?.type==='paper'?papers.find(p=>p.id===overlay.id):undefined;
 const notes=Object.values(rows).filter(r=>r.field==='note'&&r.item!=='general'&&r.value).sort((a,b)=>b.stamp-a.stamp);
 const activeFilters=topic!=='全部主题'||source!=='all'||time!=='all'||readFilter!=='all'||!!query;
 function bookmarkButton(id:string,iconOnly=false){const saved=value(id,'saved')==='1';return <button className={(iconOnly?'mark ':'softbtn ')+(saved?'bookmarked':'')} title={saved?'取消收藏':'收藏论文'} aria-label={(saved?'取消收藏':'收藏')+'《'+nameOf(id)+'》'} aria-pressed={saved} onClick={()=>toggleSaved(id)}><Bookmark size={iconOnly?17:16} fill={saved?'currentColor':'none'}/>{!iconOnly&&(saved?'已收藏':'收藏论文')}</button>}
 return <>
 <header className="top"><div className="wrap top-in"><button className="brand" onClick={()=>navigate('library')}><img src="./favicon.svg" alt=""/><span>频域手记<small>SPECTRUM NOTES</small></span></button>
 <nav aria-label="主导航">{tabs.map(({id,label,Icon})=><button key={id} aria-current={tab===id?'page':undefined} className={tab===id?'current':''} onClick={()=>navigate(id)}><Icon size={17}/>{label}</button>)}</nav><div className="searchbox"><Search size={16}/><input ref={search} value={query} onChange={e=>{if(tab==='notes')navigate('library');setQuery(e.target.value);}} placeholder="搜索研究…" aria-label="搜索研究"/>{query?<button className="clear-search" aria-label="清除搜索" onClick={()=>setQuery('')}><X size={13}/></button>:<kbd>/</kbd>}</div></div></header>
 <main className="wrap main"><div className="pagehead"><div><h1>{tabs.find(t=>t.id===tab)?.label}</h1><p>{tab==='library'?'从信号与系统出发，追踪无线通信与信号处理前沿。':tab==='saved'?'把值得重读的研究，留在自己的书架上。':'记录想弄懂的问题，接着上一次的思路往下读。'}</p></div><div className="headright"><span className="today"><CalendarDays size={16}/>{now?new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(now):'研究阅读日历'}</span><button className="syncbtn" onClick={()=>setOverlay({type:'account'})}><Cloud size={16}/>{cloud?sync:'登录同步'}</button></div></div>
 {tab==='library'&&<div className="feature-row"><section className="cover"><div className="cover-content"><div className="cover-cat"><span><Sparkles size={14}/>精选导读</span><b>通感一体化</b></div><h2>当无线信号，<br/>也能感知世界</h2><p>从一束回波出发，读懂通信与感知如何共享同一个波形。</p><div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:14}}><button style={{marginTop:0}} onClick={()=>openPaper(feature.id)}><BookOpen size={16}/>阅读导读</button><a href="https://spectrum-notes-reading.glacialdrift5.chatgpt.site/lab/" style={{display:'inline-flex',alignItems:'center',gap:6,padding:'7px 12px',background:'#7048bf',color:'white',border:'1px solid #ffffff70',borderRadius:7,fontSize:14,fontWeight:650,textDecoration:'none'}}><AudioLines size={16}/>信号实验室</a></div></div></section>
 <aside className="overview"><div className="overview-title"><span className="purpleicon"><ChartNoAxesColumnIncreasing size={19}/></span><h2>阅读概览</h2></div><div className="metrics">{[{n:readCount,t:'已读研究',fn:()=>filterStatus('read')},{n:savedCount,t:'我的收藏',fn:()=>navigate('saved')},{n:laterCount,t:'待了解',fn:()=>filterStatus('later')}].map(o=><button key={o.t} onClick={o.fn}><strong>{o.n}</strong><span>{o.t}</span></button>)}</div><div className="course-entry"><div className="course-label"><GraduationCap size={16}/>课程连接</div><button onClick={()=>setOverlay({type:'course'})}>从拉普拉斯到傅里叶 <Activity size={31}/></button></div><button className="resume" onClick={()=>last?openItem(last.item):(navigate('notes'),setNoteView('history'))}><History size={14}/><span>{last?'接着读 · '+nameOf(last.item):'查看阅读记录'}</span></button></aside></div>}
 {tab==='library'&&<sn-series/>}
 {tab!=='notes'?<section ref={feed} className="feed"><div className="section-head"><div className="section-name"><span className="section-icon">{tab==='saved'?<Bookmark size={20}/>:<Library size={21}/>}</span><h2>{tab==='saved'?'已收藏的研究':'研究文库'}</h2><span className="count">{filtered.length} 篇</span></div><div className="actions"><button className="discover-button" onClick={()=>setOverlay({type:'news'})}><Radio size={15}/>行业动态</button><button className="discover-button" onClick={()=>setOverlay({type:'discover'})}><Rss size={15}/>发现新论文</button></div></div>
 {tab==='library'&&<div className="edition"><div className="editions">{[['guide','精选导读'],['recent','动态论文'],['all','全部文库']].map(([k,v])=><button key={k} aria-pressed={mode===k&&!query} onClick={()=>{setQuery('');setMode(k)}}>{v}</button>)}</div>
 <button className="fresh" title="重新加载论文索引" onClick={reload}><RotateCw size={13}/>{failed?'更新失败，点击重试':digest.at?'更新于 '+dateTime(digest.at)+' · 北京时间':'正在获取索引'}</button></div>}
 {query&&<p className="scope">搜索范围包含精选导读与动态论文</p>}
 <div className="topicbar" aria-label="研究主题">{['全部主题',...topics].map(t=><button className={t===topic?'active':''} key={t} aria-pressed={t===topic} onClick={()=>setTopic(t)}>{t==='全部主题'&&<Layers3 size={14}/>} {topicNames[t]||t}</button>)}</div>
 <div className="filters"><div className="filter-choices"><Drop icon={<CalendarDays size={14}/>} label="发表时间" value={time} change={setTime} options={[['all','全部时间'],['week','近 7 天'],['month','近 30 天'],['year','近一年']]}/><Drop icon={<Filter size={14}/>} label="来源类型" value={source} change={setSource} options={[['all','全部来源'],['peer','同行评审'],['preprint','预印本'],['unverified','评审待核实']]}/><Drop icon={<BookOpen size={14}/>} label="阅读状态" value={readFilter} change={setReadFilter} options={[['all','阅读状态'],['unread','未标记'],['later','待了解'],['read','已读']]}/></div><Drop label="排序" value={sort} change={setSort} icon={<SlidersHorizontal size={14}/>} options={[['new','最新发表'],['old','最早发表'],['visit','最近阅读']]}/></div>
 {activeFilters&&<div className="resultline" aria-live="polite">找到 {filtered.length} 篇{query?' · “'+query+'”':''}<button onClick={clearFilters}>清除筛选</button></div>}
 <div className="cards">{filtered.slice(0,more).map(({id,paper:p,lead:l})=>{const title=p?.title||l!.title,art=arts[id]||({'arxiv-2612.28390':'spectrum','arxiv-2612.28256':'radar','arxiv-2612.27424':'network'} as Record<string,string>)[id]||(['wave','optics','array','radar','cells','spectrum','network','constellation'][Array.from(id).reduce((n,c)=>n+c.charCodeAt(0),0)%8]),t=p?.topics[0]||l!.topic,date=p?.date||l!.date,sourceName=p?.source||l!.source,state=value(id,'status','unread');return <article key={id} className="paper-card"><div className="art"><button aria-label={'阅读《'+title+'》'} onClick={()=>openItem(id)}><img src={'./'+art+'.webp'} alt=""/></button>{bookmarkButton(id,true)}</div><div className="card-body"><div className="meta-top"><div className="badges"><BadgeTopic topic={t}/>{p?.guide&&<span className="ai">AI 导读</span>}</div><Tag type={p?.type||(l?.source==='DOI'?'unverified':'preprint')}/></div><h3><button onClick={()=>openItem(id)}>{title}</button></h3><p>{p?.summary||l!.abstract||'打开论文原文，阅读摘要与研究方法。'}</p><div className="card-foot"><span><CalendarDays size={13}/>{date?fmtDate(date):'日期待补'}</span><i/><span title={sourceName}>{sourceName}</span>{state!=='unread'&&<b className={'readflag '+state}>{statuses[state]}</b>}</div></div></article>})}</div>
 {filtered.length===0&&<div className="empty"><span>{tab==='saved'?<Bookmark/>:<Search/>}</span><h3>{tab==='saved'&&!savedCount?'还没有收藏的论文':'没有匹配的研究'}</h3><p>{tab==='saved'&&!savedCount?'点击论文卡片上的书签，下次就能从这里继续。':'换一个主题、时间范围或关键词再试试。'}</p><button className="softbtn" onClick={()=>tab==='saved'&&!savedCount?navigate('library'):clearFilters()}>{tab==='saved'&&!savedCount?'浏览研究文库':'清除筛选'}</button></div>}
 {filtered.length>more&&<div className="more"><button className="softbtn" onClick={()=>setMore(more+6)}>查看更多研究 <ChevronDown size={15}/></button></div>}</section>:
 <section className="notes"><div className="topicbar">{[['directions','学习方向'],['history','阅读记录']].map(([v,l])=><button key={v} className={noteView===v?'active':''} onClick={()=>setNoteView(v)}>{l}</button>)}</div>{noteView==='directions'?<><div className="notebox"><div className="section-name"><SquarePen size={19}/><h2>我想进一步学习</h2></div><NoteEditor initial={value('general','note')} onSave={v=>change('general','note',v)} placeholder="例如：把本周读到的 OFDM 子载波，与课上的正交性联系起来…"/></div><div className="section-name"><NotebookPen size={19}/><h2>论文手记</h2><span className="count">{notes.length} 篇</span></div>{notes.length?notes.map(r=><button className="entry-row" key={r.item} onClick={()=>openItem(r.item)}><strong>{nameOf(r.item)}</strong><p>{r.value}</p><small>{dateCN(r.stamp)} 更新</small></button>):<p className="quiet">在论文导读末尾记下问题，就能在这里集中回看。</p>}</>:<><div className="section-name"><History size={19}/><h2>最近读过</h2><span className="count">{visitRows.length} 篇</span></div>{visitRows.length?visitRows.map(r=><button className="entry-row" key={r.item} onClick={()=>openItem(r.item)}><small>{dateCN(r.stamp)} · {statuses[value(r.item,'status','unread')]}</small><strong>{nameOf(r.item)}</strong></button>):<div className="empty"><History/><h3>阅读记录从第一篇开始</h3><p>打开导读后，这里会保存论文和最近阅读时间。</p><button className="softbtn" onClick={()=>navigate('library')}>选择一篇导读</button></div>}</>}</section>}
 <sn-footer/>
 <footer><span><AudioLines size={15}/>频域手记</span><button className="syncbtn" onClick={()=>setOverlay({type:'account'})}>{sync} · 备份管理</button></footer></main>
 {overlay?.type==='course'&&<Modal title="课程连接" close={()=>setOverlay(null)}><Course filter={v=>{navigate('library');setTopic(v);setTimeout(()=>feed.current?.scrollIntoView({behavior:'smooth'}),20);}}/></Modal>}
 {overlay?.type==='account'&&<Modal title="阅读记录与同步" close={()=>setOverlay(null)}><Account {...{rows,restore,refresh,sync}}/></Modal>}
 {overlay?.type==='news'&&<Modal title="行业动态" close={()=>setOverlay(null)}><Updates digest={digest} view="news" pick={openPaper}/></Modal>}
 {overlay?.type==='discover'&&<Modal title="来源追踪" close={()=>setOverlay(null)}><div className="discovery"><ManualPaper topic={topics.includes(topic)?topic:topics[0]} open={openLead}/><Updates digest={digest} view="discover" pick={openPaper}/></div></Modal>}
 {overlay?.type==='paper'&&activePaper&&<Modal key={activePaper.id} title="研究导读" close={()=>setOverlay(null)}><div className="modalbody"><div className="detail-tags">{activePaper.topics.map(t=><BadgeTopic key={t} topic={t}/>)}<Tag type={activePaper.type}/></div><h2>{activePaper.title}</h2>{activePaper.originalTitle!==activePaper.title&&<p className="orig">{activePaper.originalTitle}</p>}<p className="citation">{activePaper.authors} · {activePaper.source} · {fmtDate(activePaper.date)}</p><div className="detail-actions">{bookmarkButton(activePaper.id)}<StatusButtons value={value(activePaper.id,'status','unread')} change={v=>change(activePaper.id,'status',v)}/>{cloud&&<a className="external" href={activePaper.url} target="_blank" rel="noreferrer">论文原文 <ExternalLink size={15}/></a>}</div>
 {(catalog.some(p=>p.id===activePaper.id)||digest.items.some(p=>p.id===activePaper.id))&&<sn-paper data-slug={activePaper.id} data-topic={activePaper.topics[0]}/>}
 {activePaper.type==='preprint' &&<div className="pre-note">此处按 arXiv 预印本版本收录，同行评审状态尚未核实。</div>}
 {activePaper.type==='unverified'&&<div className="pre-note">来源为 Crossref 出版记录，评审状态请到出版方页面核实。</div>}
 {activePaper.guide&&<div className="ai-note"><Sparkles size={16}/>AI 根据公开摘要生成，方法、实验条件与结论请以原文为准。</div>}
 {!cloud?<div className="question"><b>登录后继续阅读</b><p>{activePaper.summary}</p><a className="access-link" href={cloudUrl+'/read-'+encodeURIComponent(activePaper.id)+'.html'}>进入云端书房 →</a></div>:<> {activePaper.live&&!activePaper.guide?<div className="question"><b>原文阅读线索</b><p>本条目尚无中文导读。打开原文，先找出研究对象、对照方法与评价指标，再记录你想验证的问题。</p></div>:<>{[[BookOpen,'入门解释',activePaper.intro],[FlaskConical,'核心发现',activePaper.finding],[Radio,'应用价值',activePaper.application],[GraduationCap,'与课程的联系',activePaper.course]].map(([I,title,content])=>{const Icon=I as typeof BookOpen;return <section key={title as string} className="reading-section"><h3><Icon size={18}/>{title as string}</h3><p>{content as string}</p></section>})} {activePaper.guide&&<section className="reading-section"><h3>预备知识与阅读建议</h3><p>{activePaper.guide.prereq}</p></section>}<div className="question"><b>读完想一想</b><p>{activePaper.question}</p></div></>}</>}<section className="reading-section"><h3><NotebookPen size={18}/>我的学习方向</h3><NoteEditor initial={value(activePaper.id,'note')} onSave={v=>change(activePaper.id,'note',v)} placeholder="记下想验证的想法、没弄懂的公式，或下一篇想读的论文…"/></section></div></Modal>}
 {overlay?.type==='lead'&&<Modal key={overlay.lead.id} title="来源追踪 · 论文线索" close={()=>setOverlay(null)}><div className="modalbody"><div className="detail-tags"><BadgeTopic topic={overlay.lead.topic}/><Tag type={overlay.lead.source==='DOI'?'unverified':'preprint'}/></div><h2>{overlay.lead.title}</h2><p className="citation">{[overlay.lead.authors,overlay.lead.source,overlay.lead.date?fmtDate(overlay.lead.date):'日期待补'].filter(Boolean).join(' · ')}</p><div className="detail-actions">{bookmarkButton(overlay.lead.id)}<StatusButtons value={value(overlay.lead.id,'status','unread')} change={v=>change(overlay.lead.id,'status',v)}/><a className="external" href={overlay.lead.url} target="_blank" rel="noreferrer">论文原文 <ExternalLink size={15}/></a></div><div className="pre-note">{overlay.lead.source==='DOI'?'此条目由 DOI 录入，评审状态待核实。请到出版页面查看文章类型与发表信息。':'此处链接至 arXiv 版本。正式发表情况可在原文页面的期刊引用或 DOI 栏核查。'}</div>{overlay.lead.abstract&&<section className="reading-section"><h3>原文摘要</h3><p lang="en">{overlay.lead.abstract}</p></section>}<section className="reading-section"><h3>我的学习方向</h3><NoteEditor initial={value(overlay.lead.id,'note')} onSave={v=>change(overlay.lead.id,'note',v)} placeholder="这篇研究与哪个课程知识点有关？"/></section></div></Modal>}
 </>;
}
