/* DEX Perps Radar · guarda la app en el teléfono para abrir rápido. Los datos de mercado nunca se guardan aquí. */
const V='radar-v4';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  // librerías y fuentes: primero lo guardado (no cambian)
  if(/cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com/.test(u.host)){e.respondWith(caches.open(V).then(async c=>{const h=await c.match(r);if(h)return h;const n=await fetch(r);if(n.ok||n.type==='opaque')c.put(r,n.clone());return n}));return}
  // la app: siempre la versión nueva de internet; si la señal está mala (4 s), abre la guardada
  if(u.origin===location.origin&&(r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/'))){e.respondWith((async()=>{const c=await caches.open(V);try{const n=await Promise.race([fetch(r.url,{cache:'no-store',credentials:'same-origin'}),new Promise((_,j)=>setTimeout(()=>j('t'),6000))]);if(n.ok)c.put(r,n.clone());return n}catch(x){return (await c.match(r))||(await c.match('./'))||fetch(r)}})())}
});
// al tocar una notificación: abre la app en la moneda o la noticia
self.addEventListener('notificationclick',e=>{e.notification.close();const g=e.notification.data||{};e.waitUntil((async()=>{
  const cl=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(cl.length){const c=cl[0];try{await c.focus()}catch(x){}try{c.postMessage({go:g})}catch(x){}try{if(c.navigate){const u=new URL(c.url);u.hash='go='+encodeURIComponent(JSON.stringify(g));await c.navigate(u.href)}}catch(x){}return}
  await self.clients.openWindow('./index.html#go='+encodeURIComponent(JSON.stringify(g)))})())});
