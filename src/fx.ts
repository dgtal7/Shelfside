const scale=100000000n
function rateUnits(rate){
 const s=String(rate)
 if(!/^\d{1,4}(\.\d{1,8})?$/.test(s)||Number(rate)<=0)throw Error('Missing USD/PHP reference rate')
 const [whole,fraction='']=s.split('.')
 return BigInt(whole)*scale+BigInt(fraction.padEnd(8,'0'))
}
function round(a,b){
 const n=Number((a+b/2n)/b)
 if(!Number.isSafeInteger(n))throw Error('Amount out of range')
 return n
}
export const toPeso=(usd,rate)=>round(BigInt(usd)*rateUnits(rate),scale)
export const toDollar=(php,rate)=>round(BigInt(php)*scale,rateUnits(rate))
export function quote(product,grade){
 const amount=product[grade]
 if(!['loose-price','cib-price','new-price'].includes(grade)||!Number.isSafeInteger(amount)||amount<=0)throw Error('No usable price for this grade')
 return amount
}
