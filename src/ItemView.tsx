import React,{useLayoutEffect,useRef,useState} from 'react'
import {Pencil,X} from 'lucide-react'
import {hardware,accessory} from './hardware.ts'
import {MediaIcon} from './MediaIcon.tsx'
import {defaultCover,selectedPhoto} from './covers.ts'
import {testable,defect} from './testing.ts'
import {categoryLabel} from './platforms.ts'
import {purchaseDate} from './entryOptions.ts'
import {blank,cents,sold,net,wanted} from './books.ts'
import {display,priceLabel} from './prices.tsx'
import {src} from './forms.tsx'
import {Gameplay} from './Gameplay.tsx'

function Facts({title,values}){
 const rows=Object.entries(values).filter(([,v])=>!blank(v))
 if(!rows.length)return null
 return <section className="itemFacts"><h3>{title}</h3><dl>{rows.map(([label,value])=>
  <div key={label}><dt>{label}</dt><dd>{String(value)}</dd></div>
 )}</dl></section>
}

export function ItemView({x,d,index,m,fx,mode,close,edit}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [slide,select]=useState(0)
 useLayoutEffect(()=>{
  const el=dialog.current
  el.showModal()
  return ()=>el.close()
 },[])
 const lot=d.lots.find(l=>l.id===x.lot)
 const stock=defaultCover(x,index),preferred=selectedPhoto(x)
 const photos=(x.photos||[]).map(p=>({url:src(p),label:p.side||'Photo'}))
 if(preferred)photos.unshift(...photos.splice(x.photos.indexOf(preferred),1))
 if(stock)photos.unshift({url:stock.url,label:stock.side==='Stock'?'Stock photo':stock.side==='Cover'?'Shared cover':'Reference cover'})
 const image=photos[slide]
 const cash=v=>blank(v)?null:display(cents(v),fx,mode)
 const custom=Object.fromEntries(Object.entries(x).filter(([k])=>k.startsWith('custom_')).map(([k,v])=>[k.slice(7),v]))
 let source=null
 try{if(x.pcSource)source=JSON.parse(x.pcSource)}catch{}
 return <dialog ref={dialog} className="drawer itemView" aria-labelledby="itemTitle" onCancel={close} onClick={e=>{
  if(e.target===dialog.current&&e.clientX<dialog.current.getBoundingClientRect().left)close()
 }}>
  <header><strong>{wanted(x)?x.status:'Item details'}</strong><div className="row">
   <button className="green" onClick={edit}><Pencil/>Edit</button>
   <button onClick={close}><X/>Close</button>
  </div></header>
  <div className="itemSummary">
   {image?<figure><a href={image.url} target="_blank" rel="noreferrer" aria-label="View full image"><img src={image.url} alt={x.title+' · '+image.label}/></a><figcaption>{image.label}</figcaption></figure>:<figure><div className="mediaPlaceholder"><MediaIcon/></div><figcaption>No photo</figcaption></figure>}
   <div><small>{[x.platform,x.region].filter(Boolean).join(' · ')}</small>
    <h2 id="itemTitle">{x.title}</h2>{x.japanese&&<p lang="ja">{x.japanese}</p>}
    <div className="row"><span className="badge">{x.status}</span>
    {testable(x)&&x.test&&<span className={'badge '+(x.test==='Working'?'ok':defect(x)?'bad':'')}>{x.test}</span>}</div>
    {priceLabel(x,m,fx,mode)}
   </div>
  </div>
  {photos.length>1&&<div className="itemStrip">{photos.map((p,i)=><button key={i} aria-pressed={i===slide} onClick={()=>select(i)}><img src={p.url} alt=""/>{p.label}</button>)}</div>}
  {accessory(x)?<Facts title="Accessory" values={{Category:x.category,Type:x.accessoryType,Maker:x.maker,Model:x.model,'Serial number':x.serial,'Additional compatibility':x.compatible,'Manufacturer type':x.originType,Connection:x.connection,Connector:x.connector,Power:x.power,Capacity:x.capacity,'Color / edition':x.color,Barcode:x.barcode,Completeness:x.format,Condition:x.condition,Included:x.included,'Inclusion notes':x.includedNotes,'Tests performed':x.checkedParts,Modifications:x.modifications,Location:x.location,Tags:x.tags}}/>:hardware(x)?<Facts title="Hardware" values={{Type:x.category,Maker:x.maker,Model:x.model,'Serial number':x.serial,Revision:x.revision,'Color / edition':x.color,'Manufacture year':x.year,'Power rating':x.power,'Video output':x.videoOutput,Screen:x.screen,Battery:x.battery,Barcode:x.barcode,Completeness:x.format,Condition:x.condition,Included:x.included,'Inclusion notes':x.includedNotes,Modifications:x.modifications,'Components tested':x.checkedParts,Location:x.location,Tags:x.tags}}/>:<Facts title="Details" values={{Category:categoryLabel(x),Publisher:x.publisher,'Release year':x.year,'Product code':x.code,Barcode:x.barcode,Media:x.medium,Completeness:x.format,Condition:x.condition,Extras:x.extras,'Extra details':x.extrasNote,Location:x.location,Storefront:x.storefront,'Library / account':x.license,Tags:x.tags,Player:x.player,Team:x.team,League:x.league,Season:x.season,Set:x.set,'Card number':x.cardNumber,Parallel:x.parallel,Grade:x.grade}}/>}
  <Facts title="Custom fields" values={custom}/>
  {x.notes&&<section className="itemFacts"><h3>Notes</h3><p>{x.notes}</p></section>}
  <Gameplay x={x}/>
  {!wanted(x)&&<Facts title="Purchase" values={{'Purchase ID':x.lot,'Date of purchase':purchaseDate(x,d.lots)||'Unknown',Source:lot?.source,Seller:lot?.seller,'Allocation method':lot?.mode}}/>}
  <Facts title={wanted(x)?'Listing':'Resale'} values={{Marketplace:x.channel,'Listing date':x.listingDate,'Listing URL':x.link,'Asking price':cash(x.asking),'Sold on':x.soldDate,'Selling price':cash(x.sale),'Buyer-paid shipping':cash(x.received),Fees:cash(x.fees),Shipping:cash(x.shipping),Packaging:cash(x.packaging),Discount:cash(x.discount),Refund:cash(x.refund),'Other expenses':cash(x.expenses),'Net proceeds':sold(x)?display(net(x),fx,mode):null}}/>
  <Facts title="Price reference" values={{'PriceCharting ID':x.pcId,'Last quote':x.quoteNote}}/>
  {source&&<details><summary>Original PriceCharting record</summary><Facts title="Source fields · original units" values={source}/></details>}
  {!!x.history?.length&&<section className="itemFacts"><h3>History</h3>{[...x.history].reverse().map((line,i)=><p key={i}>{line}</p>)}</section>}
  <small className="recordId">Record ID · {x.id}</small>
 </dialog>
}
