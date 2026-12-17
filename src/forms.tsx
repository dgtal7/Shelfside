import {Pricing} from './prices.tsx'
import {hardware,accessory,accessoryTypes,accessoryChecks,accessoryParts,updateSystem,unitParts,unitChecks,changeType} from './hardware.ts'
import {Gameplay} from './Gameplay.tsx'
import {videoLinks,youtubeLink} from './gameplay.ts'
import {PlatformPicker} from './PlatformPicker.tsx'
import {Suggest,TitleInput} from './Suggest.tsx'
import {publishers,regions,extras,synonyms} from './entryOptions.ts'
import {categoryLabel,withCategory} from './platforms.ts'
import {tested,testable,toggleTest} from './testing.ts'
import {ArtSearch} from './ArtSearch.tsx'
import {StockPicker} from './StockPicker.tsx'
import {defaultCover,game,identity,key,chooseDisplay} from './covers.ts'
import React,{useState} from 'react'
import {Camera,Upload,ScanLine,X,Save} from 'lucide-react'
import {matches,normalize,pick} from './matches.ts'
import {soldFields,net,cents,blank,wanted} from './books.ts'
export const money=n=>n==null?'—':'₱'+(n/100).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2})
export async function api(path,data?){
 const r=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 const result=await r.json()
 if(!r.ok)throw Error(result)
 return result
}
export const src=p=>p.data?'data:image/jpeg;base64,'+p.data:'/api/photo/'+p.id
export const options=s=>(s||'').split(',').map(x=>x.trim()).filter(Boolean)
const statusGroups={
 'Collection':['Kept','On display','In storage','On loan','Spare copy','Undecided'],
 'Preparation':['Awaiting inspection','Needs cleaning','Awaiting repair','Under repair','Awaiting grading','For parts'],
 'Resale & trade':['For sale','Listed','Reserved','Pending payment','For trade','Sold','Returned'],
 'Left collection':['Traded','Given away','Disposed'],
 'Watchlist':['Wishlist','Market find']
}
function StatusPicker({x,set,settings}){
 const known=Object.values(statusGroups).flat()
 const custom=[...new Set([...options(settings.status),x.status].filter(v=>v&&!known.includes(v)))]
 const choices=Object.entries({...statusGroups,Custom:custom}).flatMap(([group,list])=>list.map(value=>({group,value})))
 return <Suggest label="Inventory status" strict value={x.status} choices={choices} choose={status=>set({...x,status})}/>
}
const labels={target:'Target price · PHP',offer:'Seller asking price · PHP',link:'Listing URL',listingDate:'Date spotted',title:'Title / English',japanese:'Japanese title',code:'Product code',format:'Completeness',condition:'Physical condition',test:'Testing status',status:'Inventory status',value:'Market estimate · PHP',asking:'Asking price',sale:'Selling price',received:'Buyer-paid shipping',shipping:'Actual shipping',fees:'Platform fees',expenses:'Other selling expenses',price:'Purchase total · PHP',extra:'Other acquisition costs',freight:'Inbound shipping',date:'Purchase date',soldDate:'Sale date',mode:'Cost allocation',id:'Purchase ID',lot:'Purchase ID',fields:'Custom fields · one per line. Example: Grade=A,B,C or Edition',allocation:'Allocated cost',channel:'Marketplace',historyNote:'New test / repair / maintenance note'}
export function Field({k,x,set,list='',strict=false,area=false,disabled=false,label='',cash=false}){
 const values=Array.isArray(list)?list:options(list)
 const props={value:x[k]??'',disabled,onChange:e=>set({...x,[k]:e.target.value})}
 const choices=values.map(v=><option key={v} value={v}>{v}</option>)
 return <label className={area?'wide':''}>{label||labels[k]||k[0].toUpperCase()+k.slice(1)}
 {area?<textarea rows={4} {...props}/>:strict?<select {...props}><option value="">—</option>{choices}</select>:<><input {...props} type={['date','soldDate'].includes(k)?'date':'text'} inputMode={cash?'decimal':undefined} list={values.length?'opt'+k:undefined}/>{!!values.length&&<datalist id={'opt'+k}>{choices}</datalist>}</>}</label>
}
export async function shrink(file){
 const img=await createImageBitmap(file)
 const canvas=document.createElement('canvas'),scale=Math.min(1,2000/Math.max(img.width,img.height))
 canvas.width=img.width*scale;canvas.height=img.height*scale
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
 img.close()
 return canvas.toDataURL('image/jpeg',.89).split(',')[1]
}
export function Photos({pics,set,collection=false,logo=false,market=false,scan=null,unit=false}){
 const [side,S]=useState(logo?'Logo':collection?'Collection':market?'Screenshot':'Front'),[busy,B]=useState(false)
 async function add(e){
  const files=Array.from(e.target.files);e.target.value=''
  B(true)
  try{
   const fresh=[]
   for(const f of files)fresh.push({side,data:await shrink(f)})
   set(side==='Logo'?[...pics.filter(p=>p.side!=='Logo'),...fresh.slice(-1)]:[...pics,...fresh])
  }catch{alert('Could not open photo. Try JPEG or PNG.')}finally{B(false)}
 }
 return <div className="wide"><div className="row"><select aria-label="Photo type" value={side} onChange={e=>S(e.target.value)}>{(logo?['Logo']:collection?['Collection','Shelf']:unit?['Front','Back','Top','Bottom','Serial label','Ports','Screen','Box','Accessories','Test screen','Other']:['Front','Back','Spine','Disc','Cartridge','Packaging','Screenshot','Other']).map(s=><option key={s}>{s}</option>)}</select>
 <label className="btn green"><Camera/>Camera<input hidden type="file" accept="image/*" capture="environment" disabled={busy} onChange={add}/></label>
 <label className="btn"><Upload/>{logo?'Upload logo':'Upload'}<input hidden type="file" accept="image/*" multiple disabled={busy} onChange={add}/></label>{busy&&'Processing…'}</div>
 {!collection&&pics.length>0&&<small>Stock artwork stays on the shelf unless you choose a display picture. Confirm & save to apply.</small>}
 <div className="photos">{pics.map((p,i)=><div key={i}><a href={src(p)} target="_blank" rel="noreferrer"><img src={src(p)} alt={p.side}/></a><div className="row">{p.side}<button aria-label="Remove photo" onClick={()=>set(pics.filter((_,j)=>j!==i))}><X/></button></div>
 {!collection&&<button type="button" className={p.display===true?'green':''} aria-pressed={p.display===true} onClick={()=>set(chooseDisplay(pics,p.display===true?-1:i))}>{p.display===true?'Use stock image':'Set as display picture'}</button>}
 {logo?null:collection?<input placeholder="Caption" value={p.caption||''} onChange={e=>set(pics.map((q,j)=>i===j?{...p,caption:e.target.value}:q))}/>:<button onClick={()=>scan(p)}><ScanLine/>Identify</button>}</div>)}</div></div>
}
export const duplicate=(x,y)=>x.id!==y.id&&hardware(x)===hardware(y)&&['serial','code','barcode','title','japanese'].some(k=>normalize(x[k])&&normalize(x[k])===normalize(y[k])&&(k!=='title'||x.platform===y.platform))
export function Editor({draft,d,save,close,ollama,config,index:coverIndex}){
 const {kind,index}=draft,existing=index>=0
 const [x,set]=useState(draft.x),[shares,A]=useState(Object.fromEntries(d.items.map(i=>[i.id,i.allocation||'']))),[provider,P]=useState('Local'),[result,R]=useState(null),[busy,B]=useState(false)
 const [preview,Preview]=useState(null),[finder,Finder]=useState(false)
 const [clip,Clip]=useState(null)
 const settings=d.settings,item=kind==='items',lot=kind==='lots'
 const unit=item&&hardware(x)
 const gear=item&&accessory(x)
 function checklist(key,label,choices){
  const selected=options(x[key])
  return <fieldset className="wide includedExtras unitChecks"><legend>{label}</legend>
   {choices.map(v=><label key={v} className="tick"><input type="checkbox" checked={selected.includes(v)} onChange={e=>set({...x,[key]:(e.target.checked?[...selected,v]:selected.filter(s=>s!==v)).join(', ')})}/>{v}</label>)}
  </fieldset>
 }
 const purchase=item&&x.lot?d.lots.find(l=>l.id===x.lot):null
 const [dates,Dates]=useState(new Map())
 const lotDate=purchase?(dates.get(x.lot)??purchase.date??''):''
 function field(k,extra={}){
  if(gear&&k==='title')return <Field key={k} k={k} x={x} set={set} label="Accessory name"/>
  if(gear&&k==='format')return <Field key={k} k={k} x={x} set={set} list="Loose, Boxed, Complete, Complete with box, Sealed, Incomplete"/>
  if(gear&&k==='test')return <Field key={k} k={k} x={x} set={set} list={[...new Set(['Untested','Working','Partially working','No power','Damaged','For repair','For parts',...options(settings.test).filter(v=>!['Disc rot','Unreadable'].includes(v))])]}/>
  if(unit&&k==='title')return <Field key={k} k={k} x={x} set={set} label="Unit name"/>
  if(unit&&k==='format')return <Field key={k} k={k} x={x} set={set} list="Unit only, Boxed, Complete with box, Complete with extras, Sealed, Incomplete"/>
  if(unit&&k==='test')return <Field key={k} k={k} x={x} set={set} list={[...new Set(['Untested','Working','Partially working','No power','No video','Drive fault','Damaged','For repair','For parts',...options(settings.test).filter(v=>!['Unreadable','Disc rot'].includes(v))])]}/>
  if(k==='title'&&item)return <TitleInput key={k} {...{x,set,api}} items={d.items} lookup={game(x)}/>
  if(item&&['publisher','region','japanese','location','storefront','format'].includes(k)){
   const defaults=k==='region'?regions:k==='publisher'?publishers:k==='format'?['Complete with extras']:[]
   const entries=[...options(extra.list||settings[k]),...defaults,...d.items.map(i=>i[k])]
   const choices=[...new Set(entries.filter(Boolean))].map(value=>({value,alias:synonyms[value]}))
   return <Suggest key={k} label={labels[k]||k[0].toUpperCase()+k.slice(1)} value={x[k]} choices={choices} choose={v=>set({...x,[k]:v})}/>
  }
  if(k==='status')return <StatusPicker key={k} {...{x,set,settings}}/>
  if(k==='platform')return <PlatformPicker key={k} x={x} set={unit?v=>set(updateSystem(x,v.platform)):set} custom={[...options(settings.platform),...d.items.map(i=>i.platform)]}/>
  if(k==='category'){
   const choices=[...new Set(['Physical','Digital','Console','Handheld','Accessory','Controller',...options(settings.category).map(category=>categoryLabel({category})),categoryLabel(x)].filter(Boolean))]
   return <label key={k}>Category<select aria-label="Category" value={categoryLabel(x)||''} onChange={e=>{const v=withCategory(x,e.target.value);set(changeType(v,v.category))}}>
    {!x.category&&<option value="">Choose category</option>}
    {choices.map(v=><option key={v}>{v}</option>)}
   </select></label>
  }
  return <Field key={k} k={k} x={x} set={set} list={settings[k]} {...extra}/>
 }
 const group=keys=>keys.split(' ').map(k=>field(k))
 async function scan(p){
  const ai=!['Local','Spine'].includes(provider)
  if(ai&&!confirm(provider==='Ollama'?'Send this single photo to your local Ollama server? Confirm you have disabled cloud models.':'Upload just this photo to '+provider+' for recognition? The provider will receive the image, including any personal details. Charges may apply.'))return
  B(true);R(null)
  try{
   const data=p.data||await shrink(await (await fetch(src(p))).blob())
   R(await api('scan',{provider,data,consent:ai?provider:null}))
  }catch(e){alert(e.message)}finally{B(false)}
 }
 async function commit(){
  let next=structuredClone(d),copy={...x}
  if(item){
   if(videoLinks(x.youtube).some(url=>!youtubeLink(url)))return alert('Check YouTube links. Enter one HTTPS video URL per line.')
   if(purchase){
    if(lotDate!==(purchase.date||'')){
     if(!confirm('Update the date of purchase for all copies in '+purchase.id+' to '+(lotDate||'unknown')+'?'))return
     next.lots.find(l=>l.id===x.lot).date=lotDate
    }
    delete copy.purchaseDate
   }
   if(preview&&game(x)){
    if(!confirm('Save this reference cover for all matching copies of '+x.title+'? This replaces any shared artwork for that edition.'))return
    next.gallery=[...(next.gallery||[]).filter(p=>p.side!=='Cover'||key(p)!==key(x)),{...identity(x),side:'Cover',data:preview.data,source:preview.row.file}]
   }
   const prev=d.items[index]
   const log=[prev?.status!==x.status&&prev?'Status → '+x.status:'',prev?.test!==x.test&&testable(x)&&(prev||x.test!=='Untested')?'Test → '+x.test:'',x.historyNote].filter(Boolean).join(' · ')
   if(log)copy.history=[...(x.history||[]),new Date().toLocaleString('en-PH',{timeZone:'Asia/Manila'})+' · '+log]
   delete copy.historyNote
  }
  if(lot&&x.mode==='Manual')next.items.filter(i=>i.lot===x.id).forEach(i=>i.allocation=shares[i.id])
  if(existing)next[kind][index]=copy
  else next[kind].push(copy)
  B(true);try{await save(next,clip?{file:clip,item:x.id}:null)}finally{B(false)}
 }
 const copies=d.items.filter(i=>i.lot===x.id)
 const art=item&&!unit&&!gear&&defaultCover(x,coverIndex)
 const similar=item?d.items.filter(i=>duplicate(x,i)):[]
 let proceeds=''
 try{proceeds=money(net(x))}catch{}
 return <div className="veil"><section className="drawer"><header><h2>{existing?'Edit':'New'} {item?(wanted(x)?x.status:unit?'unit':gear?'accessory':'copy'):'purchase'}</h2><button onClick={close}><X/>Close</button></header>
 <div className="form">{item?<><h3>Photos & recognition</h3>
 {art&&!preview&&<div className="wide coverInfo"><a href={art.url} target="_blank" rel="noreferrer"><img src={art.url} alt="Reference cover"/></a><div><b>Reference cover</b><br/><small>{art.side==='Cover'?'Custom artwork':'Libretro'} · {art.title} · {art.region}<br/>Choose Set as display picture on an uploaded photo to override this cover.</small></div></div>}
 {game(x)&&<div className="wide"><button onClick={()=>Finder(!finder)}>{finder?'Close catalog':'Find game cover'}</button>
 {finder&&<ArtSearch game={x} choose={(row,data)=>{Preview({row,data});Finder(false)}}/>}
 {preview&&<div className="coverInfo"><img alt="Selected artwork" src={'data:image/jpeg;base64,'+preview.data}/><div>{preview.row.title} · {preview.row.platform} · {preview.row.region}<p>Confirm & save to use this shared cover.</p><button onClick={()=>Preview(null)}>Discard cover</button></div></div>}</div>}
 {(unit||gear)&&<StockPicker key={String(gear)} x={x} accessory={gear} set={set}/>}
 <Photos unit={unit||gear} market={x.status==='Market find'} pics={x.photos||[]} set={photos=>set({...x,photos})} scan={scan}/>
 <div className="wide row">Recognition<select value={provider} onChange={e=>P(e.target.value)}><option>Local</option><option>Spine</option>{config.ai.provider!=='Off'&&<option>{config.ai.provider}</option>}</select><small>Upload a photo, then choose Identify.</small></div>
 {result&&<div className="wide callout">OCR {result.confidence}% · {result.text||'No readable text'} {result.barcode}<p>Review a suggestion before saving</p>{matches(result,d.items).map((m,i)=><button key={i} onClick={()=>set({...x,...pick(m)})}>{m.title||m.barcode||m.japanese} {m.code}</button>)}</div>}
 {wanted(x)&&<><h3>{x.status==='Wishlist'?'Wish details':'Marketplace listing'}</h3>
 {field('target',{cash:true})}{field('offer',{cash:true})}{group('channel seller link listingDate')}
 {/^https:\/\//i.test(x.link||'')&&<a target="_blank" rel="noreferrer" href={x.link}>Open listing</a>}
 <div className="row wide">{x.status==='Market find'&&<button onClick={()=>set({...x,status:'Wishlist'})}>Move to Wishlist</button>}
 <button onClick={()=>set({...x,status:'Kept',test:'Untested'})}>I bought this</button></div>
 <small className="wide">Create a lot before buying to link its actual cost. Save to confirm any changes.</small></>}
 {gear?<><h3>Accessory details</h3>
  {field('category')}{field('accessoryType',{label:'Accessory type',list:accessoryTypes})}
  {group('title maker model')}{field('serial',{label:'Serial number'})}
  {field('platform')}{field('compatible',{label:'Other compatible systems'})}
  {field('originType',{label:'Manufacturer type',list:'First-party, Licensed, Third-party, Custom'})}
  {field('connection',{label:'Connection',list:'Wired, Bluetooth, Wireless receiver, Infrared, Direct plug-in, Not applicable'})}
  {field('connector',{label:'Connector / port'})}{field('power',{label:'Power / battery'})}
  {field('capacity',{label:'Storage capacity'})}{field('color',{label:'Color / edition'})}
  {group('region barcode format condition location tags status')}
  {checklist('included','Included with accessory',accessoryParts)}
  {field('includedNotes',{label:'Other inclusions / missing parts',area:true})}
  {field('modifications',{label:'Modifications / upgrades',area:true})}
 </>:unit?<><h3>Console & handheld details</h3>
  {group('category platform title maker region model')}
  {field('serial',{label:'Serial number'})}{field('revision',{label:'Hardware revision'})}
  {field('color',{label:'Color / edition'})}{field('year',{label:'Manufacture year'})}
  {field('power',{label:'Power rating on label'})}{field('videoOutput',{label:'Video output'})}
  {x.category==='Handheld'&&<>{field('screen',{label:'Screen condition'})}{field('battery',{label:'Battery health'})}</>}
  {group('barcode format condition location tags status')}
  {checklist('included','Included with unit',unitParts)}
  {field('includedNotes',{label:'Other inclusions / missing parts',area:true})}
  {field('modifications',{label:'Modifications / upgrades',area:true})}
 </>:<><h3>Item details</h3>{group('title japanese category platform region publisher year code barcode format condition location tags status')}</>}
 {!unit&&!gear&&x.format==='Complete with extras'&&<fieldset className="wide includedExtras">
  <legend>Included extras</legend>
  {extras.map(name=>{
   const included=options(x.extras)
   return <label key={name} className="tick"><input type="checkbox" checked={included.includes(name)} onChange={e=>set({...x,extras:(e.target.checked?[...included,name]:included.filter(v=>v!==name)).join(', ')})}/>{name}</label>
  })}
  {field('extrasNote',{label:'Other extras / details'})}
 </fieldset>}
 {testable(x)&&<><label className="tick"><input type="checkbox" checked={tested(x)} onChange={e=>set(toggleTest(x,e.target.checked))}/>Tested</label>{field('test')}</>}
 {unit&&!wanted(x)&&checklist('checkedParts','Components tested · record results in the history note',unitChecks)}
 {gear&&!wanted(x)&&checklist('checkedParts','Accessory tests performed · record results in the history note',accessoryChecks)}
 {!unit&&!gear&&categoryLabel(x)!=='Digital'&&field('medium',{list:'Disc, Cartridge, Hardware, Card, Other',label:'Media type',set:next=>set(next.medium==='Digital'&&categoryLabel(x)==='Physical'?withCategory(next,'Digital'):next)})}
 {(x.medium==='Digital'||categoryLabel(x)==='Digital')&&<>{field('storefront',{list:'Steam, Epic Games, GOG, Xbox, PlayStation, Nintendo'})}{field('license',{label:'Library / account label'})}</>}
 {x.category==='Trading card'&&<>{group('player team season set cardNumber parallel grade')}{field('league',{list:'NBA, WNBA, NFL, MLB'})}</>}
 {similar.length>0&&<div className="wide callout">Possible duplicate · {similar.map(i=>i.title+' / '+i.id).join(', ')}</div>}
 {settings.fields.split('\n').filter(Boolean).map((line,i)=>{const [name,list]=line.split('=');return <Field key={i} k={'custom_'+name} label={name} x={x} set={set} list={list} strict={!!list}/>})}
 {field('notes',{area:true})}
 <Gameplay {...{x,set}} file={clip} choose={Clip}/>
 {!wanted(x)&&<><h3>Testing & maintenance</h3>{(x.history||[]).map((h,i)=><small className="wide" key={i}>{h}</small>)}{field('historyNote',{area:true})}
 <h3>Acquisition & valuation</h3>{field('lot',{strict:true,list:d.lots.map(l=>l.id)})}
 <label>Date of purchase<input type="date" value={purchase?lotDate:x.purchaseDate||''} onChange={e=>purchase?Dates(new Map(dates).set(x.lot,e.target.value)):set({...x,purchaseDate:e.target.value})}/></label>
 {purchase&&<small className="wide">Shared by every copy in {x.lot}. Changing the date updates the entire purchase.</small>}</>}{field('value',{cash:true})}<Pricing {...{x,set,config}}/>
 {!wanted(x)&&<><small className="wide">Create purchases under Lots first. For one item, create a one-copy lot.</small>
 <h3>Resale · PHP</h3>{group('channel asking soldDate')}{soldFields.map(k=>field(k,{cash:true}))}
 {['Sold','Returned'].includes(x.status)&&<b>Net proceeds {proceeds}</b>}
 <small className="wide">Use Sold to record a sale. For a return, keep the sale and enter the refund. Record the selling price before discounts.</small></>}
 </>:<>{field('id',{disabled:existing})}{group('date source seller')}{['price','freight','extra'].map(k=>field(k,{cash:true}))}
 {field('mode',{strict:true,list:copies.length?'Unallocated, Equal, Weighted, Manual':'Unallocated'})}
 <small className="wide">Start unallocated. Link copies, then choose a method. Weighted shares recalculate when estimates change. Manual shares must include shipping and expenses.</small>
 {x.mode==='Manual'&&copies.map(i=><Field key={i.id} k={i.id} label={i.title} x={shares} set={A} cash/>)}
 {field('notes',{area:true})}</>}</div>
 <footer>{existing&&item&&wanted(d.items[index])&&<button onClick={()=>{if(confirm('Remove this saved want and its photos?'))save({...d,items:d.items.filter((_,j)=>j!==index)})}}>Remove</button>} <button className="green" disabled={busy} onClick={commit}><Save/>{busy?'Working…':'Confirm & save'}</button></footer></section></div>
}
