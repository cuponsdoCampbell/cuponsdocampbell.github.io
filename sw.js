// Guarda o site no aparelho. A página e a lista abrem pela cópia e são conferidas na internet por trás;
// quando algo mudou, a página é avisada. Instaladores e a página que abre as lojas nunca passam por aqui.
const V='6ec2aeef33',C='cupons-'+V,FIXO=["a/anton.woff2", "a/dm.woff2", "a/d0.avif", "a/d1.avif", "a/d2.avif", "a/m0.avif", "a/m1.avif", "a/m2.avif", "icone128.png", "icone512.png", "app.webmanifest"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(FIXO),...['./','cupons.js'].map(u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok&&c.put(u,r)))])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cupons-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
// a página que está abrindo pode ainda não existir quando a resposta chega: espera por ela
async function fala(e,m){const id=e.resultingClientId||e.clientId;for(let i=0;i<40;i++){const x=id&&await clients.get(id);if(x)return x.postMessage(m);await new Promise(r=>setTimeout(r,100))}}
async function vivo(e,chave,aviso){
 const c=await caches.open(C),tem=await c.match(chave);
 const nova=fetch(chave,{cache:'no-cache'}).then(async r=>{if(!r.ok)return r;const t=await r.clone().text(),a=tem?await tem.clone().text():null;if(a!==t){await c.put(chave,r.clone());if(a!==null)await fala(e,aviso)}return r});
 if(!tem)return nova;e.waitUntil(nova.catch(()=>{}));return tem.clone()}
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const p=u.pathname;
 if(p==='/'||p==='/index.html')return e.respondWith(vivo(e,'./','site').catch(()=>Response.error()));
 if(p==='/cupons.js')return e.respondWith(vivo(e,'cupons.js','cupons').catch(()=>Response.error()));
 if(p.startsWith('/a/')||/^\/(icone\d+\.png|app\.webmanifest)$/.test(p))e.respondWith(caches.match(p).then(x=>x||fetch(r)));
});
