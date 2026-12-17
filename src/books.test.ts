import {books,split,net,cents} from './books.ts'
import assert from 'node:assert/strict'
import {fixture} from './fixture.ts'
assert.equal(cents('0.01'),1)
assert.throws(()=>cents('0.005'))
assert.deepEqual(split(100000,[1,1,1,1,1,1,1]),[14286,14286,14286,14286,14286,14285,14285])
assert.deepEqual(split(10,[2,1]),[7,3])
// Arithmetic fixture only, never stored or applied to any library
assert.equal(net({status:'Sold',sale:'200',received:'23.50',fees:'5',shipping:'25',packaging:'4',discount:'10',refund:'5',expenses:'0.01'}),17449)
{
 const d=fixture(),m=books(d)
 assert.equal(m.total,100000)
 assert.equal(m.cash,0)
 assert.equal(m.value,null)
 assert.equal(m.basis.size,0)
 console.log('7 discs, 100000 centavos, no sales or estimates')
}
