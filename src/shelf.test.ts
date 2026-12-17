import assert from 'node:assert/strict'
import {shelfItems} from './shelf.ts'
const items=Array.from({length:14},(_,i)=>({id:i,status:'Kept',category:['Game','Console','Handheld','Accessory','Controller'][i%5]}))
const recent=shelfItems(items)
assert.deepEqual(recent.items.map(x=>x.id),[13,12,11,10,9,8,7,6,5,4])
assert.equal(items[0].id,0)
const marked=items.map(x=>({...x,favoriteAt:new Date(10000-x.id).toISOString()}))
assert.equal(shelfItems(marked).count,14)
assert.deepEqual(shelfItems(marked).items.map(x=>x.id),[0,1,2,3,4,5,6,7,8,9])
assert.equal(shelfItems(marked,true).items[0].id,13)
const mixed=[...items,marked[3],...['Wishlist','Market find','Sold','Given away','Traded','Disposed'].map(status=>({...marked[0],status}))]
assert.deepEqual(shelfItems(mixed).items,[marked[3]])
assert.equal(shelfItems(items).featured,false)
