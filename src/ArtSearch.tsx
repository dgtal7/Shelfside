import React,{useState,useEffect} from 'react'
import {api,shrink} from './forms.tsx'
import {titleKey} from './covers.ts'
import {Download,Search} from 'lucide-react'
const artworkLabel=kind=>kind==='Disc'?'Game/Cart/Disk Label':kind
const aliases={ps1:'Sony Playstation',psx:'Sony Playstation',ps2:'Sony Playstation 2',ps3:'Sony Playstation 3',ps4:'Sony Playstation 4',ps5:'Sony Playstation 5',psvita:'Sony Playstation Vita',pc:'Windows',steam:'Windows',epicgames:'Windows',switch:'Nintendo Switch',switch2:'Nintendo Switch 2',nes:'Nintendo Entertainment System',snes:'Super Nintendo Entertainment System',saturn:'Sega Saturn',xbox:'Microsoft Xbox',xbox360:'Microsoft Xbox 360',xboxone:'Microsoft Xbox One',xboxseriesx:'Microsoft Xbox Series X/S',xboxseriess:'Microsoft Xbox Series X/S'}
export function ArtSearch({choose,game=null}){
 const [info,C]=useState({platforms:[],count:0}),[title,T]=useState(game?.title||''),[platform,P]=useState(''),[kind,K]=useState('Box - Front'),[region,G]=useState(''),[results,R]=useState(null),[busy,B]=useState(false),[error,E]=useState('')
 useEffect(()=>{api('art').then(data=>{
  C(data)
  const name=titleKey(game?.platform||game?.storefront||'')
  const regional={famicom:'Nintendo Entertainment System',superfamicom:'Super Nintendo Entertainment System',segamegadrive:'Sega Genesis',segamegacd:'Sega CD',pcengine:'NEC TurboGrafx-16',nintendoswitchlite:'Nintendo Switch',nintendoswitcholed:'Nintendo Switch',steamdeck:'Windows',steamdeckoled:'Windows'}
  P(data.platforms.find(p=>titleKey(p)===name||p===(aliases[name]||regional[name]))||'')
 }).catch(e=>E(e.message))},[])
 async function search(){
  B(true);E('');R(null)
  try{R(await api('art/search',{title,platform,kind,region}))}catch(e){E(e.message)}finally{B(false)}
 }
 async function download(row){
  if(!confirm('Download '+row.title+' · '+row.platform+' · '+row.region+' from LaunchBox? Their server receives your IP and the artwork filename, which can identify this game. No inventory records or photos are sent.'))return
  B(true);E('')
  try{
   const {mime,data}=await api('art/download',{file:row.file,approve:row.file})
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   choose(row,await shrink(new Blob([bytes],{type:mime})))
  }catch(e){E(e.message)}finally{B(false)}
 }
 return <div className="artSearch">
 <p>{info.count.toLocaleString()} games across {info.platforms.length} platforms · LaunchBox Games Database. Search runs locally. Each image download requires approval.</p>
 <div className="form">
 <label>Catalog title<input value={title} onChange={e=>T(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')search()}} placeholder="Full or partial title"/></label>
 <label>Catalog platform<select value={platform} onChange={e=>P(e.target.value)}><option value="">All platforms</option>{info.platforms.map(p=><option key={p}>{p}</option>)}</select></label>
 <label>Artwork type<select value={kind} onChange={e=>K(e.target.value)}>{['Box - Front','Disc','Cart - Front'].map(k=><option key={k} value={k}>{artworkLabel(k)}</option>)}</select></label>
 <label>Catalog region<select value={region} onChange={e=>G(e.target.value)}><option value="">All regions</option>{['Japan','North America','Europe','World','Australia','Asia','Korea','China','Brazil'].map(p=><option key={p}>{p}</option>)}</select></label></div>
 <button disabled={busy||(!title.trim()&&!platform)} onClick={search}><Search/>{busy?'Working…':'Search catalog'}</button>
 {error&&<p role="alert">{error}</p>}{results&&<p>{results.length===60?'First 60 matches. Refine the title or platform to narrow results.':results.length+' matches'}</p>}
 <div className="artResults">{results?.map(r=><div className="line" key={r.file}><div><b>{r.title}</b><br/><small>{r.platform} · {r.region} · {artworkLabel(r.kind)}</small></div><button disabled={busy} onClick={()=>download(r)}><Download/>Preview</button></div>)}</div></div>
}
