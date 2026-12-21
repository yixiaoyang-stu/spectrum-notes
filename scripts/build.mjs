import './seal.mjs'
import {build} from 'esbuild'
import {cpSync,rmSync} from 'node:fs'
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
await build({entryPoints:['app/main.tsx'],outdir:'dist',bundle:true,minify:true,jsx:'automatic',target:'es2020',external:['*.webp'],define:{'process.env.NODE_ENV':'"production"'}})
await import('./publish.mjs')
