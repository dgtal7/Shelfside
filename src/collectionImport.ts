import Papa from 'papaparse'
import {inflateRawSync,crc32} from 'node:zlib'
import {randomUUID} from 'node:crypto'
import {toPeso} from './fx.ts'
import {wanted} from './books.ts'

const limit=16*1024*1024
// PriceCharting sends one CSV in a ZIP with a data descriptor. Read sizes
// from the central directory and never extract a path to disk.
function csvBytes(raw){
 if(raw.length>limit)throw Error('PriceCharting files must be under 16 MB')
 if(raw.toString('hex',0,4)!=='504b0304')return raw
 try{
  const end=raw.lastIndexOf(Buffer.from('504b0506','hex'))
  if(end<30||raw.readUInt16LE(end+10)!==1)throw Error()
  const c=raw.readUInt32LE(end+16)
  const word=n=>raw.readUInt16LE(c+n),long=n=>raw.readUInt32LE(c+n)
  const start=30+raw.readUInt16LE(26)+raw.readUInt16LE(28)
  if(long(0)!==0x02014b50||long(42)!==0||word(8)&1||![0,8].includes(word(10))||
   !/\.csv$/i.test(raw.toString('utf8',c+46,c+46+word(28)))||long(24)>limit||start+long(20)>c)throw Error()
  const bytes=raw.subarray(start,start+long(20))
  const data=word(10)===8?inflateRawSync(bytes,{maxOutputLength:limit}):bytes
  if(data.length!==long(24)||crc32(data)!==long(16))throw Error()
  return data
 }catch{throw Error('Use the original PriceCharting ZIP containing one CSV, or choose the extracted CSV.')}
}
const clean=s=>String(s||'').trim().toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,'')
const names={gameboy:'Nintendo Game Boy',gameboycolor:'Nintendo Game Boy Color',gameboyadvance:'Nintendo Game Boy Advance',nes:'NES',snes:'SNES',saturn:'Sega Saturn',playstation:'Sony PlayStation',playstation2:'Sony PlayStation 2',playstation3:'Sony PlayStation 3',playstation4:'Sony PlayStation 4',playstation5:'Sony PlayStation 5',gamecube:'Nintendo GameCube',wii:'Nintendo Wii',dreamcast:'Sega Dreamcast'}
const regions={JP:'Japan',PAL:'PAL',EU:'Europe',US:'USA'}
const formats={'Item only':'Loose','Item, Box, and Manual':'Complete','New Item, Box, and Manual':'Sealed','Item and Box':'Boxed'}
function platform(label){
 const parts=/^(JP|PAL|EU|US)\s+(.+)$/i.exec(label)
 const base=parts?parts[2]:label
 return {platform:names[clean(base)]||base,region:parts?regions[parts[1].toUpperCase()]:''}
}
const matchKey=x=>clean(x.title)+'|'+clean(platform(x.platform||'').platform)
export function parseCollection(raw,library){
 const text=new TextDecoder('utf-8',{fatal:true}).decode(csvBytes(raw))
 const parsed=Papa.parse(text,{header:true,delimiter:',',skipEmptyLines:'greedy',transformHeader:k=>k.trim().toLowerCase()})
 const required=['id','product-name','console-name','include-string','quantity','price-in-pennies']
 if(parsed.errors.length||!parsed.data.length||required.some(k=>!parsed.meta.fields.includes(k)))throw Error('Expected a PriceCharting collection export with product names, quantities, inclusions and prices in pennies.')
 const owned=library.items.filter(x=>!wanted(x))
 const ids=new Set(owned.map(x=>String(x.pcId||''))),titles=new Set(owned.map(matchKey))
 const seen=new Set(),rows=[]
 let documentSize=Buffer.byteLength(JSON.stringify(library))
 for(const [i,r] of parsed.data.entries()){
  const count=Number(r.quantity),title=r['product-name'].trim(),system=r['console-name'].trim()
  const price=r['price-in-pennies']||'',cost=r['cost-basis-in-pennies']||''
  const date=r['date-purchased']||''
  if(!title||!system||!/^\d+$/.test(r.id)||!/^\d+$/.test(r.quantity)||count<1||count+rows.length>10000||
   ![price,cost].every(v=>/^\d{0,12}$/.test(v))||date&&!/^\d{4}-\d\d-\d\d$/.test(date))throw Error('Check collection row '+(i+2)+' or split files over 10,000 copies.')
  const x={title,...platform(system),pcId:r.id,format:formats[r['include-string']]||r['include-string'],condition:r['condition-string']||'',
   category:/\b(cards?|tcg|pokemon card|yugioh|magic the gathering)\b/i.test(system)?'Trading card':'Game',
   notes:r.notes||'',purchaseDate:date,test:'Untested',status:'Kept',photos:[],
   pcSource:JSON.stringify(r)}
  // Do not let a single large notes field multiply into an unsaveable library.
  documentSize+=(Buffer.byteLength(JSON.stringify(x))+200)*count
  if(documentSize>38_000_000)throw Error('This collection exceeds the library document size limit.')
  const key=matchKey(x)
  const duplicate=ids.has(r.id)||titles.has(key)||seen.has(r.id)
  seen.add(r.id)
  for(let n=1;n<=count;n++)rows.push({x,duplicate,price,cost,number:n,count})
 }
 return {rows,sourceRows:parsed.data.length}
}
export function appendCollection(doc,preview,selection,fx){
 if(!Array.isArray(selection)||!selection.length||new Set(selection).size!==selection.length)throw Error('Select distinct copies first')
 const items=selection.map(i=>{
  if(!Number.isInteger(i)||!preview.rows[i])throw Error('Invalid copy selection')
  const {x,price}=preview.rows[i]
  const copy={...x,id:randomUUID()}
  if(fx&&Number(price)>0){
   const cents=toPeso(Number(price),fx.rate)
   copy.value=(cents/100).toFixed(2)
   copy.quoteNote='PriceCharting export · USD '+(Number(price)/100).toFixed(2)+' · PHP/USD '+fx.rate+' · '+fx.date
  }
  return copy
 })
 return {...doc,items:[...doc.items,...items]}
}
