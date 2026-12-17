import {hardware,accessory} from './kinds.ts'
import {stockList} from './stockList.ts'
const stockMap=new Map(stockList.map(r=>[r.file,r]))
export const stockURL=file=>'/api/hardware/'+encodeURIComponent(file)
// Only match the same platform and region. Never select a random regional variant.
const clean=(s='')=>s.normalize('NFKC').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ')
export function titleKey(s=''){
 const text=clean(s).replace(/, the$/, '').replace(/^the /,'')
 return text.replace(/[\s:._-]/g,'')
}
const region=s=>({jp:'japan',jpn:'japan',us:'usa','north america':'usa',na:'usa',eu:'europe'}[clean(s)]||clean(s))
const platform=s=>({saturn:'sega saturn',pc:'windows',steam:'windows',epicgames:'windows',psx:'sony playstation',ps1:'sony playstation',ps2:'sony playstation 2',ps3:'sony playstation 3',ps4:'sony playstation 4',ps5:'sony playstation 5',switch:'nintendo switch',switch2:'nintendo switch 2',nes:'nintendo entertainment system',snes:'super nintendo entertainment system',xbox:'microsoft xbox',xbox360:'microsoft xbox 360',xboxone:'microsoft xbox one',xboxseriesx:'microsoft xbox series x/s',xboxseriess:'microsoft xbox series x/s'}[titleKey(s)]||clean(s))
export const game=x=>['game','digital game','video game','cd','music cd','audio cd'].includes(clean(x.category))||['disc','cartridge','digital'].includes(clean(x.medium))
export const identity=x=>({title:x.title,platform:x.platform||x.storefront||'',region:x.region||'',category:x.category||'Game'})
export function key(x,title=x.title){
 return JSON.stringify([['video game','digital game'].includes(clean(x.category))?'game':clean(x.category||'Game'),platform(x.platform||x.storefront),region(x.region),titleKey(title)])
}
export function saturnEntry(filename,id){
 const stem=filename.replace(/\.png$/i,'')
 const parts=stem.match(/^(.+?) \((Japan|USA|Europe|Asia|Korea|Brazil|Germany|France|Spain|Italy|Australia|World|Taiwan|China)\)(.*)$/)
 if(!parts)return {title:stem,category:'Game',platform:'Sega Saturn',region:'',variant:true,id}
 return {title:parts[1].replace(/^(.+), The$/,'The $1'),
  platform:'Sega Saturn',category:'Game',region:parts[2],edition:parts[3].trim(),variant:!!parts[3],id}
}
export function indexCovers(pack=[],gallery=[]){
 const index=new Map()
 for(const p of pack){
  if(p.variant)continue
  const value={...p,url:'/api/cover/'+p.id}
  index.set(key(p),value)
  if(p.title==='Metal Slug - Super Vehicle-001')index.set(key(p,'Metal Slug'),value)
 }
 // The unqualified Japan scan uses a tall insert. Prefer the Japanese jewel case.
 const jewel=pack.find(p=>p.title==="The King of Fighters '96"&&p.region==='Japan'&&p.edition==='(1M)')
 if(jewel)index.set(key(jewel),{...jewel,url:'/api/cover/'+jewel.id})
 for(const p of gallery)if(p.side==='Cover')index.set(key(p),{...p,url:'/api/photo/'+p.id})
 return index
}
export function selectedPhoto(x){
 return x.photos?.find(p=>p.display===true)
}
export function chooseDisplay(pics,choice){
 return pics.map((p,j)=>({...p,display:j===choice}))
}
export function thumbnail(x,index){
 const p=selectedPhoto(x)
 if(p)return p.data?'data:image/jpeg;base64,'+p.data:'/api/photo/'+p.id
 return defaultCover(x,index)?.url
}
export function defaultCover(x,index){
 if(selectedPhoto(x))return null
 if(!game(x)){
  const r=stockMap.get(x.stockPhoto)
  return r&&((r.type==='System'&&hardware(x))||(r.type!=='System'&&accessory(x)))?{...r,side:'Stock',url:stockURL(r.file)}:null
 }
 return index.get(key(x))||(x.japanese&&index.get(key(x,x.japanese)))||null
}
