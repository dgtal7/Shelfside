import {wanted} from './books.ts'
export const defect=x=>['Partially working','Unreadable','Disc rot','No power','No video','Drive fault','Damaged','For repair','For parts'].includes(x.test)
export function testable(x){
 return !wanted(x)&&!['Trading card','Figure'].includes(x.category)&&x.medium!=='Card'
}
export function tested(x){
 return testable(x)&&!['','Untested'].includes(x.test||'')
}
export function toggleTest(x,yes){
 return {...x,test:yes?'Tested · result pending':'Untested'}
}
export function stamp(x,entry){
 return {...x,history:[...(x.history||[]),new Date().toLocaleString('en-PH',{timeZone:'Asia/Manila'})+' · '+entry]}
}
