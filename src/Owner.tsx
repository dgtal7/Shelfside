import React,{useState} from 'react'
import {PipSprite} from './Pip.tsx'
import {localImage} from './Appearance.tsx'

export function Owner({d,save,design,back}){
 const [profile,set]=useState(d.owner||{})
 const [busy,pending]=useState(false)
 const edit=(key,value)=>set(prev=>({...prev,[key]:value}))
 const picture=/^data:image\/png;base64,/.test(profile.avatar||'')?profile.avatar:null
 return <section className="panel ownerPage">
  <header><h2>Collector profile</h2><button onClick={back}>Back to Admin</button></header>
  <p>Visible to anyone signed in to this library. Included in private backups. Your sign-in and library name stay the same.</p>
  <form onSubmit={async e=>{
   e.preventDefault()
   pending(true)
   try{await save({...d,owner:profile})}finally{pending(false)}
  }}>
   <div className="row">
    {picture?<img className="portrait" src={picture} alt="Owner portrait"/>:<PipSprite world={design.world}/>}
    <label className="btn">Upload portrait<input type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={async e=>{
     pending(true)
     try{await localImage(e,200,url=>edit('avatar',url))}finally{pending(false)}
    }}/></label>
    {picture&&<button type="button" onClick={()=>edit('avatar','')}>Remove portrait</button>}
   </div>
   <div className="form">{Object.entries({name:'Display name',handle:'Gamer tag',location:'City or region',since:'Collecting since',interests:'Collecting interests',favorite:'Favorite item'}).map(([key,title])=>
   <label key={key}>{title}<input value={profile[key]||''} maxLength={120} onChange={e=>edit(key,e.target.value)}/></label>)}</div>
   <label>About me<textarea rows={4} maxLength={1000} value={profile.bio||''} onChange={e=>edit('bio',e.target.value)}/></label>
   <div className="row"><button className="green" disabled={busy}>Save owner info</button>
   <button type="button" disabled={busy} onClick={()=>set(d.owner||{})}>Undo edits</button></div>
  </form>
 </section>
}
