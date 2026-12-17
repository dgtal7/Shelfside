import {fixture} from './fixture.ts'
import {open} from './store.ts'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {backup} from 'node:sqlite'
import {readBackup} from './recovery.ts'
{
 const path=mkdtempSync(tmpdir()+'/disc-')+'/test.db'
 const s=open(path)
 assert.deepEqual(s.get().items,[])
 assert.deepEqual(s.get().lots,[])
 const d=fixture()
 assert.equal(d.items.length,7)
 assert.equal(d.lots.length,1)
 assert.equal(d.lots[0].price,'1000')
 assert.equal(d.items.filter(x=>x.status==='For sale').length,4)
 const jpg=execFileSync('convert',['-size','700x150','xc:white','-font','DejaVu-Sans','-pointsize','68','-gravity','center','-annotate','0',d.items[0].title,'jpg:-'])
 d.items[0].photos.push({data:jpg.toString('base64'),side:'Disc',display:true})
 d.gallery=[{side:'Logo',data:jpg.toString('base64')},{side:'Shelf',data:jpg.toString('base64')}]
 const old=s.get()
 const clip=Buffer.from('0000ftypisom-test')
 s.save(d,{item:d.items[0].id,data:clip})
 assert.throws(()=>s.save(old))
 await backup(s.db,path+'.bak')
 const target=open(path+'.restored')
 const before=target.get().version
 assert.equal(readBackup(path+'.bak').items,7)
 readBackup(path+'.bak',target)
 assert.equal(target.get().version,before+1)
 assert.ok(jpg.equals(target.photo(d.items[0].photos[0].id)))
 assert.ok(clip.equals(target.db.prepare('SELECT data FROM clip_parts WHERE id=?').get(d.items[0].videoId).data))
 target.db.close()
 s.db.close()
 for(const f of [path,path+'.bak']){
  const r=open(f)
  assert.deepEqual(r.get(),d)
  assert.ok(jpg.equals(r.photo(d.items[0].photos[0].id)))
  assert.ok(clip.equals(r.db.prepare('SELECT data FROM clip_parts WHERE id=?').get(d.items[0].videoId).data))
  for(const pic of d.gallery)assert.ok(jpg.equals(r.photo(pic.id)))
  r.db.close()
 }
 console.log('Empty library, conflict, JPEG reopen and restore passed')
}
