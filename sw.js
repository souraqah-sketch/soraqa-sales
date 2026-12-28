var CACHE = "soraqa-sales-v6";
var FILES = ["./manifest.json", "./icon-192.png", "./icon-512.png"];
var INDEX_URL = new URL("./index.html?build=v6", self.location).href;
var ROOT_URL = new URL("./", self.location).href;
var INDEX_PATH = new URL("./index.html", self.location).href;

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(FILES).then(function(){
      return fetch(INDEX_URL, {cache:"reload"}).then(function(res){
        if(!res.ok) throw new Error("Unable to cache app shell");
        return Promise.all([c.put(ROOT_URL, res.clone()), c.put(INDEX_PATH, res)]);
      });
    });
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ if(k !== CACHE) return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function(hit){
      if(hit) return hit;
      return fetch(e.request).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        return res;
      }).catch(function(){ return caches.match("./index.html"); });
    })
  );
});
