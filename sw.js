'use strict';
const prefix='zagotovki:'+self.registration.scope+':';
const current=prefix+'6.0.0-test.1';
const files=['./','./index.html','./base.css','./style.css','./app.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
const urls=new Set(files.map(n=>new URL(n,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(current).then(c=>c.addAll(files.map(n=>new Request(n,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==current)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);u.search='';if(r.method!=='GET'||!urls.has(u.href))return;e.respondWith((async()=>{const c=await caches.open(current);return (await c.match(u.href))||fetch(r)})())});
