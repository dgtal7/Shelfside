import {Pixel} from './pixels.tsx'
import React,{useEffect,useRef,useState} from 'react'
import {Search,X,Boxes,Disc3,ChevronRight} from 'lucide-react'
import {thumbnail} from './covers.ts'
import {section,headings} from './hardware.ts'


const fold=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim()
export function QuickSearch({d,index,edit,lot,pixels}){
 const dialog=useRef<HTMLDialogElement>(null)
 const input=useRef<HTMLInputElement>(null)
 const [query,set]=useState('')
 const [limit,more]=useState(20)
 function open(){
  set('');more(20);dialog.current.showModal();input.current.focus()
 }
 useEffect(()=>{
  function key(e){
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('.drawer')){
    e.preventDefault();open()
   }
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 },[])
 const terms=fold(query).split(/\s+/).filter(Boolean)
 const rows=terms.length?[...d.items.map(x=>({x,group:x.status==='Wishlist'?'Wishlist':x.status==='Market find'?'Market Finds':headings[section(x)]})),...d.lots.map(x=>({x,group:'Lots'}))].filter(({x,group})=>{
  const text=fold([group,...Object.values(x).filter(v=>typeof v==='string')].join(' '))
  return terms.every(t=>text.includes(t))
 }):[]
 function select({x,group}){
  dialog.current.close()
  if(group==='Lots')lot(x.id)
  else edit(x)
 }
 return <><button title="Search library (Ctrl+K)" aria-label="Search library" onClick={open}>{pixels?<Pixel name="Search"/>:<Search/>}</button>
 <dialog className="quick" ref={dialog} aria-label="Search library" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
 <section><header><h2>Search library</h2><button aria-label="Close search" onClick={()=>dialog.current.close()}><X/></button></header>
 <div className="search"><Search/><input ref={input} type="search" aria-label="Library search" placeholder="Title, platform, code or purchase ID" value={query} onChange={e=>{set(e.target.value);more(20)}} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&rows.length)select(rows[0])}}/></div>
 <p aria-live="polite">{terms.length?rows.length+' matches':'Search inventory, wishlist, Market Finds and lots.'}</p>
 <div className="quickResults">{rows.slice(0,limit).map(({x,group})=>{

  const image=thumbnail(x,index)
  return <button key={group+x.id} onClick={()=>select({x,group})}>
   {group==='Lots'?<Boxes/>:image?<img alt="" className="miniArt" src={image}/>:<Disc3/>}
   <span>{x.title||x.id}<small>{[group,x.platform,x.region,x.status,x.id].filter(Boolean).join(' · ')}</small></span><ChevronRight/>
  </button>
 })}{limit<rows.length&&<button onClick={()=>more(limit+20)}>Show more</button>}</div>
 </section></dialog></>
}
