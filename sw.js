/* ميزانية البيت — service worker */
var CACHE = "family-budget-v59";
var ASSETS = ["./", "./index.html", "./firebase-config.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png",
              "./cairo-latin.woff2", "./cairo-arabic.woff2", "./cairo-latin-ext.woff2"];

self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){ /* one missing file must not stop the whole app from working offline */
      return Promise.all(ASSETS.map(function(a){
        return c.add(new Request(a, {cache:"reload"})).catch(function(){});
      }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return k === CACHE ? null : caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  var url = new URL(req.url);
  if(url.origin !== self.location.origin) return;   /* Firebase calls go straight to the network */

  /* the launcher reads manifest.json when an icon is installed: never serve it
     from cache, or an old name / old artwork sticks to the home screen */
  if(/\/manifest\.json$/.test(url.pathname)){
    e.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put("./manifest.json", copy); });
        return res;
      }).catch(function(){ return caches.match("./manifest.json"); })
    );
    return;
  }

  /* open from the phone at once, then fetch the newer copy for next time */
  var key = req.mode === "navigate" ? "./index.html" : req;
  function load(){ return fetch(req.mode === "navigate" ? new Request(req.url, {cache:"no-cache"}) : req)
    .then(function(res){
      if(!res.ok) return res;
      var copy = res.clone();
      return caches.open(CACHE).then(function(c){ return c.put(key, copy); }).then(function(){ return res; });
    }); }
  var update = req.mode === "navigate" || /firebase-config\.js$/.test(url.pathname);
  e.respondWith(
    caches.match(key).then(function(hit){
      if(hit){
        if(update) e.waitUntil(load().catch(function(){}));
        return hit;
      }
      return load();
    })
  );
});

/* tapping a notification opens the app */
self.addEventListener("notificationclick", function(e){
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({type:"window", includeUncontrolled:true}).then(function(list){
      return list.length ? list[0].focus() : self.clients.openWindow("./index.html");
    })
  );
});
