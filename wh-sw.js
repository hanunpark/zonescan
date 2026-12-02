/* 출고 관리 알림용 서비스 워커 (v2.34 · 2026-12-02, v2.35 확인할 일 알림도 같은 방식) — 폰 홈 화면 앱에서 시스템 알림을 띄우고, 누르면 관리 페이지를 연다. 요청 가로채기(fetch)는 하지 않는다. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL('wh.html',self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if(c.url.indexOf('wh.html')>=0&&'focus' in c)return c.focus()}return self.clients.openWindow?self.clients.openWindow(u):null}))});
