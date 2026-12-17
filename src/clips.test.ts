import assert from 'node:assert/strict'
import {byteRange} from './clips.ts'
import {youtubeLink,suggestions} from './gameplay.ts'
import {DatabaseSync} from 'node:sqlite'
import {saveClips,migrateClips} from './clips.ts'
assert.deepEqual(byteRange('bytes=2-7',10),[2,7])
assert.deepEqual(byteRange('bytes=-4',10),[6,9])
assert.deepEqual(byteRange('bytes=4-',10),[4,9])
assert.equal(byteRange('bytes=11-',10),null)
assert.equal(youtubeLink('https://youtu.be/abcdefghijk?t=15'),'https://www.youtube.com/watch?v=abcdefghijk&t=15')
assert.equal(youtubeLink('https://youtube.com.example.org/watch?v=abcdefghijk'),'')
assert.equal(suggestions({title:'A & B',platform:'Saturn'}).length,3)
const db=new DatabaseSync(':memory:')
db.exec('PRAGMA user_version=1')
migrateClips(db)
const items=[{id:'a'}]
const data=Buffer.alloc(1024*1024+64)
assert.throws(()=>saveClips(db,items,{item:'a',data}))
data.write('ftypisom',4)
saveClips(db,items,{item:'a',data})
assert.equal(db.prepare('select count(*) n from clip_parts').get().n,2)
saveClips(db,items,null)
saveClips(db,[],null)
assert.equal(db.prepare('select count(*) n from clip_parts').get().n,0)
db.close()
