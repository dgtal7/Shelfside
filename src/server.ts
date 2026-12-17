import {stockList} from './stockList.ts'
const stockFiles=new Map(stockList.map(({file})=>['/api/hardware/'+encodeURIComponent(file),file]))
import {existsSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const bundle=gzipSync(read('public/app.js'))
import {cached,exchange,product,configured} from './pricing.ts'
import {summary,configure} from './ai.ts'
import {catalog,sendCover} from './coverFiles.ts'
const compressedCovers=gzipSync(JSON.stringify(catalog))
import {info,searchArt,fetchArt,suggestTitles} from './artCatalog.ts'
import {reviewReady,requestReview} from './reviewServer.ts'
import http from 'node:http'
import https from 'node:https'
import {readFileSync as read,readdirSync,renameSync,unlinkSync} from 'node:fs'
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto'
import {backup,DatabaseSync} from 'node:sqlite'
import {open} from './store.ts'
import {clipLimit} from './gameplay.ts'
import {streamClip} from './clips.ts'
import {books} from './books.ts'
import {recognize} from './vision.ts'
import {readBackup} from './recovery.ts'
import {parseCollection,appendCollection} from './collectionImport.ts'
import {createWriteStream,createReadStream,statSync,rmSync,copyFileSync} from 'node:fs'
import {pipeline} from 'node:stream/promises'

const store=open('/data/library.db')
const [salt,hash]=read('/keys/hash','utf8').trim().split(':')
const sessions=new Map<string,number>()
let failures=0,busy=false,saving=false,restoring=false
const previews=new Map()
function discard(id){
 const p=previews.get(id)
 if(!p)return
 previews.delete(id)
 clearTimeout(p.timer)
 rmSync(p.path,{force:true})
}
setInterval(()=>{failures=0;for(const [token,t] of sessions)if(t<Date.now())sessions.delete(token)},60000)
const files=()=>readdirSync('/backups').filter(f=>/^disc-\d+\.db$/.test(f)).sort()
async function snapshot(safety=false){
 if(saving)throw Error('Backup already running')
 saving=true
 try{
  const file='disc-'+Date.now()+'.db',path='/backups/'+file
  await backup(store.db,path+'.tmp')
  const check=new DatabaseSync(path+'.tmp',{readOnly:true})
  try{if(check.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Integrity check failed')}finally{check.close()}
  renameSync(path+'.tmp',path)
  if(!safety)for(const old of files().slice(0,-30))unlinkSync('/backups/'+old)
  return file
 }finally{saving=false}
}
function daily(){
 if(Number(files().at(-1)?.slice(5,-3)||0)<Date.now()-86400000)snapshot().catch(console.error)
}
daily()
setInterval(daily,3600000)
exchange()
setInterval(exchange,3600000)
const assets={'/worlds.css':'text/css','/welcome.css':'text/css','/pip-night.gif':'image/gif','/pip-still.gif':'image/gif','/pip.css':'text/css','/silkscreen.ttf':'font/ttf','/silkscreen-license.txt':'text/plain','/retro.css':'text/css','/covers.css':'text/css','/boot.js':'text/javascript','/':'text/html','/app.js':'text/javascript','/style.css':'text/css','/icon.svg':'image/svg+xml','/manifest.webmanifest':'application/manifest+json','/sw.js':'text/javascript'}
const allowed=['localhost:7576','127.0.0.1:7576','127.0.0.1:17576','localhost:17576']
async function handler(req,res){
 const url=req.url.split('?')[0],tls=req.socket.encrypted,host=req.headers.host
 const send=(body,status=200,type='application/json')=>{
  res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"})
  res.end(type==='application/json'?JSON.stringify(body):body)
 }
 try{
  if(!allowed.includes(host)||(!tls&&!allowed.slice(0,2).includes(host)))return send('Invalid host',403)
  if(['/api/brand','/logo.jpg','/manifest.webmanifest'].includes(url)){
   const doc=store.get(),logo=doc.gallery?.find(p=>p.side==='Logo')
   const name=doc.name||'Shelfside',icon=logo?'/logo.jpg?v='+logo.id:'/icon.svg'
   if(url==='/api/brand'){
    const a=doc.appearance||{}
    const world=v=>['Turbo','Keep','Orchard'].includes(v)?v:''
    const color=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v:undefined
    const theme={skin:a.skin==='Classic'?'Classic':'8-bit',world:world(a.world)}
    for(const k of ['primary','secondary'])if(color(a[k]))theme[k]=a[k]
    return send({name,icon,motion:a.motion!==false,world:world(a.scene),theme})
   }
   if(url==='/logo.jpg')return logo?send(store.photo(logo.id),200,'image/jpeg'):send('Missing logo',404)
   const manifest=JSON.parse(read('public/manifest.webmanifest','utf8'))
   manifest.name=name;manifest.short_name=name
   if(logo)manifest.icons.unshift({src:icon,type:'image/jpeg',sizes:'any'})
   return send(JSON.stringify(manifest),200,'application/manifest+json')
  }
  if(url==='/health')return send('Shelfside is reachable. Return to / to sign in.',200,'text/plain')
  if(url==='/app.js'&&req.headers['accept-encoding']?.includes('gzip')){res.setHeader('Content-Encoding','gzip');return send(bundle,200,'text/javascript')}
  if(Object.hasOwn(assets,url))return send(read('public'+(url==='/'?'/index.html':url)),200,assets[url])
  const cookie=tls?'__Host-disc':'discfolio'
  const token=req.headers.cookie?.split('; ').find(c=>c.startsWith(cookie+'='))?.split('=')[1]
  const post=req.method==='POST'
  const multipart=post&&url==='/api/library'&&req.headers['content-type']?.startsWith('multipart/form-data;')
  const uploadPreview=post&&['/api/restore/database','/api/restore/pricecharting'].includes(url)&&req.headers['content-type']==='application/octet-stream'
  if(post&&((!multipart&&!uploadPreview&&req.headers['content-type']!=='application/json')||req.headers.origin!==(tls?'https://':'http://')+host))return send('Invalid origin',403)
  async function body(){
   const chunks=[];let n=0
   for await(const chunk of req){n+=chunk.length;if(n>40000000)throw Error('Save fewer photos at a time');chunks.push(chunk)}
   return JSON.parse(Buffer.concat(chunks).toString())
  }
  if(post&&url==='/api/login'){
   if(failures>=10)return send('Try again in one minute',429)
   const {password}=await body()
   if(!timingSafeEqual(scryptSync(password,salt,64),Buffer.from(hash,'hex'))){
    if(existsSync('/keys/trial')){
     const [until,s,h]=read('/keys/trial','utf8').trim().split(':')
     if(Date.now()<Number(until)&&!existsSync('/data/used-'+until)&&timingSafeEqual(scryptSync(password,s,64),Buffer.from(h,'hex'))){
      writeFileSync('/data/used-'+until,'used',{flag:'wx'})
     }else{failures++;return send('Incorrect or expired password',401)}
    }else{failures++;return send('Incorrect password',401)}
   }
   const session=randomBytes(32).toString('hex')
   sessions.set(session,Date.now()+43200000)
   res.setHeader('Set-Cookie',cookie+'='+session+'; Path=/; SameSite=Strict; HttpOnly; Max-Age=43200'+(tls?'; Secure':''))
   return send(true)
  }
  if(!(sessions.get(token)>Date.now()))return send('Sign in again',401)
  if(!post&&stockFiles.has(url))return send(read('public/hardware/'+stockFiles.get(url)),200,'image/jpeg')
  if(!post&&url.startsWith('/api/clip/'))return await streamClip(store.db,url.slice(10),req,res)
  if(post&&url==='/api/logout'){
   for(const [id,p] of previews)if(p.token===token)discard(id)
   sessions.delete(token);return send(true)
  }
  if(!post&&url==='/api/backups')return send(files().reverse().map(name=>({name,size:statSync('/backups/'+name).size})))
  if(!post&&url.startsWith('/api/backups/')){
   const name=url.slice('/api/backups/'.length)
   if(!files().includes(name))return send('Backup unavailable',404)
   res.writeHead(200,{'Content-Type':'application/octet-stream','Cache-Control':'no-store','Content-Disposition':'attachment; filename="'+name+'"'})
   return createReadStream('/backups/'+name).on('error',()=>res.destroy()).pipe(res)
  }
  if(uploadPreview||post&&url==='/api/restore/local'){
   if(restoring)return send('Restore in progress',409)
   const pc=url==='/api/restore/pricecharting'
   const id=randomBytes(24).toString('hex'),path='/tmp/shelfside-'+id
   try{
    if(uploadPreview){
     const bytes=Number(req.headers['content-length'])
     if(!bytes||bytes>(pc?16*1024*1024:2048*1024*1024))throw Error(pc?'Choose a ZIP or CSV up to 16 MB':'Use a database up to 2 GB or select a backup on the host')
     await pipeline(req,createWriteStream(path,{flags:'wx',mode:0o600}))
    }else{
     const {name}=await body()
     if(!files().includes(name))throw Error('Choose an available snapshot')
     copyFileSync('/backups/'+name,path)
    }
    const doc=store.get(),plan=pc?parseCollection(read(path),doc):null
    const fx=cached()
    const summary=pc?{sourceRows:plan.sourceRows,rows:plan.rows.map(({x,duplicate,price,cost,number,count})=>({title:x.title,platform:x.platform,region:x.region,format:x.format,duplicate,price,cost,number,count})),fx:fx?.rate?{rate:fx.rate,date:fx.date}:null}:readBackup(path)
    if(pc)rmSync(path,{force:true})
    for(const [old,p] of previews)if(p.token===token)discard(old)
    previews.set(id,{path,plan,fx,version:doc.version,token,timer:setTimeout(()=>discard(id),900000)})
    return send({id,version:doc.version,...summary})
   }catch(e){rmSync(path,{force:true});throw e}
  }
  if(post&&['/api/restore/cancel','/api/restore/apply'].includes(url)){
   const {id,version,confirmation,selection,convert}=await body()
   const p=previews.get(id)
   if(!p||p.token!==token)throw Error('Preview expired. Preview the file again.')
   if(restoring)throw Error('Restore already running')
   if(url.endsWith('/cancel')){discard(id);return send(true)}
   const doc=store.get()
   if(version!==p.version||version!==doc.version)throw Error('Library changed. Reload and preview again.')
   if(confirmation!==(p.plan?'IMPORT':'RESTORE'))throw Error('Confirmation did not match')
   if(convert&&!p.fx?.rate)throw Error('No conversion rate available')
   const next=p.plan?appendCollection(doc,p.plan,selection,convert?p.fx:null):null
   if(next)books(next)
   restoring=true
   try{
    const safety=await snapshot(true)
    if(store.get().version!==version||!previews.has(id))throw Error('Preview no longer current')
    if(next)store.save(next)
    else readBackup(p.path,store)
    discard(id)
    return send({safety})
   }finally{restoring=false}
  }
  if(post&&url==='/api/review'){
   const input=await body()
   return send(await requestReview(store.get(),input))
  }
  if(post&&url==='/api/ai')return send(configure(await body()))
  if(post&&url==='/api/quote')return send(await product((await body()).id))
  if(!post&&url==='/api/fx')return send(await exchange())
  if(url==='/api/library'){
   if(post){
    let d,upload=null
    if(multipart){
     const size=Number(req.headers['content-length'])
     if(!size||size>clipLimit+40000000)throw Error('Upload too large. Save fewer photos or shorten the video.')
     const form=await new Request('http://localhost/',{method:'POST',headers:{'Content-Type':req.headers['content-type']},body:req,duplex:'half'}).formData()
     const file=form.get('video')
     if(!(file instanceof File)||file.size>clipLimit)throw Error('Select a video up to 100 MB')
     d=JSON.parse(String(form.get('doc')))
     upload={item:form.get('item'),data:Buffer.from(await file.arrayBuffer())}
    }else d=await body()
    if(d.name!==undefined&&(typeof d.name!=='string'||d.name.length>48))throw Error('Invalid name')
    books(d)
    if(!d.settings||Object.values(d.settings).some(s=>typeof s!=='string'))throw Error('Invalid settings')
    if(restoring)return send('Restore in progress. Reload after it finishes.',409)
    return send(store.save(d,upload))
   }
   return send({doc:store.get(),reviewReady:reviewReady(),ai:summary(),fx:cached(),pc:configured(),ollama:!!process.env.OLLAMA_MODEL,latest:files().at(-1)})
  }
  if(url==='/api/art')return send(info)
  if(post&&url==='/api/titles')return send(suggestTitles(await body()))
  if(post&&url==='/api/art/search')return send(searchArt(await body()))
  if(post&&url==='/api/art/download')return send(await fetchArt(await body()))
  if(url==='/api/covers'){
   if(req.headers['accept-encoding']?.includes('gzip')){
    res.setHeader('Content-Encoding','gzip')
    res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(compressedCovers)
   }
   return send(catalog)
  }
  if(url.startsWith('/api/cover/'))return sendCover(url.slice(11),res,send)
  if(url.startsWith('/api/photo/')){
   const jpg=store.photo(url.slice(11))
   return jpg?send(jpg,200,'image/jpeg'):send('Missing image',404)
  }
  if(post&&url==='/api/backup')return send(await snapshot())
  if(post&&url==='/api/scan'){
   if(busy)return send('Scan in progress',409)
   busy=true
   try{return send(await recognize(await body()))}finally{busy=false}
  }
  send('Unknown route',404)
 }catch(e){send(e.message.slice(0,160),400)}
}
http.createServer(handler).listen(7576,'0.0.0.0')
https.createServer({key:read('/keys/site.key'),cert:read('/keys/site.crt')},handler).listen(17576,'0.0.0.0')
