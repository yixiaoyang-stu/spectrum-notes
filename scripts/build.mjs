import {build} from 'esbuild'
import {cpSync,rmSync,writeFileSync} from 'node:fs'
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
await build({entryPoints:['app/main.tsx'],outdir:'dist',bundle:true,minify:true,jsx:'automatic',target:'es2020',external:['*.webp'],define:{'process.env.NODE_ENV':'"production"'}})
writeFileSync('dist/index.html','<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f8f8fb"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'; frame-src \'none\'"><title>频域手记 · 无线通信与信号处理</title><meta name="description" content="从信号与系统出发，阅读通信论文导读、追踪 6G 和通感一体化研究，记录自己的问题。"><link rel="icon" href="./favicon.svg"><link rel="stylesheet" href="./main.css"><script defer src="./main.js"></script></head><body><div id="root"></div><noscript>请启用 JavaScript 查看研究文库。</noscript></body></html>')
