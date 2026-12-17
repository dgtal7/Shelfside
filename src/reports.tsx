import React from 'react'
import Papa from 'papaparse'
import {held,net,sold,sum,cents,blank} from './books.ts'
import {money} from './forms.tsx'
export const recover=m=>m.total?(100*m.cash/m.total).toFixed(1)+'%':'—'
export {defect} from './testing.ts'
export const available=x=>['Listed','For sale'].includes(x.status)
import {Eye,EyeOff} from 'lucide-react'
export function Metrics({m,hidden=false,toggle=null}){
 const action=hidden?'Show financial figures':'Hide financial figures'
 return <div className="metrics">{[['On hand',m.stock.length],['Invested',money(m.total)],['Market estimate',money(m.value)],['Net proceeds',money(m.cash)],['Realized P&L',money(m.profit)],['Recovered',recover(m)],['To break even',money(Math.max(0,m.total-m.cash))],['Effective cost',money(m.total-m.cash)]].map(([a,b],i)=><div key={a}><small>{a}</small>{toggle&&i===1&&<button type="button" className="moneyEye" onClick={toggle} aria-label={action} title={action}>{hidden?<EyeOff/>:<Eye/>}</button>}<strong>{hidden&&i>0?'••••':b}</strong></div>)}</div>
}
export function Lots({m,edit}){
 return <>{m.lots.map(l=><section className="panel" key={l.id}><header><div><h2>{l.id}</h2><small>{l.date||'Date unknown'} · {l.items.length} copies · {l.mode}</small></div><button onClick={()=>edit(l.id)}>Edit lot</button></header><Metrics m={l}/>
 <details><summary>Copies & allocated costs</summary>{l.items.map(x=><div className="line" key={x.id}>{x.title}<small>{x.status} · {money(m.basis.get(x.id))}</small></div>)}</details></section>)}</>
}
export function Reports({m,d}){
 const months=[...new Set([...d.lots.map(l=>l.date),...d.items.filter(sold).map(i=>i.soldDate)].filter(Boolean).map(s=>s.slice(0,7)))].sort()
 const series=months.map(s=>[s,sum(m.lots.filter(l=>l.date?.startsWith(s)),l=>l.total),sum(d.items.filter(i=>i.soldDate?.startsWith(s)),net)])
 const platforms=Array.from(new Set(m.stock.map(i=>i.platform||'Other'))).map(p=>{
  const xs=m.valued.filter(i=>(i.platform||'Other')===p)
  return [p,xs.length?sum(xs,x=>cents(x.value)):null]
 })
 function chart(data){
  const max=Math.max(1,...data.flatMap(x=>x.slice(1).map(Math.abs)))
  return data.map(([name,...values])=><div className="bar" key={name}>{name}{values.map((n,i)=><div className="row" key={i}><div className="track"><div style={{width:Math.abs(n)/max*100+'%',background:i?'#72bc96':'#8586dc'}}/></div>{money(n)}</div>)}</div>)
 }
 return <><Metrics m={m}/><p>Market estimates cover {m.valued.length} of {m.stock.length} held copies. A dash means unavailable. Profit stays unknown on partial sales without allocated costs.</p>
 <div className="two"><section className="panel"><h2>Monthly activity</h2><p>🟣 Purchases · 🟢 Net proceeds</p>{chart(series)}<small>Undated transactions excluded · {m.lots.filter(x=>!x.date).length} purchases and {d.items.filter(x=>sold(x)&&!x.soldDate).length} sales</small></section>
 <section className="panel"><h2>Value by platform</h2>{chart(platforms)}</section></div>
 <h2>Lot profitability</h2><div className="scroll"><table><thead><tr>{['Purchase','Landed cost','Recovered','Net proceeds','Realized P&L','Remaining cost'].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{m.lots.map(l=><tr key={l.id}><td>{l.id}</td><td>{money(l.total)}</td><td>{recover(l)}</td><td>{money(l.cash)}</td><td>{money(l.profit)}</td><td>{money(l.total-l.cash)}</td></tr>)}</tbody></table></div></>
}
export function Transfer({d,save}){
 const data=['lots','items'].flatMap(kind=>d[kind].map(({photos,videoId,history,...rest})=>({kind,...rest,history:JSON.stringify(history||[])})))
 function download(csv){
  const text=csv?Papa.unparse(data,{columns:[...new Set(data.flatMap(Object.keys))],escapeFormulae:true}):JSON.stringify(data,null,2)
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download='discfolio.'+(csv?'csv':'json');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 async function upload(e){
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   const raw=await file.text()
   const parsed=file.name.endsWith('.json')?{data:JSON.parse(raw),errors:[]}:Papa.parse(raw,{header:true,skipEmptyLines:true})
   if(parsed.errors.length)throw Error('Check CSV column count')
   const copy=structuredClone(d)
   for(const {kind,history,photos,...record} of parsed.data){
    if(!['lots','items'].includes(kind)||Object.values(record).some(v=>typeof v!=='string'))throw Error('Use exported format with text fields')
    const log=JSON.parse(history||'[]')
    if(!Array.isArray(log)||log.some(h=>typeof h!=='string'))throw Error('Invalid history')
    copy[kind].push({...record,history:log})
   }
   if(confirm('Append '+parsed.data.length+' records in PHP? Duplicate IDs will cancel the import.'))await save(copy)
  }catch(err){alert(err.message)}
 }
 return <section className="panel"><h2>Transfer records</h2><p>Append unique IDs only. Use exported columns and PHP. Photos and settings are included only in database backups.</p><div className="row"><button onClick={()=>download(true)}>Export CSV</button><button onClick={()=>download(false)}>Export JSON</button><label className="btn">Import file<input hidden type="file" accept=".csv,.json" onChange={upload}/></label></div></section>
}
