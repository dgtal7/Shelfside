export const meta=['title','japanese','platform','region','publisher','year','code','barcode']
export const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
export function pick(x){
 return Object.fromEntries(meta.filter(k=>x[k]&&['string','number'].includes(typeof x[k])).map(k=>[k,String(x[k])]))
}
export function matches(scan,items){
 const code=scan.text.match(/\b(?:T|GS|MK|HDR|HSS)\s*[-–]?\s*\d{3,6}[A-Z]?\b/i)?.[0]
 const raw=normalize(scan.text+' '+scan.barcode)
 const found=items.filter(x=>[x.title,x.japanese,x.barcode,x.code].some(s=>normalize(s).length>=3&&raw.includes(normalize(s))))
 const candidates=[...found.map(pick),...(scan.items||[]).map(pick)]
 if(scan.text||scan.barcode)candidates.push(pick({title:scan.text,code,barcode:scan.barcode.split('\n')[0],platform:/sega saturn|セガサターン/i.test(scan.text)?'Sega Saturn':''}))
 return candidates
}
