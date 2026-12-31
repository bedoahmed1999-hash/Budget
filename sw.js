/* fitness habit service worker
   Rule: the page always comes from the network when there is one, so a new upload shows up on the
   next open. The cache is only a fallback for being offline, and for assets whose URL carries the
   version. Installing must never be able to fail: every install fetch is guarded, and the 79 animated
   GIFs are precached here so a card whose picture was never opened still shows offline. */
const C='fh-v145';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png',
  /* v137: only the shell lives here now. Every clip, GIF and chunk is downloaded by the app's own
     download screen, which reports real bytes - so the same file is never fetched twice. */
  './images.bundle.js?v=2302352f01b1957faec441845cfd94fd-6','./media.bundle.js?v=154d897caa626e50d60ce2fcc75d5133'];

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(C);
    /* one failed request must not abort the install and leave the old worker in charge */
    /* v138: the page has just loaded the shell, so read it from the browser cache instead of
       pulling the same bytes down a second time. */
    const put=async u=>{
      try{ await c.add(new Request(u,{cache:'force-cache'})); return }catch(e){}
      /* a bad or missing browser-cache entry must never be pinned into the worker's cache */
      try{ await c.add(new Request(u,{cache:'reload'})); }catch(e){}
    };
    await Promise.all(CORE.map(put));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const ks=await caches.keys();
    await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

async function keep(req,res){ try{ const c=await caches.open(C); await c.put(req,res); }catch(e){} }

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  let url; try{ url=new URL(req.url); }catch(err){ return }
  if(url.origin!==self.location.origin) return;

  /* the document: from the cache at once when it is there, refreshed in the background, so a
     second open transfers almost nothing. The refresh means a new upload shows on the next open. */
  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      const hit=(await caches.match(req))||(await caches.match('./index.html'));
      const net=fetch(req.url,{cache:'no-store',credentials:'same-origin'})
        .then(res=>{ if(res&&res.ok) keep(req,res.clone()); return res; })
        .catch(()=>null);
      if(hit){ e.waitUntil(net.then(()=>{})); return hit; }
      const res=await net;
      return res || Response.error();
    })());
    return;
  }

  /* assets whose URL carries ?v= can never go stale: cache first */
  if(url.searchParams.has('v')){
    e.respondWith((async()=>{
      const hit=await caches.match(req);
      if(hit) return hit;
      const res=await fetch(req);
      if(res&&res.ok) keep(req,res.clone());
      return res;
    })());
    return;
  }

  /* clips are their own files: cache first, so anything opened once still plays in a gym with no signal */
  if(/\/clip-[^\/]+\.mp4$/.test(url.pathname)){
    const key=new Request(url.origin+url.pathname);
    e.respondWith((async()=>{
      const hit=await caches.match(key);
      if(hit) return hit;
      try{
        const res=await fetch(key,{cache:'no-store'});
        if(res&&res.ok){ const c=await caches.open(C); await c.put(key,res.clone()); }
        return res;
      }catch(err){ return Response.error(); }
    })());
    return;
  }

  /* everything else: network first, cache as the fallback */
  e.respondWith((async()=>{
    try{
      const res=await fetch(req);
      if(res&&res.ok) keep(req,res.clone());
      return res;
    }catch(err){
      return (await caches.match(req)) || Response.error();
    }
  })());
});

self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){ if('focus' in c) return c.focus(); }
    return clients.openWindow('./');
  }));
});
