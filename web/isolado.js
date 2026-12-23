// O gerador rodando como no Userscripts: fora da página (mundo isolado), depois de uma demora, com as mesmas funções GM
const fs=require('fs'),path=require('path');
const pw=require(process.env.PW||'playwright');
const N=process.argv[2]||'chromium',casos=process.argv.slice(3),OUT=process.env.OUT||'/tmp',R=process.env.RAIZ||'/home/claude/pub/site',US=fs.readFileSync(process.env.SCRIPT||'/home/claude/cuponsdocampbell.github.io/iphone/cupons.user.js','utf8');
const RX=new RegExp(US.match(/@include\s+\/(.*)\/\n/)[1],'i'),S='https://cuponsdocampbell.github.io/',DEM=+(process.env.DEMORA||700);
const GMS=JSON.stringify(US);
const inj=`(async()=>{if(window.__cs)return 'ja';window.__cs=1;const L=window.__log=[];const T={};
const GM={getValue:async k=>T[k],setValue:async(k,v)=>{T[k]=v},setClipboard:async()=>true,xmlHttpRequest:async()=>{throw 0}};window.__T=T;
addEventListener('error',e=>L.push('erro '+e.message));addEventListener('unhandledrejection',e=>L.push('rejeitou '+(e.reason?.stack||e.reason)));
try{Function('{GM}','(async()=>{try{\\n'+${GMS}+'\\n}catch(e){window.__log.push("CAIU "+e+" "+e.stack)}})()')({GM})}catch(e){L.push('FUNCTION '+e)}return 'ok'})()`;
const loja=csp=>({status:200,headers:{'content-type':'text/html;charset=utf-8',...(csp?{'content-security-policy':csp}:{})},body:`<h1>Carrinho</h1><p>Tv Smart Box</p><div id=ap></div><form id=f><label>Cupom de desconto <input name=cupom id=c></label><button>Aplicar</button></form><p id=er></p><div><span>Total</span> <b>R$ 369,00</b></div><script nonce=abc>const vai=o=>{er.textContent=o.message;document.querySelector("b").textContent="R$ "+o.total.toFixed(2).replace(".",",");ap.innerHTML=o.cupom?"<div>Cupom "+o.cupom+" <button id=rm>Remover cupom</button></div>":"";if(!o.message)c.value="";const x=document.getElementById("rm");if(x)x.onclick=()=>{c.value="";manda()}};const manda=()=>fetch('/api/cupom',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:c.value})}).then(r=>r.json()).then(vai);f.onsubmit=e=>{e.preventDefault();manda()}</script>`});
(async()=>{
 const b=await pw[N].launch(),d={...pw.devices['iPhone 15']};delete d.defaultBrowserType;
 for(const caso of casos){
  const c=await b.newContext({...d,locale:'pt-BR',timezoneId:'America/Sao_Paulo'}),g=await c.newPage(),con=[];g.on('console',m=>{if(m.type()==='error')con.push(m.text().slice(0,160))});
  const impl=pw._connection?.toImpl?.(g)||g._connection.toImpl(g);if(!impl)throw Error('sem acesso interno');
  const iso=async code=>{const x=await impl.mainFrame().utilityContext();return x.evaluateExpression(code,{isFunction:false})};
  let ped=0;const url=caso.startsWith('http')?caso:caso==='site'?S:'https://www.mercadolivre.com.br/checkout/carrinho';
  if(!caso.startsWith('http'))await c.route('**/*',async r=>{const u=new URL(r.request().url());
   if(u.href.startsWith(S)){const p=path.join(R,u.pathname==='/'?'index.html':u.pathname);return fs.existsSync(p)?r.fulfill({path:p,headers:{'access-control-allow-origin':'*','content-type':/js$/.test(p)?'text/javascript;charset=utf-8':/html$/.test(p)?'text/html;charset=utf-8':'application/octet-stream'}}):r.fulfill({status:404,body:''})}
   if(u.pathname==='/api/cupom'){ped++;const k=(JSON.parse(r.request().postData()).code||'').toUpperCase(),D={MELIZN:20,ICMELI:36.9};await new Promise(z=>setTimeout(z,300));return r.fulfill({contentType:'application/json',body:JSON.stringify({ok:!k||!!D[k],message:k&&!D[k]?'Este cupom não é válido para esta compra':'',total:369-(D[k]||0),cupom:D[k]?k:''})})}
   if(/mercadolivre/.test(u.hostname))return r.fulfill(loja(caso==='csp'?"script-src 'nonce-abc' 'strict-dynamic'; object-src 'none'; base-uri 'self'":caso==='tt'?"require-trusted-types-for 'script'; script-src 'nonce-abc'":''));return r.abort()});
  const poe=async()=>{if(!RX.test(g.url()))return;try{const x=await iso(inj);if(x!=='ja')console.log('   entrou em',g.url().slice(0,110),x)}catch(e){console.log('   nao entrou',String(e).split('\n')[0].slice(0,140))}};
  g.on('domcontentloaded',()=>setTimeout(poe,DEM));
  console.log('==',caso);const t0=Date.now();try{const r=await g.goto(url,{waitUntil:'domcontentloaded',timeout:45000});console.log('   resposta',r?.status(),g.url().slice(0,120))}catch(e){console.log('   abrir:',String(e).split('\n')[0])}
  const nome=caso.replace(/https?:\/\/(www\.)?/,'').replace(/\W+/g,'_').slice(0,30),fim=caso.startsWith('http')?+(process.env.TEMPO||45):25;let n=0,ant='';
  while((Date.now()-t0)/1e3<fim){await g.waitForTimeout(1500);const s=await iso(`(()=>{const o=[];for(const e of document.querySelectorAll('*'))if(e.shadowRoot&&e.shadowRoot.querySelector('#mini')){const q=k=>{const x=e.shadowRoot.querySelector(k);return x&&x.getClientRects().length?(x.innerText||'').replace(/\\s+/g,' ').slice(0,160):''};o.push('MINI['+q('#mini')+'] JANELA['+q('#fd')+'] PAINEL['+q('#cx')+']')}return o.join(' ')+' LOG '+JSON.stringify((window.__log||[]).slice(-3))})()`).catch(e=>'x '+String(e).slice(0,80));
   if(s!==ant){ant=s;console.log('  ',((Date.now()-t0)/1e3).toFixed(1)+'s',s.slice(0,420))}if(/Melhor cupom aplicado|Nenhum cupom|n[ãa]o encontrei/i.test(s)&&!caso.startsWith('http'))break}
  if(caso==='site')console.log('   tudo pronto:',await g.locator('#cok').evaluate(e=>!e.hidden),'|',await g.locator('#dica').innerText());
  await g.screenshot({path:`${OUT}/iso_${nome}.png`}).catch(()=>{});console.log('   pedidos',ped,'| texto:',(await g.evaluate(()=>(document.body?.innerText||'').replace(/\s+/g,' ').slice(0,260)).catch(()=>'')));if(con.length)console.log('   console',con.slice(0,3));await c.close()}
 await b.close()})();
