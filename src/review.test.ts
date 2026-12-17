import assert from 'node:assert/strict'
import {collectionFacts,offlineReview} from './review.ts'
import {requestReview} from './reviewServer.ts'
import {fixture} from './fixture.ts'
const empty={items:[],lots:[]}
assert.equal(collectionFacts(empty).held,0)
assert.match(offlineReview(collectionFacts(empty)).summary,/No items/)
{
 const d=fixture()
 const f=collectionFacts(d)
 assert.deepEqual([f.held,f.untested,f.kept,f.forSale,f.working,f.allPurchaseCentavos],[7,4,3,4,2,100000])
 assert.equal(f.defective,1)
 const more=structuredClone(d)
 for(let i=0;i<4;i++)more.items.push({...d.items[0],id:'test'+i,lot:'',notes:'private-note',status:i===0?'Wishlist':'Kept'})
 assert.equal(collectionFacts(more).held,10)
 let calls=0
 const stub=async(url,opts)=>{
  calls++
  assert.equal(url,'http://host.docker.internal:1234/v1/chat/completions')
  assert.ok(!opts.body.includes('private-note')&&!opts.body.includes('Fixture title 1'))
  assert.equal(JSON.parse(JSON.parse(opts.body).messages[1].content).held,10)
  return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify(offlineReview(collectionFacts(more)))}}]})}
 }
 const config={model:'local'}
 await assert.rejects(requestReview(more,{version:1},config,stub))
 await assert.rejects(requestReview(more,{version:2,approve:true},config,stub))
 assert.equal(calls,0)
 assert.equal((await requestReview(more,{version:1,approve:true},config,stub)).version,1)
 assert.equal(calls,1)
}
