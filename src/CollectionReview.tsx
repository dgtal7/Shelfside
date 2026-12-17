import React,{useState} from 'react'
import {PipSprite} from './Pip.tsx'
import {api} from './forms.tsx'
import {collectionFacts,offlineReview} from './review.ts'

export function CollectionReview({d,ready,world='',hidden=false}){
 const [response,set]=useState(null),[busy,B]=useState(false),[error,E]=useState('')
 const [hide,H]=useState(()=>{try{return localStorage.getItem('hideRoast')==='yes'}catch{return false}})
 const local=collectionFacts(d)
 const generated=!hidden&&response?.version===d.version
 const text=generated?response:offlineReview(local)
 async function analyze(){
  if(!confirm('Ask LM Studio on the Shelfside host to review counts, platform, category and region labels, and financial totals? No game titles, images or notes are included. Use only a local model.'))return
  B(true);E('')
  try{set(await api('review',{version:d.version,approve:true}))}catch(e){E(e.message)}finally{B(false)}
 }
 return <section className="pipReview" aria-label="Collection review">
  <PipSprite world={world}/><div style={hide?{gridColumn:'2/-1'}:{}}><h2>Pip’s collection review</h2><p>{text.summary}</p></div>
  {!hide&&<div className="roast"><h2>Collection roast</h2><p>{text.roast}</p></div>}
  <div className="reviewActions"><small>{generated?'Local AI · check details':ready?'Rule-based preview':'Rule-based preview · AI offline'}</small>
   {!hidden&&ready&&!!local.held&&<button disabled={busy} onClick={analyze}>{busy?'Reviewing…':generated?'Refresh AI review':'Ask local AI'}</button>}
   <button onClick={()=>{H(!hide);try{localStorage.setItem('hideRoast',hide?'no':'yes')}catch{}}}>{hide?'Show roast':'Hide roast'}</button>
   {generated&&<button onClick={()=>set(null)}>Show preview</button>}
   {error&&<small role="alert">{error}</small>}
  </div>
 </section>
}
