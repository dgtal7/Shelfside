import {display,priceLabel} from './prices.tsx'
import {categoryLabel} from './platforms.ts'
import {purchaseDate} from './entryOptions.ts'
import {tabIcon} from './tabIcon.ts'
import {section,hardware,headings} from './hardware.ts'
import {InventoryTabs} from './InventoryTabs.tsx'
import {ItemView} from './ItemView.tsx'
import {isFavorite,shelfItems} from './shelf.ts'
import {MediaIcon} from './MediaIcon.tsx'
import {Restore} from './Restore.tsx'
import {saveVideo} from './Gameplay.tsx'
import {AISettings} from './AISettings.tsx'
import {tested,testable,toggleTest,stamp} from './testing.ts'
import {indexCovers,defaultCover,selectedPhoto,thumbnail} from './covers.ts'
import {CoverLibrary} from './CoverLibrary.tsx'
import {Owner} from './Owner.tsx'
import {Welcome} from './Welcome.tsx'
import {CollectionReview} from './CollectionReview.tsx'
import {Pip} from './Pip.tsx'
import {QuickSearch} from './QuickSearch.tsx'
import {Appearance,useAppearance,preset} from './Appearance.tsx'
import {Pixel,Backdrop} from './pixels.tsx'
import {MenuIcon} from './Appearance.tsx'
import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Heart,Store,LayoutDashboard,Library,Boxes,Images,ChartColumn,Settings,Moon,Sun,LogOut,Camera,Plus,Search,LayoutGrid,List,ArrowRight,ChevronRight,SlidersHorizontal,Disc3} from 'lucide-react'
import {Editor,Photos,Field,api,money,src,duplicate} from './forms.tsx'
import {books,held,cents,wanted} from './books.ts'
import {Reports,Lots,Transfer,Metrics,available,defect} from './reports.tsx'
const navigation={Overview:LayoutDashboard,Inventory:Library,Wishlist:Heart,'Market Finds':Store,Lots:Boxes,Gallery:Images,Reports:ChartColumn,Admin:Settings}
function Badge({text}){
 return <span className={'badge '+(text==='Working'?'ok':defect({test:text})?'bad':'')}>{text}</span>
}
function Cover({x,i,index}){
 const reference=defaultCover(x,index)
 const [broken,fail]=useState('')
 if(reference&&broken!==reference.url)return <div className="referenceArt"><img loading="lazy" src={reference.url} onError={()=>fail(reference.url)} alt={x.title+' reference cover'}/><span>{reference.side==='Stock'?'Stock photo':'Reference cover'}</span></div>
 const p=selectedPhoto(x)
 return p?<img className="cover" src={src(p)} loading="lazy" alt={x.title}/>:<div className="mediaPlaceholder"><MediaIcon/></div>
}
function Shelf({items,edit,index,m,fx,mode,mark,favorite,pending,hidden=false,table=false}){
 const star=x=>held(x)?<label className="tick favorite" onClick={e=>e.stopPropagation()}><input type="checkbox" aria-label={'Favorite '+x.title} disabled={pending} checked={isFavorite(x)} onChange={e=>favorite(x,e.target.checked)}/>Favorite</label>:null
 const tick=x=>testable(x)?<label className="tick" onClick={e=>e.stopPropagation()}><input aria-label={'Tested '+x.title} type="checkbox" checked={tested(x)} onChange={e=>mark(x,e.target.checked)}/>Tested</label>:null
 if(!items.length)return <p>No matching copies</p>
 return table?<div className="scroll"><table><thead><tr>{['Title','Platform','Status','Favorite','Test','Purchase','Cost','Estimate'].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{items.map(x=><tr key={x.id} onClick={()=>edit(x)}><td><button>{thumbnail(x,index)&&<img loading="lazy" alt="" className="miniArt" src={thumbnail(x,index)}/>} {x.title}</button></td><td>{x.platform}</td><td>{x.status}</td><td>{star(x)}</td><td>{tick(x)}{testable(x)&&<Badge text={x.test}/>}</td><td>{x.lot}</td><td>{display(m.basis.get(x.id),fx,mode)}</td><td>{display(x.value?cents(x.value):null,fx,mode)}</td></tr>)}</tbody></table></div>:<div className="grid">{items.map((x,i)=><article className="card" key={x.id}><button className="openCard" onClick={()=>edit(x)}><Cover x={x} i={i} index={index}/><div><small>{[hardware(x)?x.model||x.category:x.platform,x.region].filter(Boolean).join(' · ')}</small><h4>{x.title}</h4>{!hidden&&priceLabel(x,m,fx,mode)}<div className="row">{wanted(x)?<><small>{x.channel||x.format||x.category}</small><Badge text={x.status}/></>:<>{testable(x)&&<Badge text={x.test}/>}<small>{x.status}</small></>}</div></div></button><div className="cardChecks">{tick(x)}{star(x)}</div></article>)}</div>
}
function Preferences({d,save,latest,backup}){
 const [s,S]=useState(()=>({...d.settings,category:[...new Set(['Physical','Digital',...(d.settings.category||'').split(',').map(v=>categoryLabel({category:v.trim()})).filter(Boolean)])].join(', ')}))
 const [logos,Logo]=useState((d.gallery||[]).filter(p=>p.side==='Logo'))
 const [name,Name]=useState(d.name||'Shelfside')
 return <><section className="panel"><h2>System name & logo</h2><label>System name<input maxLength={48} value={name} onChange={e=>Name(e.target.value)}/></label><p>Shown on the sign-in screen, browser tab and navigation. Use a square PNG or JPEG. Anyone who can reach sign-in can see this logo.</p>
 <Photos pics={logos} collection logo set={Logo}/>
 <button className="green" onClick={()=>save({...d,name:name.trim()||'Shelfside',gallery:[...(d.gallery||[]).filter(p=>p.side!=='Logo'),...logos]})}>Save branding</button></section>
 <section className="panel"><h2>Customize inventory</h2><p>Separate choices with commas. Existing records keep their original labels. Built-in report rules use the original status names.</p><div className="form">{Object.keys(s).map(k=><Field key={k} k={k} x={s} set={S} area={k==='fields'} />)}</div><button className="green" onClick={()=>save({...d,settings:s})}>Save settings</button></section><Transfer d={d} save={save}/><section className="panel"><h2>Database backups</h2><p>Daily while running · 30 latest snapshots<br/>{latest||'No snapshot yet'}</p><button onClick={backup}>Back up now</button></section></>
}
function Gallery({d,save}){
 const [pics,S]=useState((d.gallery||[]).filter(p=>!['Logo','Cover'].includes(p.side)))
 return <section className="panel"><h2>Collection photos</h2><p>Choose Shelf or Collection to add photos to your gallery. Save to keep changes.</p><Photos pics={pics} collection set={S}/><button className="green" onClick={()=>save({...d,gallery:[...pics,...(d.gallery||[]).filter(p=>['Logo','Cover'].includes(p.side))]})}>Save gallery</button></section>
}
function pref(k,v?){try{if(v)localStorage.setItem(k,v);return localStorage.getItem(k)}catch{return null}}
function App(){
 const [hidden,Hide]=useState(()=>pref('hideFinancials')==='yes')
 const [expanded,Expand]=useState(false)
 const [showRecent,ShowRecent]=useState(false),[pending,Pending]=useState(false)
 const [pack,Pack]=useState([])
 const [mode,Mode]=useState(pref('money')||'PHP')


 const [d,D]=useState(null),[config,C]=useState({}),[page,Page]=useState('Overview'),[draft,E]=useState(null),[message,M]=useState(''),[filters,F]=useState({}),[sort,S]=useState('Record order'),[table,T]=useState(false),[advanced,A]=useState(false),[loading,L]=useState(true)
 const [brand,Brand]=useState({name:'Shelfside',icon:'/icon.svg'})
 function updateBrand(b){Brand(b);document.title=b.name}
 async function load(){try{updateBrand(await api('brand'))}catch{}
 try{const r=await api('library');D(r.doc);C(r);api('covers').then(Pack).catch(()=>toast('Cover library unavailable'))}catch(e){if(e.message!=='Sign in again')M(e.message)}finally{L(false)}}
 useEffect(()=>{load();navigator.serviceWorker?.register('/sw.js').catch(()=>{})},[])
 const {design,change}=useAppearance(d?.appearance||{...preset(brand.world),...brand.theme,motion:brand.motion!==false})
 const favicon=tabIcon(design,brand.icon)
 React.useLayoutEffect(()=>{
  document.querySelector('link[rel=icon]').href=favicon
 },[favicon])
 const dark=design.dark
 const pixels=design.icons==='Pixel'
 function toast(s){M(s);setTimeout(()=>M(''),3200)}
 if(loading)return <main>Opening your collection…</main>
 if(!d)return <Welcome design={design} brand={{...brand,icon:favicon}} message={message} onLogin={async password=>{try{await api('login',{password});M('');await load()}catch(e){M(e.message)}}}/>
 const fx=config.fx
 const currency=<div className="row currency"><select aria-label="Collection currency" value={fx?mode:'PHP'} onChange={e=>{Mode(e.target.value);pref('money',e.target.value)}}><option>PHP</option>{fx&&<><option>USD</option><option value="Both">PHP + USD</option></>}</select>{fx?<small>US$1 = ₱{fx.rate} · {fx.date} · Frankfurter reference</small>:<button onClick={async()=>{const fx=await api('fx');if(fx)C({...config,fx});else alert('Exchange rate unavailable')}}>Load USD rate</button>}</div>
 const index=indexCovers(pack,d.gallery)
 const m=books(d)
 async function save(next,upload=null){
  try{books(next);D(upload?await saveVideo(next,upload):await api('library',next));E(null);updateBrand(await api('brand'));toast('Saved locally')}catch(e){alert(e.message)}
 }
 function go(p,f={}){Page(p);F(f);window.scrollTo(0,0)}
 const wants=page==='Wishlist'||page==='Market Finds',finds=page==='Market Finds'
 const units=page==='Hardware',gear=page==='Accessories'
 const subset=d.items.filter(x=>wants?x.status===(finds?'Market find':'Wishlist'):!wanted(x)&&(page==='All'||section(x)===page))
 function edit(x){E({view:!!x,kind:'items',index:d.items.indexOf(x),x:x||{id:crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),category:units?'Console':gear?'Accessory':page==='Other'?'Trading card':'Game',medium:units?'Hardware':gear?'Accessory':'',test:'Untested',status:finds?'Market find':wants?'Wishlist':'Kept',channel:finds?'Facebook Marketplace':'',photos:[]}})}
 function lot(id){const i=d.lots.findIndex(l=>l.id===id);E({kind:'lots',index:i,x:d.lots[i]||{mode:'Unallocated'}})}
 function mark(x,yes){
  if(!yes&&!confirm('Reset the current result to Untested? The prior result will remain in history.'))return
  const changed=stamp(toggleTest(x,yes),yes?'Tested · result pending':'Reset from '+x.test+' to Untested')
  save({...d,items:d.items.map(i=>x===i?changed:i)})
 }
 const rules={'Awaiting test':x=>held(x)&&testable(x)&&!tested(x),Defective:x=>held(x)&&defect(x),'Available for sale':x=>held(x)&&available(x),Duplicates:x=>!wanted(x)&&d.items.some(y=>!wanted(y)&&duplicate(x,y))}
 async function favorite(x,on){
  Pending(true)
  try{
   const updated={...x,favoriteAt:on?new Date().toISOString():''}
   await save({...d,items:d.items.map(item=>item.id===x.id?updated:item)})
   ShowRecent(false)
  }finally{Pending(false)}
 }
 const filterValue=(x,k)=>k==='favorite'?(isFavorite(x)?'Favorites':''):k==='category'?categoryLabel(x):x[k]
 const filtered=subset.filter(x=>Object.entries(filters).every(([k,v])=>!v||(k==='search'?[categoryLabel(x),...Object.values(x)].join(' ').toLowerCase().includes(v.toLowerCase()):k==='group'?rules[v](x):filterValue(x,k)===v)))
 const date=x=>purchaseDate(x,d.lots)
 const compare={Title:(a,b)=>a.title.localeCompare(b.title),'Newest purchase':(a,b)=>date(b).localeCompare(date(a)),'Highest estimate':(a,b)=>cents(b.value)-cents(a.value)}
 if(compare[sort])filtered.sort(compare[sort])
 const {items:recent,count:favoriteCount,featured}=shelfItems(m.stock,showRecent)
 const nav=Object.entries(navigation)
 const home=className=><a className={className} href="/" aria-label={brand.name+' home'} onClick={e=>{e.preventDefault();go('Overview')}}><img src={favicon} alt=""/><span>{brand.name}</span></a>
 return <><aside>{home('brand')}<nav>{nav.map(([name,Icon])=><button key={name} aria-label={name} className={(headings[page]?'Inventory':page)===name?'active':''} onClick={()=>go(name)}><MenuIcon {...{name,design,Icon}}/><span>{name}</span></button>)}</nav><div className="foot"><span/> Private library<br/><small>PHP · Asia/Manila</small></div></aside>
 <main><header className="top"><h1>{home('mobileBrand')}{headings[page]?'Inventory':page}</h1><div className="row"><QuickSearch {...{d,index,edit,lot,pixels}}/><button title="Switch theme" onClick={()=>change({dark:!dark})}>{pixels?<Pixel name={dark?'Sun':'Moon'}/>:dark?<Sun/>:<Moon/>}</button><button title="Sign out" onClick={async()=>{await api('logout',{});location.reload()}}>{pixels?<Pixel name="Exit"/>:<LogOut/>}</button><button className="green" onClick={()=>page==='Lots'?lot(null):edit(null)}>{page==='Lots'?<Plus/>:pixels?<Pixel name="Camera"/>:<Camera/>}{page==='Lots'?'New lot':finds?'Save find':wants?'Add wish':units?'Add unit':gear?'Add accessory':page==='Other'?'Add item':'Add copy'}</button></div></header>
 {page==='Overview'&&<>
 <section className="hero"><Backdrop design={design}/><div className="heroText"><small>COLLECTION SUMMARY</small><h1>{m.stock.length} {m.stock.some(hardware)?(m.stock.length===1?'item':'items'):(m.stock.length===1?'copy':'copies')} on hand</h1><p>{m.stock.filter(x=>x.status==='Kept').length} kept　 /　 {m.stock.filter(available).length} for sale　 /　 {m.lots.length} {m.lots.length===1?'purchase':'purchases'}</p><button onClick={()=>go('Reports')}>View reports {pixels?<Pixel name="Arrow"/>:<ArrowRight/>}</button><Pip world={design.world}/></div></section>
 <div className="overview"><Metrics m={m} hidden={hidden} toggle={()=>{pref('hideFinancials',hidden?'no':'yes');Hide(!hidden)}}/></div>
 <div className="tasks">{Object.entries(rules).map(([k,fn])=><button key={k} onClick={()=>go('All',{group:k})}><b>{d.items.filter(fn).length}</b>{k}<ChevronRight/></button>)}</div>
 <CollectionReview hidden={hidden} world={design.world} d={d} ready={config.reviewReady}/>
 <header className="shelfHeader"><h2>{featured?'Favorites':'Recently added'}</h2><div className="row">
 {favoriteCount>0&&<button onClick={()=>ShowRecent(featured)}>{featured?'Recently added':'Favorites'}</button>}
 <button onClick={()=>Expand(!expanded)}>{expanded?'Compact view':'Show details'}</button>
 <button onClick={()=>go('All',featured?{favorite:'Favorites'}:{})}>View all <ArrowRight/></button></div></header>
 {expanded?<>{!hidden&&currency}<Shelf hidden={hidden} index={index} items={recent} {...{edit,m,fx,mode,mark,favorite,pending}}/></>:<div className="miniShelf" aria-label="Collection shelf">{recent.map((x,i)=><button className="openCard" key={x.id} onClick={()=>edit(x)} title={x.title}><Cover x={x} i={i} index={index}/><span>{x.title}</span></button>)}{!recent.length&&<p>No copies on hand</p>}</div>}</>}
 {wants&&<p>{finds?'Save Marketplace screenshots, asking prices and listing links. Compare with your target before buying.':'Track the editions you want and how much you would pay.'} These records are excluded from owned inventory and purchase totals.</p>}
 {headings[page]&&<InventoryTabs items={d.items} {...{page,go,pixels}}/>}
 {(headings[page]||wants)&&<><div className="row tools"><div className="search"><Search/><input placeholder={gear?"Search accessories, models, serials…":units?"Search units, models, serials…":"Search titles, codes, tags…"} value={filters.search||''} onChange={e=>F({...filters,search:e.target.value})}/></div><select aria-label="Sort" value={sort} onChange={e=>S(e.target.value)}>{['Record order',...Object.keys(compare)].map(k=><option key={k}>{k}</option>)}</select>{!wants&&<button aria-pressed={!!filters.favorite} className={filters.favorite?"green":""} onClick={()=>F({...filters,favorite:filters.favorite?"":"Favorites"})}><Heart/>Favorites</button>}<button onClick={()=>A(!advanced)}><SlidersHorizontal/>Filters</button>{!wants&&<button onClick={()=>T(!table)}>{table?<LayoutGrid/>:<List/>}{table?'Cards':'Table'}</button>}</div>
 {advanced&&<div className="form panel">{['group','category','platform',...(units||gear?['maker','model','color']:[]),...(gear?['accessoryType','connection','connector','originType']:[]),'region','test','status','lot','location','format'].map(k=><Field key={k} k={k} x={filters} set={F} strict list={k==='group'?Object.keys(rules):[...new Set(subset.map(x=>filterValue(x,k)).filter(Boolean))]}/>)}</div>}
 <header><p>{filtered.length} records · {Object.values(filters).filter(Boolean).join(' / ')}</p><button onClick={()=>F({})}>Reset</button></header>{currency}<Shelf index={index} items={filtered} {...{edit,m,table:table&&!wants,fx,mode,mark,favorite,pending}}/></>}
 {page==='Lots'&&<Lots m={m} edit={lot}/>}
 {page==='Gallery'&&<CoverLibrary key={'art'+d.version} {...{d,save,pack,index}}/>}
 {page==='Gallery'&&<Gallery key={d.version} {...{d,save}}/>}
 {page==='Reports'&&<Reports {...{m,d}}/>}
 {page==='Owner info'&&<Owner key={d.version} {...{d,design,save}} back={()=>go('Admin')}/>}
 {page==='Admin'&&<div className="row"><button onClick={()=>go('Owner info')}><Pixel name="Heart"/>Owner info</button><strong>{d.owner?.name}</strong></div>}
 {page==='Admin'&&<Appearance {...{design,change,nav,d,save}}/>}
 {page==='Admin'&&<AISettings ai={config.ai} change={ai=>{C({...config,ai});toast('AI settings saved')}}/>}
 {page==='Admin'&&<Preferences key={d.version} {...{d,save}} latest={config.latest} backup={async()=>{try{C({...config,latest:await api('backup',{})});toast('Backup verified')}catch(e){alert(e.message)}}}/>}
 {page==='Admin'&&<Restore key={'restore'+d.version} d={d}/>}
 </main>{draft?.view?<ItemView x={draft.x} {...{d,index,m,fx,mode}} close={()=>E(null)} edit={()=>E({...draft,view:false})}/>:draft&&<Editor {...{draft,d,save,config,index}} close={()=>E(null)} ollama={config.ollama}/>}{message&&<div className="toast">{message}</div>}</>
}
createRoot(document.getElementById('root')).render(<App/>)
