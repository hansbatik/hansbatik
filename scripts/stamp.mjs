import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {build} from 'vite'
import {createElement} from 'react'
import {renderToString} from 'react-dom/server'
const ci=process.env.WORKERS_CI_COMMIT_SHA
const ref=ci||process.env.HANS_BUILD_REVISION||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
if(!/^[a-f0-9]{40}$/i.test(ref)) throw Error('Missing or invalid commit SHA')
await build({build:{ssr:'src/Home.tsx',outDir:'.cache',emptyOutDir:true}})
const {Home}=await import('../.cache/Home.js')
const html=readFileSync('dist/index.html','utf8')
const content=renderToString(createElement(Home))
if(!html.includes('<!--app-->')) throw Error('HTML placeholder missing')
writeFileSync('dist/index.html',html.replace('<!--app-->',()=>content))
writeFileSync('dist/worker-version.json',JSON.stringify({revision:ref.slice(0,12),source:ci?'workers-builds':process.env.HANS_BUILD_REVISION?'manual-github':'local'}))
