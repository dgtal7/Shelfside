import {books} from './books.ts'
import {tested,testable,defect} from './testing.ts'
const count=(n,word,plural=word+'s')=>n+' '+(n===1?word:plural)
function breakdown(rows,field){
 const groups=new Map<string,number>()
 for(const x of rows){
  const label=String(x[field]||'').trim().slice(0,60)
  if(label)groups.set(label,(groups.get(label)||0)+1)
 }
 return [...groups.entries()].sort((a,b)=>b[1]-a[1])
}
export function collectionFacts(doc){
 const {stock,total,cash,valued,value}=books(doc)
 const tests=stock.filter(testable)
 const grouped=new Map<string,number>()
 for(const x of stock){
  const id=[x.category,x.title,x.platform,x.region].map(s=>String(s||'').normalize('NFKC').trim().toLowerCase()).join('|')
  grouped.set(id,(grouped.get(id)||0)+1)
 }
 return {held:stock.length,kept:stock.filter(x=>x.status==='Kept').length,
  forSale:stock.filter(x=>['Listed','For sale'].includes(x.status)).length,
  defective:stock.filter(defect).length,working:tests.filter(x=>x.test==='Working').length,
  untested:tests.filter(x=>!tested(x)).length,testable:tests.length,
  repeatedEditions:[...grouped.values()].filter(n=>n>1).length,
  categories:breakdown(stock,'category'),platforms:breakdown(stock,'platform'),regions:breakdown(stock,'region'),
  lots:doc.lots.length,allPurchaseCentavos:total,netProceedsCentavos:cash,estimatedCentavos:value,estimatedCount:valued.length}
}
export function offlineReview(f){
 const n=f.held
 if(!n)return {summary:'No items are on hand yet. Add your first copy to start the review.',roast:'The shelf is looking suspiciously well organized.'}
 const [platform,qty]=f.platforms[0]||[]
 const [region,regionQty]=f.regions[0]||[]
 const allSame=qty===n
 const unit=f.categories.length===1&&f.categories[0][0]==='Game'&&f.categories[0][1]===n?'game':'item'
 const lead=allSame&&regionQty===n?count(n,unit)+' on hand, all for '+platform+' ('+region+').':
  count(n,unit)+' on hand'+(f.categories.length?' across '+count(f.categories.length,'category','categories'):'')+'.'+(platform?' The largest platform is '+platform+' ('+qty+').':'')
 const details=f.kept+' kept, '+f.forSale+' for sale.'+(f.testable?' '+f.working+' working, '+f.defective+' defective, '+f.untested+' awaiting testing.':'')
 const line=f.untested>n/2&&platform&&allSame
  ?'You’ve got '+n+' '+platform+' '+(unit==='game'?'games':'items')+' and '+f.untested+' mysteries. Apparently the real final boss is the power button.'
  :f.repeatedEditions?'You have '+count(f.repeatedEditions,'edition')+' in duplicate. Even your backups have a physical release.'
  :f.untested?'Your testing queue has '+count(f.untested,'item')+'. I see you’re saving the gameplay for the sequel.'
  :allSame&&n>1?'If '+platform+' had a loyalty card, you’d be legally entitled to the building.'
  :f.categories.length>2?'Your '+count(f.categories.length,'category','categories')+' are one display case away from charging admission.'
  :'You’ve cataloged '+count(n,'item')+'. Now the shelf has better documentation than most software.'
 return {summary:lead+' '+details,roast:line}
}
