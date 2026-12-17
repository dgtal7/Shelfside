import assert from 'node:assert/strict'
import {toPeso,toDollar,quote} from './fx.ts'
assert.equal(toPeso(100,64.076),6408)
assert.equal(toPeso(1,60.5),61)
assert.equal(toDollar(6408,64.076),100)
assert.throws(()=>toDollar(10,0))
assert.throws(()=>quote({},'loose-price'))
assert.equal(quote({'loose-price':1},'loose-price'),1)
