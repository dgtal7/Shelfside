import {DatabaseSync} from 'node:sqlite'
import {books} from './books.ts'

// Only copy Shelfside data into the live schema. Never install SQL or triggers
// from a supplied database. Both legacy photo backups and video backups work.
export function readBackup(path,live=null){
 const source=new DatabaseSync(path,{readOnly:true,allowExtension:false})
 try{
  source.exec('PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; BEGIN')
  const version=source.prepare('PRAGMA user_version').get().user_version
  const tables=version===1?['library','images']:['library','images','clips','clip_parts']
  const schema=source.prepare("SELECT name,type,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%'").all()
  if(![1,2].includes(version)||schema.length!==tables.length||schema.some(r=>r.type!=='table'||!tables.includes(r.name)||!/^(CREATE TABLE)/i.test(r.sql)))throw Error('Unrecognized Shelfside backup schema')
  if(source.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||source.prepare('PRAGMA foreign_key_check').get())throw Error('Backup integrity check failed')
  const doc=JSON.parse(source.prepare('SELECT doc FROM library WHERE id=1').get()?.doc)
  if(!doc?.settings||typeof doc.settings.fields!=='string'||!Number.isSafeInteger(doc.version)||!Array.isArray(doc.items)||!Array.isArray(doc.lots))throw Error('Invalid library document')
  const m=books(doc)
  const photo=source.prepare('SELECT length(jpeg) AS bytes FROM images WHERE id=?')
  const clip=version===2?source.prepare('SELECT size,mime FROM clips WHERE id=?'):null
  const parts=version===2?source.prepare('SELECT sum(length(data)) bytes,min(part) first,max(part) last,count(*) n FROM clip_parts WHERE id=?'):null
  for(const x of [...doc.items,{photos:doc.gallery}]){
   for(const p of x.photos||[])if(!photo.get(p.id)?.bytes)throw Error('Backup is missing a photo')
   if(x.videoId){
    const v=clip?.get(x.videoId),chunks=parts?.get(x.videoId)
    if(!v||!['video/mp4','video/quicktime','video/webm'].includes(v.mime)||!v.size||v.size!==chunks.bytes||chunks.first!==0||chunks.last!==chunks.n-1)throw Error('Backup contains an incomplete video')
   }
  }
  const summary={items:doc.items.length,lots:doc.lots.length,total:m.total,images:source.prepare('SELECT count(*) n FROM images').get().n,videos:clip?source.prepare('SELECT count(*) n FROM clips').get().n:0}
  if(!live)return summary
  const db=live.db
  doc.version=live.get().version+1
  db.exec('BEGIN IMMEDIATE')
  try{
   db.exec('DELETE FROM clip_parts; DELETE FROM clips; DELETE FROM images')
   function copy(table,fields){
    const insert=db.prepare('INSERT INTO '+table+'('+fields.join(',')+') VALUES('+fields.map(()=>'?').join(',')+')')
    for(const row of source.prepare('SELECT '+fields.join(',')+' FROM '+table).iterate())insert.run(...fields.map(k=>row[k]))
   }
   copy('images',['id','jpeg'])
   if(version===2){copy('clips',['id','mime','size']);copy('clip_parts',['id','part','data'])}
   db.prepare('UPDATE library SET doc=? WHERE id=1').run(JSON.stringify(doc))
   db.exec('COMMIT')
  }catch(e){db.exec('ROLLBACK');throw e}
  return summary
 }finally{source.close()}
}
