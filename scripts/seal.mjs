import fs from 'node:fs'
import {createCipheriv,randomBytes,publicEncrypt,constants} from 'node:crypto'
const publicKey=Buffer.from(JSON.parse(fs.readFileSync('scripts/reader-key.json')),'base64')
const b64=b=>b.toString('base64')
function preview(p){
 const g=p.guide
 if(!g)return p
 if(g.sealed)return {...p,guide:{title:g.title,summary:g.summary,sealed:g.sealed}}
 const key=randomBytes(32),iv=randomBytes(12)
 const cipher=createCipheriv('aes-256-gcm',key,iv)
 cipher.setAAD(Buffer.from(p.id))
 const encrypted=Buffer.concat([cipher.update(JSON.stringify(g)),cipher.final(),cipher.getAuthTag()])
 const wrapped=publicEncrypt({key:publicKey,format:'der',type:'spki',padding:constants.RSA_PKCS1_OAEP_PADDING,oaepHash:'sha256'},key)
 return {...p,guide:{title:g.title,summary:g.summary,sealed:{wrapped:b64(wrapped),iv:b64(iv),cipher:b64(encrypted)}}}
}
for(const [file,group] of [['public/feed.json','items'],['public/history.json','papers']]){
 if(!fs.existsSync(file))continue
 const data=JSON.parse(fs.readFileSync(file))
 data[group]=data[group].map(preview)
 fs.writeFileSync(file,JSON.stringify(data,null,group==='items'?1:0)+'\n')
}
