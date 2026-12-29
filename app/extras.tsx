import React,{useState} from 'react';
import {cloud,cloudUrl} from '../lib/use-reading'
import {type Feed,type Item,type Paper,topics} from '../lib/papers'
import type {RowMap,Change} from '../lib/reading'
import {Cloud,Upload,Download,ExternalLink,Radio,BookOpen} from 'lucide-react'
export function toPaper(a:Item):Paper{
 const g=a.guide;
 return {...a,live:true,title:g?.title||a.title,originalTitle:a.title,summary:g?.summary||a.authors,
  intro:g?.intro||'',finding:g?.finding||'',application:g?.application||'',question:g?.question||'',course:g?.course||''}
}
export function dateTime(at:number){
 return new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(at)
}
export function Account({rows,sync,restore,refresh}:{rows:RowMap,sync:string,restore:(v:Change[])=>void,refresh:()=>void}){
 const [hint,setHint]=useState('')
 function save(){
  const href=URL.createObjectURL(new Blob([JSON.stringify({version:2,rows:Object.values(rows)})],{type:'application/json'}))
  const a=document.createElement('a');a.href=href;a.download='频域手记-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(href),3000)
 }
 return <div className="modalbody"><span className="pill"><Cloud size={16}/>{sync}</span>
 <h2>{cloud?'云端书房':'在手机和电脑上接着读'}</h2>
 {cloud?<><p>已登录云端书房。请在其他设备使用同一账号，同步收藏、进度和私人手记。</p>
 <div className="actions"><button className="softbtn" onClick={refresh}>立即同步</button><form method="post" action="/auth/exit"><button className="softbtn" type="submit">退出登录</button></form></div></>:<>
 <p>当前记录仅保存在此浏览器。清除网站数据会移除记录，使用共用设备时请留意。</p>
 <p>可用 GitHub 登录。打开书房可查看当前可用的登录方式。不同账号的记录分别保存，本机记录需手动导入。</p>
 <div className="actions"><a className="discover-button" href={cloudUrl+'/github/start?return_to=%2F'} target="_blank" rel="noreferrer"><Cloud size={16}/>使用 GitHub 登录</a><a href={cloudUrl} target="_blank" rel="noreferrer">打开书房<ExternalLink size={14}/></a></div></>}
 <section className="reading-section"><h3>迁移与备份</h3><p>先在原设备导出，再到目标设备或云端书房导入。相同记录保留较新的修改。文件包含私人笔记，请妥善保管。</p>
 <div className="actions"><button className="softbtn" onClick={save}><Download size={15}/>导出记录</button>
 <label className="softbtn"><Upload size={15}/>导入记录<input type="file" accept=".json" onChange={async e=>{
 const f=e.currentTarget.files?.[0];e.currentTarget.value='';if(!f)return;
 try{if(f.size>10e6)throw Error();const obj=JSON.parse(await f.text());if(obj.version!==2)throw Error();if(!confirm(cloud?'将备份合并到当前账号并同步到云端？':'将备份与本机记录合并？'))return;restore(obj.rows);setHint('合并完成，请查看上方保存状态。')}catch{setHint('请检查备份文件格式和大小（最大 10 MB）。')}
 }}/></label></div><p role="status">{hint}</p></section></div>
}
export function Updates({digest,view,pick}:{digest:Feed,view:string,pick:(id:string)=>void}){
 const [org,setOrg]=useState('全部'),[topic,setTopic]=useState('全部')
 const list=digest.items.filter(a=>topic==='全部'||a.topics.includes(topic))
 return <div className="modalbody">
 {view==='news'?<><span className="pill"><Radio size={15}/>行业与标准</span><h2>通信产业动态</h2>
 <p>3GPP 条目链接至标准组织。企业消息由 Google 新闻索引，点击经其跳转至企业官网。企业发布的性能数据仅代表原发布方的表述。</p>
 <div className="topicbar">{['全部','3GPP','华为','Ericsson','Nokia'].map(k=><button key={k} className={org===k?'active':''} onClick={()=>setOrg(k)}>{k}</button>)}</div>
 {digest.industry.filter(a=>org==='全部'||a.source===org).map(a=><a className="leadrow" key={a.url} href={a.url} target="_blank" rel="noreferrer"><span>{a.source} · {a.date} <ExternalLink size={13}/></span><strong>{a.title}</strong></a>)}
 {!digest.industry.some(a=>org==='全部'||a.source===org)&&<p>此来源暂无可用条目。</p>}</>:
 <><span className="pill"><BookOpen size={15}/>论文追踪</span><h2>发现新论文</h2><p>预印本与期刊记录分别标注。Crossref 的登记信息无法单独证明同行评审状态。每轮选择最多三篇有摘要的论文生成中文导读。</p>
 <div className="topicbar">{['全部',...topics].map(k=><button key={k} className={topic===k?'active':''} onClick={()=>setTopic(k)}>{k}</button>)}</div>
 {!list.length&&<p>暂未找到新论文，请稍后刷新。</p>}
 {list.map(a=><button className="leadrow" key={a.id} onClick={()=>pick(a.id)}><span>{a.guide?'AI 导读 · ':''}{a.source} · {a.date}</span><strong>{a.guide?.title||a.title}</strong></button>)}</>}
 </div>
}
