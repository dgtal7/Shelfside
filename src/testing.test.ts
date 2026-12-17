import {fixture} from './fixture.ts'
import assert from 'node:assert/strict'
import {tested,testable,toggleTest,stamp} from './testing.ts'
assert.equal(testable({category:'Trading card'}),false)
assert.equal(testable({category:'Console'}),true)
assert.equal(testable({status:'Wishlist'}),false)
{
 const {items}=fixture()
 assert.equal(items.filter(tested).length,3)
 assert.equal(tested(items[2]),true)
 const checked=stamp(toggleTest(items[3],true),'Tested')
 assert.equal(tested(checked),true)
 assert.notEqual(checked.test,'Working')
 const unchecked=toggleTest(checked,false)
 assert.equal(tested(unchecked),false)
 assert.equal(unchecked.history.length,1)
}
