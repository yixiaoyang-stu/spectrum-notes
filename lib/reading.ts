export type Field='saved'|'status'|'note'|'visit'|'link';
export type Change={item:string,field:Field,value:string,stamp:number};
export type RowMap=Record<string,Change>;
export const rowKey=(item:string,field:Field)=>item+'|'+field;
export function validChange(r:Change) {
  if(!r || typeof r.item!=='string' || !/^[a-z\d_.:-]{1,160}$/i.test(r.item) || !Number.isSafeInteger(r.stamp) || r.stamp<0 || r.stamp>Date.now()+86400000 || typeof r.value!=='string')return false;
  if(r.field==='saved')return ['0','1'].includes(r.value);
  if(r.field==='status')return ['unread','later','read'].includes(r.value);
  if(r.field==='visit')return r.value==='1';
  if(r.field==='note')return r.value.length<=3500;
  if(r.field==='link') {try{const a=JSON.parse(r.value);const valid=(v:unknown)=>typeof v==='string';
  if(!a || ![a.title,a.date,a.source,a.topic,a.authors,a.abstract].every(valid)||a.id!==r.item)return false;
  const b=a.article;
  if(b&&(![b.title,b.date,b.source,b.authors].every(valid)||b.id!==a.id||b.url!==a.url||!Array.isArray(b.topics)||!b.topics.length||!b.topics.every(valid)||!['preprint','unverified'].includes(b.type)||b.guide&&!['title','intro','course','finding','prereq','summary','application','question'].every(k=>valid(b.guide[k]))))return false;
  return r.value.length<=16000 && typeof a.title==='string' && typeof a.url==='string' && /^https:\/\/(arxiv\.org\/abs\/|doi\.org\/)/.test(a.url)}catch{return false}}
  return false;
}
