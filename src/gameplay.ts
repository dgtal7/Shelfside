export const clipLimit=100*1024*1024
export function youtubeLink(input){
 try{
  const u=new URL(input.trim())
  if(u.protocol!=='https:')return ''
  const host=u.hostname.replace(/^(www|m|music)\./,'')
  const [,type,path]=u.pathname.split('/')
  const id=host==='youtu.be'?type:host==='youtube.com'?(type==='watch'?u.searchParams.get('v'):['shorts','live','embed'].includes(type)?path:''):''
  if(!id||!/^[\w-]{11}$/.test(id))return ''
  const t=u.searchParams.get('t')
  return 'https://www.youtube.com/watch?v='+id+(t&&/^[0-9hms]{1,16}$/.test(t)?'&t='+t:'')
 }catch{return ''}
}
export const videoLinks=text=>String(text||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
export function suggestions(x){
 const q=x.title?.trim()||x.japanese?.trim()
 if(!q)return []
 return [['Gameplay',q,'gameplay'],['Full playthrough',q,'longplay no commentary'],['Japanese gameplay',x.japanese||q,'プレイ動画']].map(([label,title,term])=>({
  label,url:'https://www.youtube.com/results?search_query='+encodeURIComponent([title,x.platform,term].filter(Boolean).join(' '))
 }))
}
