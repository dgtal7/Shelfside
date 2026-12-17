import assert from 'node:assert/strict'
import {section,updateSystem} from './hardware.ts'
import {books} from './books.ts'
import {game} from './covers.ts'
import {tested} from './testing.ts'
const unit=updateSystem({id:'unit',category:'Console',medium:'Hardware',test:'Working',status:'Kept'},'Sega Saturn')
assert.equal(unit.title,'Sega Saturn')
assert.equal(unit.maker,'Sega')
assert.equal(game(unit),false)
assert.equal(tested(unit),true)
assert.equal(section(unit),'Hardware')
assert.equal(section({category:'Handheld'}),'Hardware')
assert.equal(section({category:'Game'}),'Inventory')
assert.equal(section({category:'Digital game'}),'Inventory')
assert.equal(section({category:'Trading card'}),'Other')
assert.equal(section({category:'Controller'}),'Accessories')
assert.equal(section({category:'Accessory'}),'Accessories')
const counts=books({items:[unit],lots:[]})
assert.equal(counts.total,0)
assert.equal(counts.stock.length,1)
assert.equal(counts.basis.has(unit.id),false)
