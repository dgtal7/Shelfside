import fs from 'node:fs'
import {toPeso} from './fx.ts'
const path='/data/rate.json'
export function cached(){
 try{return JSON.parse(fs.readFileSync(path,'utf8'))}catch{return null}
}
export async function exchange(){
 const last=cached()
 if(last&&Date.now()-last.updated<86400000)return last
 try{
  const r=await fetch('https://api.frankfurter.dev/v2/rates?base=USD&quotes=PHP',{redirect:'error',signal:AbortSignal.timeout(8000)})
  const [row]=await r.json()
  if(row.quote!=='PHP'||row.base!=='USD'||!/^\d{4}-\d{2}-\d{2}$/.test(row.date))throw Error()
  toPeso(100,row.rate)
  const result={date:row.date,rate:row.rate,updated:Date.now()}
  fs.writeFileSync(path,JSON.stringify(result))
  return result
 }catch{return last}
}
let next=0
export const configured=()=>fs.existsSync('/keys/pricecharting.token')
export async function product(id){
 if(!configured())throw Error('API token not configured')
 if(!/^\d{1,15}$/.test(id))throw Error('Enter the numeric PriceCharting ID')
 if(Date.now()<next)throw Error('Wait two seconds before another lookup')
 next=Date.now()+2000
 try{
  const url=new URL('https://www.pricecharting.com/api/product')
  url.searchParams.set('t',fs.readFileSync('/keys/pricecharting.token','utf8').trim())
  url.searchParams.set('id',id)
  const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(12000)})
  const row=await response.json()
  if(!response.ok||row.status!=='success'||String(row.id)!==String(id))throw Error()
  return Object.fromEntries(['id','product-name','console-name','loose-price','cib-price','new-price'].map(k=>[k,row[k]]))
 }catch{throw Error('PriceCharting lookup failed. Check ID, token and subscription.')}
}
