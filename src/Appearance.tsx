import React,{useLayoutEffect,useState} from 'react'
import {Pixel,shapes,Backdrop} from './pixels.tsx'
import {Moon,Sun,Upload} from 'lucide-react'

import {worlds,findWorld,Landscape} from './Worlds.tsx'
const defaults={Overview:'Home',Inventory:'Library',Hardware:'Pad',Other:'Box',Wishlist:'Heart','Market Finds':'Shop',Lots:'Box',Gallery:'Photo',Reports:'Chart',Admin:'Gear'}
const colors={Arcade:['#58f3db','#ffd56d'],Forest:['#abfc84','#ffdb79'],Ocean:['#74dbff','#9eafff'],Plum:['#f8a8ff','#c5b0ff'],Ember:['#ff9670','#ffe88b'],Slate:['#c4d2ee','#acfff4']}
export const arcade={world:'',motion:true,skin:'8-bit',art:'Disc',scene:'Sunset',lines:true,icons:'Pixel',overrides:{},graphic:'',palette:'Arcade',primary:colors.Arcade[0],secondary:colors.Arcade[1],dark:true,pixelText:true}
const modern={...arcade,skin:'Classic',scene:'Plain',art:'Classic',lines:false,icons:'Outline',palette:'Forest',dark:false,pixelText:false}
const storage='shelfside.appearance.v1'
export function preset(id){
 const w=findWorld(id)
 return w?{...arcade,world:id,scene:id,art:'Hidden',palette:id,primary:w.primary,secondary:w.secondary}:arcade
}
function personal(){
 try{return JSON.parse(localStorage.getItem(storage)||'null')}catch{return null}
}
export function useAppearance(saved){
 const [local,Set]=useState(personal)
 const design=local||saved||arcade
 const change=patch=>{
  const next={...design,...patch}
  try{localStorage.setItem(storage,JSON.stringify(next))}catch{alert('Browser storage is full. Try a smaller image.');return}
  Set(next)
 }
 useLayoutEffect(()=>{
  const root=document.documentElement
  root.dataset.world=design.world||''
  root.dataset.skin=design.skin
  root.dataset.theme=design.dark?'dark':'light'
  root.dataset.palette=design.palette
  root.dataset.pixelText=String(design.pixelText)
  for(const [key,value] of [['neon',design.primary],['gold',design.secondary]]){
   const hex=/^#[0-9a-f]{6}$/i.test(value)?value:arcade.primary
   root.style.setProperty('--'+key,hex)
   const [r,g,b]=[1,3,5].map(i=>parseInt(hex.substring(i,i+2),16))
   root.style.setProperty('--'+key+'Ink',r*.299+g*.587+b*.114>148?'#121329':'#ffffff')
  }
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',design.skin==='8-bit'?'#121029':'#143b35')
 },[design])
 return {design,change}
}
export function MenuIcon({design,name,Icon}){
 const choice=design.overrides[name]
 if(choice?.startsWith('data:image/'))return <img className="navImage" alt="" src={choice}/>
 if(choice==='Outline'||(!choice&&design.icons==='Outline'))return <Icon/>
 return <Pixel name={choice||(name==='Overview'&&findWorld(design.world)?.symbol)||defaults[name]}/>
}
export async function localImage(event,size,callback){
 const file=event.target.files[0];event.target.value=''
 if(!file)return
 try{
  const img=await createImageBitmap(file)
  const canvas=document.createElement('canvas'),scale=Math.min(1,size/Math.max(img.width,img.height))
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale))
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
  img.close()
  callback(canvas.toDataURL('image/png'))
 }catch{alert('Choose a PNG, WebP or JPEG image.')}
}
export function Appearance({design,change,nav,d,save}){
 const {skin,icons,scene,art,graphic,dark,overrides,palette}=design
 const override=(name,value)=>change({overrides:{...overrides,[name]:value}})
 const choose=(value,items,action)=><div className="row">{items.map(k=><button key={k} aria-pressed={value===k} className={value===k?'green':''} onClick={()=>action(k)}>{k==='Classic'&&items.includes('Disc')?'Silver CD':k==='Pad'?'Controller':k==='Tape'?'Cartridge':k}</button>)}</div>
 return <section className="panel appearance">
 <h2>Appearance</h2>
 <p>Changes preview immediately and stay on this browser. Save as library defaults to use the look on devices without a personal theme.</p>
 <div className="hero themePreview"><Backdrop design={design}/><div className="heroText"><small>LIVE PREVIEW</small><h1>{d.name||'Shelfside'}</h1></div></div>
 <h3>Interface</h3>
 {choose(design.world?'':skin,['8-bit','Classic'],s=>change({...s==='Classic'?modern:arcade,graphic,overrides}))}
 <h3>16-bit worlds</h3>
 <div className="worldPicker">{worlds.map(w=><button key={w.world} aria-label={w.title} aria-pressed={design.world===w.world} onClick={()=>change({...preset(w.world),dark,graphic,overrides,motion:design.motion!==false})}>
 <span><Landscape id={w.world} center paused/></span><b><Pixel name={w.symbol}/>{w.title}</b></button>)}</div>
 <h3>Display mode</h3>
 <div className="row"><button className={!dark?'green':''} onClick={()=>change({dark:false})}><Sun/>Light</button><button className={dark?'green':''} onClick={()=>change({dark:true})}><Moon/>Dark</button></div>
 <h3>Palette</h3>
 {choose(palette,Object.keys(colors).filter(k=>k!=='Arcade'||skin==='8-bit'),k=>change({palette:k,primary:colors[k][0],secondary:colors[k][1]}))}
 {skin==='8-bit'&&<div className="row">{['primary','secondary'].map((k,i)=><label className="tick" key={k}><input type="color" value={design[k]} onChange={e=>change({[k]:e.target.value,palette:'Custom'})}/>{i?'Highlight':'Accent'}</label>)}</div>}
 <h3>Dashboard graphic</h3>
 {choose(art,['Disc','Pad','Tape','Heart','Star','Classic','Hidden',...(graphic?['Upload']:[])],v=>change({art:v}))}
 <div className="row"><label className="btn"><Upload/>Upload graphic<input type="file" hidden accept="image/png,image/webp,image/jpeg" onChange={e=>localImage(e,512,data=>change({art:'Upload',graphic:data}))}/></label>{graphic&&<button onClick={()=>change({graphic:'',art:'Disc'})}>Remove graphic</button>}</div>
 <h3>Backdrop</h3>
 {choose(scene,['Sunset','Grid','Plain',...worlds.map(w=>w.world)],scene=>change({scene}))}
 <div className="row"><label className="tick"><input type="checkbox" checked={design.motion!==false} onChange={e=>change({motion:e.target.checked})}/>Animate landscapes</label><label className="tick"><input type="checkbox" checked={design.lines} onChange={e=>change({lines:e.target.checked})}/>Scanlines</label><label className="tick"><input type="checkbox" checked={design.pixelText} onChange={e=>change({pixelText:e.target.checked})}/>Pixel headings</label></div>
 <h3>Navigation icons</h3>
 {choose(icons,['Pixel','Outline'],icons=>change({icons}))}
 <details><summary>Customize individual icons</summary>
 {nav.map(([name,Icon])=>{
  const uploaded=overrides[name]?.startsWith('data:image/')
  return <div key={name} className="iconRow"><MenuIcon {...{design,name,Icon}}/><b>{name}</b>
  <select aria-label={name+' icon'} value={uploaded?'Upload':overrides[name]||''} onChange={e=>override(name,e.target.value)}><option value="">Default</option>{uploaded&&<option>Upload</option>}{['Outline',...shapes].map(k=><option key={k}>{k}</option>)}</select>
  <label className="btn" title={'Upload '+name+' icon'}><Upload/><input type="file" hidden aria-label={'Upload '+name+' icon'} accept="image/png,image/webp,image/jpeg" onChange={e=>localImage(e,80,data=>override(name,data))}/></label></div>
 })}</details>
 <div className="row"><button className="green" onClick={()=>save({...d,appearance:design})}>Save as library defaults</button>
 <button onClick={()=>{localStorage.removeItem(storage);location.reload()}}>Use library defaults</button>
 <button onClick={()=>{if(confirm('Reset this browser’s colors, graphics and icons?'))change(arcade)}}>Reset to 8-bit</button></div>
 </section>
}
