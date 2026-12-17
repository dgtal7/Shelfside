import React from 'react'
import {Disc3,Gamepad2,Monitor} from 'lucide-react'
import {Pixel} from './pixels.tsx'
import {section,headings} from './hardware.ts'
import {wanted} from './books.ts'

const groups=[['Inventory','Disc',Disc3],['Hardware','Console',Monitor],['Accessories','Pad',Gamepad2]] as const
export function InventoryTabs({items,page,go,pixels}){
 const counts={Inventory:0,Hardware:0,Accessories:0,Other:0,All:0}
 for(const x of items)if(!wanted(x)){counts[section(x)]++;counts.All++}
 return <section aria-label="Inventory categories" className="inventoryTabs">
  <div>{groups.map(([key,icon,Icon])=>
   <button key={key} aria-label={headings[key]} aria-pressed={page===key} onClick={()=>go(key)}>
    {pixels?<Pixel name={icon}/>:<Icon/>}<span>{headings[key]}</span><b>{counts[key]}</b>
   </button>)}</div>
  <div className="row">{['All','Other'].map(key=>
   <button key={key} aria-pressed={page===key} onClick={()=>go(key)}>{headings[key]} · {counts[key]}</button>)}</div>
 </section>
}
