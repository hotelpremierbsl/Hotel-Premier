/* Public static files only. Never stores POST, CRM, credentials, API responses or video. */
const CACHE_VERSION='__BUILD_VERSION__';
const CACHE_NAME='premier-shell-'+CACHE_VERSION;
const CORE=__CORE_FILES__;
importScripts('assets/js/content-schema.js');
const cacheable=r=>r&&r.ok&&r.type!=='opaque'&&!/private|no-store/i.test(r.headers.get('cache-control')||'');
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await Promise.allSettled(CORE.map(async p=>{const response=await fetch(new Request(new URL(p,self.registration.scope),{cache:'reload'}));if(cacheable(response))await cache.put(new URL(p,self.registration.scope),response);}));await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if((name.startsWith('premier-shell-')||name.startsWith('hotel-premier-v'))&&name!==CACHE_NAME)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
// Keep cached navigation available when mobile data stalls during pull-to-refresh.
async function navigation(req, cache) {
  let timer;
  const network = fetch(req);
  try {
    return await Promise.race([network, new Promise(resolve => {
      timer = setTimeout(async () => {
        try {
          const previous = await cache.match(req);
          if (previous) resolve(previous);
        } catch (_) { /* Network remains the source on a cold start. */ }
      }, 2500);
    })]);
  } finally { clearTimeout(timer); }
}
self.addEventListener('fetch',event=>{const req=event.request,url=new URL(req.url);if(req.cache === 'no-store'||req.method!=='GET'||url.origin!==self.location.origin||req.headers.has('range')||/\.(?:mp4|webm|mov|m3u8)$/i.test(url.pathname)||/\/(?:api|admin-data|crm)\//.test(url.pathname)||url.pathname.endsWith('/admin.html'))return;const isContent=/\/content\/[^/]+\.json$/.test(url.pathname);const isHtml=req.mode==='navigate'||url.pathname.endsWith('.html');function store(cache,response){
  const write=cache.put(req,response.clone()).catch(()=>{});
  if(event.waitUntil)event.waitUntil(write);
}
if(isContent||isHtml){event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);try{const response=isHtml&&event.waitUntil?await navigation(req,cache):await fetch(req);if(!cacheable(response))throw Error('No usable response');if(isContent){const kind=url.pathname.split('/').pop().replace('.json',''),data=await response.clone().json();if(kind==='publish-state'){if(typeof data.publishing!=='boolean')throw Error('Invalid publish status');}else if(kind!=='release')self.HotelContentSchema.validate(kind,data);else if(typeof data.goLive!=='boolean')throw Error('Invalid release status');}store(cache,response);return response;}catch(_){return await cache.match(req,{ignoreSearch:true})||await cache.match(new URL('offline.html',self.registration.scope))||Response.error();}})());return;}event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME),hit=await cache.match(req);
if(hit)return hit;
// Install stores bare shell paths. Match only this exact build's versioned scripts and styles.
if(url.search==='?v='+CACHE_VERSION && /\.(css|js)$/.test(url.pathname)){
  const installed=await cache.match(new URL(url.pathname,url.origin).href);
  if(installed)return installed;
}
const response=await fetch(req);if(cacheable(response))store(cache,response);return response;})());});
