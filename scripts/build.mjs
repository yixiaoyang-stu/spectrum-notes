import './seal.mjs'
import {build} from 'esbuild'
import {cpSync,rmSync} from 'node:fs'
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
await build({entryPoints:['app/main.tsx'],outdir:'dist',bundle:true,minify:true,jsx:'automatic',target:'es2020',external:['*.webp'],define:{'process.env.NODE_ENV':'"production"'}})
await import('./publish.mjs')

// Keep the unversioned paths for previously cached HTML, but give current
// readers an independent cache key whenever an asset changes.
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const versions=new Map()
for(const path of ['main.js','main.css','reader.js','reader.css']){
 const buf=readFileSync('dist/'+path)
 const rev=createHash('sha256').update(buf).digest('hex').slice(0,16)
 const asset=path.replace('.', '-'+rev+'.')
 writeFileSync('dist/'+asset,buf)
 versions.set(path,asset)
}
for(const path of readdirSync('dist').filter(n=>n.endsWith('.html'))){
 let html=readFileSync('dist/'+path,'utf8')
 for(const [a,b] of versions)html=html.replaceAll('"./'+a+'"','"./'+b+'"')
 writeFileSync('dist/'+path,html)
}
