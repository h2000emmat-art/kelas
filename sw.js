const C='kelas-v10',F=['./','index.html','app.js','style.css','supabase-config.js','logo.svg','upload.html','logo-full.png','logo-full-dark.png','logo-mark.png','icon-192.png','icon-512.png','sp-1.png','sp-2.png','sp-3.png','sp-4.png','sp-text.png','sp-text-l.png','CharismaTF-Regular.otf','CharismaTF-Bold.otf','CharismaTF-Black.otf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x!='shared').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;
  if(r.method==='POST'&&new URL(r.url).pathname.endsWith('/share-target')){e.respondWith((async()=>{try{const f=await r.formData(),file=f.get('image');
    if(file){const c=await caches.open('shared');await c.put('shared-image',new Response(file,{headers:{'Content-Type':file.type||'image/jpeg'}}))}}catch(x){}
    return Response.redirect(new URL('./?shared=1',self.registration.scope).href,303)})());return}
  if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
