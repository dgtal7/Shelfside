import React,{useEffect,useId,useState} from 'react'
import {ChevronDown} from 'lucide-react'

type Choice={value:string,group?:string,detail?:string,alias?:string}
export function Suggest({label,value='',choose,choices,strict=false,placeholder='',action=null,prefiltered=false}){
 const id=useId()
 const [open,show]=useState(false),[filter,Q]=useState(''),[active,A]=useState(-1)
 const q=filter.trim().toLowerCase()
 const matches:Choice[]=choices.filter(r=>prefiltered||!q||[r.value,r.detail,r.group,r.alias].some(s=>s?.toLowerCase().includes(q)))
 const rank=r=>r.value.toLowerCase()===q?0:r.alias?.toLowerCase().split(' ').includes(q)?1:r.value.toLowerCase().startsWith(q)?2:3
 if(q&&!strict&&!prefiltered)matches.sort((a,b)=>rank(a)-rank(b))
 const rows=matches
 const close=()=>{show(false);Q('');A(-1)}
 const pick=r=>{choose(r.value);close()}
 useEffect(()=>{
  if(open&&rows.length)document.getElementById(id)?.scrollIntoView({block:'nearest'})
 },[open,!!rows.length])
 useEffect(()=>{
  if(open&&active>=0)document.getElementById(id+'-'+active)?.scrollIntoView({block:'nearest'})
 },[open,active])
 return <div className="suggestField">
  <label>{label}<input role="combobox" aria-label={label} autoComplete="off" aria-autocomplete="list" aria-controls={id}
   aria-expanded={open} aria-activedescendant={open&&rows[active]?id+'-'+active:undefined}
   value={strict&&open?filter:value} placeholder={strict&&open?value:placeholder}
   onFocus={e=>{show(true);if(strict)e.target.select()}}
   onClick={()=>show(true)}
   onBlur={close}
   onChange={e=>{
    const text=e.target.value
    if(!strict)choose(text)
    show(true);Q(text);A(-1)
   }}
   onKeyDown={e=>{
    if(e.nativeEvent.isComposing)return
    if(e.key==='Escape'){close();return}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();show(true)
     if(rows.length)A(active<0?(e.key==='ArrowDown'?0:rows.length-1):(active+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length)
    }
    if(open&&e.key==='Enter'&&rows.length){e.preventDefault();pick(rows[active]||rows[0])}
    if(open&&e.key==='Tab'&&strict&&rows.length===1&&filter)pick(rows[0])
   }}/></label>
  {action}
  {(strict||['Publisher','Region','Completeness'].includes(label))&&<ChevronDown className="suggestArrow"/>}
  {open&&(strict||rows.length>0)&&<div className="suggestions" role="listbox" id={id}>
   {rows.map((r,i)=><React.Fragment key={r.value}>
    {r.group&&rows[i-1]?.group!==r.group&&<strong>{r.group}</strong>}
    <div role="option" aria-selected={i===active} id={id+'-'+i} onMouseDown={e=>e.preventDefault()} onClick={()=>pick(r)}>
     <span>{r.value}</span>{r.detail&&<small>{r.detail}</small>}
    </div>
   </React.Fragment>)}
   {!rows.length&&<small>No matching status. Choose a listed status or add one in Admin.</small>}
  </div>}
 </div>
}

export function TitleInput({x,set,items,api,lookup}){
 const [catalog,C]=useState([])
 const title=x.title||''
 useEffect(()=>{
  C([])
  if(!lookup||title.trim().length<2)return
  let valid=true
  const timer=setTimeout(()=>api('titles',{prefix:title}).then(list=>{if(valid)C(list)}).catch(()=>{}),240)
  return ()=>{valid=false;clearTimeout(timer)}
 },[title,lookup])
 const names=new Set<string>()
 const choices=[]
 for(const r of [...items.filter(r=>r.id!==x.id),...catalog]){
  const key=r.title?.trim().toLowerCase()
  if(!key||!title.trim()||!key.includes(title.trim().toLowerCase())||names.has(key))continue
  names.add(key)
  choices.push({value:r.title})
 }
 return <Suggest label="Title / English" value={title} choices={choices} choose={title=>set({...x,title})}/>
}
