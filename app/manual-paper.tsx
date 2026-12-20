'use client';
import {useState} from 'react';
import {Plus} from 'lucide-react';
import type {Lead} from '../lib/papers';
export function ManualPaper({topic,open}:{topic:string,open:(p:Lead)=>void}){
 const [error,setError]=useState('');
 return <details className="manual"><summary><Plus size={15}/>记录从原站找到的论文</summary><p>粘贴论文标题和链接，就能在本站保存阅读进度。</p><form onSubmit={e=>{
  e.preventDefault();const f=new FormData(e.currentTarget);let input=String(f.get('url')).trim(),code='',url='',source='',id='';
  const ar=input.match(/^(?:https?:\/\/(?:www\.)?arxiv\.org\/(?:abs|pdf)\/|arxiv:\s*)(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?\/?$/i);
  const doi=input.match(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)?(10\.\d{4,9}\/[^\s<>"]+)$/i);
  if(ar){code=ar[1];url='https://arxiv.org/abs/'+code;source='arXiv';id='arxiv-'+code;}
  else if(doi){code=doi[1].toLowerCase();url='https://doi.org/'+code;source='DOI';id='doi-'+Array.from(new TextEncoder().encode(code),b=>b.toString(16).padStart(2,'0')).join('');}
  if(!url||id.length>150){setError('请输入有效的 arXiv 摘要页链接或 DOI。');return;}
  const title=String(f.get('title')).trim();if(!title){setError('请填写论文标题。');return;}
  open({id,url,source,title,topic,authors:'',date:String(f.get('date')||''),abstract:''});
 }}><label>论文标题<input name="title" required maxLength={500}/></label><label>arXiv 链接或 DOI<input name="url" required placeholder="https://arxiv.org/abs/… 或 10.…" maxLength={350}/></label><label>发表或提交日期（可选）<input name="date" type="date" max={new Date().toISOString().slice(0,10)}/></label>{error&&<p role="alert">{error}</p>}<button className="softbtn" type="submit">加入阅读记录</button></form></details>
}
