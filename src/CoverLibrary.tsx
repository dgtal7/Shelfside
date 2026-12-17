import {ArtSearch} from './ArtSearch.tsx'
import React,{useState} from 'react'
import {Search,Upload} from 'lucide-react'
import {game,identity,key,defaultCover,titleKey} from './covers.ts'
import {shrink} from './forms.tsx'

export function CoverLibrary({d,save,pack,index}){
 const [query,Q]=useState(''),[limit,L]=useState(12),[only,Only]=useState(false)
 const [target,T]=useState(''),[image,I]=useState(''),[busy,B]=useState(false)
 const [selected,Select]=useState(null)
 const gallery=d.gallery||[]
 const mine=gallery.filter(p=>p.side==='Cover')
 const games=Array.from(new Map(d.items.filter(game).map(x=>[key(x),x])).values())
 const item=games.find(x=>x.id===target)
 const filtered=[...mine,...(only?[]:pack)].filter(p=>titleKey([p.title,p.platform,p.region,p.edition].join(' ')).includes(titleKey(query)))
 const used=d.items.filter(x=>defaultCover(x,index)).length
 async function upload(e){
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  B(true)
  try{I(await shrink(file))}catch{alert('Choose a valid image.')}finally{B(false)}
 }
 function update(x,add){
  const next=gallery.filter(p=>p.side!=='Cover'||key(p)!==key(x))
  if(add)next.push({...identity(x),side:'Cover',data:image})
  save({...d,gallery:next})
 }
 return <section className="panel library">
 <h2>Cover library</h2>
 <p>{pack.length.toLocaleString()} Saturn covers from Libretro · {mine.length} custom · {used} records using reference art</p>
 <details><summary>Browse retro & current games</summary>
 <ArtSearch choose={(row,data)=>{Select({row,data});T('')}}/>
 {selected&&<div><img className="previewArt" alt="Catalog preview" src={'data:image/jpeg;base64,'+selected.data}/>
 <p>{selected.row.title} · {selected.row.platform} · {selected.row.region} · {selected.row.kind}</p>
 <label>Use this artwork for<select value={target} onChange={e=>T(e.target.value)}><option value="">Catalog title and edition</option>{games.map(x=><option key={x.id} value={x.id}>{[x.title,x.platform,x.region].filter(Boolean).join(' · ')}</option>)}</select></label>
 <button className="green" onClick={()=>{
 const x=item||selected.row
 if(mine.some(p=>key(p)===key(x))&&!confirm('Replace the shared cover for '+x.title+'?'))return
 save({...d,gallery:[...gallery.filter(p=>p.side!=='Cover'||key(p)!==key(x)),{...identity(x),side:'Cover',data:selected.data,source:selected.row.file}]})
 }}>Save reference cover</button></div>}</details>
 <details><summary>Add a shared cover</summary>
 <p>Choose a game or CD and upload artwork once. Copies with matching title, platform, region and category will use it when they have no photos. A custom cover replaces the default artwork for that edition.</p>
 <label>Game or CD<select value={target} onChange={e=>T(e.target.value)}>
 <option value="">Choose a title</option>{games.map(x=><option key={x.id} value={x.id}>{[x.title,x.platform,x.region,x.category].filter(Boolean).join(' · ')}</option>)}
 </select></label>
 {image&&<img className="previewArt" alt="New cover preview" src={'data:image/jpeg;base64,'+image}/>}
 <div className="row"><label className="btn"><Upload/>Choose artwork<input type="file" accept="image/*" hidden onChange={upload}/></label>
 <button className="green" disabled={!item||!image||busy} onClick={()=>update(item,true)}>Save shared cover</button></div></details>
 <div className="row"><div className="search"><Search/><input placeholder="Search cover library" value={query} onChange={e=>{Q(e.target.value);L(12)}}/></div>
 <label className="tick"><input type="checkbox" checked={only} onChange={e=>{Only(e.target.checked);L(12)}}/>Custom only</label></div>
 <div className="artGrid">{filtered.slice(0,limit).map(p=>{
 const custom=p.side==='Cover'
 const url=custom?'/api/photo/'+p.id:'/api/cover/'+p.id
 return <div key={p.id}><a href={url} target="_blank" rel="noreferrer"><img loading="lazy" src={url} alt={p.title}/></a>
 <b>{p.title}</b><small>{[p.platform,p.region,p.edition,custom?'Custom':''].filter(Boolean).join(' · ')}</small>
 {custom&&<button onClick={()=>{if(confirm('Remove this shared cover? Personal photos will stay unchanged.'))update(p,false)}}>Remove</button>}</div>
 })}</div>
 {!filtered.length&&<p>No matching covers. Add shared artwork above.</p>}
 {limit<filtered.length&&<button onClick={()=>L(limit+24)}>Show more · {filtered.length-limit} remaining</button>}
 </section>
}
