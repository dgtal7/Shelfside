import React,{useEffect,useState} from 'react'
import {ExternalLink,Video} from 'lucide-react'
import {game} from './covers.ts'
import {clipLimit,suggestions,videoLinks,youtubeLink} from './gameplay.ts'

export async function saveVideo(doc,{item,file}){
 const data=new FormData()
 data.append('doc',JSON.stringify(doc))
 data.append('item',item)
 data.append('video',file)
 const res=await fetch('/api/library',{method:'POST',body:data})
 const result=await res.json()
 if(!res.ok)throw Error(result)
 return result
}
export function Gameplay({x,set=null,file=null,choose=null}){
 const [preview,P]=useState(''),[error,E]=useState('')
 useEffect(()=>{
  if(!file){P('');return}
  const url=URL.createObjectURL(file)
  P(url)
  return ()=>URL.revokeObjectURL(url)
 },[file])
 const clip=preview||(x.videoId?'/api/clip/'+encodeURIComponent(x.videoId):'')
 const links=videoLinks(x.youtube).map(youtubeLink).filter(Boolean)
 const search=game(x)?suggestions(x):[]
 if(!set&&!clip&&!links.length&&!search.length)return null
 function upload(e){
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  if(!f.size||f.size>clipLimit){E('Choose a non-empty video up to 100 MB.');return}
  E('');choose(f)
 }
 return <section className="wide itemFacts gameplay">
  <h3>Gameplay & testing</h3>
  {clip&&<><video controls playsInline preload="metadata" src={clip} aria-label="Gameplay test video"
   onError={()=>E('Cannot play this format here. Try H.264 MP4.')} onLoadedMetadata={()=>E('')}/>
   {x.videoId&&!file&&<a href={clip} download="gameplay">Download test clip</a>}</>}
  {error&&<p role="alert">{error}</p>}
  {set&&<>
   <div className="row">
    <label className="btn"><Video/>{clip?'Replace video':'Add video'}<input type="file" hidden accept="video/mp4,video/webm,video/quicktime" onChange={upload}/></label>
    {clip&&<button onClick={()=>{choose(null);E('');set({...x,videoId:undefined})}}>Remove video</button>}
   </div>
   <small>One private test clip per copy · MP4, MOV or WebM up to 100 MB. Confirm & save to apply changes. Set the test result separately.</small>
   <label>YouTube gameplay links<textarea rows={2} placeholder="One video URL per line" value={x.youtube||''} onChange={e=>set({...x,youtube:e.target.value})}/></label>
  </>}
  {links.map((url,i)=><a key={i} target="_blank" rel="noopener noreferrer" href={url}>Watch saved video {i+1} <ExternalLink/></a>)}
  {!!search.length&&<>
   <h4>Suggested YouTube searches</h4>
   <div className="row">{search.map(({label,url})=><a key={label} target="_blank" rel="noopener noreferrer" href={url}>{label} <ExternalLink/></a>)}</div>
   <small>Opening a search shares the game title and platform with YouTube. Your test clip stays private.</small>
  </>}
 </section>
}
