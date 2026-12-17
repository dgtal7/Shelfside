import {seed} from './store.ts'
// Synthetic records for isolated tests only
export function fixture(){
 return {...seed(),lots:[{id:'sample',price:'1000',mode:'Unallocated'}],
 items:Array.from({length:7},(_,i)=>({id:'sample'+i,title:'Fixture title '+(i+1),lot:'sample',
 category:'Game',platform:'Sega Saturn',region:'Japan',format:'Disc-only',status:i<3?'Kept':'For sale',
 test:i<2?'Working':i===2?'Damaged':'Untested',history:[],photos:[]}))}
}
