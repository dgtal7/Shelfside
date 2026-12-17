import React,{useRef,useState} from 'react'
import {ChevronDown,X} from 'lucide-react'
import {platformList,matchesPlatform} from './platforms.ts'
import {Suggest} from './Suggest.tsx'

export function PlatformPicker({x,set,custom}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [query,Q]=useState(''),[maker,M]=useState('')
 const rows=platformList(custom)
 const visible=rows.filter(r=>(!maker||maker===r.maker)&&matchesPlatform(r,query))
 function choose(platform){
  set({...x,platform})
  dialog.current.close()
 }
 function filter(q,m){
  Q(q);M(m)
  dialog.current.querySelector('.systems').scrollTop=0
 }
 return <div className="platformField">
  <Suggest label="Platform" value={x.platform} placeholder="Type or browse" choose={platform=>set({...x,platform})}
   choices={x.platform?rows.filter(r=>matchesPlatform(r,x.platform)).map(r=>({value:r.name,detail:[r.maker,r.year||''].join(' ')})):[]} prefiltered action={
  <button type="button" aria-haspopup="dialog" aria-label="Browse platforms" onClick={()=>{
   dialog.current.showModal();filter(rows.some(r=>r.name===x.platform)?'':x.platform||'','')
   dialog.current.querySelector('input').focus()
  }}><ChevronDown/></button>}/>
  <dialog className="platformPicker" ref={dialog} aria-label="Choose platform" onClick={e=>{if(e.target===dialog.current){
   const b=dialog.current.getBoundingClientRect()
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.current.close()
  }}}>
   <header><h2>Choose platform</h2><button aria-label="Close platforms" onClick={()=>dialog.current.close()}><X/></button></header>
   <div className="systemFilters">
    <input aria-label="Search platforms" type="search" value={query} placeholder="Name, maker or year" onChange={e=>filter(e.target.value,maker)}
     onKeyDown={e=>{if(e.key==='Enter'&&visible.length===1)choose(visible[0].name)}}/>
    <select aria-label="Maker" value={maker} onChange={e=>filter(query,e.target.value)}>
     <option value="">All makers</option>{[...new Set(rows.map(r=>r.maker))].map(m=><option key={m}>{m}</option>)}
    </select>
   </div>
   <div className="systems">
    {visible.map((r,i)=><React.Fragment key={r.name}>
     {visible[i-1]?.maker!==r.maker&&<h3>{r.maker}</h3>}
     <button aria-pressed={r.name===x.platform} onClick={()=>choose(r.name)}>{r.name}<small>{r.year||''}</small></button>
    </React.Fragment>)}
    {!visible.length&&<p>No matches. Try another maker or type your own platform in Item details.</p>}
   </div>
  </dialog>
 </div>
}
