import React,{useState} from 'react'
import {Download,RotateCcw,Upload} from 'lucide-react'
import {api,money} from './forms.tsx'
import {toPeso} from './fx.ts'

const stamp=name=>new Date(Number(name.slice(5,-3))).toLocaleString('en-PH',{timeZone:'Asia/Manila'})
async function upload(kind,file){
 const r=await fetch('/api/restore/'+kind,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:file})
 const result=await r.json()
 if(!r.ok)throw Error(result)
 return result
}
export function Restore({d}){
 const [mode,Mode]=useState(''),[list,List]=useState([]),[name,Name]=useState('')
 const [busy,Busy]=useState(false),[error,ErrorText]=useState(''),[preview,P]=useState(null)
 const [selection,Select]=useState(new Set<number>()),[convert,Convert]=useState(false),[confirmText,Confirm]=useState('')
 const [query,Q]=useState(''),[page,Page]=useState(0),[done,Done]=useState('')
 const pc=mode==='pricecharting',word=pc?'IMPORT':'RESTORE'
 async function run(fn){
  Busy(true);ErrorText('')
  try{await fn()}catch(e){ErrorText(e.message)}finally{Busy(false)}
 }
 function reset(){
  if(preview)api('restore/cancel',{id:preview.id}).catch(()=>{})
  P(null);Confirm('');Convert(false);Q('');Page(0);Select(new Set());ErrorText('')
 }
 function open(kind){
  reset();Mode(kind);Name('');List([])
  if(kind==='database')run(async()=>{
   const files=await api('backups')
   List(files);Name(files[0]?.name||'')
  })
 }
 function inspect(file=null){
  reset()
  run(async()=>{
   const result=file?await upload(mode,file):await api('restore/local',{name})
   if(result.version!==d.version)throw Error('Library changed. Reload and preview again.')
   if(result.rows)Select(new Set(result.rows.flatMap((r,i)=>r.duplicate?[]:[i])))
   P({...result,source:file?.name||name})
  })
 }
 const rows=preview?.rows||[]
 const matches=rows.map((row,i)=>({row,i})).filter(({row})=>[row.title,row.platform,row.region,row.format].join(' ').toLowerCase().includes(query.toLowerCase()))
 const ready=preview&&confirmText===word&&(!pc||selection.size>0)
 if(done)return <dialog className="panel restoreDone" ref={el=>{if(el&&!el.open)el.showModal()}} onCancel={()=>location.reload()}><h2>{pc?'Import complete':'Restore complete'}</h2>
  <p>Safety backup saved as {done}.</p><button className="green" onClick={()=>location.reload()}>Reload library</button></dialog>
 return <section className="panel restorePanel">
  <h2>Restore & import</h2>
  <p>Preview first. Shelfside creates a verified backup before it changes the library.</p>
  <div className="row">
   <button disabled={busy} className={mode==='database'?'green':''} onClick={()=>open('database')}><RotateCcw/>Restore Shelfside backup</button>
   <button disabled={busy} className={pc?'green':''} onClick={()=>open('pricecharting')}><Upload/>Restore from PriceCharting</button>
  </div>
  {mode&&!preview&&<>
   {pc?<p>Use the emailed collection ZIP or its extracted CSV. Add selected copies to this library. Existing records stay intact.</p>:<>
    <p>A full restore replaces items, purchases, settings, owner profile, photos and videos. Your password and API keys stay on this host.</p>
    {list.length>0&&<><label>Saved backup · Manila time<select disabled={busy} value={name} onChange={e=>Name(e.target.value)}>
     {list.map(f=><option key={f.name} value={f.name}>{stamp(f.name)} · {Math.ceil(f.size/1024).toLocaleString()} KB</option>)}
    </select></label>
    <div className="row"><button disabled={busy} onClick={()=>inspect()}>Preview backup</button>
    <a className="btn" download={name} href={'/api/backups/'+name}><Download/>Download backup</a></div></>}
   </>}
   <label className="btn">{pc?'Choose PriceCharting ZIP or CSV':'Upload Shelfside .db'}<input hidden type="file" disabled={busy} accept={pc?'.zip,.csv':'.db,.sqlite,.sqlite3'} onChange={e=>{
    const file=e.target.files[0];e.target.value='';if(file)inspect(file)
   }}/></label>
  </>}
  {preview&&<fieldset disabled={busy}>
   <legend>Preview · {preview.source}</legend>
   {pc?<>
    <p>{preview.sourceRows} rows · {rows.length} copies · {rows.filter(r=>r.duplicate).length} possible duplicates. Existing matches are unchecked initially. Each quantity becomes a separate record.</p>
    <p>Copies start as Kept and Untested. Source prices and costs stay in the PriceCharting record. No PHP purchases or sales will be added. Only explicit purchase dates are used.</p>
    {preview.fx?<label className="tick"><input type="checkbox" checked={convert} onChange={e=>Convert(e.target.checked)}/>I confirm these prices are USD. Convert market estimates at ₱{preview.fx.rate} per USD ({preview.fx.date}).</label>:<p>No cached exchange rate. Estimates will remain blank.</p>}
    <div className="row"><button onClick={()=>Select(new Set(rows.flatMap((r,i)=>r.duplicate?[]:[i])))}>Select unmatched</button>
    <button onClick={()=>Select(new Set())}>Clear selection</button></div>
    <label>Find a copy<input type="search" value={query} onChange={e=>{Q(e.target.value);Page(0)}}/></label>
    <div className="restoreRows">{matches.slice(page*30,page*30+30).map(({row:r,i})=>
     <label key={i}><input type="checkbox" checked={selection.has(i)} onChange={e=>{
      const next=new Set(selection);if(e.target.checked)next.add(i);else next.delete(i);Select(next)
     }}/><span>{r.title} {r.count>1&&<b>· {r.number}/{r.count}</b>}
      <small>{[r.platform,r.region,r.format,convert&&Number(r.price)>0?money(toPeso(Number(r.price),preview.fx.rate)):null].filter(Boolean).join(' · ')}</small>
      {Number(r.cost)>0&&<small>Source cost basis · {r.cost} pennies for this export row. Excluded from spending.</small>}
      {r.duplicate&&<strong>Possible duplicate</strong>}</span></label>)}
     {!matches.length&&<p>No matches</p>}</div>
    {matches.length>30&&<div className="row"><button disabled={!page} onClick={()=>Page(page-1)}>Previous</button>{page+1} / {Math.ceil(matches.length/30)}<button disabled={(page+1)*30>=matches.length} onClick={()=>Page(page+1)}>Next</button></div>}
    <p><b>{selection.size} of {rows.length} copies selected</b> across all pages.</p>
   </>:<>
    <p>{preview.items} records · {preview.lots} {preview.lots===1?'purchase':'purchases'} · {money(preview.total)} invested · {preview.images} images · {preview.videos} videos</p>
    <p>This replaces all {d.items.length} current records and {d.lots.length} {d.lots.length===1?'purchase':'purchases'}, including the library settings and media.</p>
   </>}
   <label>Type {word} to confirm<input autoComplete="off" value={confirmText} onChange={e=>Confirm(e.target.value)}/></label>
   <div className="row"><button className="green" disabled={!ready} onClick={()=>run(async()=>{
    const result=await api('restore/apply',{id:preview.id,version:preview.version,confirmation:confirmText,selection:[...selection],convert})
    Done(result.safety)
   })}>{pc?'Import selected copies':'Replace library'}</button>
   <button onClick={reset}>Cancel preview</button></div>
   <small>Preview expires in 15 minutes.</small>
  </fieldset>}
  {busy&&<p role="status">Working locally…</p>}
  {error&&<p role="alert">{error}</p>}
 </section>
}
