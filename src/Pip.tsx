import {createPortal} from 'react-dom'
import React,{useRef} from 'react'
import {X,Mic,ScanEye,Film,ClipboardCheck} from 'lucide-react'

export function PipSprite({world=''}){
 const shell=world==='Turbo'?'#358aff':world==='Keep'?'#afa2e4':world==='Orchard'?'#ff684f':'#67f6de'
 return <svg className="pipSprite" aria-hidden="true" viewBox="0 0 32 32" shapeRendering="crispEdges">
  <path fill="#100e2a" d="M14 0h5v5h-1v2h8v2h2v4h3v10h-4v2h-3v4h2v3h-9v-4h-2v4H6v-3h2v-4H5v-2H1V13h3V9h2V7h9V5h-1z"/>
  <path fill="#ffc556" d="M15 1h3v3h-3zM16 4h1v4h-1zM2 15h3v7H2zM27 15h3v7h-3zM8 29h6v2H8zM18 29h6v2h-6z"/>
  <path fill="#2188ad" d="M6 10h20v2h1v11h-2v2H7v-2H5V12h1zM10 25h12v3H10z"/>
  <path fill={shell} d="M7 8h18v2h2v11h-2v2H7v-2H5V10h2z"/>
  <path fill="#ecfff2" d="M8 8h15v1H8zM6 10h2v2H6z"/>
  <path fill="#211945" d="M9 11h14v1h1v8H8v-8h1z"/>
  <path fill="#a2ffe6" d="M11 13h2v4h-2zM19 13h2v4h-2zM14 17h1v1h2v-1h1v2h-4z"/>
  <path fill="#ff83ac" d="M9 17h2v1H9zM21 17h2v1h-2z"/>
  <path fill="#ffc556" d="M14 24h4v2h-4z"/><path fill="#fff6c4" d="M15 1h2v1h-2zM2 15h2v3H2z"/>
  {world==='Turbo'&&<g>
   <path fill="#121331" d="M1 9h5V6h20v3h5v4H1zM5 24h20v3H5z"/>
   <path fill="#ffbb22" d="M2 10h28v2H2zM7 7h8v4H7zM17 7h8v4h-8zM5 24h21v2H5zM1 26h5v2H1z"/>
   <path fill="#b8fbff" d="M8 8h5v2H8zM18 8h5v2h-5z"/>
  </g>}
  {world==='Orchard'&&<g>
   <path fill="#39183d" d="M3 7h3V4h4V2h12v2h4v3h3v4H3z"/>
   <path fill="#ff3949" d="M7 6h3V4h12v2h3v3H7z"/>
   <path fill="#ffe576" d="M4 8h24v2H4zM9 5h3v2H9z"/>
   <path fill="#237843" d="M14 5V0h2v3h2V1h6v2h-3v2z"/>
   <path fill="#8dfa44" d="M18 2h4v1h-4z"/>
  </g>}
  {world==='Keep'&&<g>
   <path fill="#211332" d="M0 18l10 6h12l10-6-3 8 3 6H0l3-6z"/>
   <path fill="#be1544" d="M1 20l12 5h6l12-5-5 6 3 5H3l3-5z"/>
   <path fill="#620d3d" d="M11 26h10v6H11z"/>
   <path fill="#ffce66" d="M14 25h4v3h-4zM4 3h3v2h3v2h4V4h4v3h4V5h3V3h3v7H4z"/>
   <path fill="#ec1647" d="M15 6h2v3h-2z"/>
  </g>}
 </svg>
}

const steps=[
 [Mic,'Talk or type','Describe a purchase, ask about your collection, or correct a draft by voice.'],
 [ScanEye,'Check photos','Look for visible wear and identify what’s in the box, such as a manual, disc or spine card. Unseen parts stay unverified.'],
 [Film,'Review a short video','Compare selected frames from different angles and flag anything that needs a closer photo.'],
 [ClipboardCheck,'Review before saving','Check for duplicates, correct each copy and confirm the lot total once. A photo can’t prove a game works.']
] as const

export function Pip({world=''}){
 const modal=useRef<HTMLDialogElement>(null)
 return <>
  <button type="button" className="meetPip" onClick={()=>modal.current?.showModal()}><PipSprite world={world}/>Meet Pip</button>
  {createPortal(<dialog ref={modal} className="pipSheet" aria-labelledby="pip-title" onClick={e=>{if(e.target===modal.current)modal.current.close()}}>
   <div className="pipBody">
    <button type="button" className="closePip" aria-label="Close Pip" onClick={()=>modal.current?.close()}><X/></button>
    <div className="pipIntro"><PipSprite world={world}/><div><span>PREVIEW ONLY</span><h2 id="pip-title">Meet Pip</h2><div>Your 8-bit collection helper</div></div></div>
    <div className="pipExample"><small>Something you’ll be able to say</small><p>“I bought seven Japanese Saturn games for ₱1,000 total. I’m keeping three and selling four.”</p></div>
    <h3>Planned features</h3>
    {steps.map(([Icon,title,text])=><div className="pipStep" key={title}><Icon/><div><strong>{title}</strong><p>{text}</p></div></div>)}
    <div className="pipNote">Pip is offline. This preview has no model, microphone, camera or collection access.</div>
   </div>
  </dialog>,document.body)}
 </>
}
