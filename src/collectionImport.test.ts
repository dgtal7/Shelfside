import assert from 'node:assert/strict'
import {appendCollection,parseCollection} from './collectionImport.ts'
const csv=Buffer.from('id,product-name,console-name,price-in-pennies,include-string,condition-string,cost-basis-in-pennies,quantity,date-entered,date-purchased\n1,"A, B",JP Nintendo DS,1234,"Item, Box, and Manual",Normal wear,100,2,2020-01-01,')
const doc={items:[],lots:[]}
const preview=parseCollection(csv,doc)
assert.equal(preview.rows.length,2)
const imported=appendCollection(doc,preview,[0,1],null)
assert.equal(imported.lots.length,0)
assert.notEqual(imported.items[0].id,imported.items[1].id)
assert.equal(imported.items[0].value,undefined)
assert.equal(imported.items[0].region,'Japan')
assert.equal(imported.items[0].purchaseDate,'')
assert.equal(imported.items[0].format,'Complete')
assert.equal(imported.items[0].test,'Untested')
assert.equal(appendCollection(doc,preview,[1],{rate:'50',date:'2026-01-01'}).items[0].value,'617.00')
assert.ok(parseCollection(csv,imported).rows.every(r=>r.duplicate))
assert.throws(()=>appendCollection(doc,preview,[0,0],null))
assert.throws(()=>parseCollection(Buffer.from('PK\x03\x04bad data'),doc))
assert.throws(()=>parseCollection(Buffer.from('abc,def\n1,2'),doc))
