'use strict';
// 離線快取。V 要和 index.html 的 ?v= 相同，用 tools/release.sh 一次改完。
const V='2026123004',NAME='sunzi-'+V;
const FILES=['./','manifest.webmanifest','icon-192.png',...['style.css','data.js','story.js','tracks.js','cases.js','coach.js','art.js','app.js','kai.woff2','serif.woff2','sans.woff2','sans-bold.woff2'].map(f=>f+'?v='+V)];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
// 同一個網域還有其他 App，只清自己的舊快取
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sunzi-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 // 首頁先問網路，才拿得到新版；斷線時用留下來的那一份
 if(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')){e.respondWith(fetch(r).catch(()=>caches.match('./',{cacheName:NAME})));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
