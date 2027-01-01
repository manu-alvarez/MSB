const CACHE = 'msbross-ai-v10';
const ASSETS = ['./', 'index.html', 'app.js?v=20', 'public-chat-client.mjs', 'free-text.mjs', 'openbot-agent-client.mjs', 'chat-search-client.mjs', 'styles.css?v=19', 'manifest.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('msbross-ai-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u=new URL(e.request.url), scope=new URL(self.registration.scope);
  if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname)||u.pathname.includes('/api/'))return;
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match('index.html'))));return;}
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
