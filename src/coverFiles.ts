import {readdirSync,existsSync,createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'
import {saturnEntry} from './covers.ts'
const base='/data/coverpacks/Named_Boxarts/'
const files=new Map<string,string>()
export const catalog=(existsSync(base)?readdirSync(base,{withFileTypes:true}):[])
 .filter(file=>file.isFile()&&/\.png$/i.test(file.name))
 .map(file=>{
  const id=createHash('sha256').update(file.name).digest('hex').slice(0,24)
  files.set(id,base+file.name)
  return saturnEntry(file.name,id)
 })
export function sendCover(id,res,send){
 const path=files.get(id)
 if(!path)return send('Unknown cover',404)
 const input=createReadStream(path)
 input.once('error',()=>{if(!res.headersSent)send('Missing cover',404);else res.destroy()})
 input.once('open',()=>{
  res.writeHead(200,{'Content-Type':'image/png','X-Content-Type-Options':'nosniff','Cache-Control':'private, max-age=3600'})
  input.pipe(res)
 })
}
