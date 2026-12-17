import React,{useState} from 'react'
import Papa from 'papaparse'
import {api,money} from './forms.tsx'
import {cents,blank,wanted} from './books.ts'
import {toPeso,toDollar,quote} from './fx.ts'
import {priceCondition} from './entryOptions.ts'
const usd=n=>'$'+(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
export function display(n,fx,mode){
 if(n==null)return '—'
 if(!fx||mode==='PHP')return money(n)
 const converted=usd(toDollar(n,fx.rate))
 return mode==='USD'?converted:money(n)+' / '+converted
}
export function priceLabel(x,m,fx,mode){
 if(wanted(x)){
  const find=x.status==='Market find'
  return <div className="price"><span>Target<b>{display(blank(x.target)?null:cents(x.target),fx,mode)}</b></span><span>{find?'Asking':'Estimate'}<b>{display(blank(find?x.offer:x.value)?null:cents(find?x.offer:x.value),fx,mode)}</b></span>{find&&!blank(x.offer)&&!blank(x.target)&&<b>{cents(x.offer)<=cents(x.target)?'Within target':'Over target'}</b>}</div>
 }
 const price=m.basis.get(x.id)
 return <div className="price"><span>Cost<b>{price==null&&x.lot?'Unallocated':display(price,fx,mode)}</b></span><span>Estimate<b>{display(blank(x.value)?null:cents(x.value),fx,mode)}</b></span></div>
}
export function Pricing({x,set,config}){
 const {fx,pc}=config
 const [override,G]=useState(x.gradeKey)
 const grade=override||priceCondition(x.format)
 const initial=React.useRef(x.format)
 React.useEffect(()=>{if(x.format!==initial.current)G(null);initial.current=x.format},[x.format])
 const [row,R]=useState(null),[amount,U]=useState(''),[file,F]=useState(false)
 const choose=r=>{R(r);U('')}
 async function lookup(){
  if(!confirm('Send only this product ID to PriceCharting for a USD quote?'))return
  try{F(false);choose(await api('quote',{id:x.pcId}))}catch(e){alert(e.message)}
 }
 function read(e){
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  if(!x.pcId)return alert('Enter product ID first')
  let found=false
  Papa.parse(f,{header:true,skipEmptyLines:true,step:({data},parser)=>{
   if(String(data.id)!==x.pcId)return
   found=true;parser.abort()
   try{
    for(const key of ['loose-price','cib-price','new-price']){
     const s=String(data[key]||'').replace(/[$,]/g,'').trim()
     data[key]=s?cents(s):null
    }
    F(true);choose(data)
   }catch{alert('Check CSV dollar prices')}
  },complete:()=>{if(!found)alert('ID missing from file')},error:e=>alert(e.message)})
 }
 let n=null,peso=null
 try{n=row?quote(row,grade):amount?cents(amount):null;if(n!==null&&fx)peso=toPeso(n,fx.rate)}catch{}
 const compatible=!row||String(row.id)===x.pcId
 return <details className="wide pricing"><summary>PriceCharting & USD conversion</summary>
 <p>{fx?'US$1 = ₱'+fx.rate+' · Frankfurter · '+fx.date:'Exchange rate unavailable. Enter PHP manually.'}</p>
 {x.quoteNote&&<p>Last quote · {x.quoteNote}</p>}
 <div className="form"><label>PriceCharting product ID<input value={x.pcId||''} inputMode="numeric" onChange={e=>{R(null);set({...x,pcId:e.target.value})}}/></label>
 <label>Price condition<select value={grade} onChange={e=>G(e.target.value)}><option value="loose-price">Loose / disc</option><option value="cib-price">Complete in box</option><option value="new-price">New / sealed</option></select></label></div>
 <div className="row">{pc?<button onClick={lookup}>Fetch PriceCharting quote</button>:<small>API token absent · use a price file or manual USD.</small>}
 <label className="btn">Read USD CSV<input hidden type="file" accept=".csv" onChange={read}/></label></div>
 <small>CSV columns id, product-name, console-name, loose-price, cib-price, new-price. Prices in dollars.</small>
 <p>{row&&[row['product-name'],row['console-name']].join(' · ')} {row&&!n&&'No quote for selected condition'}</p>
 <label>USD quote<input inputMode="decimal" value={row&&n?(n/100).toFixed(2):amount} onChange={e=>{R(null);U(e.target.value)}}/></label>
 <p>Check edition, region and condition. Defective copies may be worth less. A guide price is not a sale.</p>
 {peso!==null&&compatible&&<button className="green" onClick={()=>set({...x,value:(peso/100).toFixed(2),gradeKey:grade,quoteNote:[row?'PriceCharting '+(file?'CSV':'API')+' #'+row.id:'Manual USD',grade,usd(n),money(peso),'FX '+fx.rate,fx.date].join(' · ')})}>Use estimate {usd(n)} → {money(peso)}</button>}
 </details>
}
