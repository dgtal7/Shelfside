export const soldFields=['sale','received','fees','shipping','packaging','discount','refund','expenses']
export const blank=v=>v==null||v===''
export function cents(v){
 if(blank(v))return 0
 const m=/^(\d{1,10})(?:\.(\d{1,2}))?$/.exec(String(v))
 if(!m)throw Error('Enter nonnegative PHP with up to two decimals')
 return Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'))
}
export function sum(rows,fn){
 const n=rows.reduce((s,x)=>s+fn(x),0)
 if(!Number.isSafeInteger(n))throw Error('Amount out of range')
 return n
}
export const sold=x=>['Sold','Returned'].includes(x.status)&&!blank(x.sale)
export const wanted=x=>['Wishlist','Market find'].includes(x.status)
export const held=x=>!wanted(x)&&!['Sold','Disposed','Traded','Given away','Wishlist'].includes(x.status)
export const net=x=>sold(x)?cents(x.sale)+cents(x.received)-sum(soldFields.slice(2),k=>cents(x[k])):0
export const cost=l=>cents(l.price)+cents(l.freight)+cents(l.extra)
export function split(total,weights){
 if(!weights.length)return []
 const den=BigInt(sum(weights,x=>x))
 if(!den)throw Error('Enter estimated values for weighting')
 const products=weights.map(w=>BigInt(w)*BigInt(total))
 const parts=products.map(p=>Number(p/den))
 const rank=products.map((p,i)=>({i,r:p%den})).sort((a,b)=>Number(b.r-a.r))
 const remainder=total-sum(parts,x=>x)
 for(let i=0;i<remainder;i++)parts[rank[i].i]++
 return parts
}
export function books(d){
 for(const rows of [d.items,d.lots]){
  if(rows.some(x=>typeof x.id!=='string'||!x.id.trim())||new Set(rows.map(x=>x.id)).size!==rows.length)throw Error('IDs must be unique')
 }
 const basis=new Map()
 for(const x of d.items){
  if(!x.title?.trim())throw Error('Title required')
  if(x.lot&&!d.lots.some(l=>l.id===x.lot))throw Error('Unknown purchase ID')
  if(x.lot&&wanted(x))throw Error('Wishlist cannot have a purchase')
  for(const k of [...soldFields,'value','asking','target','offer','allocation'])cents(x[k])
  if(x.status==='Sold'&&blank(x.sale))throw Error('Enter sale price')
  if(!sold(x)&&soldFields.some(k=>!blank(x[k])))throw Error('Select Sold or Returned for recorded sales')
 }
 const metrics=items=>{
  const sales=items.filter(sold), stock=items.filter(held),valued=stock.filter(x=>!blank(x.value))
  const cash=sum(sales,net)
  const profit=sales.some(x=>x.status==='Sold'&&!basis.has(x.id))?null:cash-sum(sales,x=>x.status==='Sold'?basis.get(x.id):0)
  return {cash,profit,stock,valued,value:valued.length?sum(valued,x=>cents(x.value)):null}
 }
 const lots=d.lots.map(l=>{
  const items=d.items.filter(x=>x.lot===l.id),total=cost(l)
  if(blank(l.price))throw Error('Enter total purchase price')
  if(!['Equal','Weighted','Manual','Unallocated'].includes(l.mode))throw Error('Unknown allocation')
  if(l.mode!=='Unallocated'){
   if(!items.length)throw Error('Add copies before allocating')
   if(l.mode==='Weighted'&&items.some(x=>blank(x.value)))throw Error('Estimate every copy first')
   const a=l.mode==='Manual'?items.map(x=>cents(x.allocation)):split(total,items.map(x=>l.mode==='Equal'?1:cents(x.value)))
   if(l.mode==='Manual'&&items.some(x=>blank(x.allocation))||sum(a,x=>x)!==total)throw Error('Enter all shares to match landed cost')
   items.forEach((x,i)=>basis.set(x.id,a[i]))
  }
  const m=metrics(items)
  if(items.length&&items.every(x=>x.status==='Sold'))m.profit=m.cash-total
  return {...l,...m,total,items}
 })
 const all=metrics(d.items)
 if(all.profit===null&&lots.every(l=>l.profit!==null)&&!d.items.some(x=>!x.lot&&sold(x)))all.profit=sum(lots,l=>l.profit)
 return {...all,lots,basis,total:sum(lots,l=>l.total)}
}
