import React,{useEffect,useState} from 'react'
import {Pause,Play} from 'lucide-react'
import {Pixel} from './pixels.tsx'

import {PipSprite} from './Pip.tsx'
import {findWorld,Landscape} from './Worlds.tsx'
export function Welcome({design,brand,message,onLogin}){
 const [paused,setPaused]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [pending,setPending]=useState(false)
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  function update(){setPaused(media.matches)}
  media.addEventListener?.('change',update)
  return ()=>media.removeEventListener?.('change',update)
 },[])
 return <main className="login welcome">
  <section className="entryCard">
   <form onSubmit={async e=>{
    e.preventDefault()
    if(pending)return
    setPending(true)
    try{await onLogin(e.currentTarget.elements.namedItem('password').value.trim())}finally{setPending(false)}
   }}>
    <div className="entryBrand"><img src={brand.icon} alt=""/><h1>{brand.name}</h1></div>
    <p>Sign in to your private collection</p>
    <label>Owner password<input name="password" type="password" required autoComplete="current-password"/></label>
    <button type="submit" className="green" disabled={pending}>{pending?'Signing in…':'Sign in'} <Pixel name="Arrow"/></button>
    {message&&<p role="alert">{message}</p>}
   </form>
   <div className="entryArt">
    {findWorld(design.scene)?<><Landscape id={design.scene} center paused={paused||design.motion===false}/><div className="worldPip" data-moving={!paused&&design.motion!==false}><PipSprite world={design.scene}/></div></>:<img width="192" height="192" src={paused?'/pip-still.gif':'/pip-night.gif'} alt="Pip waving beside a cartridge and a rainbow disc over a sunset pixel skyline"/>}
    {(!findWorld(design.scene)||design.motion!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches)&&<button type="button" aria-label={paused?'Play animation':'Pause animation'} onClick={()=>setPaused(!paused)}>{paused?<Play/>:<Pause/>}</button>}
   </div>
  </section>
 </main>
}
