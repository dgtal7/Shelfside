import assert from 'node:assert/strict'
import {defaultCover,indexCovers,saturnEntry,thumbnail,chooseDisplay} from './covers.ts'
import {fixture} from './fixture.ts'
const rows=fixture().items.map(x=>x.title).map((t,i)=>saturnEntry(t+' (Japan).png','id'+i))
const index=indexCovers(rows)
{
 const d=fixture()
 d.items.forEach((x,i)=>assert.equal(defaultCover(x,index)?.id,'id'+i))
}
const m=rows[2]
assert.equal(defaultCover({...m,region:'USA'},index),null)
assert.equal(defaultCover({...m,platform:'Dreamcast'},index),null)
const photos=[{id:'a',side:'Front'},{id:'b',side:'Disc'}]
const picture=(list)=>thumbnail({...m,photos:list},index)
assert.equal(picture(photos),'/api/cover/id2')
const selected=chooseDisplay(photos,1)
assert.equal(picture(selected),'/api/photo/b')
assert.equal(picture(chooseDisplay(selected,0)),'/api/photo/a')
assert.equal(picture(chooseDisplay(selected,-1)),'/api/cover/id2')
assert.equal(picture(selected.slice(0,1)),'/api/cover/id2')
assert.equal(thumbnail({...m,category:'Figure',photos},index),undefined)
assert.equal(picture(photos),'/api/cover/id2')
assert.equal(defaultCover({...m,category:'Figure'},index),null)
assert.equal(defaultCover(m,indexCovers(rows,[{...m,id:'custom',side:'Cover'}])).url,'/api/photo/custom')
assert.equal(defaultCover(m,indexCovers([{...m,variant:true}])),null)
assert.equal(defaultCover({...rows[3],title:"Fixture title 4'"},index),null)
