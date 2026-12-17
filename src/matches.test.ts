import {matches} from './matches.ts'
import assert from 'node:assert/strict'
const m=matches({text:'Fixture title 1 Fixture title 2',barcode:''},[{title:'Fixture title 1',test:'Working'},{title:'Fixture title 2'}])
assert.equal(m.length,3)
assert.equal(m[0].test,undefined)
