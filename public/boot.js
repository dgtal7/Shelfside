window.addEventListener('error',function(e){
 if(e.target.tagName==='IMG')return
 var root=document.getElementById('root')
 if(!root.childElementCount||!root.querySelector('button')){
  root.innerHTML='<main class="login"><div class="panel"><h2>Unable to open Shelfside</h2><p></p><a href="/health">Test connection</a> · <a href="/">Reload</a></div></main>'
  root.querySelector('p').textContent=e.message||'The app could not load. Check NetBird and certificate trust.'
 }
},true)
