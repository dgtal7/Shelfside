self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>new Response('Connect to your private Discfolio server and reload.')))})
