import React from 'react'

// Grid coordinates keep the art sharp at a range of display sizes.
import {findWorld,Landscape} from './Worlds.tsx'
const drawings={
 Console:'M3 2h10v1h1v2h1v2h1v7H0V7h1V5h1V3h1zM4 4v3h8V4zM2 10v2h4v-2zM10 10v2h4v-2z',
 Bolt:'M8 0h6l-5 6h5L3 16l3-7H2z',
 Apple:'M7 2h2v3H7zM10 1h4v2h-4zM3 5h4v1h2V5h4v1h2v6h-1v2h-2v1H9v-1H7v1H4v-1H2v-2H1V7h2zM4 7v3h2V7z',
 Castle:'M1 3h2v2h1V3h2v5h4V3h2v2h1V3h2v12h-5v-4H6v4H1zM7 1h2v5H7z',
 Home:'M7 1h2v1h1v1h1v1h1v1h1v1h1v1h1v2h-2v6H9v-5H7v5H3V9H1V7h1V6h1V5h1V4h1V3h1V2h1z',
 Library:'M1 3h3v11H1zM5 1h4v13H5zM10 4h3v3h1v3h1v4h-3v-3h-1V8h-1zM6 3v1h2V3zM6 10v2h2v-2zM2 5v1h1V5z',
 Heart:'M2 2h4v1h1v1h2V3h1V2h4v1h1v1h1v5h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1H6v-1H5v-1H4v-1H3v-1H2v-1H1V9H0V4h1V3h1zM3 4v1H2v2h2V5h1V4z',
 Shop:'M2 1h12v2h1v2h1v3h-1v1h-1v6H2V9H1V8H0V5h1V3h1zM4 4v3h2V4zM10 4v3h2V4zM4 9v4h5V9zM10 9v5h2V9z',
 Box:'M3 2h10v1h1v2h1v9H1V5h1V3h1zM4 4v1H3v1h4V4zM9 4v2h4V5h-1V4zM3 8v4h10V8h-3v2H6V8z',
 Photo:'M1 2h14v12H1zM3 4v7h1V9h1V8h2v1h1v1h1V8h1V7h2v1h1V4zM4 5h2v2H4z',
 Chart:'M1 1h2v12h12v2H1zM5 8h2v4H5zM9 5h2v7H9zM13 2h2v10h-2z',
 Gear:'M6 0h4v2h2V1h2v2h1v2h-1v1h2v4h-2v1h1v2h-1v2h-2v-1h-2v2H6v-2H4v1H2v-2H1v-2h1v-1H0V6h2V5H1V3h1V1h2v1h2zM6 5v1H5v4h1v1h4v-1h1V6h-1V5z',
 Pad:'M2 4h4V3h4v1h4v1h1v3h1v6h-3v-1h-1v-1H4v1H3v1H0V8h1V5h1zM4 6v1H2v2h2v1h1V9h2V7H5V6zM11 6v2h2V6zM9 8v2h2V8z',
 Star:'M7 0h2v2h1v3h5v2h-1v1h-1v1h-1v3h1v3h-2v-1H9v-1H7v1H5v1H3v-3h1V9H3V8H2V7H1V5h5V2h1z',
 Tape:'M2 1h12v14H2zM4 3v5h8V3zM5 11v2h6v-2z',
 Disc:'M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2zM6 6v4h4V6zM4 4v1H3v2h1V5h1V4z',
 Search:'M4 1h5v1h2v2h1v5h-1v1h1v1h1v1h1v1h1v2h-3v-1h-1v-1h-1v-1H9v-1H4v-1H2V9H1V4h1V2h2zM4 3v1H3v4h1v1h5V8h1V4H9V3z',
 Camera:'M5 2h6v2h4v10H1V4h4zM6 6v1H5v4h1v1h4v-1h1V7h-1V6zM7 8h2v2H7z',
 Moon:'M6 1h3v1H7v5h1v1h1v1h5V7h1v4h-1v1h-1v1h-2v1H5v-1H3v-2H2v-1H1V5h1V4h1V3h1V2h2z',
 Sun:'M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2zM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z',
 Exit:'M1 1h7v2H3v10h5v2H1zM10 3h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v1h-1V9H5V7h5z',
 Arrow:'M9 2h1v1h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v1h-1v1H9v-4H1V7h8z'
}
export const shapes=Object.keys(drawings)
export function Pixel({name}){
 return <svg viewBox="0 0 16 16" className="pixelIcon" aria-hidden="true" shapeRendering="crispEdges"><path fill="currentColor" fillRule="evenodd" d={drawings[name]||drawings.Star}/></svg>
}

function plus(x,y,r=1){
 return <path key={x+','+y} fill="#fff7cd" d={`M${x} ${y-r}h1v${r}h${r}v1h-${r}v${r}h-1v-${r}h-${r}v-1h${r}z`}/>
}
function range(seed,base,height){
 let d='M0 64'
 for(let x=0;x<=360;x+=2){
  const wave=Math.sin(x*.061+seed)+.48*Math.sin(x*.129+seed*5)+.21*Math.sin(x*.313+seed)
  d+='H'+x+'V'+Math.round(base+height*wave)
 }
 return d+'V64Z'
}
function landscape(){
 return <svg className="horizon" viewBox="0 0 360 64" preserveAspectRatio="none" aria-hidden="true" shapeRendering="crispEdges">
 {['#1e184b','#302067','#44277c','#63318b','#943f94','#dc598e','#ff8b77','#ffc47b'].map((c,i)=><rect key={c} width="360" height="6" y={i*5} fill={c}/>)}
 {Array.from({length:68},(_,i)=><rect key={i} x={(i*131)%360} y={(i*i*47+3*i)%27} width="1" height="1" opacity={.4+i%3*.25} fill="white"/>)}
 <svg x="193" y="13" width="42" height="31" viewBox="193 13 42 31"><path fill="#ffd77f" d="M210 14h8v1h3v1h2v2h2v2h1v2h1v3h1v10h-1v4h-2v3h-22v-3h-2v-4h-1V25h1v-3h1v-2h1v-2h2v-2h2v-1h3z"/>
 <path stroke="#fd7984" d="M198 26h32m-32 3h32m-32 3h32m-32 3h32m-32 3h32"/></svg>
 <path fill="#ffa9a0" d="M144 23h17v-1h8v-1h12v1h7v1h6v1h-50zM289 18h10v-2h13v1h4v1h12v1h-39z"/>
 <path d={range(1,38,6)} fill="#78418d"/>
 <path d={range(7,42,6)} fill="#452e78"/>
 <path d={range(10,44,4)} fill="#282051"/>
 <rect y="47" width="360" height="17" fill="#543d97"/>
 {Array.from({length:120},(_,i)=><rect key={i} x={(i*71)%360} y={47+i%17} height="1" width={i%13+2} fill={['#a65ba5','#7560bb','#382877'][i%3]}/>)}
 {Array.from({length:14},(_,i)=><rect key={i} x={207+Math.round(Math.sin(i*10)*6)} width={15-i%8} y={47+i} height="1" fill={i%2?'#fe846f':'#ffc679'}/>)}
 <path d="M0 47h126v2h14v2h21v2h-7v1h-12v2h19v2h13v1h14v2h9v3H0zM360 47h-33v3h-12v3h-7v1h12v2h-7v2h-16v1h-9v2h-9v3h81z" fill="#171638"/>
 {[[127,53,1],[138,54,1.4],[148,53,.8],[156,59,1.25],[169,60,.8],[300,60,.7],[321,52,1],[334,51,1.6],[344,53,1.1],[354,52,2]].map(([x,y,s])=><path key={x} fill="#141535" transform={`translate(${x} ${y}) scale(${s})`} d="M-1 1v-5h-5v-1h1v-2h2v-2h-2v-1h1v-2h2v-2h-1v-1h1v-2h1v-3h2v3h1v2h1v1H2v2h2v2h1v1H3v2h2v2h1v1H1v5z"/>)}
 {plus(151,9,2)}{plus(193,15)}{plus(232,8)}{plus(310,11,2)}{plus(327,24)}
 </svg>
}
const discColors=['#bffaff','#65dbff','#aca4ff','#fa98c3','#ffe9a6','#fbffff','#9cfcec','#62daff','#a2aaff','#e6d2ff','#fff','#a9edff']
function hologram(){
 const paths={}
 for(let y=0;y<48;y++)for(let x=0;x<48;x++){
  const a=x-23.5,b=y-23.5,r=Math.hypot(a,b)
  if(r>23.8||r<3.4)continue
  const n=Math.floor(((Math.atan2(b,a)+Math.PI)*12/Math.PI+1)%12)
  const color=r>22.7?'#11112d':r>21.7?'#f0fdff':r>20.5?'#7c73ce':r<4.8?'#221e4e':r<6?'#a0caff':r<7.2?'#faf5ff':r<8?'#675bb7':discColors[n]
  paths[color]=(paths[color]||'')+'M'+x+' '+y+'h1v1h-1z'
 }
 return Object.entries(paths).map(([c,d])=><path key={c} fill={c} d={d as string}/>)
}
const disc=hologram(),scene=landscape()
export function Backdrop({design}){
 const {art,skin,scene:setting,graphic,lines}=design
 const retro=skin==='8-bit'
 if(!retro&&art==='Classic'&&setting==='Plain')return <div className="orbit"><div className="cd"/></div>
 return <div aria-hidden="true" className={'backdrop '+(lines?'scanlines ':'')+setting}>
 {findWorld(setting)&&<Landscape id={setting} paused={design.motion===false}/>}
 {setting==='Sunset'&&scene}
 {art==='Classic'?<div className="orbit"><div className="cd"/></div>:art==='Upload'&&graphic?<img src={graphic} className="customGraphic"/>:art!=='Hidden'&&<svg className="spriteArt" viewBox="-8 -2 64 54" shapeRendering="crispEdges">
 <path fill="#19153f" opacity=".7" d="M8 49h32v1h-2v1H10v-1H8z"/>
 {art==='Disc'?disc:<g color="#fff2af" transform="translate(0 1) scale(3)"><path fill="var(--neon)" transform="translate(0 1)" fillRule="evenodd" d={drawings[art]}/><path fill="currentColor" fillRule="evenodd" d={drawings[art]}/></g>}
 {plus(-2,12,2)}{plus(49,35,2)}{plus(42,3)}{plus(7,32,2)}{plus(34,12,2)}
 </svg>}
 </div>
}
