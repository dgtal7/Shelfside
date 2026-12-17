import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {migrateClips,saveClips} from './clips.ts'

export function seed(){
 return {version:1,settings:{
   category:'Game, Console, Controller, Accessory, Trading card, Figure, Electronics',
   platform:'',region:'',format:'Disc-only, Loose, Boxed, Complete, Sealed',
   test:'Untested, Working, Partially working, Unreadable, Disc rot, Damaged, For repair, For parts',
   status:'Kept, For sale, Listed, Reserved, Sold, Traded, Returned, Given away, Disposed, Wishlist',
   channel:'Facebook Marketplace, Carousell, Shopee, eBay',fields:'',tags:'',location:''},
   lots:[],items:[]}
}
export function open(path:string){
 const db=new DatabaseSync(path)
 db.exec('PRAGMA busy_timeout=5000')
 if(!db.prepare('PRAGMA user_version').get().user_version){
  db.exec('BEGIN; CREATE TABLE library(id INTEGER PRIMARY KEY CHECK(id=1), doc TEXT NOT NULL CHECK(json_valid(doc))); CREATE TABLE images(id TEXT PRIMARY KEY, jpeg BLOB NOT NULL); PRAGMA user_version=1')
  db.prepare('INSERT INTO library VALUES(1,?)').run(JSON.stringify(seed()))
  db.exec('COMMIT')
 }
 migrateClips(db)
 const get=()=>JSON.parse(String(db.prepare('SELECT doc FROM library').get().doc))
 const photo=(id:string)=>db.prepare('SELECT jpeg FROM images WHERE id=?').get(id)?.jpeg
 function save(doc,upload=null){
  db.exec('BEGIN IMMEDIATE')
  try{
   if(doc.version!==get().version)throw Error('Library changed. Reload before editing.')
   saveClips(db,doc.items,upload)
   for(const item of [...doc.items,{photos:doc.gallery}]) for(const pic of item.photos||[]){
    if(pic.data){
     const buf=Buffer.from(pic.data,'base64')
     if(buf.length>5000000||buf.readUInt16BE(0)!==0xffd8)throw Error('Expected JPEG under 5 MB')
     pic.id=randomUUID()
     db.prepare('INSERT INTO images VALUES(?,?)').run(pic.id,buf)
     delete pic.data
    }else if(!db.prepare('SELECT 1 FROM images WHERE id=?').get(pic.id))throw Error('Missing photo')
   }
   doc.version++
   db.prepare('UPDATE library SET doc=?').run(JSON.stringify(doc))
   db.exec("DELETE FROM images WHERE id NOT IN (SELECT json_extract(p.value,'$.id') FROM library,json_each(doc,'$.items') i,json_each(i.value,'$.photos') p UNION SELECT json_extract(g.value,'$.id') FROM library,json_each(doc,'$.gallery') g); COMMIT")
   return doc
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {db,get,photo,save}
}
