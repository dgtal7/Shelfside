import {DatabaseSync} from 'node:sqlite'
import {existsSync} from 'node:fs'
const path='/data/coverpacks/catalog.db'
const db=existsSync(path)?new DatabaseSync(path,{readOnly:true}):null
const platforms=db?.prepare('SELECT DISTINCT platform FROM games JOIN art ON games.id=art.game ORDER BY platform').all().map(r=>r.platform)||[]
export const info={platforms,count:db?.prepare('SELECT count(distinct game) AS total FROM art').get()?.total||0}
export function suggestTitles({prefix=''}){
 const q=String(prefix).trim().slice(0,100)
 if(!db||q.length<2)return []
 const pattern=q.replace(/[!%_]/g,'!$&')+'%'
 return db.prepare("SELECT DISTINCT title COLLATE NOCASE AS title FROM games WHERE title LIKE ? ESCAPE '!' ORDER BY title COLLATE NOCASE LIMIT 12").all(pattern)
}
export function searchArt({title='',platform='',kind='',region=''}){
 if(!db)throw Error('Local artwork index is missing')
 const q=String(title).trim().slice(0,180)
 if(!q&&!platform)throw Error('Choose a platform or enter a title')
 const args=[]
 const clauses=[]
 if(q){clauses.push('instr(lower(g.title),lower(?))>0');args.push(q)}
 if(platform){clauses.push('g.platform=?');args.push(platform)}
 if(region){clauses.push('a.region=?');args.push(region)}
 if(kind){clauses.push('a.kind=?');args.push(kind)}
 return db.prepare(`SELECT g.title,g.platform,a.region,a.file,a.kind FROM games g JOIN art a ON g.id=a.game WHERE ${clauses.join(' AND ')}
 ORDER BY g.title=? COLLATE NOCASE DESC, a.kind='Box - Front' DESC, g.title COLLATE NOCASE, a.region, a.file LIMIT 60`).all(...args,q)
}
let fetching=false
export async function fetchArt({file,approve}){
 if(!db||!file||approve!==file||!/^[-0-9a-f]{36}\.(png|jpg|jpeg|webp)$/i.test(file)||!db.prepare('SELECT 1 FROM art WHERE file=?').get(file))throw Error('Select and approve a catalog image first')
 if(fetching)throw Error('A download is already in progress')
 fetching=true
 try{
  const r=await fetch('https://images.launchbox-app.com/'+file,{redirect:'error',signal:AbortSignal.timeout(25000)})
  if(!r.ok||!/^image\/(jpeg|png|webp)/.test(r.headers.get('content-type')||''))throw Error()
  let size=0
  const buffers=[]
  for await(const chunk of r.body){
   size+=chunk.length
   if(size>12000000)throw Error()
   buffers.push(chunk)
  }
  return {data:Buffer.concat(buffers).toString('base64'),mime:r.headers.get('content-type').split(';')[0]}
 }catch{throw Error('Artwork unavailable or over 12 MB. Try another edition or upload a cover.')}
 finally{fetching=false}
}
