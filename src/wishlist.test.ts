import assert from 'node:assert/strict'
import {books} from './books.ts'
import {fixture} from './fixture.ts'
{
 const d=fixture()
 for(const status of ['Wishlist','Market find']){
  const record={...d.items[0],id:status,status,lot:''}
  d.items.push(record)
  const m=books(d)
  assert.equal(m.stock.length,7)
  assert.equal(m.total,100000)
  assert.equal(m.cash,0)
  record.lot=d.lots[0].id
  assert.throws(()=>books(d))
  record.lot=''
 }
 console.log('Wants excluded from holdings and financials')
}
