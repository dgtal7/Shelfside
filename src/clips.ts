import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {clipLimit} from './gameplay.ts'

const block=1024*1024
export function migrateClips(db){
 if(db.prepare('PRAGMA user_version').get().user_version===1){
  db.exec(`BEGIN;
   CREATE TABLE clips(id TEXT PRIMARY KEY,mime TEXT NOT NULL,size INTEGER NOT NULL);
   CREATE TABLE clip_parts(id TEXT REFERENCES clips(id) ON DELETE CASCADE,part INTEGER,data BLOB NOT NULL,PRIMARY KEY(id,part));
   PRAGMA user_version=2; COMMIT`)
 }
 db.exec('PRAGMA foreign_keys=ON')
}
export function saveClips(db,items,upload){
 if(upload){
  const item=items.find(x=>x.id===upload.item)
  const data=upload.data
  if(!item||!data?.length||data.length>clipLimit)throw Error('Invalid gameplay upload or file over 100 MB')
  const mp4=data.toString('ascii',4,8)==='ftyp'
  const webm=data.subarray(0,4).toString('hex')==='1a45dfa3'&&data.subarray(0,256).includes('webm')
  if(!mp4&&!webm)throw Error('Use MP4, MOV or WebM video')
  const mime=mp4?(data.toString('ascii',8,12)==='qt  '?'video/quicktime':'video/mp4'):'video/webm'
  item.videoId=randomUUID()
  db.prepare('INSERT INTO clips VALUES(?,?,?)').run(item.videoId,mime,data.length)
  const write=db.prepare('INSERT INTO clip_parts VALUES(?,?,?)')
  for(let i=0;i<data.length;i+=block)write.run(item.videoId,i/block,data.subarray(i,i+block))
 }
 const live=new Set(items.map(x=>x.videoId).filter(Boolean))
 for(const {id} of db.prepare('SELECT id FROM clips').all()){
  if(!live.delete(id))db.prepare('DELETE FROM clips WHERE id=?').run(id)
 }
 if(live.size)throw Error('Missing gameplay video')
}
export function byteRange(range,size){
 if(!range)return [0,size-1]
 const match=/^bytes=(\d*)-(\d*)$/.exec(range)
 if(!match||(!match[1]&&!match[2]))return null
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
 const end=match[1]&&match[2]?Math.min(Number(match[2]),size-1):size-1
 return start<=end?[start,end]:null
}
export async function streamClip(db,id,req,res){
 const clip=db.prepare('SELECT mime,size FROM clips WHERE id=?').get(id)
 if(!clip){res.writeHead(404);return res.end()}
 const {mime,size}=clip,range=req.headers.range
 const bounds=byteRange(range,size)
 if(!bounds){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
 const [start,end]=bounds
 if(range)res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
 res.writeHead(range?206:200,{'Content-Type':mime,'Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'})
 if(req.method==='HEAD')return res.end()
 const read=db.prepare('SELECT data FROM clip_parts WHERE id=? AND part=?')
 const controller=new AbortController()
 res.once('close',()=>controller.abort())
 try{
  for(let i=Math.floor(start/block);i<=Math.floor(end/block)&&!res.destroyed;i++){
   const buf=read.get(id,i).data.subarray(Math.max(0,start-i*block),end+1-i*block)
   if(!res.write(buf))await once(res,'drain',{signal:controller.signal})
  }
  res.end()
 }catch{res.destroy()}
}
