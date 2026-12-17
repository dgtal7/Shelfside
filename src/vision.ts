import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
const run=promisify(execFile)
import {ask} from './ai.ts'
export async function recognize({data,provider,consent}){
 const dir=await mkdtemp('/tmp/scan-')
 try{
  const file=dir+'/photo.jpg'
  const raw=Buffer.from(data,'base64')
  if(raw.readUInt16BE(0)!==0xffd8||raw.length>5000000)throw Error('Use a JPEG under 5 MB')
  await writeFile(file,raw)
  const opts={timeout:90000,maxBuffer:4000000,env:{...process.env,OMP_THREAD_LIMIT:'1'}}
  const bar=await run('zbarimg',['-q','--raw',file],{...opts,timeout:8000}).catch(()=>({stdout:''}))
  const t=await run('tesseract',[file,'stdout','-l',provider==='Spine'?'jpn_vert+eng':'eng+jpn','--psm',provider==='Spine'?'5':'11','tsv'],opts)
  const rows=t.stdout.trim().split('\n').map(s=>s.split('\t')).filter(a=>Number(a[10])>=0&&a[11]?.trim())
  const text=rows.map(a=>a[11]).join(' ')
  const confidence=rows.length?Math.round(rows.reduce((n,a)=>n+Number(a[10]),0)/rows.length):0
  return {text,confidence,barcode:bar.stdout.trim(),items:['Local','Spine'].includes(provider)?[]:await ask({provider,data,consent})}
 }finally{await rm(dir,{recursive:true,force:true})}
}
