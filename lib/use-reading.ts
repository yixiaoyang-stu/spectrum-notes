import {useEffect,useRef,useState} from 'react';
import {rowKey, validChange,type RowMap,type Field,type Change} from './reading';
export const cloudUrl='https://spectrum-notes-reading.glacialdrift5.chatgpt.site';
export const cloud=location.origin===cloudUrl&&!!document.querySelector('meta[name=room]');
const room=document.querySelector('meta[name=room]')?.getAttribute('content')||'';
const storageKey='spectrum.reader.local.v2';
export function useReading(){
 const data=useRef<RowMap>({}),queued=useRef<RowMap>({}),running=useRef(false),recheck=useRef(false);
 const [rows,setRows]=useState<RowMap>({}),[sync,setSync]=useState(cloud?'正在同步':'仅本机保存');
 function merge(updates:Change[],push=false){
  for(const r of updates){
   if(!validChange(r))continue;
   const k=rowKey(r.item,r.field);
   if(data.current[k]&&data.current[k].stamp>=r.stamp)continue;
   data.current[k]=r;
   if(push&&cloud)queued.current[k]=r;
  }
  setRows({...data.current});
 }
 function persist(){
  if(cloud){setSync('正在同步');void refresh();return}
  try{localStorage.setItem(storageKey,JSON.stringify(Object.values(data.current)));setSync('仅本机保存')}
  catch{setSync('本机存储不足，请导出备份')}
 }
 async function refresh(){
  if(!cloud)return;
  if(running.current){recheck.current=true;return}
  running.current=true;
  try{
   const request=async(init:RequestInit={})=>{
    const r=await fetch('/api/reading',{...init,headers:{...init.headers,'X-Reading-Room':room},cache:'no-store',signal:AbortSignal.timeout(13000)});
    if(r.status===401||r.status===403){location.reload();throw Error('session')}
    if(!r.ok)throw Error(String(r.status));
    return r.json()
   };
   do{
    recheck.current=false;
    while(Object.keys(queued.current).length){
     const patch=Object.values(queued.current).slice(0,40);
     await request({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(patch)});
     for(const r of patch){const k=rowKey(r.item,r.field);if(queued.current[k]===r)delete queued.current[k]}
    }
    merge((await request()).rows);
   }while(recheck.current);
   setSync('云端已同步');
  }catch(e){setSync('同步失败，请重试或导出')}
  finally{running.current=false}
 }
 useEffect(()=>{
  function read(){
   if(cloud){void refresh();return}
   try{merge(JSON.parse(localStorage.getItem(storageKey)||'[]'))}catch{setSync('无法读取本机存储')}
  }
  read();
  const guard=(e:BeforeUnloadEvent)=>{if(Object.keys(queued.current).length){e.preventDefault();e.returnValue=true}};
  window.addEventListener('focus',read);window.addEventListener('online',read);window.addEventListener('storage',read); window.addEventListener('beforeunload',guard);
  const id=cloud?setInterval(()=>{if(!document.hidden)read()},90000):0;
  return()=>{window.removeEventListener('focus',read);window.removeEventListener('online',read);window.removeEventListener('storage',read);window.removeEventListener('beforeunload',guard);clearInterval(id)}
 },[]);
 function change(item:string,field:Field,value:string){
  const k=rowKey(item,field),r={item,field,value,stamp:Math.max(Date.now(),(data.current[k]?.stamp||0)+1)};
  if(!validChange(r))return;
  merge([r],true);persist()
 }
 function restore(changes:Change[]){if(!Array.isArray(changes)||!changes.every(validChange))throw Error();merge(changes,true);persist()}
 return {rows,change,sync,restore,refresh}
}
