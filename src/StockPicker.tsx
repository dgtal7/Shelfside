import React,{useState} from 'react'
import {stockList} from './stockList.ts'
import {stockURL} from './covers.ts'

const label=r=>r.file.replace(/\.jpg$/i,'').replace(/[-_]/g,' ')
export function StockPicker({x,accessory,set}){
 const rows=stockList.filter(r=>(r.type!=='System')===accessory)
 const selected=rows.find(r=>r.file===x.stockPhoto)
 const systems=[...new Set(rows.map(r=>r.system))].sort()
 const [open,show]=useState(false)
 const [system,filter]=useState(systems.includes(x.platform)?x.platform:'')
 const [query,search]=useState('')
 const [type,choose]=useState('')
 const matches=rows.filter(r=>(!system||r.system===system)&&(!type||r.type===type)&&
  query.toLowerCase().trim().split(/\s+/).every(s=>(r.system+' '+label(r)+' '+r.type).toLowerCase().includes(s)))
 function pick(stockPhoto){set({...x,stockPhoto});show(false)}
 return <div className="wide stockPicker">
  {selected&&<div className="coverInfo stockPreview"><img src={stockURL(selected.file)} alt={label(selected)}/>
   <div><b>{label(selected)}</b><br/><a href={'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(selected.file)} target="_blank" rel="noreferrer">Evan Amos · Wikimedia Commons</a>
   <p>Uploaded display pictures take priority.</p><button onClick={()=>pick('')}>Remove stock photo</button></div></div>}
  <button aria-expanded={open} onClick={()=>show(!open)}>{open?'Close stock photos':selected?'Change stock photo':'Choose stock photo'}</button>
  {open&&<div className="stockPanel">
   <input aria-label="Search stock photos" placeholder="Search stock photos" value={query} onChange={e=>search(e.target.value)}/>
   <select aria-label="Stock system" value={system} onChange={e=>filter(e.target.value)}><option value="">All systems</option>{systems.map(s=><option key={s}>{s}</option>)}</select>
   {accessory&&<select aria-label="Stock accessory type" value={type} onChange={e=>choose(e.target.value)}><option value="">All accessory types</option>{[...new Set(rows.map(r=>r.type))].map(t=><option key={t}>{t}</option>)}</select>}
   <small>{matches.length} matches · Evan Amos · Public domain</small>
   <div className="stockGrid">{matches.map(r=><button key={r.file} aria-pressed={selected===r} onClick={()=>pick(r.file)}><img loading="lazy" alt="" src={stockURL(r.file)}/>{label(r)}</button>)}</div>
  </div>}
 </div>
}
