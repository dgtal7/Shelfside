import assert from 'node:assert/strict'
import {categoryLabel,withCategory,consoles,platformList,matchesPlatform} from './platforms.ts'
import {held,sold,wanted} from './books.ts'
import {priceCondition,purchaseDate,publishers,regions} from './entryOptions.ts'
assert.equal(priceCondition('Complete with extras'),'cib-price')
assert.equal(purchaseDate({lot:'A',purchaseDate:'2025-01-01'},[{id:'A'}]),'')
assert.equal(purchaseDate({lot:'A'},[{id:'A',date:'2024-12-01'}]),'2024-12-01')
assert.equal(purchaseDate({purchaseDate:'2025-05-01'},[]),'2025-05-01')
console.log(publishers.length,'publishers',regions.length,'regions')
for(const maker of new Set(consoles.map(x=>x.maker))){
 const years=consoles.filter(r=>r.maker===maker).map(r=>r.year)
 assert.deepEqual(years,[...years].sort((a,b)=>a-b))
 assert.ok(years.every(y=>y>=1970&&y<=2026))
}
const rows=platformList(['Sega Saturn','Custom System',undefined])
assert.equal(rows.filter(r=>r.name==='Sega Saturn').length,1)
assert.equal(rows.at(-1).name,'Custom System')
assert.deepEqual(rows.filter(r=>['Famicom','NES','SNES'].includes(r.name)).map(r=>r.year),[1983,1985,1991])
assert.equal(rows.find(r=>matchesPlatform(r,'Sony PS2')).name,'Sony PlayStation 2')
assert.equal(categoryLabel({category:'Game'}),'Physical')
assert.equal(categoryLabel({category:'Game',medium:'Digital'}),'Digital')
const digital=withCategory({category:'Game',medium:'Cartridge'},'Digital')
assert.equal(digital.medium,'Digital')
assert.equal(withCategory(digital,'Physical').medium,'')
assert.equal(withCategory(digital,'Trading card').category,'Trading card')
for(const status of ['On display','In storage','Awaiting inspection','Under repair','Pending payment','For trade']){
 assert.ok(held({status})&&!sold({status,sale:'100'})&&!wanted({status}))
}
console.log(consoles.length,'systems across',new Set(consoles.map(r=>r.maker)).size,'groups')
