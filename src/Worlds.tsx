import React,{useLayoutEffect,useRef} from 'react'

export const worlds=[
 {world:'Turbo',title:'Turbo Coast',primary:'#50efed',secondary:'#ffe340',symbol:'Bolt'},
 {world:'Orchard',title:'Sky Orchard',primary:'#ff8071',secondary:'#ffda55',symbol:'Apple'},
 {world:'Keep',title:'Crimson Keep',primary:'#ff8098',secondary:'#ffd595',symbol:'Castle'}
]
export const findWorld=id=>worlds.find(w=>w.world===id)

// Integer scanlines keep silhouettes crisp, including on narrow cards.
function draw(canvas,id,t,center){
 const c=canvas.getContext('2d'),w=canvas.width,a=Math.round(w*(center?.5:.76))
 const night=id==='Keep',sea=id==='Turbo'
 function box(color,x,y,b=1,h=1){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(b),Math.round(h))
 }
 function oval(color,x,y,r,h=r){
  for(let j=-h;j<=h;j++){
   const d=Math.round(r*Math.sqrt(1-(j/h)**2))
   box(color,x-d,y+j,d*2+1)
  }
 }
 function spark(x,y){
  box('#fff9bb',x-2,y,5);box('white',x,y-2,1,5)
 }
 const sky=night?['#20143e','#371d63','#552a78','#67347e','#9c498d','#cd5786','#fa8278','#ffaf80']:
 sea?['#1141b2','#1253da','#0f6ffa','#118eff','#1daaff','#42ceff','#8deaff','#befafa']:
 ['#3653ce','#276fe6','#2494fc','#44acff','#69caff','#92dcff','#aaeaff','#d7faff']
 sky.forEach((color,i)=>box(color,0,i*9,w,25))
 if(night){
  for(let i=0;i<w/3;i++){
   const x=(i*137)%w,y=i*i*7%47
   if((i+t)%57===0)spark(x,y);else box('#ffe7bc',x,y)
  }
  oval('#a15085',a-17,32,25);oval('#ffb595',a-17,32,23);oval('#fff4ca',a-17,32,22)
  for(let i=0;i<12;i++)box('#ffd99f',a-33+i*11%22,22+i*7%24,3+i%7)
 }
 for(let i=-1;i<w/84+1;i++){
  const x=i*84+(Math.floor(t/4)%84),y=night?38:29+Math.round(9*Math.sin(i*2))
  if(night){box('#853c7699',x,y+i*2,43,2);box('#c6638c99',x+9,y+5+i*2,28);continue}
  for(const [color,dy] of [['#99dbff',4],['#e1fbff',2],['white',0]] as const){
   for(const [dx,r] of [[-13,5],[-6,9],[4,13],[16,7]])oval(color,x+dx,y+dy,r,r)
   box(color,x-24,y+3+dy,52,4)
  }
  box('white',x+27,y+5,7)
 }
 if(night){
  for(let k=0;k<3;k++)for(let x=0;x<w;x++){
   const y=60+10*k+Math.abs((x+17*k)%39-19)*.65+6*Math.sin(x/13+k)+2*Math.sin(x*13)
   box(['#994272','#612e62','#3e2153'][k],x,y,1,40)
  }
  const ink='#160f2c',side='#39204b'
  for(let x=a-140;x<a+130;x+=15){
   box(ink,x,62,15,4);box('#914164',x,62,15)
   for(let i=0;i<7;i++)box(ink,x+4-i/2,65+i,7+i)
   box(ink,x+6,69,3,30)
  }
  for(let x=-44;x<=44;x++){
   const y=48+Math.abs(x)*.85+Math.sin(x*3)*3
   box(ink,a+x,y,1,60)
   if(x<0&&x%3)box(side,a+x,y+3,1,7+x%5)
  }
  function tower(x,y,r){
   box(ink,x-r,y,2*r+1,62-y);box(side,x-r,y,r-1,57-y)
   box(ink,x-r-2,y,2*r+5,3);box('#974269',x-r-2,y,2*r+4)
   for(let i=0;i<=r*3;i++){
    const b=Math.floor(i/3)
    box(ink,x-b,y-r*3+i,2*b+1);box('#72335b',x-b,y-r*3+i)
   }
   box(ink,x,y-r*3-4,1,6)
   for(let j=y+5;j<57;j+=8)for(let u=1-r;u<r;u+=3){
    box('#d54e62',x+u,j,1,4);box('#ffe29b',x+u,j+1,1,2)
   }
  }
  for(const [x,y,r] of [[-18,40,3],[15,39,5],[-9,32,4],[0,25,6],[7,37,3],[-13,48,5],[1,46,7],[22,49,3]])tower(a+x,y,r)
  box('#ff4564',a,3,8,3);box('#b62450',a+6,5,6,2)
  for(let i=0;i<5;i++){
   const x=a-70+i*9+Math.sin(t/12+i)*4,y=20+(i*13)%18
   box(ink,x,y,3,2)
   for(let s of [-1,1])box(ink,x+1+s*3,y-1+Math.round(Math.sin(t+i)),2,2)
  }
  for(let x=0;x<w;x+=6)for(let j=0;j<6;j++)box('#110d24',x-j,79+9*Math.sin(x*4)+j*3,1+j*2,8)
  return
 }
 for(let x=0;x<w+35;x+=19){
  const h=13+Math.round(11*Math.sin(x))
  oval(sea?'#268ac0':'#429fc5',x,72,19,h+5)
  oval(sea?'#44b7cf':'#80dfbd',x-4,70,14,h)
 }
 function grass(x,y,n,h){
  box('#682e52',x,y,n,h)
  for(let j=0;j<h-5;j+=6)for(let i=0;i<n-6;i+=7){
   box((i+j)%2?'#d75b36':'#a44031',x+i,y+j,6,5)
   box('#ff9b50',x+i,y+j,5)
  }
  box('#176039',x-1,y-2,n+2,7);box('#58cd21',x-1,y-3,n+2,5);box('#e3ff55',x,y-3,n)
  for(let i=0;i<n-3;i+=4)box('#93ee32',x+i,y-2,3,3+i%3)
 }
 if(sea){
  box('#1765d6',0,62,w,34);box('#28edff',0,62,w,2)
  for(let i=1;i<w;i++)box(i%6?'#13b6ed':'#bfffff',(i*79+t)%w,64+i*7%31,2+i%8)
  grass(a-95,58,41,42);grass(a+7,70,w-a,33)
  for(let x of [a-88,a+15]){
   box('#02bfff',x,67,11,32)
   for(let j=0;j<10;j++)box(j%3?'#69ffff':'white',x+j,67+(t*2+j*7)%16,1,12)
  }
  function palm(x,y){
   for(let j=0;j<35;j++){
    const b=x-Math.floor(j*j/125)
    box('#71313a',b,y-j,5);box(j%4?'#ffad49':'#ac4929',b,y-j,3)
   }
   for(const s of [-1,1])for(const k of [0,1,2])for(let j=0;j<21-4*k;j++){
    const u=x-7+s*j,v=y-34+j*j*.045-j*(.35+k*.59)
    box('#064635',u,v,1,7-j%3);box(k%2?'#00aa48':'#48d819',u,v,1,4-j%2);box('#ceff42',u,v)
   }
   oval('#ff7c26',x-8,y-30,3);oval('#ffce28',x-3,y-31,2)
  }
  palm(a+40,66);palm(a-69,54)
  for(let i=0;i<6;i++){
   const x=a-48+10*i,y=43-14*Math.sin(i*.63)
   oval('#a64e05',x,y,3,5);oval('#ffe529',x,y-1,3,4);oval('#106feb',x,y-1,1,2)
   if((t>>1)%6===i)spark(x-2,y-4)
  }
 }else{
  for(let x=0;x<w+40;x+=28){
   oval('#21797b',x,98,23,29);oval('#50c980',x-4,94,20,25)
   oval('#a7f666',x-10,78,4,6)
  }
  for(const [dx,y,n] of [[-76,61,30],[-31,83,57],[36,53,29]]){
   grass(a+dx,y,n,14)
   for(let i=5;i<n;i+=10){
    const x=a+dx+i
    box('#13685a',x,y-10,1,7);oval(i%3?'#ff384b':'#ffac00',x,y-10,3);oval('#ffffbb',x,y-10,1)
   }
  }
  const y=30+Math.round(2*Math.sin(t/6))
  for(let s of [-1,1])for(let i=0;i<14;i++)box('#64324a',a+s*(9-i*.4),y+9+i)
  oval('#931c48',a,y,18,19);oval('#ff3840',a,y-1,17,17)
  oval('#fff1af',a,y-1,12,17);oval('#ff3840',a,y-1,6,17)
  box('#ff9391',a-3,y-14,3,5);box('#8c3043',a-7,y+22,15,9);box('#ffad32',a-6,y+23,12,6);box('#fff496',a-7,y+22,15,2)
  for(let i=0;i<5;i++)spark(a-39+i*20,y+35+Math.sin(i+t/5)*3)
 }
}

export function Landscape({id,paused=false,center=false}){
 const ref=useRef<HTMLCanvasElement>(null)
 useLayoutEffect(()=>{
  const el=ref.current,media=matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0,timer,visible=false
  function resize(){
   el.width=Math.max(80,Math.round(96*el.clientWidth/(el.clientHeight||96)))
   draw(el,id,frame,center)
  }
  function play(){
   clearInterval(timer)
   if(visible&&!paused&&!media.matches)timer=setInterval(()=>draw(el,id,++frame,center),125)
  }
  const size=new ResizeObserver(resize),view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()})
  size.observe(el);view.observe(el);media.addEventListener('change',play);resize()
  return ()=>{size.disconnect();view.disconnect();clearInterval(timer);media.removeEventListener('change',play)}
 },[id,paused,center])
 return <canvas aria-hidden="true" className="landscape" ref={ref} height="96"/>
}
