// Roda junto da página da loja. Quando a extensão digita o primeiro código, guarda o pedido que a loja fez
// e, se ela pedir, repete esse mesmo pedido com os outros códigos. Fora do teste não faz nada.
(()=>{
 if(window.__cdc)return;Object.defineProperty(window,'__cdc',{value:1});
 const F=window.fetch,X=XMLHttpRequest.prototype,O=X.open,S=X.send,H=X.setRequestHeader,D=document;let cod='';
 const diz=o=>D.dispatchEvent(new CustomEvent('cdc-loja',{detail:JSON.stringify(o)})),tem=t=>typeof t==='string'&&t.toUpperCase().includes(cod);
 // corpo do pedido em forma de texto, para poder trocar o código depois
 const corpo=b=>b==null?{t:'n',v:''}:typeof b==='string'?{t:'s',v:b}:b instanceof URLSearchParams?{t:'u',v:b.toString()}:b instanceof FormData?{t:'f',v:[...b.entries()].filter(x=>typeof x[1]==='string')}:null;
 const acha=(url,c)=>tem(decodeURIComponent(url.replace(/%(?![0-9a-f]{2})/gi,'')))||(c&&(c.t==='f'?c.v.some(x=>tem(x[1])):tem(c.v)));
 let n=0;
 const viu=(url,method,headers,c,cred)=>{const id=++n;diz({t:'pedido',id,q:{url:new URL(url,location.href).href,method:method||'GET',headers,c,cred}});return id},
  resp=(id,st,tx)=>diz({t:'resposta',id,st,tx:String(tx||'').slice(0,6e5)});
 window.fetch=function(a,b){let id=0,c,r;
  if(cod)try{r=a instanceof Request?a:null;const url=r?r.url:String(a),h=[...new Headers(b?.headers||r?.headers||{}).entries()],m=b?.method||r?.method||'GET';
   if(r&&!b?.body&&m!=='GET'&&m!=='HEAD'){const k=r.clone();const p=F.apply(this,arguments);p.catch(()=>{});k.text().then(t=>{const c={t:'s',v:t};if(cod&&acha(url,c)){const id=viu(url,m,h,c,r.credentials);p.then(x=>x.clone().text().then(t=>resp(id,x.status,t))).catch(()=>{})}});return p}
   c=corpo(b?.body);if(c&&acha(url,c))id=viu(url,m,h,c,b?.credentials||r?.credentials||'same-origin')}catch{}
  const p=F.apply(this,arguments);if(id)p.then(x=>x.clone().text().then(t=>resp(id,x.status,t))).catch(()=>{});return p};
 X.open=function(m,u){try{this.__c={m,u:String(u),h:[]}}catch{}return O.apply(this,arguments)};
 X.setRequestHeader=function(k,v){try{this.__c?.h.push([k,v])}catch{}return H.apply(this,arguments)};
 X.send=function(b){if(cod&&this.__c)try{const {m,u,h}=this.__c,c=corpo(b);if(c&&acha(u,c)){const id=viu(u,m,h,c,this.withCredentials?'include':'same-origin');this.addEventListener('loadend',()=>{let t='';try{t=this.responseType===''||this.responseType==='text'?this.responseText:this.responseType==='json'?JSON.stringify(this.response):''}catch{}resp(id,this.status,t)})}}catch{}return S.apply(this,arguments)};
 // formulário que recarrega a página
 window.addEventListener('submit',e=>{if(!cod||e.defaultPrevented)return;try{const f=e.target,c={t:'f',v:[...new FormData(f,e.submitter||undefined).entries()].filter(x=>typeof x[1]==='string')};if(!c.v.some(x=>tem(x[1])))return;const m=(f.method||'get').toUpperCase(),u=new URL(f.action||location.href);
  if(m==='GET'){u.search=new URLSearchParams(c.v).toString();viu(u.href,'GET',[],{t:'n',v:''},'same-origin')}else viu(u.href,'POST',[],f.enctype==='multipart/form-data'?c:{t:'u',v:new URLSearchParams(c.v).toString()},'same-origin')}catch{}});
 // troca o código no pedido, respeitando maiúsculas e minúsculas como a loja mandou
 const troca=(t,de,por)=>t.replace(new RegExp(de.replace(/[^\w]/g,'\\$&'),'gi'),x=>x===x.toLowerCase()&&x!==x.toUpperCase()?por.toLowerCase():por);
 async function repete({q,de,cods,k,vez}){let i=0,para=false;
  const um=async()=>{for(;i<cods.length&&!para;){const c=cods[i++];try{
    const b=q.c.t==='n'?undefined:q.c.t==='s'?troca(q.c.v,de,c):q.c.t==='u'?new URLSearchParams(troca(q.c.v,de,c)):(()=>{const f=new FormData();for(const [a,v] of q.c.v)f.append(a,troca(v,de,c));return f})();
    const r=await F(troca(q.url,de,c),{method:q.method,headers:q.headers.filter(x=>!(q.c.t==='f'&&/content-type/i.test(x[0]))),body:b,credentials:q.cred,signal:AbortSignal.timeout(9000)});
    const tx=await r.text();if(r.status===429||r.status===503)para=true;diz({t:'eco',vez,c,st:r.status,tx:tx.slice(0,6e5)})}catch{diz({t:'eco',vez,c,st:0,tx:''})}}};
  await Promise.all(Array.from({length:k},um));diz({t:'fim',vez,para})}
 D.addEventListener('cdc-ext',e=>{let o;try{o=JSON.parse(e.detail)}catch{return}if(o.t==='olha')cod=String(o.cod||'').toUpperCase();else if(o.t==='repete')repete(o)});
})();
