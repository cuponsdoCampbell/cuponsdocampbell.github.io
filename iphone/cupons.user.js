// ==UserScript==
// @name         Cupons do Campbell
// @description  Confere os cupons no carrinho e deixa o que mais desconta
// @version      1.0.0
// @author       Cupons do Campbell
// @icon         https://cuponsdocampbell.github.io/icone128.png
// @match        https://cuponsdocampbell.github.io/*
// @match        https://*.adidas.com.br/*
// @match        https://*.aliexpress.com/*
// @match        https://*.amazon.com.br/*
// @match        https://*.americanas.com.br/*
// @match        https://*.belezanaweb.com.br/*
// @match        https://*.booking.com/*
// @match        https://*.boticario.com.br/*
// @match        https://*.br.puma.com/*
// @match        https://*.cacaushow.com.br/*
// @match        https://*.carrefour.com.br/*
// @match        https://*.casasbahia.com.br/*
// @match        https://*.cea.com.br/*
// @match        https://*.centauro.com.br/*
// @match        https://*.cobasi.com.br/*
// @match        https://*.dafiti.com.br/*
// @match        https://*.decathlon.com.br/*
// @match        https://*.drogaraia.com.br/*
// @match        https://*.drogasil.com.br/*
// @match        https://*.epocacosmeticos.com.br/*
// @match        https://*.eudora.com.br/*
// @match        https://*.extra.com.br/*
// @match        https://*.fastshop.com.br/*
// @match        https://*.havaianas.com.br/*
// @match        https://*.ifood.com.br/*
// @match        https://*.kabum.com.br/*
// @match        https://*.leroymerlin.com.br/*
// @match        https://*.lojasrenner.com.br/*
// @match        https://*.madeiramadeira.com.br/*
// @match        https://*.magazineluiza.com.br/*
// @match        https://*.marisa.com.br/*
// @match        https://*.mercadolivre.com.br/*
// @match        https://*.natura.com.br/*
// @match        https://*.netshoes.com.br/*
// @match        https://*.nike.com.br/*
// @match        https://*.olx.com.br/*
// @match        https://*.olympikus.com.br/*
// @match        https://*.paguemenos.com.br/*
// @match        https://*.petz.com.br/*
// @match        https://*.pichau.com.br/*
// @match        https://*.pontofrio.com.br/*
// @match        https://*.quemdisseberenice.com.br/*
// @match        https://*.riachuelo.com.br/*
// @match        https://*.samsung.com/br/*
// @match        https://*.sephora.com.br/*
// @match        https://*.shopee.com.br/*
// @match        https://*.terabyteshop.com.br/*
// @match        https://*.zattini.com.br/*
// @match        https://br.shein.com/*
// @run-at       document-start
// @inject-into  content
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM.setClipboard
// @grant        GM.xmlHttpRequest
// @updateURL    https://cuponsdocampbell.github.io/iphone/cupons.meta.js
// @downloadURL  https://cuponsdocampbell.github.io/iphone/cupons.user.js
// ==/UserScript==
(()=>{
if(document.contentType&&!/html/.test(document.contentType))return;
// parte que acompanha os pedidos da própria loja (entra na página; se a loja não deixar, o teste usa só a tela)
if(location.hostname==='cuponsdocampbell.github.io'){const f=async()=>{let e=[];try{e=await GM.getValue('cdc-economias')||[]}catch{}document.dispatchEvent(new CustomEvent('cdc-iphone',{detail:JSON.stringify({v:'1.0.0',economias:e})}))};document.addEventListener('cdc-pede',f);if(window.top===window)f();return}
const entra=()=>{try{const x="// Roda junto da página da loja. Quando a extensão digita o primeiro código, guarda o pedido que a loja fez\n// e, se ela pedir, repete esse mesmo pedido com os outros códigos. Fora do teste não faz nada.\n(()=>{\n if(window.__cdc)return;Object.defineProperty(window,'__cdc',{value:1});\n const F=window.fetch,X=XMLHttpRequest.prototype,O=X.open,S=X.send,H=X.setRequestHeader,D=document;let cod='';\n const diz=o=>D.dispatchEvent(new CustomEvent('cdc-loja',{detail:JSON.stringify(o)})),tem=t=>typeof t==='string'&&t.toUpperCase().includes(cod);\n // corpo do pedido em forma de texto, para poder trocar o código depois\n const corpo=b=>b==null?{t:'n',v:''}:typeof b==='string'?{t:'s',v:b}:b instanceof URLSearchParams?{t:'u',v:b.toString()}:b instanceof FormData?{t:'f',v:[...b.entries()].filter(x=>typeof x[1]==='string')}:null;\n const acha=(url,c)=>tem(decodeURIComponent(url.replace(/%(?![0-9a-f]{2})/gi,'')))||(c&&(c.t==='f'?c.v.some(x=>tem(x[1])):tem(c.v)));\n let n=0;\n const viu=(url,method,headers,c,cred)=>{const id=++n;diz({t:'pedido',id,q:{url:new URL(url,location.href).href,method:method||'GET',headers,c,cred}});return id},\n  resp=(id,st,tx)=>diz({t:'resposta',id,st,tx:String(tx||'').slice(0,6e5)});\n window.fetch=function(a,b){let id=0,c,r;\n  if(cod)try{r=a instanceof Request?a:null;const url=r?r.url:String(a),h=[...new Headers(b?.headers||r?.headers||{}).entries()],m=b?.method||r?.method||'GET';\n   if(r&&!b?.body&&m!=='GET'&&m!=='HEAD'){const k=r.clone();const p=F.apply(this,arguments);p.catch(()=>{});k.text().then(t=>{const c={t:'s',v:t};if(cod&&acha(url,c)){const id=viu(url,m,h,c,r.credentials);p.then(x=>x.clone().text().then(t=>resp(id,x.status,t))).catch(()=>{})}});return p}\n   c=corpo(b?.body);if(c&&acha(url,c))id=viu(url,m,h,c,b?.credentials||r?.credentials||'same-origin')}catch{}\n  const p=F.apply(this,arguments);if(id)p.then(x=>x.clone().text().then(t=>resp(id,x.status,t))).catch(()=>{});return p};\n X.open=function(m,u){try{this.__c={m,u:String(u),h:[]}}catch{}return O.apply(this,arguments)};\n X.setRequestHeader=function(k,v){try{this.__c?.h.push([k,v])}catch{}return H.apply(this,arguments)};\n X.send=function(b){if(cod&&this.__c)try{const {m,u,h}=this.__c,c=corpo(b);if(c&&acha(u,c)){const id=viu(u,m,h,c,this.withCredentials?'include':'same-origin');this.addEventListener('loadend',()=>{let t='';try{t=this.responseType===''||this.responseType==='text'?this.responseText:this.responseType==='json'?JSON.stringify(this.response):''}catch{}resp(id,this.status,t)})}}catch{}return S.apply(this,arguments)};\n // formulário que recarrega a página\n window.addEventListener('submit',e=>{if(!cod||e.defaultPrevented)return;try{const f=e.target,c={t:'f',v:[...new FormData(f,e.submitter||undefined).entries()].filter(x=>typeof x[1]==='string')};if(!c.v.some(x=>tem(x[1])))return;const m=(f.method||'get').toUpperCase(),u=new URL(f.action||location.href);\n  if(m==='GET'){u.search=new URLSearchParams(c.v).toString();viu(u.href,'GET',[],{t:'n',v:''},'same-origin')}else viu(u.href,'POST',[],f.enctype==='multipart/form-data'?c:{t:'u',v:new URLSearchParams(c.v).toString()},'same-origin')}catch{}});\n // troca o código no pedido, respeitando maiúsculas e minúsculas como a loja mandou\n const troca=(t,de,por)=>t.replace(new RegExp(de.replace(/[^\\w]/g,'\\\\$&'),'gi'),x=>x===x.toLowerCase()&&x!==x.toUpperCase()?por.toLowerCase():por);\n async function repete({q,de,cods,k,vez}){let i=0,para=false;\n  const um=async()=>{for(;i<cods.length&&!para;){const c=cods[i++];try{\n    const b=q.c.t==='n'?undefined:q.c.t==='s'?troca(q.c.v,de,c):q.c.t==='u'?new URLSearchParams(troca(q.c.v,de,c)):(()=>{const f=new FormData();for(const [a,v] of q.c.v)f.append(a,troca(v,de,c));return f})();\n    const r=await F(troca(q.url,de,c),{method:q.method,headers:q.headers.filter(x=>!(q.c.t==='f'&&/content-type/i.test(x[0]))),body:b,credentials:q.cred,signal:AbortSignal.timeout(9000)});\n    const tx=await r.text();if(r.status===429||r.status===503)para=true;diz({t:'eco',vez,c,st:r.status,tx:tx.slice(0,6e5)})}catch{diz({t:'eco',vez,c,st:0,tx:''})}}};\n  await Promise.all(Array.from({length:k},um));diz({t:'fim',vez,para})}\n D.addEventListener('cdc-ext',e=>{let o;try{o=JSON.parse(e.detail)}catch{return}if(o.t==='olha')cod=String(o.cod||'').toUpperCase();else if(o.t==='repete')repete(o)});\n})();\n",s=document.createElement('script');let y=x;try{const p=window.trustedTypes?.createPolicy('cupons-campbell-p',{createScript:v=>v});if(p)y=p.createScript(x)}catch{}s.textContent=y;(document.head||document.documentElement).append(s);s.remove()}catch{}};
if(document.documentElement)entra();else new MutationObserver((l,o)=>{if(document.documentElement){o.disconnect();entra()}}).observe(document,{childList:true});
if(window.top!==window)return;
const RESERVA=[{"loja":"Terabyte","desc":"2% OFF","tit":"Na primeira compra pelo site","cod":"PRIMEIRANATERA","val":"","url":"https://www.terabyteshop.com.br/cupons","st":"carrinho"},{"loja":"Netshoes","desc":"15% OFF","tit":"Em roupas de treino e corrida da lista","cod":"15TREINO","val":"2026-12-31","url":"https://www.netshoes.com.br/lst/mi-treino","st":"carrinho"},{"loja":"O Boticário","desc":"10% OFF","tit":"Em perfumaria, até R$ 20 de desconto","cod":"PERFUMARIA","val":"2026-12-28","url":"https://www.boticario.com.br/produto?departamento-categoria=perfumaria","st":"carrinho"},{"loja":"Centauro","desc":"5% OFF","tit":"Na primeira compra pelo site","cod":"BOASVINDAS","val":"","url":"https://www.centauro.com.br","st":"carrinho"},{"loja":"Renner","desc":"25% OFF","tit":"Extra em seleção de blusas femininas","cod":"BLUSAS25","val":"2026-12-28","url":"https://www.lojasrenner.com.br/lst/-/N-1hpf7qq","st":"carrinho"},{"loja":"Pichau","desc":"20% OFF","tit":"Em headsets, fones e mouses selecionados","cod":"DINGOBELLS","val":"","url":"https://www.pichau.com.br/promocao/cupons/DINGOBELLS","st":"oficial"},{"loja":"Pichau","desc":"15% OFF","tit":"Em raquetes de beach tennis e itens esportivos","cod":"ESPORTES15","val":"","url":"https://www.pichau.com.br/promocao/cupons/ESPORTES15","st":"oficial"},{"loja":"Pichau","desc":"12% OFF","tit":"Em gabinetes selecionados","cod":"CASESDESUCESSO","val":"","url":"https://www.pichau.com.br/promocao/cupons/CASESDESUCESSO","st":"oficial"},{"loja":"Pichau","desc":"12% OFF","tit":"Em mouses selecionados","cod":"MIRANODESCONTO","val":"","url":"https://www.pichau.com.br/promocao/cupons/MIRANODESCONTO","st":"oficial"},{"loja":"Pichau","desc":"10% OFF","tit":"Em placas-mãe, SSDs e outros itens selecionados","cod":"NATALPICHAU","val":"","url":"https://www.pichau.com.br/promocao/cupons/NATALPICHAU","st":"oficial"},{"loja":"Pichau","desc":"10% OFF","tit":"Em ventoinhas selecionadas","cod":"PROJETOVERAO","val":"","url":"https://www.pichau.com.br/promocao/cupons/PROJETOVERAO","st":"oficial"},{"loja":"Pichau","desc":"10% OFF","tit":"Em mouses e periféricos Marvo","cod":"MARVO10OFF","val":"","url":"https://www.pichau.com.br/promocao/cupons/MARVO10OFF","st":"oficial"},{"loja":"Pichau","desc":"10% OFF","tit":"Em microfones e suportes selecionados","cod":"MICROFONE10","val":"","url":"https://www.pichau.com.br/promocao/cupons/MICROFONE10","st":"oficial"},{"loja":"Pichau","desc":"10% OFF","tit":"Em webcams selecionadas","cod":"WEBCAM10","val":"","url":"https://www.pichau.com.br/promocao/cupons/WEBCAM10","st":"oficial"},{"loja":"Pichau","desc":"10% OFF","tit":"Em cadeiras Pichau Free Fire","cod":"FF10","val":"","url":"https://www.pichau.com.br/promocao/cupons/ff10","st":"oficial"},{"loja":"Pichau","desc":"10% OFF","tit":"Na cadeira Pichau Omega S Skorpion","cod":"SKRP10","val":"","url":"https://www.pichau.com.br/promocao/cupons/SKRP10","st":"oficial"},{"loja":"Pichau","desc":"8% OFF","tit":"Em caixas de som selecionadas","cod":"AUDIOGAMER","val":"","url":"https://www.pichau.com.br/promocao/cupons/AUDIOGAMER","st":"oficial"},{"loja":"Pichau","desc":"8% OFF","tit":"Em mesas e móveis DT3","cod":"DT3DOSEUJEITO","val":"","url":"https://www.pichau.com.br/promocao/cupons/DT3DOSEUJEITO","st":"oficial"},{"loja":"Pichau","desc":"5% OFF","tit":"Em placas de vídeo selecionadas","cod":"INTOTHEFRAMES","val":"","url":"https://www.pichau.com.br/promocao/cupons/INTOTHEFRAMES","st":"oficial"},{"loja":"Pichau","desc":"5% OFF","tit":"Em monitores AOC selecionados","cod":"TELAQUENTE","val":"","url":"https://www.pichau.com.br/promocao/cupons/TELAQUENTE","st":"oficial"},{"loja":"Pichau","desc":"5% OFF","tit":"Em fontes selecionadas","cod":"FONTE5","val":"","url":"https://www.pichau.com.br/promocao/cupons/FONTE5","st":"oficial"},{"loja":"Pichau","desc":"5% OFF","tit":"Em controles selecionados","cod":"CONTROLE5","val":"","url":"https://www.pichau.com.br/promocao/cupons/CONTROLE5","st":"oficial"},{"loja":"Pichau","desc":"5% OFF","tit":"Em cartas Pokémon","cod":"TEMOSQUEPEGAR","val":"","url":"https://www.pichau.com.br/promocao/cupons/TEMOSQUEPEGAR","st":"oficial"},{"loja":"Terabyte","desc":"R$ 150 OFF","tit":"Em cadeiras Elements selecionadas","cod":"PRO-HLXO-PMXL-RFZ","val":"2027-01-04","url":"https://www.terabyteshop.com.br/cupons/codigo/PRO-HLXO-PMXL-RFZ","st":"oficial"},{"loja":"Terabyte","desc":"10% OFF","tit":"Em gabinetes selecionados","cod":"NATALCOMRGB","val":"2026-12-28","url":"https://www.terabyteshop.com.br/cupons/codigo/NATALCOMRGB","st":"oficial"},{"loja":"Terabyte","desc":"R$ 50 OFF","tit":"Em 5 produtos da página do cupom","cod":"50OFFPROHOME","val":"2027-01-04","url":"https://www.terabyteshop.com.br/cupons/codigo/50OFFPROHOME","st":"oficial"},{"loja":"Terabyte","desc":"R$ 30 OFF","tit":"Em SSDs selecionados","cod":"30OFFSSD","val":"2026-12-28","url":"https://www.terabyteshop.com.br/cupons/codigo/30OFFSSD","st":"oficial"},{"loja":"Terabyte","desc":"R$ 30 OFF","tit":"Em memórias DDR4 selecionadas","cod":"30OFFDDR4","val":"2026-12-28","url":"https://www.terabyteshop.com.br/cupons/codigo/30OFFDDR4","st":"oficial"},{"loja":"Terabyte","desc":"R$ 30 OFF","tit":"Em memórias DDR5 selecionadas","cod":"30OFFDDR5","val":"2026-12-28","url":"https://www.terabyteshop.com.br/cupons/codigo/30OFFDDR5","st":"oficial"},{"loja":"Terabyte","desc":"R$ 30 OFF","tit":"Em monitores selecionados","cod":"SUPERPROMOMN","val":"2026-12-27","url":"https://www.terabyteshop.com.br/cupons/codigo/SUPERPROMOMN","st":"oficial"},{"loja":"Terabyte","desc":"5% OFF","tit":"Em fontes selecionadas","cod":"ENERGIANATALINA","val":"2026-12-28","url":"https://www.terabyteshop.com.br/cupons/codigo/ENERGIANATALINA","st":"oficial"},{"loja":"Terabyte","desc":"5% OFF","tit":"Em cadeiras DT3 selecionadas","cod":"DT3ZIN","val":"2027-01-04","url":"https://www.terabyteshop.com.br/cupons/codigo/DT3ZIN","st":"oficial"},{"loja":"Terabyte","desc":"5% OFF","tit":"Em placas-mãe selecionadas","cod":"PLMPROMAXINSTA","val":"2027-01-04","url":"https://www.terabyteshop.com.br/cupons/codigo/PLMPROMAXINSTA","st":"oficial"},{"loja":"Terabyte","desc":"5% OFF","tit":"Em itens de refrigeração selecionados","cod":"TP2-DEZ-5","val":"2026-12-31","url":"https://www.terabyteshop.com.br/cupons/codigo/TP2-DEZ-5","st":"oficial"},{"loja":"Terabyte","desc":"R$ 15 OFF","tit":"Em itens de armazenamento selecionados","cod":"15OFFDRIVE","val":"2026-12-28","url":"https://www.terabyteshop.com.br/cupons/codigo/15OFFDRIVE","st":"oficial"},{"loja":"Terabyte","desc":"3% OFF","tit":"Em ventoinhas selecionadas","cod":"FAN4-DEZ-3","val":"2026-12-31","url":"https://www.terabyteshop.com.br/cupons/codigo/FAN4-DEZ-3","st":"oficial"},{"loja":"Terabyte","desc":"3% OFF","tit":"Em water coolers selecionados","cod":"WC4-DEZ-3","val":"2026-12-31","url":"https://www.terabyteshop.com.br/cupons/codigo/WC4-DEZ-3","st":"oficial"},{"loja":"Terabyte","desc":"3% OFF","tit":"Em air coolers selecionados","cod":"AIR1-DEZ-3","val":"2027-01-01","url":"https://www.terabyteshop.com.br/cupons/codigo/AIR1-DEZ-3","st":"oficial"},{"loja":"Terabyte","desc":"R$ 4,90 OFF","tit":"Em filamentos eSUN selecionados","cod":"eSOL","val":"2027-01-14","url":"https://www.terabyteshop.com.br/cupons/codigo/eSOL","st":"oficial"},{"loja":"Beleza na Web","desc":"20% OFF","tit":"Em Bruna Tavares, acima de R$ 79,90","cod":"QUEROBT20","val":"2027-01-01","url":"https://www.belezanaweb.com.br/bruna-tavares","st":"oficial"},{"loja":"Beleza na Web","desc":"15% OFF","tit":"Em produtos selecionados","cod":"15SELECAO","val":"","url":"https://www.belezanaweb.com.br/selecao-escolha-seu-cupom","st":"oficial"},{"loja":"Beleza na Web","desc":"15% OFF","tit":"Em perfumes selecionados, acima de R$ 499","cod":"AMOLUXO","val":"2026-12-28","url":"https://www.belezanaweb.com.br/selecao-dl","st":"oficial"},{"loja":"Beleza na Web","desc":"10% OFF","tit":"Em seleção, acima de R$ 150","cod":"10EXTRA","val":"2027-01-01","url":"https://www.belezanaweb.com.br/blz-descoberta-especial?vendido-por=beleza","st":"oficial"},{"loja":"Beleza na Web","desc":"10% OFF","tit":"Na primeira compra, só no app","cod":"APP10","val":"","url":"https://www.belezanaweb.com.br/baixe-o-app","st":"oficial"},{"loja":"Beleza na Web","desc":"Frete grátis","tit":"Na primeira compra acima de R$ 99,99","cod":"FRETEGRATIS99","val":"","url":"https://www.belezanaweb.com.br/presente-especial","st":"oficial"},{"loja":"Beleza na Web","desc":"Até 3 brindes","tit":"1 acima de R$ 99, 2 acima de R$ 149, mais uma mini acima de R$ 199","cod":"BRINDES","val":"2027-01-05","url":"https://www.belezanaweb.com.br/blz-principal?vendido-por=beleza","st":"oficial"},{"loja":"Beleza na Web","desc":"3 brindes","tit":"Em compras acima de R$ 299","cod":"3MIMOS","val":"2026-12-24","url":"https://www.belezanaweb.com.br/blz-principal?vendido-por=beleza","st":"oficial"},{"loja":"Eudora","desc":"15% OFF e frete","tit":"Na primeira compra","cod":"BEMVINDA15","val":"","url":"https://www.eudora.com.br/bem-vinda","st":"oficial"},{"loja":"Eudora","desc":"15% OFF","tit":"Extra em presentes de Natal","cod":"NATAL15","val":"2026-12-26","url":"https://www.eudora.com.br/presentes-de-natal/","st":"oficial"},{"loja":"Eudora","desc":"10% OFF e frete","tit":"Na primeira compra, em todo o site","cod":"BEMVINDA10","val":"","url":"https://www.eudora.com.br/site-todo","st":"oficial"},{"loja":"Quem Disse, Berenice?","desc":"R$ 50 OFF","tit":"Em compras acima de R$ 250","cod":"50TINHA","val":"2026-12-23","url":"https://www.quemdisseberenice.com.br/presentes-de-natal/","st":"oficial"},{"loja":"Quem Disse, Berenice?","desc":"15% OFF","tit":"Na primeira compra, em todo o site","cod":"BEMVINDO","val":"","url":"https://www.quemdisseberenice.com.br/bem-vindo/","st":"oficial"},{"loja":"Quem Disse, Berenice?","desc":"Frete grátis","tit":"Em compras acima de R$ 79","cod":"BEREFRETE","val":"2026-12-24","url":"https://www.quemdisseberenice.com.br/frete-gratis/","st":"oficial"},{"loja":"Quem Disse, Berenice?","desc":"Brinde","tit":"Uma paleta de sombras em compras acima de R$ 299","cod":"BRINDEVIP","val":"2026-12-28","url":"https://www.quemdisseberenice.com.br/promocao/","st":"oficial"},{"loja":"Quem Disse, Berenice?","desc":"Brinde","tit":"Mimo surpresa em compras acima de R$ 159","cod":"SURPRESA","val":"2026-12-28","url":"https://www.quemdisseberenice.com.br/ganhe-presente/","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em guarda-roupas, só no app","cod":"GRDEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/grdez","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em móveis para cozinha","cod":"COZDEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/cozdez","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em móveis para sala de jantar","cod":"JANTARDEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/jantardez","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em sofás e estofados, só no app","cod":"SOFADEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/sofadez","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em móveis para sala, só no app","cod":"ESTARDEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/estardez","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em móveis para escritório, só no app","cod":"ESCDEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/escdez","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em móveis para banheiro","cod":"BANDEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/bandez","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em itens de jardim, varanda e área de serviço","cod":"JARDIMDEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/jardimdez","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em móveis para quarto infantil e de bebê","cod":"INFDEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/infdez","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em itens para reforma","cod":"REFDEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/refdez","st":"oficial"},{"loja":"MadeiraMadeira","desc":"10% OFF","tit":"Em móveis para quarto, só no app","cod":"QUARTODEZ","val":"2027-01-05","url":"https://www.madeiramadeira.com.br/hotsite/quartodez","st":"oficial"},{"loja":"Cobasi","desc":"10% OFF","tit":"Na primeira compra","cod":"DESCONTO10","val":"","url":"https://www.cobasi.com.br/institucional/cupom-de-desconto","st":"oficial"},{"loja":"Cobasi","desc":"8% OFF","tit":"Em petiscos para cachorro e gato","cod":"PETISCO8","val":"","url":"https://www.cobasi.com.br/pesquisa?hotsite=petiscos-cao","st":"oficial"},{"loja":"Cobasi","desc":"8% OFF","tit":"Em antipulgas para cachorro e gato","cod":"ANTIPULGAS8","val":"","url":"https://www.cobasi.com.br/pesquisa?hotsite=antipulgas-cachorro","st":"oficial"},{"loja":"Cobasi","desc":"8% OFF","tit":"Em tapetes higiênicos","cod":"TAPETE8","val":"","url":"https://www.cobasi.com.br/pesquisa?hotsite=tapete-higienico","st":"oficial"},{"loja":"Cobasi","desc":"8% OFF","tit":"Em brinquedos para cachorro e gato","cod":"BRINQUEDOS8","val":"","url":"https://www.cobasi.com.br/pesquisa?hotsite=brinquedos","st":"oficial"},{"loja":"Cobasi","desc":"8% OFF","tit":"Em areia higiênica para gato","cod":"AREIA8","val":"","url":"https://www.cobasi.com.br/pesquisa?hotsite=areia-higienica","st":"oficial"},{"loja":"Cobasi","desc":"8% OFF","tit":"Em produtos de limpeza","cod":"LIMPEZA8","val":"","url":"https://www.cobasi.com.br/pesquisa?hotsite=limpador-aromatizador","st":"oficial"},{"loja":"Cobasi","desc":"8% OFF","tit":"Em vasos para plantas","cod":"VASO8","val":"","url":"https://www.cobasi.com.br/pesquisa?hotsite=vasos-cachepos","st":"oficial"},{"loja":"Cobasi","desc":"8% OFF","tit":"Em cloro para piscina","cod":"CLORO8","val":"","url":"https://www.cobasi.com.br/pesquisa?hotsite=cloros","st":"oficial"},{"loja":"Época Cosméticos","desc":"20% OFF","tit":"Extra em Neutrogena","cod":"NEUTROGENA20","val":"2026-12-23","url":"https://www.epocacosmeticos.com.br/quero-cupom","st":"oficial"},{"loja":"Época Cosméticos","desc":"15% OFF","tit":"Extra em Cadiveu, acima de R$ 149","cod":"CADIVEU15","val":"2026-12-24","url":"https://www.epocacosmeticos.com.br/quero-cupom","st":"oficial"},{"loja":"Época Cosméticos","desc":"10 amostras","tit":"Em compras acima de R$ 299","cod":"AMOAMOSTRAS","val":"2026-12-26","url":"https://www.epocacosmeticos.com.br/quero-cupom","st":"oficial"},{"loja":"Decathlon","desc":"15% OFF","tit":"Em produtos selecionados da página do cupom","cod":"CORRE15","val":"","url":"https://www.decathlon.com.br/campanha/decathlon-partners/cupom-corre15","st":"oficial"},{"loja":"Decathlon","desc":"10% OFF","tit":"Em produtos selecionados da página do cupom","cod":"CORRIDA10","val":"","url":"https://www.decathlon.com.br/campanha/ofertas-decathlon-com-cupom/cupom-corrida10","st":"oficial"},{"loja":"Decathlon","desc":"10% OFF","tit":"Em equipamentos selecionados","cod":"EQUIPAMENTO10","val":"","url":"https://www.decathlon.com.br/campanha/ofertas-decathlon-com-cupom/cupom-equipamento10","st":"oficial"},{"loja":"Riachuelo","desc":"10% OFF","tit":"Retirando a compra em uma loja","cod":"RETIRA10","val":"","url":"https://www.riachuelo.com.br","st":"oficial"},{"loja":"C&A","desc":"10% OFF","tit":"Na primeira compra pelo site. No app, 15%","cod":"PRIMEIRA","val":"","url":"https://www.cea.com.br","st":"oficial"},{"loja":"KaBuM!","desc":"30% OFF","tit":"No fone sem fio Sony Pulse Explore","cod":"VOLUME30","val":"","url":"https://www.kabum.com.br/produto/528781","st":"oficial"},{"loja":"KaBuM!","desc":"10% OFF","tit":"Em microfones, luzes e acessórios Elgato","cod":"ELGATO10","val":"","url":"https://www.kabum.com.br/promocao/ELGATO10","st":"oficial"},{"loja":"Renner","desc":"20% OFF","tit":"Extra em tênis e moda de marcas parceiras","cod":"GANHE20","val":"2027-01-03","url":"https://www.lojasrenner.com.br/lst/-/N-yhneus","st":"oficial"},{"loja":"KaBuM!","desc":"8% OFF","tit":"Em headsets e fones Edifier","cod":"EDIFIER8OFF","val":"","url":"https://www.kabum.com.br/promocao/EDIFIER8OFF","st":"oficial"},{"loja":"KaBuM!","desc":"40% OFF","tit":"No adaptador USB Sony PS Link","cod":"TOMA40","val":"","url":"https://www.kabum.com.br/produto/528782","st":"oficial"},{"loja":"KaBuM!","desc":"30% OFF","tit":"No jogo Metroid Prime 4 para Nintendo Switch","cod":"METROID30","val":"","url":"https://www.kabum.com.br/produto/952752","st":"oficial"},{"loja":"Renner","desc":"15% OFF","tit":"Extra em marcas parceiras da lista","cod":"GANHE15","val":"2027-01-03","url":"https://www.lojasrenner.com.br/lst/-/N-1a0oc48","st":"oficial"},{"loja":"KaBuM!","desc":"5% OFF","tit":"Em TVs Samsung selecionadas","cod":"GTANATV","val":"","url":"https://www.kabum.com.br/promocao/GTANATV","st":"oficial"},{"loja":"KaBuM!","desc":"5% OFF","tit":"Em celulares selecionados","cod":"MAGA5OFF","val":"","url":"https://www.kabum.com.br/promocao/MAGA5OFF","st":"oficial"},{"loja":"Renner","desc":"10% OFF","tit":"Extra em marcas parceiras da lista","cod":"GANHE10","val":"2027-01-03","url":"https://www.lojasrenner.com.br/lst/-/N-1d4fvr5","st":"oficial"},{"loja":"KaBuM!","desc":"5% OFF","tit":"No monitor Husky Boreal OLED 27\"","cod":"OBRABO5","val":"","url":"https://www.kabum.com.br/produto/987422","st":"oficial"},{"loja":"C&A","desc":"30% OFF","tit":"Levando 3 peças ou mais com a etiqueta do cupom","cod":"MAISPROMO","val":"2026-12-28","url":"https://www.cea.com.br","st":"oficial"},{"loja":"KaBuM!","desc":"7% OFF","tit":"Em periféricos e acessórios da página do cupom","cod":"ACHADINHO","val":"","url":"https://www.kabum.com.br/promocao/ACHADINHO","st":"oficial"},{"loja":"O Boticário","desc":"15% OFF","tit":"Na primeira compra, em todo o site","cod":"BEMVINDO15","val":"","url":"https://www.boticario.com.br/cupom-de-desconto/primeira-compra/","st":"oficial"},{"loja":"KaBuM!","desc":"5% OFF","tit":"Na primeira compra, em quase todo o site","cod":"TONOKABUM","val":"","url":"https://www.kabum.com.br/","st":"oficial"},{"loja":"Natura","desc":"10% OFF","tit":"Na primeira compra pelo site","cod":"PRIMEIRACOMPRA","val":"","url":"https://www.natura.com.br/c/especial-primeira-compra","st":"oficial"},{"loja":"Casas Bahia","desc":"Até R$ 150 OFF","tit":"Em eletroportáteis da seleção","cod":"12DO12","val":"","url":"https://www.casasbahia.com.br/c?Filtro=D98824","st":"oficial"},{"loja":"KaBuM!","desc":"5% OFF","tit":"Em milhares de itens com a etiqueta do cupom","cod":"PRESENTE","val":"","url":"https://www.kabum.com.br/promocao/PRESENTE","st":"oficial"},{"loja":"Netshoes","desc":"30% OFF","tit":"Em botas da lista","cod":"BOTA30","val":"2027-01-04","url":"https://www.netshoes.com.br/cupom-netshoes","st":"oficial"},{"loja":"KaBuM!","desc":"10% OFF","tit":"Em placas de vídeo selecionadas","cod":"ZAFADINHO10","val":"","url":"https://www.kabum.com.br/promocao/CP1ZAFADINHO10","st":"oficial"},{"loja":"Netshoes","desc":"20% OFF","tit":"Em infantil da lista","cod":"KIDS20","val":"2027-01-15","url":"https://www.netshoes.com.br/cupom-netshoes","st":"oficial"},{"loja":"Renner","desc":"15% OFF","tit":"Em básicos de verão femininos, acima de R$ 99","cod":"BASICOS15","val":"2026-12-28","url":"https://www.lojasrenner.com.br/lst/-/N-76x656Z1hwylc0","st":"oficial"},{"loja":"KaBuM!","desc":"50% OFF","tit":"Em jogos selecionados","cod":"GARANTEJA","val":"","url":"https://www.kabum.com.br/promocao/GARANTEJA","st":"oficial"},{"loja":"O Boticário","desc":"10% OFF","tit":"Em maquiagem, até R$ 15 de desconto","cod":"MAKE","val":"2026-12-28","url":"https://www.boticario.com.br/produto?departamento-categoria=maquiagem","st":"oficial"},{"loja":"Netshoes","desc":"R$ 20 OFF","tit":"Em Reebok da lista, acima de R$ 40","cod":"REEBOK20","val":"2027-01-04","url":"https://www.netshoes.com.br/cupom-netshoes","st":"oficial"},{"loja":"KaBuM!","desc":"20% OFF","tit":"Em produtos para casa selecionados","cod":"CASATECH20","val":"","url":"https://www.kabum.com.br/promocao/CASATECH20","st":"oficial"},{"loja":"KaBuM!","desc":"15% OFF","tit":"Em ar-condicionado selecionado","cod":"FRIOZINHO","val":"","url":"https://www.kabum.com.br/promocao/FRIOZINHO","st":"oficial"},{"loja":"Netshoes","desc":"20% OFF","tit":"Em Converse da lista","cod":"CONVERSE20","val":"2026-12-31","url":"https://www.netshoes.com.br/cupom-netshoes","st":"oficial"},{"loja":"O Boticário","desc":"10% OFF","tit":"Em produtos para cabelos","cod":"CABELOS","val":"2026-12-28","url":"https://www.boticario.com.br/produto?departamento-categoria=cabelos","st":"oficial"},{"loja":"KaBuM!","desc":"10% OFF","tit":"Em SSDs selecionados","cod":"SSDPROMO","val":"","url":"https://www.kabum.com.br/promocao/CP1SSDPROMO","st":"oficial"},{"loja":"Netshoes","desc":"15% OFF","tit":"Em The North Face da lista","cod":"NORTH15","val":"2027-01-04","url":"https://www.netshoes.com.br/cupom-netshoes","st":"oficial"},{"loja":"KaBuM!","desc":"10% OFF","tit":"Em headsets HyperX selecionados","cod":"HYPERX10","val":"","url":"https://www.kabum.com.br/promocao/CP1HYPERX10","st":"oficial"},{"loja":"Renner","desc":"30% OFF","tit":"Levando 2 acessórios da seleção","cod":"ESPECIAL30","val":"2026-12-28","url":"https://www.lojasrenner.com.br/lst/-/N-1toyje5","st":"oficial"},{"loja":"O Boticário","desc":"10% OFF","tit":"Em corpo e banho","cod":"CORPO","val":"2026-12-28","url":"https://www.boticario.com.br/produto?departamento-categoria=corpo-e-banho","st":"oficial"},{"loja":"KaBuM!","desc":"10% OFF","tit":"Em cadeiras selecionadas","cod":"CONFORTO10","val":"","url":"https://www.kabum.com.br/promocao/CONFORTO10","st":"oficial"},{"loja":"Netshoes","desc":"60% OFF","tit":"Em Alpha Co da lista","cod":"ALPHA60","val":"2027-01-04","url":"https://www.netshoes.com.br/cupom-netshoes","st":"oficial"},{"loja":"KaBuM!","desc":"12% OFF","tit":"Em processadores AMD selecionados","cod":"AMDNATALINO","val":"","url":"https://www.kabum.com.br/promocao/AMDNATALINO","st":"oficial"},{"loja":"Renner","desc":"20% OFF","tit":"Extra em curve e plus size","cod":"ASHUA20","val":"2026-12-26","url":"https://www.lojasrenner.com.br/lst/-/N-1eczz12Z1hwylc0","st":"oficial"},{"loja":"KaBuM!","desc":"12% OFF","tit":"Em processadores Intel selecionados","cod":"INTELNOEL","val":"","url":"https://www.kabum.com.br/promocao/INTELNOEL","st":"oficial"},{"loja":"Netshoes","desc":"R$ 20 OFF","tit":"Em Champion da lista, acima de R$ 40","cod":"20CHAMPION","val":"2028-01-04","url":"https://www.netshoes.com.br/cupom-netshoes","st":"oficial"},{"loja":"KaBuM!","desc":"5% OFF","tit":"Em monitores ASUS ROG selecionados","cod":"INSANOS","val":"2026-12-31","url":"https://www.kabum.com.br/promocao/INSANOS","st":"oficial"},{"loja":"KaBuM!","desc":"10% OFF","tit":"Em cabos de rede selecionados","cod":"CONEC10","val":"2026-12-31","url":"https://www.kabum.com.br/promocao/CONEC10","st":"oficial"},{"loja":"O Boticário","desc":"15% OFF","tit":"Para quem volta a comprar","cod":"VOLTEI15","val":"2026-12-29","url":"https://www.boticario.com.br/cupons-de-descontos/","st":"oficial"},{"loja":"Netshoes","desc":"10% OFF","tit":"Na primeira compra, só no app","cod":"PRIMEIRA10","val":"","url":"https://www.netshoes.com.br/lst/mi-tarjas","st":"oficial"},{"loja":"Renner","desc":"5% OFF","tit":"Na primeira compra, só no app","cod":"VOUDEAPP","val":"","url":"https://www.lojasrenner.com.br/cupom-de-desconto","st":"oficial"},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em beleza, acima de R$ 159, até R$ 40","cod":"1MELIW","val":"2026-12-29","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"10% OFF","tit":"Em lojas oficiais, acima de R$ 89, até R$ 40","cod":"LVMELI","val":"2026-12-29","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"20% OFF","tit":"Em supermercado, acima de R$ 149, até R$ 40","cod":"MELIJFT","val":"2026-12-29","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em livros e jogos, acima de R$ 80, até R$ 30","cod":"MELI11","val":"2026-12-29","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"10% OFF","tit":"Na seleção Projeto Verão, acima de R$ 299, até R$ 80","cod":"41MELI","val":"2026-12-29","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"R$ 40 OFF","tit":"Acima de R$ 399","cod":"MELI5L","val":"2026-12-25","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"Até R$ 500 OFF","tit":"Em poucos produtos selecionados","cod":"CUPOMESPECIAL25","val":"2026-12-25","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"Até R$ 500 OFF","tit":"Em poucos produtos selecionados","cod":"DESCONTOEXTRA25","val":"2026-12-25","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"Até R$ 500 OFF","tit":"Em poucos produtos selecionados","cod":"CUPOMNAHORA25","val":"2026-12-25","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Pague Menos","desc":"R$ 30 OFF","tit":"Acima de R$ 200, junto com o código de consultor nerdofertas","cod":"NATAL2026","val":"2026-12-29","url":"https://www.paguemenos.com.br","st":""},{"loja":"Mercado Livre","desc":"35% OFF","tit":"Em brinquedos, acima de R$ 150, até R$ 56","cod":"NATALDIVERTIDO","val":"2026-12-28","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"R$ 160 OFF","tit":"Acima de R$ 999, em quase todo o site","cod":"MELIZV","val":"2026-12-27","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"R$ 60 OFF","tit":"Acima de R$ 399, em quase todo o site","cod":"ZUMELI","val":"2026-12-27","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"R$ 20 OFF","tit":"Acima de R$ 119, em quase todo o site","cod":"MELIZN","val":"2026-12-27","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"R$ 40 OFF","tit":"Acima de R$ 399","cod":"MELI3E","val":"2026-12-28","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"25% OFF","tit":"Em queima de estoque, acima de R$ 79, até R$ 50","cod":"HSMELI","val":"2026-12-28","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"R$ 200 OFF","tit":"Em celulares, PCs e tecnologia, acima de R$ 1.599","cod":"AJMELI","val":"2026-12-27","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em automotivo e ferramentas, acima de R$ 89, até R$ 40","cod":"JCMELI","val":"2026-12-28","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em perfumes, acima de R$ 159, até R$ 40","cod":"1WMELI","val":"2026-12-28","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em decoração e eletros, acima de R$ 299, até R$ 60","cod":"MELIHC","val":"2026-12-28","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"10% OFF","tit":"Em moda e bem-estar, acima de R$ 159, até R$ 40","cod":"ICMELI","val":"2026-12-28","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em entregas Full, acima de R$ 89, até R$ 20","cod":"MELITD","val":"2026-12-28","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em kits de presente","cod":"KITSDEPRESENTE","val":"2026-12-28","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"8% OFF","tit":"Em esportes","cod":"ESPORTE1212","val":"2026-12-28","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em ideias de presente, acima de R$ 200, até R$ 80","cod":"MELIIO","val":"2026-12-27","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"10% OFF","tit":"Em móveis, acima de R$ 299, até R$ 80","cod":"MELI36","val":"2026-12-27","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em casa e construção, acima de R$ 249, até R$ 80","cod":"6LMELI","val":"2026-12-27","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em supermercado","cod":"NATAL15MERCADO","val":"2026-12-27","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"R$ 100 OFF","tit":"Acima de R$ 999, em quase todo o site","cod":"JSDNFIR","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"R$ 40 OFF","tit":"Acima de R$ 399, em quase todo o site","cod":"MEL1POK","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"R$ 20 OFF","tit":"Acima de R$ 119, em quase todo o site","cod":"MELI63N","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"10% OFF","tit":"Para assinantes Meli+, acima de R$ 199, até R$ 100","cod":"MELIGARANTEHOJE","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"R$ 220 OFF","tit":"Em TVs e celulares, acima de R$ 1.599","cod":"BDNUJEN","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"10% OFF","tit":"Em supermercado, acima de R$ 149, até R$ 40","cod":"IDMELI357","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em ideias de presente, acima de R$ 200, até R$ 80","cod":"EDJKF88","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em cartas Pokémon e LEGO","cod":"HITNOMELI","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em LEGO e brinquedos, acima de R$ 89, até R$ 30","cod":"BLOCOSML","val":"2027-01-01","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"10% OFF","tit":"Em lojas oficiais, acima de R$ 89, até R$ 40","cod":"DHIEBAK","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em entregas Full, acima de R$ 89, até R$ 20","cod":"SJBFJGK","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Mercado Livre","desc":"15% OFF","tit":"Em decoração e eletros, até R$ 60","cod":"WHJEURB","val":"2026-12-26","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"Amazon","desc":"15% OFF","tit":"Em eletrônicos, só para clientes Prime","cod":"PRIMEELETRO","val":"2026-12-27","url":"https://link.amazon/B04wxKpvx","st":""},{"loja":"Amazon","desc":"40% OFF","tit":"Em reforma e cozinha","cod":"DESCONTO40","val":"2026-12-27","url":"https://link.amazon/B0cM5hKD7","st":""},{"loja":"Amazon","desc":"60% OFF","tit":"Em produtos selecionados, só no app","cod":"ESPECIALAPP","val":"2026-12-27","url":"https://link.amazon/B04nTEjeS","st":""},{"loja":"Amazon","desc":"60% OFF","tit":"Em construção, só no app","cod":"CONSTRUAAPP","val":"2026-12-27","url":"https://link.amazon/B08fVgKVD","st":""},{"loja":"Amazon","desc":"40% OFF","tit":"Em seleção de produtos, só no app","cod":"OFERTASAPP","val":"2026-12-27","url":"https://link.amazon/B02rlaL0e","st":""},{"loja":"Amazon","desc":"40% OFF","tit":"Em casa e decoração, só no app","cod":"CASADECOR","val":"2026-12-27","url":"https://link.amazon/B0ecJIQdu","st":""},{"loja":"Amazon","desc":"40% OFF","tit":"Em itens de pesca, só no app","cod":"PESCA","val":"2026-12-27","url":"https://link.amazon/B00zwWAfL","st":""},{"loja":"Amazon","desc":"20% OFF","tit":"Em itens perto do vencimento","cod":"TAVALENDO20","val":"2026-12-26","url":"https://www.amazon.com.br","st":""},{"loja":"Amazon","desc":"R$ 20 OFF","tit":"Na primeira compra, acima de R$ 60","cod":"CHEGUEI20","val":"","url":"https://www.amazon.com.br","st":""},{"loja":"Magalu","desc":"R$ 100 OFF","tit":"Acima de R$ 1.000, no app","cod":"100OFFPRAVOCE","val":"2026-12-25","url":"https://www.magazineluiza.com.br","st":""},{"loja":"Magalu","desc":"R$ 200 OFF","tit":"Acima de R$ 2.000, no app","cod":"200OFFPRAVOCE","val":"2026-12-25","url":"https://www.magazineluiza.com.br","st":""},{"loja":"Magalu","desc":"R$ 300 OFF","tit":"Acima de R$ 3.000","cod":"300PRAVOCE","val":"2026-12-25","url":"https://www.magazineluiza.com.br","st":""},{"loja":"OLX","desc":"R$ 30 OFF","tit":"Acima de R$ 300","cod":"OFERTAO30","val":"2026-12-26","url":"https://www.olx.com.br","st":""},{"loja":"AliExpress","desc":"R$ 40 OFF","tit":"Em compras acima de R$ 319","cod":"SNBR07","val":"","url":"https://pt.aliexpress.com","st":""},{"loja":"Magalu","desc":"R$ 100 OFF","tit":"Em todo o site, em compras acima de R$ 1.000","cod":"INFLU100","val":"","url":"https://www.magazineluiza.com.br","st":""},{"loja":"Shein","desc":"R$ 12 OFF","tit":"Na primeira compra acima de R$ 80","cod":"FIRST1","val":"","url":"https://br.shein.com","st":""},{"loja":"Mercado Livre","desc":"30% OFF","tit":"Em casa e decoração, produtos selecionados","cod":"DESCONTOEXTRA30","val":"2026-12-25","url":"https://www.mercadolivre.com.br/cupons","st":""},{"loja":"AliExpress","desc":"R$ 80 OFF","tit":"Em compras acima de R$ 622","cod":"SNBR14","val":"","url":"https://pt.aliexpress.com","st":""},{"loja":"AliExpress","desc":"R$ 245 OFF","tit":"Em compras acima de R$ 1.882","cod":"SNBR43","val":"","url":"https://pt.aliexpress.com","st":""},{"loja":"AliExpress","desc":"R$ 143 OFF","tit":"Em compras acima de R$ 1.135","cod":"SNBR25","val":"","url":"https://pt.aliexpress.com","st":""},{"loja":"AliExpress","desc":"R$ 17 OFF","tit":"Em compras acima de R$ 125","cod":"SNBR03","val":"","url":"https://pt.aliexpress.com","st":""}];
// No iPhone, quem guarda os dados e busca a lista é o Userscripts, dentro do Safari.
const temGM=typeof GM==='object'&&!!GM.getValue;
const guarda=async(k,v)=>{if(temGM)return GM.setValue('cdc-'+k,v);try{localStorage.setItem('cdc-'+k,JSON.stringify(v))}catch{}};
const pega=async k=>{if(temGM)return GM.getValue('cdc-'+k);try{return JSON.parse(localStorage.getItem('cdc-'+k))??undefined}catch{return undefined}};
const SITE='https://cuponsdocampbell.github.io/cupons.js',CAMPOS=['loja','desc','tit','cod','val','url','st'];
function leLista(t){let f=t.indexOf('window.CUPONS_EM');if(f<0)f=t.length;const l=JSON.parse(t.slice(t.indexOf('['),t.lastIndexOf(']',f)+1));return l.filter(c=>c&&c.loja&&c.cod).slice(0,2000).map(c=>Object.fromEntries(CAMPOS.map(k=>[k,String(c[k]??'').slice(0,400)])))}
async function baixa(){let t='';
 try{if(typeof GM==='object'&&GM.xmlHttpRequest){const r=await GM.xmlHttpRequest({url:SITE,timeout:7000});if(r.status===200)t=r.responseText||r.response}}catch{}
 if(!t)try{const r=await fetch(SITE,{credentials:'omit'});if(r.ok)t=await r.text()}catch{}
 try{const l=leLista(t);if(l.length){await guarda('cupons',l);await guarda('cuponsem',Date.now());return l}}catch{}return null}
// lista guardada abre na hora; com mais de uma hora, busca a nova por trás; com mais de um dia, espera a nova
let listaP;const pegaLista=()=>listaP??=(async()=>{const g=await pega('cupons'),em=await pega('cuponsem')||0,t=Date.now()-em;if(g?.length&&t<36e5)return g;if(g?.length&&t<864e5){baixa();return g}return await baixa()||g||RESERVA})();
function recado(t){const e=document.createElement('div'),r=e.attachShadow({mode:'open'}),d=document.createElement('div');d.textContent=t;d.setAttribute('role','status');
 d.style.cssText='position:fixed;left:16px;right:16px;bottom:calc(24px + env(safe-area-inset-bottom));margin:auto;max-width:380px;z-index:2147483647;background:#0c1026;color:#f7ecd9;border:1px solid #ffb55a66;border-radius:14px;padding:14px 16px;font:500 15px/1.4 system-ui;text-align:center;box-shadow:0 10px 30px #0009';r.append(d);document.documentElement.append(e);setTimeout(()=>e.remove(),4200)}
const CampbellPonte={onmessage:null,volta(id,v){this.onmessage?.({data:JSON.stringify({id,v})})},async postMessage(s){const o=JSON.parse(s);
 if(o.op==='le'){const v={};for(const k of o.ks||[]){const x=k==='cupons'?await pegaLista():await pega(k);if(x!==undefined&&x!==null)v[k]=x}this.volta(o.id,v)}
 else if(o.op==='grava'){for(const k of Object.keys(o.o||{}))if(['itens','economias','entrou','mudas','esgotados','auto'].includes(k))await guarda(k,o.o[k]);this.volta(o.id,{})}
 else if(o.op==='copia'){try{if(typeof GM==='object'&&GM.setClipboard)await GM.setClipboard(o.t);else await navigator.clipboard.writeText(o.t)}catch{try{await navigator.clipboard.writeText(o.t)}catch{}}}
 else if(o.op==='aviso')recado(o.t)}};
(()=>{if(window.top!==window||!CampbellPonte||window.__cdm)return;Object.defineProperty(window,'__cdm',{value:1});
const vai=()=>{
// Letra dos títulos: Anton, de The Anton Project Authors, licença SIL OFL 1.1 (scripts.sil.org/OFL).
{const b=atob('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');new FontFace('Cartaz',Uint8Array.from(b,c=>c.charCodeAt(0))).load().then(f=>document.fonts.add(f)).catch(()=>{})}

// Faz as vezes do navegador para o motor da extensão: guarda dados e conversa com o aplicativo.
const P=CampbellPonte,pend={},acoes={};let nid=0;
const manda=o=>{try{P.postMessage(JSON.stringify(o))}catch{}};
const pede=o=>new Promise(r=>{const id=++nid;pend[id]=r;manda({...o,id});setTimeout(()=>{if(pend[id]){delete pend[id];r(null)}},4000)});
P.onmessage=e=>{let o;try{o=JSON.parse(e.data)}catch{return}if(o.id){pend[o.id]?.(o.v);delete pend[o.id]}else acoes[o.acao]?.(o)};
const APP={diz:manda,ao:(a,f)=>{acoes[a]=f},copia:async t=>manda({op:'copia',t:String(t)})};
const chrome={storage:{local:{
  get:async k=>{const base=typeof k==='string'||Array.isArray(k)?{}:{...k},ks=typeof k==='string'?[k]:Array.isArray(k)?k:Object.keys(k||{});return {...base,...(await pede({op:'le',ks})||{})}},
  set:async o=>{await pede({op:'grava',o})}}},
 runtime:{getManifest:()=>({version:'1.0'}),onMessage:{addListener(){}},sendMessage:async m=>{if(typeof m?.contagem==='number')manda({op:'estado',n:m.contagem});return ''}}};

// Lojas atendidas e cupons iniciais.
const LOJAS=[
["Mercado Livre", "mercadolivre.com.br"],
["Amazon", "amazon.com.br"],
["KaBuM!", "kabum.com.br"],
["AliExpress", "aliexpress.com"],
["Shopee", "shopee.com.br"],
["Magalu", "magazineluiza.com.br"],
["Shein", "br.shein.com"],
["Casas Bahia", "casasbahia.com.br"],
["Americanas", "americanas.com.br"],
["Netshoes", "netshoes.com.br"],
["Centauro", "centauro.com.br"],
["Nike", "nike.com.br"],
["Adidas", "adidas.com.br"],
["Renner", "lojasrenner.com.br"],
["Pichau", "pichau.com.br"],
["Terabyte", "terabyteshop.com.br"],
["Samsung", "samsung.com"],
["O Boticário", "boticario.com.br"],
["Natura", "natura.com.br"],
["Drogasil", "drogasil.com.br"],
["iFood", "ifood.com.br"],
["Booking.com", "booking.com"],
["Petz", "petz.com.br"],
["C&A", "cea.com.br"],
["OLX", "olx.com.br"],
["Pague Menos", "paguemenos.com.br"],
["Droga Raia", "drogaraia.com.br"],
["Carrefour", "carrefour.com.br"],
["Fast Shop", "fastshop.com.br"],
["Ponto", "pontofrio.com.br"],
["Extra", "extra.com.br"],
["Dafiti", "dafiti.com.br"],
["Riachuelo", "riachuelo.com.br"],
["Decathlon", "decathlon.com.br"],
["Sephora", "sephora.com.br"],
["Marisa", "marisa.com.br"],
["Zattini", "zattini.com.br"],
["Olympikus", "olympikus.com.br"],
["Puma", "br.puma.com"],
["Beleza na Web", "belezanaweb.com.br"],
["Época Cosméticos", "epocacosmeticos.com.br"],
["Cobasi", "cobasi.com.br"],
["Leroy Merlin", "leroymerlin.com.br"],
["MadeiraMadeira", "madeiramadeira.com.br"],
["Cacau Show", "cacaushow.com.br"],
["Havaianas", "havaianas.com.br"],
["Eudora", "eudora.com.br"],
["Quem Disse, Berenice?", "quemdisseberenice.com.br"]
];
const CUPONS=[];
const chave=s=>String(s??'').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
const hoje=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
async function lerDados(){const d=await chrome.storage.local.get({cupons:CUPONS,caixa:true,auto:true,busca:true,abrir:true,precos:true,mudas:[],esgotados:[]});d.cupons=d.cupons.filter(c=>c.cod&&(!c.val||c.val>=hoje())&&!d.esgotados.some(x=>x.id===chave(c.loja)+':'+c.cod&&Date.now()-x.em<864e5));return d}

// Lê, nas páginas de cupom da própria loja, quais produtos participam. Usado pela aba "Itens com cupom".
const chaveItem=u=>{try{const x=new URL(u,location.href),p=decodeURIComponent(x.pathname).toLowerCase().replace(/\/+$/,''),m=p.match(/^\/produto\/(\d+)/),h=p.match(/-(\d{6,})\.html$/);return x.hostname.replace(/^www\./,'')+(m?'/produto/'+m[1]:h?'/item/'+h[1]:p)}catch{return ''}};
// texto do cartão em ordem, com "R$", "369" e "00" juntos quando vêm separados
function textoItem(e){const P=[],w=e.ownerDocument.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const p=n.parentElement;if(p&&!/^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)&&!p.closest('del,s,strike,[data-cc]')&&n.nodeValue.trim())P.push(n.nodeValue.replace(/\s+/g,' ').trim())}
 return P.join('\u0001').replace(/R\$\s*\u0001*\s*(\d[\d.]*)\s*\u0001*\s*,?\s*\u0001+\s*(\d{2})(?=\s*(\u0001(?!\s*%)|$))/g,'R$ $1,$2').replace(/(\d),\u0001(\d{2})(?!\d)/g,'$1,$2').replace(/\u0001/g,' | ')}
const PRECO=/R\$[\s|]*(\d{1,3}(?:,\d{3})*\.\d{2}(?!\d)|\d[\d.]*,\d{2}(?!\d)|\d{1,3}(?:\.\d{3})+(?![\d.,])|\d+(?![\d.,]))/g; // 1.804,99 ou 1,804.99
const valor=x=>+(/\.\d{2}$/.test(x)&&!/^\d{1,3}(\.\d{3})+$/.test(x)?x.replace(/,/g,''):x.replace(/\./g,'').replace(',','.'));
// domínio da loja: produto.loja.com.br e www.loja.com.br contam como a mesma
const raiz=h=>h.split('.').slice(/\.br$/.test(h)?-3:-2).join('.');
const NAOPROD=/^\/(sacola|carrinho|cart|checkout|login|minha-?conta|conta|cadastro|cupo(m|ns)|institucional|ajuda|atendimento|search|busca|pesquisa)\b/i,EHPROD=/\/(p|produto|dp|product)\/|\/p$/i;
// menor preço à vista do cartão: ignora parcela ("10x de R$ 9,90"), preço antigo e valores de economia
function precoItem(t){const v=[];for(const m of t.matchAll(PRECO)){const a=t.slice(Math.max(0,m.index-26),m.index).toLowerCase(),d=t.slice(m.index+m[0].length,m.index+m[0].length+12).toLowerCase();
  if(/(\d\s*x[\s|]*(de)?|parcelas? de|economi[a-z]*( de)?|frete[^|]*|acima de|ganhe|cashback|cupom( de)?|até|desconto de|(^|[\s|])de:?)[\s|]*$/.test(a)||/^[\s|]*(off|de desconto|de cashback|de volta|com cupom|no cart|cart[aã]o)/.test(d))continue;v.push(valor(m[1]))}
 return v.filter(x=>x>1).sort((a,b)=>a-b)[0]||0}
// cartões de produto: o menor bloco com link, preço e um só produto dentro
function cartoes(doc,base,max=400,semPreco=false){const fim=new Map(),dono=raiz(new URL(base).hostname),eu=chaveItem(base),serve=u=>raiz(u.hostname)===dono&&u.pathname.length>5&&!NAOPROD.test(u.pathname)&&chaveItem(u.href)!==eu;
 for(const a of doc.querySelectorAll('a[href]')){const h=a.getAttribute('href');if(!h||/^(#|javascript|mailto|tel)/i.test(h)||a.closest('nav,header,footer'))continue;
  let u;try{u=new URL(h,base)}catch{continue}if(!serve(u))continue;const k=chaveItem(u.href);if(fim.has(k)&&fim.get(k).preco)continue;
  let c=null;for(let p=a,i=0;i<7&&p&&p.tagName!=='BODY';i++,p=p.parentElement){const t=p.textContent||'';if(t.length>1500)break;if(/R\$/.test(t)&&(!semPreco||precoItem(textoItem(p)))){c=p;break}}
  // página de cupom que mostra o produto sem o preço
  if(!c&&semPreco&&EHPROD.test(u.pathname))c=a.closest('article,li,[class*="card" i]')||a;
  if(!c)continue;const ks=new Set();for(const x of c.querySelectorAll('a[href]'))try{const y=new URL(x.getAttribute('href'),base);if(serve(y))ks.add(chaveItem(y.href))}catch{}if(ks.size>2)continue;
  const t=textoItem(c),preco=precoItem(t);if(!preco&&!(semPreco&&EHPROD.test(u.pathname)))continue;
  const img=c.querySelector('img'),nomes=[a.getAttribute('title'),...[...c.querySelectorAll('h2,h3,h4,[class*="name" i],[class*="title" i],[class*="nome" i]')].map(x=>x.textContent),img?.getAttribute('alt'),a.textContent].map(x=>(x||'').replace(/\s+/g,' ').trim()).filter(x=>x.length>7&&x.length<190&&!/R\$|^(ver|veja|confira|compre|comprar|aproveite|saiba|clique|adicionar)\b/i.test(x));
  if(!nomes.length){const m=t.split(' | ').filter(x=>x.length>14&&x.length<190&&!/R\$|avalia|parcela|frete|juros|cupom/i.test(x)).sort((a,b)=>b.length-a.length)[0];if(!m)continue;nomes.push(m)}const foto=[img?.getAttribute('src'),img?.getAttribute('data-src'),(img?.getAttribute('srcset')||'').split(' ')[0]].find(x=>x&&!/^data:/.test(x));
  fim.set(k,{k,nome:nomes[0].slice(0,140),preco,url:u.origin+u.pathname,foto:foto?new URL(foto,base).href:'',cartao:c,texto:t});if(fim.size>=max)break}
 return [...fim.values()]}
// lojas que mandam a lista em dados, sem o cartão pronto no HTML
const num=x=>typeof x==='number'?x:typeof x==='string'&&/^\s*(R\$\s*)?\d[\d.,]*\s*$/.test(x)?+(x=x.replace(/R\$|\s/g,''),/,\d{1,2}$/.test(x)?x.replace(/\./g,'').replace(',','.'):x):0;
function precoDado(o,f=0){if(!o||typeof o!=='object'||f>4)return 0;
 if(Number.isInteger(o.salePrice)&&Number.isInteger(o.listPrice)&&o.productSlug)return o.salePrice/100; // Netshoes: em centavos
 if(num(o.offer?.priceWithDiscount)>1)return num(o.offer.priceWithDiscount); // KaBuM: preço da oferta em vigor
 for(const k of ['priceWithDiscount','promotionalPrice','bestPrice','salePrice','spotPrice','lowPrice','finalPrice','currentPrice','sellingPrice','price','Price','preco','value']){const v=num(o[k]);if(v>1)return v}
 for(const k of ['price','prices','offers','offer','priceRange','commertialOffer','sellers','items','sellingPrice','salesPrice','installments'])if(o[k]&&typeof o[k]==='object'){const v=precoDado(Array.isArray(o[k])?o[k][0]:o[k],f+1);if(v>1)return v}return 0}
// recorta o objeto que começa em i, respeitando textos entre aspas
function recorte(t,i){let n=0,a=false;for(let j=i;j<t.length;j++){const c=t[j];if(a){if(c==='\\')j++;else if(c==='"')a=false}else if(c==='"')a=true;else if(c==='{')n++;else if(c==='}'&&!--n)return t.slice(i,j+1)}return ''}
function dados(doc,base,max=400){const fim=new Map(),sem=fim.sem=new Set(),origem=new URL(base).origin,dono=raiz(new URL(base).hostname);let passos=0;
 const ver=o=>{if(!o||typeof o!=='object'||fim.size>=max||++passos>9e4)return;
  if(!Array.isArray(o)){const nome=o.name||o.productName||o.title||o.nome||o.displayName;
   if(typeof nome==='string'&&nome.length>7){const l=o.code&&o.friendlyName?`/produto/${o.code}/${o.friendlyName}`:o.linkText?`/${o.linkText}/p`:[o.productSlug,o.url,o.link,o.productUrl,o.href,o.permalink,o.path,o.offers?.url,o.slug&&/\//.test(o.slug)?o.slug:''].find(x=>typeof x==='string'&&/^(https?:\/\/|\/)/.test(x)),p=l&&precoDado(o);
    if(l&&!p&&typeof l==='string'&&fim.sem)try{const u=new URL(l,origem);if(raiz(u.hostname)===dono&&u.pathname.length>25&&!NAOPROD.test(u.pathname))fim.sem.add(chaveItem(u.href))}catch{}
    if(l&&p){let u;try{u=new URL(l,origem)}catch{}if(u&&raiz(u.hostname)===dono&&u.pathname.length>5&&!NAOPROD.test(u.pathname)){const k=chaveItem(u.href),ja=fim.get(k);if(ja)ja.preco=Math.min(ja.preco,p);else fim.set(k,{k,nome:nome.replace(/<[^>]+>/g,'').slice(0,140),preco:p,url:u.origin+u.pathname,foto:[o.thumbnail,o.image,o.photo,o.imageUrl,o.images,o.photos].flatMap(x=>Array.isArray(x)?x.slice(0,1):[x]).map(x=>x&&typeof x==='object'?x.medium||x.url||x.imageUrl||x.src||'':x).find(x=>typeof x==='string'&&/^https:/.test(x))||''})}return}}}
  for(const k in o)if(typeof o[k]==='object')ver(o[k])};
 for(const s of doc.querySelectorAll('script')){let t=s.textContent.trim();if(t.length<200)continue;if(!/^[\[{]/.test(t)){const m=/(__INITIAL_STATE__|__STATE__|__PRELOADED_STATE__|__APOLLO_STATE__|__NEXT_DATA__)["'\]]*\s*=\s*\{/.exec(t);if(!m)continue;t=recorte(t,m.index+m[0].length-1)}try{ver(JSON.parse(t))}catch{}}
 const r=[...fim.values()];r.sem=[...sem];return r}
// quantos produtos a página diz ter, para saber se a lista lida está completa. 0 quando ela não diz
function quantos(doc,html){let n=0;for(const m of html.matchAll(/total_?(?:count|products|results|items)\\*"\s*:\s*(\d+)/gi))n=Math.max(n,+m[1]);
 for(const e of doc.querySelectorAll('p,span,div,h1,h2,strong,b')){const t=e.textContent||'';if(t.length>70)continue;const m=t.match(/(\d[\d.]*)\s+(?:resultados|produtos|itens)\b/i);if(m)n=Math.max(n,+m[1].replace(/\./g,''))}return n}
function participantes(html,base){const doc=new DOMParser().parseFromString(html,'text/html'),m=new Map(),dd=dados(doc,base);for(const x of [...dd,...cartoes(doc,base,400,true)]){delete x.cartao;delete x.texto;const a=m.get(x.k);if(!a)m.set(x.k,x);else{a.preco=a.preco||x.preco;a.foto=a.foto||x.foto}}const eu=chaveItem(base);
 // o cupom vale para um produto só: a página é a dele, e o resto são sugestões
 if(EHPROD.test(new URL(base).pathname)){const a=m.get(eu);if(a)return [a];const nome=(doc.querySelector('h1')?.textContent||'').replace(/\s+/g,' ').trim();return nome.length>7?[{k:eu,nome:nome.slice(0,140),preco:0,url:base.split(/[?#]/)[0],foto:doc.querySelector('meta[property="og:image"]')?.content||''}]:[]}
 const l=[...m.values()],p=l.filter(x=>EHPROD.test(new URL(x.url).pathname)),r=p.length>l.length*.6?p:l;r.n=quantos(doc,html);r.sem=dd.sem;return r}

// Caixa de cupons nas lojas e teste automático no carrinho.
// Só mexe no campo de cupom e no botão de aplicar. Nunca finaliza compra nem lê dados de pagamento.
(async()=>{
if(window.top!==window)return;
const host=location.hostname,loja=LOJAS.find(l=>host===l[1]||host.endsWith('.'+l[1]))?.[0];if(!loja)return;
const cfg=await lerDados(),lista=cfg.cupons.filter(c=>chave(c.loja)===chave(loja));
const avisar=m=>{try{chrome.runtime.sendMessage(m).catch(()=>{})}catch{}};
avisar({contagem:lista.length});
chrome.runtime.onMessage.addListener((m,_,ok)=>{if(m==='loja')ok({loja})});
if(!lista.length)return;
const K='cupons-campbell',pausa=ms=>new Promise(r=>setTimeout(r,ms));
const ler=()=>{try{return JSON.parse(sessionStorage.getItem(K))||{}}catch{return{}}},gravar=o=>{try{sessionStorage.setItem(K,JSON.stringify(o))}catch{}};
const real=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
// a loja pode abrir o cupom em um quadro da mesma origem: procuro nele também
const docs=()=>{const d=[document];for(const f of document.querySelectorAll('iframe'))try{if(f.contentDocument?.body&&aparece(f))d.push(f.contentDocument)}catch{}return d};
const todos=q=>docs().flatMap(d=>[...d.querySelectorAll(q)]);
const noCarrinho=()=>/cart|carrinho|sacola|checkout|basket|\/bag|pagamento|payment|trade\/confirm|finaliza|\/entrega\.obj/i.test(location.pathname+location.hash+location.hostname);
const aparece=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'},visivel=e=>aparece(e)&&!e.disabled&&e.getAttribute('aria-disabled')!=='true';
const rotulo=e=>(e.innerText||(e.tagName==='INPUT'?e.value:'')||e.getAttribute('aria-label')||(e.getAttribute('aria-labelledby')||'').split(' ').map(i=>i&&e.ownerDocument.getElementById(i)?.innerText||'').join(' ')).replace(/\s+/g,' ').trim();

// travado=true também aceita o campo bloqueado, como algumas lojas deixam depois de aplicar
const CUPOM=/cupo[mn]|coupon|promo.?code|c[oó]digo (promocional|de desconto)|voucher/i,FORA=/cart[aã]o|card|cvv|cpf|cep|e-?mail|busca|search|telefone|celular|quantidade|quantity/i;
const PRESENTE=/(cart[aã]o|vale)[- ](de )?presente|gift ?card/gi;
const agora=()=>performance.now(),RUIDO=/collect|beacon|analytic|track|pixel|metric|telemetr|sentry|newrelic|nr-data|[?&]tid=G-|\/g\/c\?|hotjar|clarity|google|facebook|tiktok|criteo|doubleclick|datadog|dynatrace|\/log|\/event|\.(js|css|png|jpe?g|webp|avif|gif|svg|woff2?)(\?|$)/i;
const NOSSAS=new Set();let novas=0,rede=0,muda=0,vigias=null,ritmo=900;
function vigiar(liga){if(!liga){vigias?.forEach(v=>v.disconnect());vigias=null;return}if(vigias)return;vigias=[];
 try{const p=new PerformanceObserver(l=>{for(const x of l.getEntries())if(/fetch|xmlhttprequest/.test(x.initiatorType)&&!RUIDO.test(x.name)&&!NOSSAS.has(x.name))rede=agora()});p.observe({type:'resource'});vigias.push(p)}catch{}
 const m=new MutationObserver(()=>{muda=agora()});m.observe(document.documentElement,{childList:true,subtree:true,characterData:true});vigias.push(m)}
// espera curta: volta assim que a condição vale
async function ate(cond,ms,passo=60){const i=agora();for(;;){const v=cond();if(v)return v;if(agora()-i>=ms)return null;await pausa(passo)}}
let cf=null,cfEm=0;
function campo(travado){if(!travado&&cf&&cf.isConnected&&agora()-cfEm<700&&visivel(cf))return cf;const f=buscaCampo(travado);if(!travado){cf=f||null;cfEm=agora()}return f}
function buscaCampo(travado){
 const l=todos('input').filter(e=>['text','search',''].includes(e.getAttribute('type')||'')&&(travado?aparece:visivel)(e));
 return l.find(e=>{const t=[e.name,e.id,e.placeholder,e.getAttribute('aria-label'),e.labels?.[0]?.innerText,e.dataset.testid].join(' ').replace(PRESENTE,'');return CUPOM.test(t)&&!FORA.test(t)})
 // campo sem "cupom" no nome: vale se o texto logo em volta falar de cupom. Nunca o campo de quantidade
 ||l.find(e=>{const t=[e.placeholder,e.getAttribute('aria-label'),e.labels?.[0]?.innerText].join(' ').trim();
  if(FORA.test(t)||(t&&!/c[oó]digo|code/i.test(t))||/^\d+$/.test(e.value)||/numeric|decimal/.test(e.inputMode)||e.getBoundingClientRect().width<90)return false;
  for(let p=e.parentElement,i=0;i<6&&p&&p.tagName!=='BODY';i++,p=p.parentElement){const n=(p.innerText||'').replace(PRESENTE,'').trim();if(n.length>240)return false;if(CUPOM.test(n))return !FORA.test(n)}return false})
 ||campoUnico(l)}
// tela ou janela só do cupom: o título fala de cupom e há um único campo de texto
function campoUnico(l){
 const l2=l.filter(e=>!FORA.test([e.name,e.id,e.autocomplete,e.placeholder,e.getAttribute('aria-label')].join(' ').replace(PRESENTE,''))&&!/numeric|decimal/.test(e.inputMode)&&e.getBoundingClientRect().width>=90);
 for(const e of l2){const d=e.closest('[role=dialog],[aria-modal=true],dialog,[class*="modal" i]')||e.ownerDocument.body,outros=l2.filter(x=>d.contains(x));if(outros.length!==1)continue;
  const tit=[...d.querySelectorAll('h1,h2,h3,[class*="title" i],[class*="header" i],label,legend')].filter(aparece).map(x=>x.innerText||'').join(' ');
  if(/cupo(m|ns)/i.test(tit)&&(d.innerText||'').length<900)return e;if(/cupo(m|ns)|coupon/i.test(e.ownerDocument.location?.pathname||'')&&d.tagName==='BODY')return e}
 return undefined}
const botoes=r=>[...r.querySelectorAll('button,input[type=submit],input[type=button],[role=button],a:not([href]),a[href="#"]')].filter(visivel);
const todosBotoes=()=>docs().flatMap(botoes);
function botaoAplicar(f){
 let p=f.parentElement;
 for(let i=0;i<6&&p&&p!==document.body;i++,p=p.parentElement){
  const b=botoes(p).find(b=>/^(aplicar|adicionar|usar|utilizar|validar|ativar|inserir|ok|apply|add|use)( o)?( cupom| código| c[oó]digo promocional)?$/i.test(rotulo(b)));
  if(b)return b}
 {const b=todos('button,input[type=submit],[role=button]').filter(visivel).find(b=>/^(adicionar|aplicar|usar|validar|ativar)( o)? (cupom|c[oó]digo)$/i.test(rotulo(b)));if(b)return b}
 // janela do cupom com outro nome no botão. Nunca em bloco que fale de pagar ou finalizar
 p=f.parentElement;for(let i=0;i<8&&p&&p.tagName!=='HTML';i++,p=p.parentElement){const t=p.innerText||'';if(t.length>420||/pagar|finaliz|comprar|R\$/i.test(t))break;const b=botoes(p).find(b=>/^(confirmar|salvar|enviar|continuar|pronto)( cupom| c[oó]digo)?$/i.test(rotulo(b)));if(b&&/cupo[mn]/i.test(t))return b}
 // lojas em que o botão é só um texto clicável
 p=f.parentElement;for(let i=0;i<4&&p&&p!==document.body;i++,p=p.parentElement){const b=[...p.querySelectorAll('div,span')].find(b=>!b.childElementCount&&visivel(b)&&/^(aplicar|usar|utilizar|apply)$/i.test(rotulo(b)));if(b)return b}}
const VERBO=/^(\+ ?)?(adicionar|inserir|insira|incluir|usar|aplicar|digitar|tenho|possui|tem|alterar|trocar|mudar)\b.{0,20}(cupom|código)( de desconto| promocional)?\??$/i;
// link que leva à tela do cupom: só dentro da finalização e só no endereço da própria loja
const linkCupom=()=>noCarrinho()?todos('a[href]').filter(visivel).find(a=>{try{return VERBO.test(rotulo(a))&&/cupom/i.test(rotulo(a))&&new URL(a.href,location.href).hostname===location.hostname}catch{return false}}):null;
const abrir=()=>todosBotoes().find(b=>VERBO.test(rotulo(b)))||linkCupom()||todosBotoes().find(b=>/^(conferir|adicionar|inserir|ver)$/i.test(rotulo(b))&&/cupom/i.test(b.parentElement?.innerText||''));
// Linhas de texto que abrem o campo, como "Cupom de desconto" no resumo do pedido. Só textos curtos sobre cupom, nunca links
const ROT=/^(\+ ?)?((adicionar|inserir|insira|incluir|usar|use|aplicar|digitar|digite|tenho|possui|tem|escolher|selecionar|ver)\b.{0,22})?(cupo(m|ns)|c[oó]digo (promocional|de desconto|do cupom|aqui)|promo ?code|coupons?)(.{0,3}(de desconto|promociona(l|is)|dispon[ií]ve(l|is)|da loja|do aliexpress|aliexpress|shopee|aqui|ou vale.{0,16}))*\s*(\(\d+\))?\s*[?:>›]?$/i;
function portas(){
 const s=new Set(),b=abrir();if(b)s.add(b);
 const l=todos('button,[role=button],summary,label,div,span,p,li,strong,b,h2,h3,h4,h5,dt').filter(e=>{if(e===el||(e.textContent||'').length>70||e.closest('a[href],nav,header,footer'))return false;const t=rotulo(e);
  return (ROT.test(t)||(/^(selecionar|escolher|inserir|digitar|adicionar)\b.{0,20}c[oó]digo$/i.test(t)&&/cupom/i.test(e.parentElement?.parentElement?.innerText||'')))&&visivel(e)});
 const fim=l.filter(e=>!l.some(o=>o!==e&&e.contains(o)));
 fim.forEach(e=>s.add(e));
 for(const e of fim){let p=e;for(let i=0;i<4&&p.parentElement&&p.parentElement!==document.body;i++){p=p.parentElement;if((p.innerText||'').length>140)break;
  if(getComputedStyle(p).cursor==='pointer')s.add(p);
  p.querySelectorAll('[class*="arrow" i],[class*="icon" i],[class*="expand" i],[role=img]').forEach(x=>{if(aparece(x)&&!x.closest('a[href]'))s.add(x)})}}
 return [...s].slice(0,10)}
function tocar(e){for(const t of['pointerdown','mousedown','pointerup','mouseup'])e.dispatchEvent(new (t[0]==='p'?PointerEvent:MouseEvent)(t,{bubbles:true,cancelable:true,view:window}));e.click?e.click():e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}))}
let amplo=false; // true: pode tocar nas linhas de texto para abrir o campo
const remover=()=>todosBotoes().find(b=>/^(remover|excluir|retirar|eliminar|remove).{0,12}(cupom|coupon)/i.test(rotulo(b))||/^(remover|excluir|eliminar|remove).{0,12}(cupom|coupon)/i.test(b.getAttribute('aria-label')||''))
 // na tela de pagamento, a linha do cupom pode ter só "Excluir". Fora dela não uso, para nunca tirar um produto
 ||(/checkout|pagamento|payment/i.test(location.pathname)?[...todosBotoes(),...todos('a[href]').filter(a=>visivel(a)&&a.hostname===location.hostname)].find(b=>{if(!/^(remover|excluir|retirar|eliminar)$/i.test(rotulo(b)))return false;for(let p=b.parentElement,i=0;i<4&&p&&p.tagName!=='BODY';i++,p=p.parentElement){const t=p.innerText||'';if(t.length>100||p.querySelector('img'))return false;if(/cupom/i.test(t))return true}return false}):null);
// Cupom que já está no carrinho: devolve o botão que o tira e o código.
// Só aceita botões ligados ao cupom, para nunca tirar um produto do carrinho.
const COD=/\b(?=[A-Z0-9]*[A-Z])(?!CUPO|APLIC|DESCONTO|CODIGO|REMOVER|TOTAL)[A-Z0-9]{4,20}\b/,DE='cupom,coupon,voucher'.split(',').flatMap(x=>['class','id','data-testid'].map(a=>`[${a}*="${x}" i]`)).join(',');
function aplicado(){
 const f=campo(true),cod=b=>{const v=f?.value?.trim();if(v&&/^[\w-]{3,40}$/.test(v))return v;
  for(let p=b,i=0;i<5&&p&&p!==document.body;i++,p=p.parentElement){const d=[...p.querySelectorAll('input')].find(e=>/^[\w-]{4,40}$/.test(e.value||'')&&!/on|true/i.test(e.value));if(d)return d.value;const m=(p.innerText||'').length<220&&(p.innerText||'').match(COD);if(m)return m[0]}return ''};
 let b=[...document.querySelectorAll('[data-testid*="remov" i][data-testid*="coupon" i],[data-testid*="remov" i][data-testid*="cupom" i],[id*="remov" i][id*="coupon" i],[id*="remov" i][id*="cupom" i],[class*="remov" i][class*="coupon" i],[class*="remov" i][class*="cupom" i],[data-testid*="remove-c" i],[data-testid*="removecoupon" i],[data-testid*="remover-cupom" i],[aria-label*="remover cupom" i],[aria-label*="remover o cupom" i]')].filter(e=>/cupom|coupon/i.test([e.dataset.testid,e.id,e.getAttribute('class'),e.getAttribute('aria-label')].join(' '))).find(visivel)||remover();
 if(!b)b=[...document.querySelectorAll('[class*="remov" i],[class*="close" i],[class*="delete" i],[class*="trash" i],[aria-label*="remov" i],[aria-label*="exclu" i]')].filter(e=>/^(A|BUTTON|I|SPAN|SVG)$/i.test(e.tagName)&&visivel(e)).find(e=>{const c=e.parentElement?.closest(DE),t=c?.innerText||'';return c&&t.length<120&&COD.test(t)&&!c.querySelector('img')});
 for(let p=f?.parentElement,i=0;!b&&i<4&&p&&p!==document.body;i++,p=p.parentElement){if((p.innerText||'').length>220)break;b=botoes(p).find(x=>/^(remover|excluir|retirar|limpar)( cupom)?$/i.test(rotulo(x)))}
 return b?{b,cod:cod(b)}:null}
const tirar=()=>aplicado()?.b;
async function retirar(){if(!tirar())await achar();const b=tirar();if(!b)return false;const a=total(),i=agora();b.click();await pausa(120);await ate(()=>!tirar()&&(total()!==a||agora()-i>1300)&&agora()-Math.max(muda,i)>160,3800,80);return true}
// texto na ordem da tela, sem o que está riscado ou escondido. Junta "R$", "369" e "00" quando a loja escreve os centavos à parte
function escrito(e){
 const P=[],w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
 for(let n;n=w.nextNode();){const v=n.nodeValue.replace(/\s+/g,' ');if(!v.trim())continue;
  const p=n.parentElement,q=p.getBoundingClientRect();if((q.width<3||q.height<3)&&getComputedStyle(p).display!=='contents')continue;
  let risco=false;for(let x=p;x;x=x.parentElement){if(/^(DEL|S|STRIKE)$/.test(x.tagName)||getComputedStyle(x).textDecorationLine.includes('line-through')){risco=true;break}if(x===e)break}
  if(!risco)P.push(v.trim())}
 return P.join('\u0001').replace(/R\$\s*\u0001*\s*(\d[\d.]*)\s*\u0001*\s*,?\s*\u0001+\s*(\d{2})(?=\s*(\u0001|$))/g,'R$ $1,$2').replace(/(\d),\u0001(\d{2})(?!\d)/g,'$1,$2').replace(/\u0001/g,' ').replace(/\s+/g,' ').trim()}
// lê o menor bloco que começa com "Total" e tem preço. Ignora preço riscado e texto só para leitor de tela
function valorTotal(e,sim,nao){
 const bruto=e.textContent||'';if(e.childElementCount>8||bruto.length>260||!/total|final|pagar/i.test(bruto)||e.closest('del,s,strike')||!visivel(e))return null;
 const t=escrito(e);if(t.length>140||!sim.test(t)||nao.test(t))return null;
 let r=e;for(let f;f=[...r.children].find(c=>sim.test((c.textContent||'').trim()));)r=f;
 const q=r.getBoundingClientRect();if(q.width<3||q.height<3)return null;
 const m=t.match(/R\$\s?([\d.]+,\d{2})/)||(/,\d{2}/.test(t)?null:t.match(/R\$\s?(\d[\d.]*)(?![\d.,])/));return m?[t.length,+m[1].replace(/\./g,'').replace(',','.'),e]:null}
const memo={};
function soma(sim,nao,k){
 const g=memo[k];if(g&&g.e.isConnected&&agora()-g.em<900){const v=valorTotal(g.e,sim,nao);if(v)return v[1]}
 let b=null;for(const e of document.querySelectorAll('div,span,p,strong,b,td,tr,li,dt,dd,dl,h2,h3,h4,section')){const v=valorTotal(e,sim,nao);if(v&&(!b||v[0]<b[0]))b=v}
 memo[k]=b?{e:b[2],em:agora()}:null;return b?b[1]:null}
// lojas que pedem conta ou deixam o cupom para o pagamento
function depois(){
 const t=(document.body.innerText||'').replace(/\s+/g,' ');
 if(/(entre|acesse|fa[çc]a (o )?login|identifique-se|conecte-se)[^.!?]{0,45}(aplicar|usar|adicionar|inserir)[^.!?]{0,25}cupom/i.test(t))return 'Esta loja só aceita cupom com a sua conta aberta. Entre e volte ao carrinho: eu testo sozinho.';
 if(/cupom[^!.]{0,40}[?.!]?.{0,45}(etapa|tela|momento|hora) d[eo] pagamento/i.test(t))return 'Aqui o cupom só entra na etapa de pagamento. Siga a compra: eu testo sozinho quando o campo aparecer.';
 if([...document.querySelectorAll('input[type=password]')].some(visivel))return 'Esta loja pede a sua conta antes do cupom. Entre e volte ao carrinho: eu testo sozinho.';
 if(chave(loja)==='aliexpress')return 'No AliExpress o cupom entra na tela seguinte. Toque em Continuar: lá eu abro o campo e testo sozinho.';
 if(chave(loja)==='kabum')return 'Na KaBuM! o campo de cupom só aparece com a sua conta aberta. Entre e siga a compra: eu testo sozinho quando ele aparecer.';
 if(chave(loja)==='mercadolivre')return 'No Mercado Livre o cupom entra na tela de pagamento. Continue a compra até aparecer “Inserir código do cupom”: lá eu testo sozinho. Eu nunca finalizo a compra.';
 if(noCarrinho()&&total()!==null)return 'Nesta tela a loja ainda não mostra o campo de cupom. Siga até o pagamento: eu testo sozinho quando ele aparecer.';
 return ''}
function porLinha(){
 const e=[...document.querySelectorAll('div,span,p,strong,b,td,dt,h2,h3,h4')].find(e=>(e.textContent||'').length<24&&/^(valor )?total( a pagar| do pedido| da compra)?:?$/i.test((e.textContent||'').trim())&&visivel(e));if(!e)return null;
 const a=e.getBoundingClientRect(),y=a.top+a.height/2,v=[];
 for(const x of document.querySelectorAll('div,span,p,strong,b,td,dd')){if((x.textContent||'').length>60||!/R\$/.test(x.textContent))continue;const q=x.getBoundingClientRect();if(q.width<3||q.left<a.left||Math.abs(q.top+q.height/2-y)>14)continue;const m=escrito(x).match(/R\$ ?([\d.]+,\d{2}|\d[\d.]*)$/);if(m)v.push([q.right,+m[1].replace(/\./g,'').replace(',','.')])}
 return v.length?v.sort((a,b)=>b[0]-a[0])[0][1]:null}
// resumo que só mostra o subtotal: tiro dele a linha "Cupom R$ x"
function semTotal(){const s=soma(/^sub ?total\b/i,/^$/,'s');if(s===null)return null;let c=0;
 for(const e of document.querySelectorAll('div,span,p,li,tr,dl')){const b=e.textContent||'';if(b.length>90||!/cupo[mn]/i.test(b)||!/\d,\d{2}/.test(b)||!visivel(e))continue;const m=escrito(e).match(/^(?:desconto )?(?:d[eo] )?cupo(?:m|ns):? ?[-–]? ?R\$ ?[-–]? ?([\d.]+,\d{2})$/i);if(m){c=+m[1].replace(/\./g,'').replace(',','.');break}}
 return c>0&&c<s?Math.round((s-c)*100)/100:s}
const total=()=>soma(/^((valor|estimativa|pre[çc]o|soma) )?(total|final|a pagar)\b/i,/^(valor )?total (de |dos |em )?(produtos|itens|desconto|frete)/i,'t')??porLinha()??semTotal()
// abre o campo. Para se aparecer um cupom já aplicado no lugar dele, e desiste cedo de uma linha que não reage ao toque
async function achar(){let f=campo();if(f)return f;vigiar(true);for(const a of amplo?portas():[abrir()]){if(!a||!a.isConnected)continue;const i=agora();tocar(a);f=await ate(()=>campo()||(tirar()?1:agora()-i>900&&muda<i&&rede<i?2:0),amplo?1900:2400);if(f===1)return null;if(f&&f!==2)return f}return null}
function digitar(f,v){f.focus();Object.getOwnPropertyDescriptor((f.ownerDocument.defaultView||window).HTMLInputElement.prototype,'value').set.call(f,v);f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}))}
// janela da loja dizendo que o cupom não vale: fecha para o próximo teste
function fecharAviso(){
 const b=todosBotoes().find(b=>{if(!/^(ok|fechar|entendi)$/i.test(rotulo(b)))return false;
  for(let p=b.parentElement,i=0;i<7&&p&&p.tagName!=='BODY';i++,p=p.parentElement){const t=p.innerText||'';if(t.length>240)return false;if(getComputedStyle(p).position==='fixed'||p.getAttribute('role')==='dialog')return /cupom/i.test(t)&&!/substituiu|aplicad[oa]|novo desconto|sucesso|parab[eé]ns/i.test(t)&&/inv[aá]lid|n[aã]o|expirad|esgotad|encerrad|erro/i.test(t)}return false});
 if(b)b.click();return !!b}
const limitou=()=>[aviso(),...docs().flatMap(d=>[...d.querySelectorAll('[role=dialog],[role=alert]')].map(x=>x.innerText||''))].some(t=>LIMITE.test(t)&&!/problemas? t[eé]cnic/i.test(t));
const LIMITE=/muitas tentativas|limite de tentativas|tente (de novo|novamente) (mais tarde|em alguns)|temporariamente bloquead/i,ERRO=/esgotad|inv[aá]lid|expirad|vencid|encerrad|incorret|n[aã]o (é|est[aá]|foi|pode|encontr|existe|eleg|se aplica|vale|cumpre|atinge|[eé] v[aá]lid)|indispon[ií]vel|j[aá] (foi )?(usad|utilizad)|v[aá]lid[oa]s? (somente|apenas|s[oó]\b|em\b|para\b|acima|a partir)|\bops\b|m[ií]nim[oa]/i;
// Espera a loja responder ao cupom. Termina assim que o total muda, a recusa aparece ou a resposta chega sem mudar nada
async function esperar(antes,av){
 const ini=agora(),lim=Math.min(8000,Math.max(3800,ritmo*4));let ult,desde=ini,fechou=0;
 while(agora()-ini<(antes===null||total()===null?9500:lim)){
  await pausa(70);const t=total(),d=aviso(),h=agora(),dt=h-ini;if(t!==ult){ult=t;desde=h}
  const firme=h-desde,resp=rede>ini?h-rede:-1,quieto=h-Math.max(muda,ini),erro=ERRO.test(d),novo=erro&&d!==av;
  if(t!==null&&antes!==null&&t!==antes&&firme>230)return t;
  if(t!==null&&antes===null&&firme>260&&!campo())return t;
  if(dt>140&&fecharAviso())fechou=h;if(fechou&&(resp>120||h-fechou>300)){await pausa(100);break}
  if(novo&&quieto>130&&(resp>=0||dt>450))break;           // recusa nova na tela
  if(erro&&!novo&&resp>280&&quieto>240)break;              // a mesma recusa de antes, com resposta nova da loja
  if(erro&&!novo&&dt>3000)break;
  if(t===null){if(dt>6000&&campo())break;continue}
  const q=visto1?.l.find(x=>x.r);if(q&&!q.t)q.t=h;
  if(q&&t===antes&&quieto>120&&((q.r.st>=400&&q.r.st<500&&q.r.st!==429&&h-q.t>160)||(h-q.t>800&&quieto>350)))break;
  const f=campo();if(f&&!f.value&&quieto>500&&(resp>600||dt>1700))break; // a loja limpou o campo
  if(resp>1500&&quieto>1100)break}                          // respondeu e nada mudou
 const dur=agora()-ini;ritmo=ritmo*.6+dur*.4;return total()}
// texto ao redor do campo, para ler a resposta da loja
function aviso(){const f=campo();if(!f)return '';let p=f.closest('form,section,fieldset,[role=dialog]')||f.parentElement?.parentElement,t=p?.innerText||'';
 for(let i=0;i<3&&p&&!ERRO.test(t)&&p.parentElement&&p.parentElement.tagName!=='BODY';i++){p=p.parentElement;const x=p.innerText||'';if(x.length>600)break;t=x}
 const v=p?.nextElementSibling?.innerText||'';if(!ERRO.test(t)&&v.length<220&&ERRO.test(v))t+=' '+v;
 if(!ERRO.test(t))for(const e of document.querySelectorAll('[role=alert],[role=status],[class*="toast" i],[class*="snack" i],[class*="error" i],[class*="alert" i],[id*="error" i]')){const x=e.innerText||'';if(x.length>8&&x.length<220&&ERRO.test(x)&&/cupo[mn]|c[oó]digo|promo|pedido|carrinho|produto/i.test(x)&&aparece(e)){t+=' '+x;break}}
 return t}
async function esgotou(cod,antes,t0){
 const d=aviso(),t=total();if(d===antes||(t!==null&&t<t0-.009))return;
 if(!/cupom[^.\n]{0,60}(esgotad|expirad|encerrad)|(esgotad|expirad|encerrad)[^.\n]{0,40}cupom/i.test(d))return;
 const {esgotados=[]}=await chrome.storage.local.get('esgotados');const id=chave(loja)+':'+cod;await chrome.storage.local.set({esgotados:[...esgotados.filter(x=>x.id&&x.id!==id),{id,em:Date.now()}].slice(-500)});
 const i=lista.findIndex(c=>c.cod===cod);if(i>=0){lista.splice(i,1);linhas();avisar({contagem:lista.length})}}
async function aplicar(cod){
 if(!campo()&&tirar())await retirar();let f=await achar();if(!f&&tirar()){await retirar();f=await achar()}if(!f)return false;if(fecharAviso()){await pausa(120);f=campo()||f}digitar(f,cod);
 let b=await ate(()=>botaoAplicar(f),1200);
 if(!b&&tirar()){await retirar();const g=await achar();if(!g)return false;digitar(g,cod);b=await ate(()=>botaoAplicar(g),1200)}
 if(!b)return false;await pausa(30);avTexto=aviso();olha(cod);b.click();return true}
let avTexto='';
// pagina.js conta qual pedido a loja fez para o código digitado
let visto1=null,eco=null;const ouvidos=new WeakSet();
function ouve(d){if(ouvidos.has(d))return;ouvidos.add(d);d.addEventListener('cdc-loja',e=>{let o;try{o=JSON.parse(e.detail)}catch{return}
 if(o.t==='pedido'){if(!visto1)return;let h;try{h=new URL(o.q.url)}catch{return}if(raiz(h.hostname)!==raiz(host)||RUIDO.test(o.q.url))return;visto1.l.push({id:o.id,q:o.q,d});try{sessionStorage.setItem('cupons-pedido',JSON.stringify({cod:visto1.cod,q:o.q,em:Date.now()}))}catch{}}
 else if(o.t==='resposta'){const x=visto1?.l.find(x=>x.id===o.id&&x.d===d);if(x)x.r={st:o.st,tx:o.tx}}
 else eco?.(o)})}
const fala=(d,o)=>d.dispatchEvent(new CustomEvent('cdc-ext',{detail:JSON.stringify(o)}));
function olha(cod){visto1={cod,l:[]};try{sessionStorage.removeItem('cupons-pedido')}catch{}for(const d of docs()){ouve(d);fala(d,{t:'olha',cod})}}
// resumo de uma resposta: texto sem o código e sem números, frases de recusa e valores
const RECUSA=/v[aá]lid[oa]s? (somente|apenas|s[oó]\b|em\b|para\b|acima|a partir)|inv[aá]lid|expirad|esgotad|vencid|encerrad|incorret|indispon|recusad|n[aã]o |not[_ -]?(found|valid|eligible|applicable|allowed|exist)|invalid|expired|unavailable|could ?n[o']t|cannot|can't|unable|failed|\berror\b|_error/i,OCUPADO=/j[aá] (existe|possui|tem|h[aá]|foi aplicad)|(apenas|somente) (um|1) cupom|um cupom por|remova o cupom/i;
function assina(tx,cod){const t=tx.replace(/\\u00([0-9a-f]{2})/gi,(m,h)=>String.fromCharCode(parseInt(h,16))).replace(new RegExp(cod.replace(/[^\w]/g,'\\$&'),'gi'),'¤'),fr=new Map(),ev=new Map(),poe=x=>fr.set(x,(fr.get(x)||0)+1);
 for(const m of t.matchAll(/[^"'<>{}\[\]\\\n]{4,260}/g))if(RECUSA.test(m[0])||OCUPADO.test(m[0]))poe(m[0].trim().replace(/\d+/g,'#'));
 for(const m of t.matchAll(/"((?:is_?)?(?:ok|success|succeeded|sucesso|valid|valido|applied|aplicado|accepted))\\*"\s*:\s*(false|0)\b/gi))poe(m[1]+' '+m[2]);
 for(const m of t.matchAll(/"([\w.-]*(?:desc|disc|total|amount|valor|price|value|preco|saving|econom|cents|final|sale)[\w.-]*)\\*"\s*:\s*\\*"?(-?\d[\d.,]*)/gi)){const a=ev.get(m[1])||new Set();a.add(m[2].replace(/[.,]+$/,''));ev.set(m[1],a)}
 return {n:t.replace(/[0-9a-f-]{12,}/gi,'@').replace(/\d+/g,'#'),fr,ev}}
const norma=(t,cod)=>t.toLowerCase().replaceAll(cod.toLowerCase(),'¤').replace(/\d+/g,'#').replace(/\s+/g,' ').trim();
const novos=(a,b,fora)=>[...a.ev].some(([k,v])=>!fora.has(k)&&[...v].some(x=>!b.ev.get(k)?.has(x)));
const repete=(d,q,de,cods,k,ao)=>new Promise(f=>{const vez=Math.random().toString(36).slice(2),fecha=p=>{clearTimeout(z);eco=null;f(p)},z=setTimeout(()=>fecha(false),25000);eco=o=>{if(o.vez!==vez)return;if(o.t==='eco')ao(o);else if(o.t==='fim')fecha(o.para)};ouve(d);fala(d,{t:'repete',vez,q,de,cods,k})});
// devolve true quando sobraram para testar na tela só os códigos que a loja não recusou
async function turbo(e,cod){
 let x=visto1?.cod===cod?visto1.l.filter(x=>x.q.method!=='GET')[0]||visto1.l[0]:null;if(!x)try{const g=JSON.parse(sessionStorage.getItem('cupons-pedido')||'null');if(g?.cod===cod&&Date.now()-g.em<6e4)x={q:g.q,d:document}}catch{}
 if(!x)return false;e.turbo=1;e.tent=(e.tent||0)+1;const outra=()=>{if(e.tent<3)e.turbo=0;return false};if(x.r===undefined&&visto1?.cod===cod)await ate(()=>x.r,1500);
 const boa=e.res[cod]<e.base-.009; // o código serviu: os outros são comparados com uma resposta boa
 if(boa?!x.r||x.r.st>=300:x.r&&x.r.st<400&&!assina(x.r.tx,cod).fr.size)return outra(); // não foi recusa: o próximo código serve de modelo
 const gg=e.base-Math.min(e.base,...Object.values(e.res)),pula=i=>e.pr?.[i]===-1||(gg>.009&&((e.max[i]>=0&&e.max[i]<=gg+.009)||e.pr?.[i]<=1)),resto=e.cods.slice(e.i),vai=resto.filter((c,i)=>!pula(e.i+i)),talvez=[],lidos=[],feitos0=Object.keys(e.res).length;if(vai.length<(boa?1:2))return outra();
 // pedido com senha de uso único: repetir não adianta. Um só de controle confirma, e sigo pela tela
 const senha=/[\w.+/=-]{40,}/.test(JSON.stringify(x.q.c.v||'').replaceAll(cod,''))||x.q.headers.some(h=>/token|captcha|csrf|xsrf|signature/i.test(h[0]));if(boa&&senha)return false;
 const ct=[],primeiro=senha||!x.r;if(primeiro)await repete(x.d,x.q,cod,x.r?[cod]:[cod,cod],1,o=>ct.push(o));
 let A,B,firme,viva;const fora=new Set();
 // controle: o mesmo código tem que ser recusado do mesmo jeito, e a resposta tem que dizer que recusou
 const confere=()=>{const [a,b]=boa?[x.r,x.r]:x.r?[x.r,ct[0]]:ct;if(!a||!b||a.st!==b.st||!b.tx||b.st===429||(b.st>=300&&b.st<400))return false;
  A=assina(a.tx,cod);B=boa?A:assina(b.tx,cod);for(const [k,v] of B.ev)if([...v].some(y=>!A.ev.get(k)?.has(y)))fora.add(k);firme=A.n===B.n;if(boa)return true;
  if(!firme&&!([...A.fr.keys()].every(y=>B.fr.has(y))&&Math.abs(A.n.length-B.n.length)<A.n.length*.03+60))return false;
  const bs=new Set([e.base.toFixed(2),String(e.base),String(Math.round(e.base*100))]),comTotal=[...A.ev.values()].some(v=>[...v].some(y=>bs.has(y))); // a resposta traz o carrinho com o total
  const tela2=norma(docs().map(d=>d.body?.innerText||'').join(' '),cod);viva=[...A.fr.keys()].filter(y=>b.tx.length<4000||/ (false|0)$/.test(y)||tela2.includes(norma(y,cod))); // a recusa de verdade: está na tela, ou a resposta é curta
  return !((!viva.length&&b.st<400&&!comTotal)||(!x.r&&b.st!==200))};
 if((primeiro||boa)&&!confere())return false;
 const lote=primeiro||boa?vai:[cod,...vai];
 const pede=await repete(x.d,x.q,cod,lote,8,o=>{if(o.c===cod&&lote[0]===cod&&!ct.length&&!boa){ct.push(o);return}lidos.push(o);
  janela('Procurando o melhor cupom','',Math.round((e.i+lidos.length)/e.cods.length*100),{cod:o.c,num:feitos0+lidos.length,leg:'de '+(feitos0+vai.length),info:fichaDe(e,o.c).info})});
 if(!primeiro&&!boa&&!confere())return false;
 for(const o of lidos){if(o.st===429||o.st===503)continue;if(!o.tx){talvez.push(o.c);continue}const S=assina(o.tx,o.c),frN=[...S.fr.keys()].filter(y=>!A.fr.has(y)&&!B.fr.has(y)),ocupa=frN.some(y=>OCUPADO.test(y));
  const nega=boa?!ocupa&&((o.st>=400&&o.st<500)||frN.length>0):!ocupa&&!(ct[0]?.st>=400&&o.st<300)&&((ct[0]?.st>=400&&o.st===ct[0].st)||(viva.length&&viva.some(y=>(S.fr.get(y)||0)>=A.fr.get(y)))||(!novos(S,A,fora)&&(S.n===A.n||S.n===B.n||frN.length>0||(!firme&&!viva.length&&[...A.fr.keys()].every(y=>S.fr.has(y))))));
  if(nega)e.res[o.c]=e.base;else talvez.push(o.c)}
 const desfaz=()=>{for(const c of vai)delete e.res[c];e.atual=null;return false};
 // quase tudo "aceito" quer dizer que não sei ler esta loja: volto a testar um por um
 if(talvez.length>Math.max(6,vai.length*.6)){e.turbo=2;return desfaz()}
 // em algumas lojas um código recusado tira o que estava valendo: o bom é sempre o último pedido, e serve de controle
 if(boa&&!talvez.length){const fc=[];await repete(x.d,x.q,cod,[cod],1,o=>fc.push(o));const F=fc[0]?.tx!==undefined&&assina(fc[0].tx,cod);if(!F||fc[0].st>=300||[...F.fr.keys()].some(y=>!A.fr.has(y)))return desfaz();if(novos(F,A,fora))e.atual=null}
 if(talvez.length)e.atual=null;if(pede)e.limite=1;
 const lida=new Set([...Object.keys(e.res),...talvez]),ord=vai.filter(c=>talvez.includes(c)).concat(pede?[]:vai.filter(c=>!lida.has(c))),M=Object.fromEntries(e.cods.map((c,i)=>[c,[e.max[i],e.pr[i]]]));
 e.ver=ord.slice();const antes=e.cods.slice(0,e.i),neg=vai.filter(c=>c in e.res),sob=resto.filter(c=>!vai.includes(c)&&!ord.includes(c));e.cods=[...antes,...neg,...ord,...sob];e.max=e.cods.map(c=>M[c][0]);e.pr=e.cods.map(c=>talvez.includes(c)?3:M[c][1]);e.i=antes.length+neg.length;return true}

// Interface: aba na lateral, painel de cupons e janela de teste no carrinho
const el=document.createElement('div');el.style.cssText='all:initial;position:fixed;z-index:2147483647;top:0;left:0;width:0;height:0';
const R=el.attachShadow({mode:'open'});
const HT=(()=>{try{const p=window.trustedTypes?.createPolicy('cupons-campbell',{createHTML:x=>x});return x=>p?p.createHTML(x):x}catch{return x=>x}})();
const CEL=`#mu,.d,.sr{display:none!important}#mini[hidden]{display:none!important}
#mini{top:auto!important;bottom:27vh;width:62px!important;padding:8px 6px 7px!important;gap:5px!important;background:#0c1026!important;border:1px solid #ffb55a55;border-right:0;border-radius:14px 0 0 14px!important;font-size:11px!important;color:#f7ecd9}
#mini b{width:46px!important;height:42px!important;border-radius:8px!important;background:linear-gradient(#262d62 48.5%,#05071a 48.5% 51.5%,#1b2150 51.5%)!important;color:#ffb55a!important;font-size:25px!important;transform:none!important}#mini em{display:none!important}
#cx{padding-bottom:env(safe-area-inset-bottom)}#cx footer{display:flex;align-items:center;gap:12px;padding:8px 16px!important}#cx footer .l{flex:1;text-align:left}
#cx{top:auto!important;bottom:0;left:0;right:0;width:100%!important;height:min(78vh,640px)!important;border-radius:20px 20px 0 0;overflow:hidden;background:#0c1026!important;box-shadow:0 0 0 1px #ffcf9a24,0 -20px 60px #000b!important}
#cx header{background:radial-gradient(130% 220% at 100% 0,#4a1534,#2a1035 40%,#0c1026)!important;height:auto!important;min-height:0!important;padding:14px 16px!important}
#cx header .hl{position:static!important;display:flex;align-items:center;gap:10px;padding:0!important}#cx header .tt{flex:1}
#cx button{min-height:44px;font-size:15px}#cx .ab button{min-height:46px}
li{background:#151a3c!important;color:#f7ecd9!important;border-radius:14px!important;padding:12px 14px!important;margin-bottom:10px!important}li::before{display:none}li a{color:#ffb55a!important}li b{font-size:26px!important}li div{font-size:14px!important;color:#cfc9e2}li b,li i{color:#f7ecd9}li button{background:#f7ecd9!important;color:#191329!important}
.ab button{background:#1b2150!important;color:#cfc9e2!important}.ab button[aria-selected=true]{background:#f7ecd9!important;color:#191329!important}#it a.p{border-radius:12px!important}
#fd{padding:12px!important;align-items:end!important;place-items:end center!important}#jn{border-radius:22px!important;max-height:calc(100vh - 20px)!important}
#topo{padding:18px 20px 0!important}.jc{padding:14px 20px 20px!important}#jn .ac button{min-height:52px;width:100%}#jt{font-size:32px!important}#jv{font-size:58px!important}`;
const LOGO='<svg class="lg" width="38" height="31" viewBox="0 0 42 34" aria-hidden="true"><path d="M4 2h34a3 3 0 0 1 3 3v7a5 5 0 0 0 0 10v7a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3v-7a5 5 0 0 0 0-10V5a3 3 0 0 1 3-3z" fill="#ff5436"/><path d="M27.2 11.4A8.3 8.3 0 1 0 27.2 22.6" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/><circle cx="21" cy="17" r="2.300" fill="#fff"/></svg>';
const SERRA='<svg class="sr" viewBox="0 0 420 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V34h34l7-20h46l8 20h62l5-12h34l6 12h60l9-26h52l10 26h40l6-14h41v40z" fill="#93203a"/><path d="M0 60V42c30-2 48 0 62 3l10-25h34l11 26c50 4 96 3 150-1l12-31h44l13 32c30 2 58 0 84-3v17z" fill="#3b1549"/><path d="M0 60v-9c70-8 130-6 210-1s150 3 210-4v14z" fill="#0d1440"/></svg>';
const CENA='';
R.innerHTML=HT(`<style>*{box-sizing:border-box;font-family:'DM Sans',system-ui,sans-serif}[hidden]{display:none!important}p{margin:0}
button{cursor:pointer;border:0;border-radius:8px;font-weight:700;font-size:14px;min-height:40px;padding:8px 14px}button:hover{filter:brightness(1.1)}
button:focus-visible,a:focus-visible{outline:3px solid #9cc4ff;outline-offset:2px}.v{background:#ff5436;color:#1f0500}.n{background:#1b2568;color:#fff}.l{background:none;color:#c8d0f5;font-weight:500}
.tt,#mini b,li b,#jt,#jv{font-family:Cartaz,Impact,'Arial Narrow',sans-serif;font-weight:400}
.d{border-radius:50%;background:radial-gradient(circle closest-side,#080d2c 0 5%,#0000 6%),radial-gradient(circle closest-side,#ff5436 0 var(--l,38%),#0000 calc(var(--l,38%) + 2%)),conic-gradient(from 15deg,#fff0 0 6%,#fff4 13%,#fff0 20% 54%,#fff4 63%,#fff0 71%),repeating-radial-gradient(circle closest-side,#0a0f33 0 3.200%,#1f2865 4% 4.600%)}
#mini{position:fixed;right:0;top:36%;display:flex;flex-direction:column;align-items:center;gap:7px;background:linear-gradient(#a82032,#3b1549 58%,#0d1440);color:#fff;border-radius:14px 0 0 14px;padding:12px 11px 11px;box-shadow:0 6px 22px #0008;font-size:13px;line-height:1.2;width:80px}
#mini b{--l:66%;width:56px;height:56px;display:grid;place-items:center;font-size:21px;line-height:1;color:#1f0500;border-radius:50%;background:radial-gradient(circle closest-side,#ff5436 0 var(--l),#0000 calc(var(--l) + 3%)),conic-gradient(from 15deg,#fff0 0 6%,#fff6 13%,#fff0 20% 54%,#fff6 63%,#fff0 71%),#0a0f33;transition:transform .5s}#mini:hover b{transform:rotate(18deg)}
#cx{position:fixed;right:0;top:0;height:100vh;width:min(370px,100vw);background:#0d1440;color:#fff;box-shadow:-8px 0 40px #0008;display:flex;flex-direction:column}
header{position:relative;overflow:hidden;flex:none;height:132px;padding:12px 10px 0 16px;background:radial-gradient(70% 100% at 70% 100%,#ff8a4a,#ff8a4a00),linear-gradient(#7d1535,#d23a2d)}header>*{position:relative}
header .hl{display:flex;align-items:center;gap:10px}header .hl span{flex:1;font-size:21px;line-height:1.1}header button{background:#080d2c;color:#fff}
header .d{position:absolute;width:150px;height:150px;right:62px;top:62px}.sr{position:absolute!important;left:0;bottom:-1px;width:100%;height:46px;display:block}
.c{padding:14px 16px}#msg{font-size:15px;line-height:1.4;margin-bottom:12px}#nv{margin-top:10px;background:#ffd9b8;color:#1f0500;border-radius:8px;padding:8px 10px;font-size:13px;line-height:1.4}#dg{margin-top:10px;font-size:11px;line-height:1.4;color:#c8d0f5;overflow-wrap:anywhere;user-select:text}#go{width:100%;min-height:48px;font-size:15px}
ul{list-style:none;margin:0;padding:2px 16px 10px;flex:1;overflow:auto}li{position:relative;background:linear-gradient(90deg,#c22b2f 12px,#fff 12px);color:#0d1440;border-radius:9px;padding:9px 12px 11px 26px;margin-bottom:9px;display:flex;gap:10px;align-items:center}li::before{content:"";position:absolute;left:12px;top:0;bottom:0;border-left:2px dashed #fff}
li div{flex:1;min-width:0;font-size:13px;line-height:1.4;overflow-wrap:anywhere}li b{display:block;font-size:24px;line-height:1.2}li a{color:#1d2f8f;font-weight:600}li i{font-style:normal;font-weight:700}
#cx>footer{display:flex;align-items:center;justify-content:space-between}#vs{color:#c8d0f5;font-size:12px;padding-right:8px}#mi{font-style:normal;font-weight:700;font-size:12px;line-height:1.15;text-align:center;background:#ff5436;color:#1f0500;border-radius:7px;padding:4px 5px;width:100%}
.ab{display:flex;gap:6px;padding:0 16px 10px;flex:none}.ab button{flex:1;min-height:40px;padding:6px 8px;background:#1b2568;color:#c8d0f5}.ab button[aria-selected=true]{background:#fff;color:#0d1440}
#it{flex:1;overflow:auto;padding:0 16px 12px}#it .g{margin-bottom:16px}#it .gh{display:flex;gap:10px;align-items:center;margin-bottom:8px}#it .gh div{flex:1;min-width:0;font-size:13px;line-height:1.35;color:#c8d0f5}#it .gh strong{display:block;color:#fff;font-size:15px;overflow-wrap:anywhere}#it .gh button{min-height:36px;padding:6px 12px}
#it a.p{display:flex;gap:10px;align-items:center;background:#fff;color:#0d1440;border-radius:9px;padding:8px 10px;margin-bottom:6px;text-decoration:none;font-size:13px;line-height:1.35}#it a.p:hover{background:#eef1ff}#it a.p img{width:48px;height:48px;object-fit:contain;flex:none}#it a.p>span{flex:1;min-width:0}#it .nm{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#it .pr{display:block;font-weight:700;margin-top:2px}#it .pr s{font-weight:400;color:#566}#it .pr i{font-style:normal;font-weight:500;color:#445}
#it .mais{width:100%;background:#1b2568;color:#fff;margin-top:2px}#it .vz{font-size:14px;line-height:1.45;color:#c8d0f5}
#cx>footer{padding:6px 10px;border-top:1px solid #3d4a9a}
#fd{position:fixed;inset:0;background:radial-gradient(circle at 50% 40%,#080b1fcc,#02030af5);display:grid;place-items:center;padding:16px}
#jn{position:relative;isolation:isolate;overflow:auto;width:min(500px,100%);max-height:calc(100vh - 24px);color:#f7ecd9;border-radius:18px;background:radial-gradient(130% 90% at 100% 0,#4a1534 0,#2a1035 26%,#0000 62%),#0c1026;box-shadow:0 0 0 1px #ffcf9a24,0 44px 90px -24px #000,0 14px 34px #0008}
#topo{display:flex;align-items:center;justify-content:space-between;padding:22px 32px 0}#topo .lg{width:34px;height:28px}#lj{font-size:14px;font-weight:600;color:#e9dcc7}
.jc{padding:22px 32px 30px}#jt{font-size:38px;line-height:1.08;margin:0;color:#fff7ec;text-wrap:balance}#js{color:#bdb7d3;font-size:15px;line-height:1.5;margin-top:8px;overflow-wrap:anywhere;text-wrap:pretty}
#tk{margin-top:22px;padding:14px;border-radius:12px;background:linear-gradient(#04050d,#0a0d1f);box-shadow:inset 0 0 0 1px #ffcf9a26,inset 0 10px 26px #000,0 1px 0 #ffffff14}
#pl{display:flex;gap:var(--g,4px);height:var(--h,58px);perspective:700px}
.k{position:relative;flex:1 1 0;min-width:0;font:400 var(--fs,42px)/var(--h,58px) Cartaz,Impact,'Arial Narrow',sans-serif;text-align:center;color:#f7ecd9;transition:color .5s}
.k i{position:absolute;left:0;right:0;height:50%;overflow:hidden;font-style:normal;backface-visibility:hidden}.k i,.k i span{font:inherit}.k i span{display:block;height:var(--h,58px)}
.k .kc{top:0;border-radius:5px 5px 0 0;background:linear-gradient(#333858,#282c49);transform-origin:50% 100%}.k .kx{bottom:0;border-radius:0 0 5px 5px;background:linear-gradient(#1c2039,#242844);transform-origin:50% 0}.k .kx span{margin-top:calc(var(--h,58px)/-2)}
.k::after{content:"";position:absolute;inset:calc(50% - 1px) 0 auto;height:2px;background:#04050d;z-index:3}.k::before{content:"";position:absolute;top:calc(50% - 5px);left:0;right:0;height:10px;z-index:3;border:solid #04050d;border-width:0 2px}
.k .kf{z-index:2}.bom .k{color:#ffc27a;text-shadow:0 0 16px #ffae5355}
#lz{display:flex;flex-wrap:wrap;gap:var(--e,5px);margin-top:13px}#lz i{width:var(--l,7px);height:var(--l,7px);border-radius:50%;background:#262b4d;transition:background .2s,box-shadow .2s}#lz .on{background:#ffb55a;box-shadow:0 0 7px #ffb55a80}
#cd{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#rs{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:20px}#jv{font-size:68px;line-height:1;color:#ffb55a}#ct{font-size:15px;font-weight:700;line-height:1;color:#1d1006;background:#ffb55a;border-radius:6px;padding:7px 10px}#ct b{font-weight:700}
#in{display:flex;margin:18px 0 0;padding:0}#in div{flex:1;padding-right:14px}#in div+div{border-left:1px solid #ffcf9a2b;padding-left:18px}#in dt{font-size:13px;color:#a7a2c6;line-height:1.4}#in dd{margin:2px 0 0;font-size:17px;font-weight:600;color:#fbeed9;line-height:1.35;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}#in s{color:#a7a2c6;font-weight:400}
#jn .ac{display:flex;margin-top:24px}#jn .ac button{min-height:50px;padding-inline:26px;font-size:15px;border-radius:10px}#ok{background:#ff5436;color:#1f0500;width:100%}#pa{background:none;color:#fbeed9;box-shadow:inset 0 0 0 1px #ffcf9a52}#pa:hover{background:#ffcf9a17;filter:none}
@media(max-height:560px){#topo{padding-top:14px}.jc{padding-block:12px 18px}#tk{margin-top:14px}#rs{margin-top:12px}#jv{font-size:50px}#in{margin-top:12px}#jn .ac{margin-top:14px}#jt{font-size:31px}}
@media(max-width:460px){#topo{padding-inline:20px}.jc{padding-inline:20px}#jt{font-size:31px}#tk{padding:10px}#jv{font-size:54px}}
@media(prefers-reduced-motion:reduce){#mini b,.k,#lz i{transition:none}}</style>
<button id="mini"><b></b><span></span><em id="mi" hidden></em></button>
<div id="cx" role="region" aria-label="Cupons do Campbell" hidden><header><div class="d"></div>${SERRA}<div class="hl">${LOGO}<span class="tt">Cupons do Campbell</span><button id="x">Fechar</button></div></header><div class="c"><p id="msg" role="status"></p><button id="go" class="v">Testar cupons</button><p id="nv" hidden></p><p id="dg" hidden></p></div><div class="ab" role="tablist"><button id="t1" role="tab" aria-selected="true">Cupons</button><button id="t2" role="tab" aria-selected="false">Itens com cupom</button></div><ul></ul><div id="it" role="tabpanel" hidden></div><footer><button id="mu" class="l">Não mostrar nesta loja</button><small id="vs"></small></footer></div>
<div id="fd" hidden><div id="jn" role="dialog" aria-modal="true" aria-labelledby="jt"><div id="topo">${LOGO}<span id="lj"></span></div><div class="jc"><p id="jt"></p><p id="js" role="status"></p><div id="tk"><div id="pl" aria-hidden="true"></div><div id="lz" aria-hidden="true"></div><div id="cd"><b></b></div></div><div id="rs"><p id="jv" hidden></p><span id="ct" hidden><b></b> <span></span></span></div><dl id="in" hidden><div><dt></dt><dd></dd></div><div><dt></dt><dd></dd></div></dl><div class="ac"><button id="ok" class="v" hidden>Continuar a compra</button><button id="pa">Parar</button></div></div></div></div>`);
document.documentElement.append(el);
// a página pode proibir estilos escritos nela: esta forma vale mesmo assim
{const f=[],s=R.querySelector('style');if(s&&!s.sheet){const c=new CSSStyleSheet();c.replaceSync(s.textContent);f.push(c)}const c=new CSSStyleSheet();c.replaceSync(CEL);f.push(c);R.adoptedStyleSheets=f}
// página feita para computador aparece reduzida no celular: aumento a janela na mesma medida
const escalaTela=()=>{const z=innerWidth/Math.min(screen.width,screen.height,innerWidth);for(const i of['jn','cx','mini'])R.getElementById(i).style.zoom=z>1.25?z:''};escalaTela();addEventListener('resize',escalaTela);
const $=s=>R.querySelector(s),plural=n=>n===1?'cupom':'cupons';
const aba=n=>{$('.c').hidden=n===2;$('.ab').style.paddingTop=n===2?'14px':'';$('ul').hidden=n!==1;$('#it').hidden=n!==2;$('#t1').setAttribute('aria-selected',n===1);$('#t2').setAttribute('aria-selected',n===2)};
const mostrar=a=>{$('#cx').hidden=!a;$('#mini').hidden=a};
const dizer=t=>{$('#msg').textContent=t};
// Painel de letras que viram. Cada casa tem a metade de cima, a de baixo e as duas folhas que giram na troca
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,placa=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9+ -]/g,'').trim();
const poe=(e,c)=>{e.firstChild.textContent=c};
function vira(k,c,d){const v=k.dataset.c||' ';if(v===c)return;k.dataset.c=c;const [a,b,f,g]=k.children;k.getAnimations({subtree:true}).forEach(x=>x.cancel());
 if(calmo){poe(a,c);poe(b,c);return}poe(b,v);poe(f,v);poe(g,c);f.hidden=g.hidden=false;poe(a,c);
 f.animate([{transform:'rotateX(0)'},{transform:'rotateX(-90deg)',filter:'brightness(.55)'}],{duration:90,delay:d,easing:'ease-in',fill:'both'});
 g.animate([{transform:'rotateX(90deg)',filter:'brightness(1.5)'},{transform:'rotateX(0)'}],{duration:120,delay:d+90,easing:'cubic-bezier(.2,.8,.4,1.2)',fill:'both'});
 // pelo relógio, e não pelo fim da animação: numa aba escondida ela não anda
 setTimeout(()=>{if(k.dataset.c!==c)return;k.getAnimations({subtree:true}).forEach(x=>x.cancel());poe(b,c);f.hidden=g.hidden=true},d+230)}
let casas=0;
// no resultado as casas ficam só do tamanho do código, e as letras crescem
function mostraPlaca(t,fim){const p=$('#pl');t=placa(t);const quer=fim?Math.min(22,Math.max(t.length,8)):Math.min(22,Math.max(t.length,...lista.map(c=>c.cod.length>17?0:c.cod.length),9));
 if(!casas||t.length>casas||(fim?casas!==quer:casas<quer)){casas=quer;p.replaceChildren(...Array.from({length:casas},()=>{const k=document.createElement('span');k.className='k';k.dataset.c=' ';for(const c of ['kc','kx','kc kf','kx kf']){const i=document.createElement('i');i.className=c;i.append(document.createElement('span'));if(c.length>2)i.hidden=true;k.append(i)}return k}))}
 const larg=(p.clientWidth||400),g=casas>14?3:4,w=(larg-g*(casas-1))/casas,h=Math.min(fim?78:62,Math.max(34,Math.round(w*1.62)));p.style.setProperty('--g',g+'px');$('#tk').style.setProperty('--h',h+'px');$('#tk').style.setProperty('--fs',Math.round(Math.min(h*.76,w*1.32))+'px');
 t=t.slice(0,casas);const e=Math.floor((casas-t.length)/2);t=' '.repeat(e)+t+' '.repeat(casas-e-t.length);[...p.children].forEach((k,i)=>vira(k,t[i],i*9))}
function luzes(n,tot){const l=$('#lz');l.hidden=!tot||tot<2;if(l.hidden)return;if(l.childElementCount!==tot){l.replaceChildren(...Array.from({length:tot},()=>document.createElement('i')));const a=tot>34?5:7;l.style.setProperty('--l',a+'px');l.style.setProperty('--e',(tot>34?4:5)+'px')}[...l.children].forEach((e,i)=>e.classList.toggle('on',i<n))}
// p: andamento de 0 a 100, ou nada quando terminou. x: cupom na tela e os dois dados embaixo dele
const janela=(t,s,p,x)=>{const anda=p!==undefined;$('#fd').hidden=false;$('#lj').textContent=loja;$('#jt').textContent=t;$('#js').textContent=s;$('#js').hidden=!s;$('#ok').hidden=anda;$('#pa').hidden=!anda;
 const n=`${x?.num??''} ${x?.leg??''}`.match(/^(\d+)\D+(\d+)/),pct=/%/.test(x?.num??'');$('#jn').classList.toggle('bom',!anda&&!!x);$('#cd b').textContent=x?.cod||'';$('#ct').hidden=!pct||anda;$('#ct b').textContent=pct?x.num.replace(/^-/,''):x?.num??'';$('#ct span').textContent=x?.leg??'';
 mostraPlaca(x?.cod||(/^nenhum/i.test(t)?'Sem cupom':/pausa/i.test(t)?'Pausa':loja),!anda&&!!x);luzes(n?+n[1]:0,n&&anda?+n[2]:0);
 const I=x?.info&&(anda?[['Conferidos',n?n[1]+' de '+n[2]:''],x.info.find(d=>/melhor/i.test(d[0]))||['Melhor até agora','Nenhum ainda']]:x.info);
 $('#in').hidden=!I;if(I)[...$('#in').querySelectorAll('div')].forEach((d,i)=>{d.children[0].textContent=I[i][0];d.children[1].replaceChildren(...[].concat(I[i][1]))});
 $('#jv').hidden=true};
function linhas(){$('#mini b').textContent=lista.length;$('#mini span').textContent=plural(lista.length);$('#mini').setAttribute('aria-label',lista.length+' '+plural(lista.length)+' para '+loja+'. Abrir');
 $('ul').replaceChildren(...lista.map(c=>{const li=document.createElement('li'),d=document.createElement('div'),b=document.createElement('b'),i=document.createElement('i'),k=document.createElement('button');
 b.textContent=c.desc;i.textContent=c.cod;d.append(b,c.tit||'',document.createElement('br'),i);k.className='v';k.textContent='Copiar';
 k.onclick=async()=>{try{await APP.copia(c.cod);k.textContent='Copiado'}catch{k.textContent=c.cod}};if(/^https:\/\//.test(c.url||'')){const a=document.createElement('a');a.href=c.url;a.textContent='Ver produtos';d.append(' ',a)}li.append(d,k);return li}))}
$('#vs').textContent='Versão '+chrome.runtime.getManifest().version;linhas();dizer(lista.length+' '+plural(lista.length)+' para '+loja+'. No carrinho, eu testo os códigos e deixo o melhor.');
let rodando=false,parar=false;const bv=()=>/terabyteshop/.test(host)&&!!resumo()&&!!boasVindas(/^(aplicar|remover)$/i);
// comandos dos botões do aplicativo
const VISTO='cupons-campbell-visto',jaVi=s=>{try{const v=JSON.parse(localStorage.getItem(VISTO))||{};return v.s===s&&Date.now()-v.em<432e5}catch{return false}},anotei=s=>{try{localStorage.setItem(VISTO,JSON.stringify({s,em:Date.now()}))}catch{}};
const REC=/(^|[\/.#])(cart|carrinho|sacola|basket|bag|shoppingcart|minha-?sacola|meu-?carrinho)([\/?#.]|$)/i;
const linkCarrinho=()=>{const L=[...document.querySelectorAll('a[href]')],mesma=a=>{try{return raiz(new URL(a.href).hostname)===raiz(host)}catch{return false}};return L.find(a=>{try{const u=new URL(a.href);return raiz(u.hostname)===raiz(host)&&REC.test(u.hostname.split('.')[0]+'.'+u.pathname+u.hash)&&!/\/(add|adicionar)|[?&](skus?|add)/i.test(u.pathname+u.search)}catch{return false}})||L.find(a=>mesma(a)&&/carrinho|sacola|cart\\b/i.test((a.getAttribute('aria-label')||'')+' '+a.id+' '+a.className)&&!/adicionar|add/i.test(a.getAttribute('aria-label')||''))};
const ENDERECO={"Terabyte": "https://www.terabyteshop.com.br/Entrega.obj"};
function irCarrinho(){gravar({...ler(),feito:0});ultima='';const a=ENDERECO[loja]||linkCarrinho()?.href;if(a)location.href=a;else APP.diz({op:'aviso',t:'Toque no carrinho da loja. Os cupons são testados lá.'})}
// número que a loja mostra em cima do ícone do carrinho
function noBadge(){for(const e of [linkCarrinho(),...document.querySelectorAll('button[aria-label*=carrinho i],button[aria-label*=sacola i],button[id*=cart i],[class*=minicart i]')]){if(!e||!aparece(e))continue;const t=((e.innerText||'')+' '+(e.getAttribute('aria-label')||'')).replace(/R\$ ?[\d.,]+/g,'').replace(/\s+/g,' ').trim();if(t.length>45||/adicionar|de \d|\d+ ?[x%]/i.test(t))continue;const m=t.match(/(?:^|\D)(\d{1,2})(?:\D|$)/);if(m)return +m[1]}return 0}
APP.ao('testar',()=>{if(rodando)return;$('#fd').hidden=true;if(noCarrinho()||VTEX.test(host)&&!daVez||total()!==null&&campo())testar();else irCarrinho()});
APP.ao('painel',()=>{if(rodando)return;$('#fd').hidden=true;if($('#cx').hidden){aba(1);mostrar(true)}else mostrar(false)});
APP.ao('fecha',()=>mostrar(false));
// no Safari não há a barra do aplicativo: os botões ficam no painel
{const b=document.createElement('button'),p=()=>{b.textContent=cfg.auto===false?'Testar sozinho: desligado':'Testar sozinho: ligado'};b.className='l';p();b.onclick=()=>{cfg.auto=cfg.auto===false;chrome.storage.local.set({auto:cfg.auto});p()};R.querySelector('#cx footer').prepend(b)}
setTimeout(()=>{$('#go').onclick=()=>{mostrar(false);acoes.testar()}},0);
setInterval(()=>{const g=$('#go');if(!rodando&&!noCarrinho()&&!VTEX.test(host))g.textContent='Testar no carrinho';else if(g.textContent==='Testar no carrinho')g.textContent='Testar cupons'},700);
let ultEst='',daVez=false,ultima='';
setInterval(()=>{const s=JSON.stringify({op:'estado',loja,n:lista.length,carrinho:noCarrinho(),rodando,aberto:!$('#cx').hidden||!$('#fd').hidden});if(s!==ultEst){ultEst=s;APP.diz(JSON.parse(s))}},350);
// loja aberta com produtos já no carrinho: testa sem esperar um toque
async function sozinho(){
 if(!cfg.auto||rodando||ler().run||ler().fim||noCarrinho())return;
 if(VTEX.test(host)){try{const o=await pedido();if(!o.items?.length||!(o.value>0)){daVez=true;return}const s=o.items.map(i=>i.id+'x'+i.quantity).join()+o.value;if(jaVi(s))return;anotei(s);if(!rodando)testar()}catch{}return}
 let primeira=false;try{primeira=!sessionStorage.getItem('cdc-abriu');sessionStorage.setItem('cdc-abriu','1')}catch{}
 if(!primeira||location.pathname.replace(/\/(pt|br|home|index\.html?)?\/?$/,'').length>1)return;
 const n=await ate(noBadge,5000,300);if(!n||jaVi('n'+n))return;anotei('n'+n);APP.diz({op:'aviso',t:'Indo ao carrinho para testar os cupons'});irCarrinho()}
setTimeout(sozinho,900);
try{chrome.runtime.sendMessage('versao').then(v=>{if(v){$('#nv').hidden=false;if(v.site){const a=document.createElement('a');a.href='https://cuponsdocampbell.github.io/#extensao';a.target='_blank';a.rel='noopener';a.textContent='Atualizar';a.style.cssText='color:inherit;font-weight:700';$('#nv').replaceChildren('Saiu a versão '+v.site+' da extensão. ',a)}else $('#nv').textContent='A versão '+v+' já está na pasta. Feche e abra o navegador para usar.'}}).catch(()=>{})}catch{}
$('#mini').onclick=()=>mostrar(true);$('#x').onclick=()=>mostrar(false);
$('#ok').onclick=()=>{$('#fd').hidden=true};$('#pa').onclick=()=>{parar=true;const o=ler();if(o.run)gravar({...o,run:{...o.run,volta:1}});$('#js').hidden=false;$('#js').textContent='Parando depois deste código…'};
$('#mu').onclick=async()=>{await chrome.storage.local.set({mudas:[...cfg.mudas,chave(loja)]});el.remove();parar=true};
$('#go').onclick=()=>testar();$('#t1').onclick=()=>aba(1);$('#t2').onclick=()=>{aba(2);desenha()};

// valor máximo que o cupom pode dar nesta compra: 0 se o mínimo não foi atingido, Infinity se a descrição não diz
const din=x=>+x.replace(/\.(?=\d{3})/g,'').replace(',','.').replace(/[.,]$/,'');
function maximo(c,base){const t=c.tit||'',min=t.match(/acima de R\$ ?(\d[\d.,]*)/i),lim=t.match(/at[ée] R\$ ?(\d[\d.,]*)/i),p=(c.desc||'').match(/(\d+) ?%/),v=(c.desc||'').match(/R\$ ?(\d[\d.,]*)/);
 if(min&&din(min[1])>base*1.2)return 0;  // folga: o total pode já ter desconto do Pix
 if(!v&&!p&&/^frete/i.test(c.desc||''))return .01; // frete grátis não baixa o total: só vale se nenhum outro servir
 if(v)return din(v[1]);if(p)return Math.min(base*p[1]/100+.02,lim?din(lim[1]):Infinity);return Infinity}
// produtos do carrinho: nomes perto das fotos e endereços, para começar pelos cupons que combinam
const PARES=[[/perfum/i,/perfum|col[oô]nia|parfum|body splash|desodorante/i],[/brinquedo|lego/i,/brinquedo|lego|bonec|pel[uú]cia|hot wheels|quebra-cabe|carrinho de/i],[/automotiv|ferrament|pneu/i,/pneu|automotiv|ve[ií]cul|carro\b|moto\b|ferrament|furadeira|parafusadeira|chave |compressor|[oó]leo/i],[/\bmoda\b|roupa|blusa|camis|cal[cç]ad|sand[aá]lia|bolsa/i,/camis|cal[cç]a|t[eê]nis|sapat|sand[aá]l|chinelo|vestido|bolsa|mochila|jaqueta|short|bermuda|blusa|meia|rel[oó]gio|cueca|bon[eé]/i],[/supermercado|aliment/i,/arroz|caf[eé]|leite|chocolate|biscoito|a[cç][uú]car|azeite|cerveja|vinho|whey|sab[aã]o|detergente|fralda|papel/i],[/m[oó]ve(l|is)|sof[aá]|cadeira|guarda-roupa|decora|\bcasa\b|constru|cozinha|jardim/i,/sof[aá]|mesa|cadeira|cama|guarda-roupa|arm[aá]rio|estante|colch[aã]o|tapete|cortina|panela|l[aâ]mpada|lumin[aá]ria|torneira|piso|tinta|vaso|banco|poltrona|rack|painel/i],[/livro/i,/livro|mang[aá]|hq\b|edi[cç][aã]o/i],[/celular|smartphone|\btvs?\b|\bpcs?\b|tecnolog|notebook/i,/celular|smartphone|iphone|galaxy|moto g|redmi|\btv\b|televis|notebook|monitor|ssd|placa|fone|headset|mouse|teclado|c[aâ]mera|caixa de som|android|tablet|console|computador/i],[/cabelo|maquiagem|\bmake\b/i,/shampoo|condicionador|cabelo|capilar|batom|base |r[ií]mel|m[aá]scara|p[oó] compacto|maquiagem|sombra/i],[/c[aã]o\b|cachorro|gato|pet\b|antipulga|areia/i,/c[aã](o|es)|cachorro|gato|pet|ra[cç][aã]o|petisco|areia|antipulga|coleira/i],[/esporte|fitness|suplement/i,/bola|bicicleta|halter|whey|creatina|esteira|raquete|t[eê]nis|fitness|academia|suplement/i],[/\bjogos?\b|games?\b/i,/jogo|game|ps5|ps4|xbox|switch|playstation/i]];
function doCarrinho(){const nomes=new Set(),ks=new Set();
 for(const m of document.querySelectorAll('img')){const q=m.getBoundingClientRect();if(q.width<34||q.width>330||q.height<34||m.closest('header,nav,footer'))continue;let p=m;for(let i=0;i<5&&p;i++,p=p.parentElement){const t=(p.innerText||'').trim();if(t.length>12){if(t.length<420)nomes.add(t.slice(0,300));break}}if(m.alt)nomes.add(m.alt)}
 for(const a of document.querySelectorAll('main a[href],section a[href],div a[href]'))if(EHPROD.test(a.pathname||'')&&!a.closest('header,nav,footer'))ks.add(chaveItem(a.href));
 return {nomes:[...nomes].join(' | ').slice(0,6000),ks}}
// 3: o produto está na lista do cupom. 2: combina ou vale para tudo. 0: parece de outra categoria. -1: a lista completa do cupom não tem o produto
// linhas do carrinho: produto com preço e controle de quantidade ou de remover por perto
const QTD='input[type=number],input[inputmode=numeric],select,[aria-label*="quantidade" i],[aria-label*="diminuir" i],[aria-label*="remover" i],[aria-label*="excluir" i],[class*="quantity" i],[class*="quantidade" i],[class*="qtd" i],[data-testid*="quantity" i],[name*="quant" i]';
function linhasCarrinho(){const ks=new Set();
 for(const a of document.querySelectorAll('a[href]')){if(a.closest('header,nav,footer')||raiz(a.hostname||'')!==raiz(host)||a.pathname.length<6||NAOPROD.test(a.pathname)||!aparece(a))continue;
  for(let p=a.parentElement,i=0;i<8&&p&&p.tagName!=='BODY';i++,p=p.parentElement){const t=p.textContent||'';if(t.length>900)break;if(/R\$/.test(t)&&p.querySelector(QTD)){ks.add(chaveItem(a.href));break}}}
 return ks}
// lojas em que o endereço do produto é o mesmo no carrinho e na lista do cupom (conferido em cada uma)
const IGUAIS=/(^|\.)(pichau|terabyteshop)\.com\.br$/;
async function chance(){const {nomes,ks}=doCarrinho(),t=await abre(),pg=new Set([12,20,24,28,30,32,36,40,45,48,50,60,72,96,100,120]),meus=linhasCarrinho(),cl=new Set(comLista()),baixo=nomes.toLowerCase();
 return c=>{const x=cl.has(c)?t[c.url]:null,v=x?.ks||x?.l?.map(p=>p.k);
  if(v?.length){if(v.some(k=>meus.has(k)||ks.has(k))||x.l.some(p=>p.nome.length>19&&baixo.includes(p.nome.toLowerCase().slice(0,70))))return 3;const toda=x.n?v.length>=x.n:v.length<60&&!pg.has(v.length);if(meus.size)return toda?IGUAIS.test(host)?-1:0:1}
  const p=PARES.filter(x=>x[0].test(c.tit||''));return !p.length||!nomes||p.some(x=>x[1].test(nomes))?2:0}}
// chegaram listas novas no meio do teste: os códigos que faltam mudam de ordem
let lidas=0;
async function reordena(e){if(lidas===novas||e.turbo===1)return;lidas=novas;const ch=await chance(),r=[];for(let i=e.i;i<e.cods.length;i++){const c=lista.find(c=>c.cod===e.cods[i]);r.push([e.cods[i],e.max[i],c&&e.cods[i]!==e.ja?ch(c):e.pr[i]])}
 r.sort((a,b)=>b[2]-a[2]);r.forEach((x,k)=>{e.cods[e.i+k]=x[0];e.max[e.i+k]=x[1];e.pr[e.i+k]=x[2]})}
// fecha a tela do cupom e volta para onde o total aparece
async function voltar(e){
 if(total()!==null)return true;
 const f=campo(true);let d=null;for(let p=f?.parentElement;p&&p.tagName!=='BODY';p=p.parentElement)if(p.getAttribute('role')==='dialog'||getComputedStyle(p).position==='fixed'){d=p;break}
 const b=d&&botoes(d).find(x=>/^(fechar|voltar|cancelar|close|x|×)$/i.test(rotulo(x)));if(b){b.click();await pausa(1500);if(total()!==null)return true}
 if(location.href!==e.url&&history.length>1){history.back();for(let i=0;i<10;i++){await pausa(400);if(total()!==null)return true}}
 if(new URL(e.url).origin===location.origin){location.href=e.url;await pausa(15000)}
 return total()!==null}
const pronto=async ms=>!!await ate(()=>total()!==null||campo(),ms,80);

function visto(){const c=x=>String(x||'').replace(/\s+/g,' ').replace(/\d{3,}/g,'#').slice(0,26),L=abrir(),q=[...document.querySelectorAll('iframe')].filter(aparece);
 return ['v'+chrome.runtime.getManifest().version,'tela '+location.pathname.slice(0,44),'total '+(total()??'não'),'link '+(L?L.tagName+' '+c((L.getAttribute('href')||'').split('?')[0]):'não'),'campo '+(campo()?'sim':'não'),
  'entradas '+(todos('input,textarea,[contenteditable=true]').filter(aparece).filter(e=>!/radio|checkbox|hidden/.test(e.type)).slice(0,5).map(e=>c([e.type,e.name||e.id,e.placeholder||e.getAttribute('aria-label')].join('/'))).join(', ')||'nenhuma'),
  'janela '+(todos('[role=dialog],[aria-modal=true],dialog[open]').filter(aparece).slice(0,2).map(d=>c(d.innerText)+' ['+botoes(d).slice(0,4).map(b=>c(rotulo(b))).join('; ')+']').join(', ')||'nenhuma'),
  'quadros '+(q.map(f=>{try{return f.contentDocument?'mesmo site':'outro site'}catch{return 'outro site'}}).join(', ')||'nenhum')].join(' | ')}
const ajuda=()=>{const o=$('#dg');o.hidden=false;o.textContent='Detalhes: '+visto()};

const fichaDe=(e,c)=>{const [m,v]=Object.entries(e.res||{}).sort((a,b)=>a[1]-b[1])[0]||[],ach=m&&e.base-v>.009,feitos=Object.keys(e.res||{}).length,seg=feitos>2?Math.ceil((Date.now()-e.ini)/feitos*(e.cods.length-e.i)/1000):0;
  return {cod:c,num:Math.min(e.i+1,e.cods.length),leg:'de '+e.cods.length,info:[['Melhor até agora',ach?'-'+real(e.base-v)+' com '+m:'Nenhum ainda'],['Tempo restante',seg?seg>75?'Uns '+Math.round(seg/60)+' min':'Até '+Math.ceil(seg/5)*5+' s':'Calculando']]}};
const VTEX=/(^|\.)(epocacosmeticos|cea|paguemenos|cobasi|decathlon)\.com\.br$/;
const FORM=/decathlon/.test(host)?'/api/checkout/orderForm':'/api/checkout/pub/orderForm',MEU=()=>{try{const v=/decathlon/.test(host)&&localStorage.getItem('orderFormId');return v?'/'+(v.match(/[0-9a-f]{32}/)||[''])[0]:''}catch{return ''}};
async function pedido(cod,id){const r=await fetch(cod===undefined?FORM+MEU():FORM+'/'+id+'/coupons',{method:cod===undefined?'GET':'POST',credentials:'same-origin',headers:{accept:'application/json','content-type':'application/json'},body:cod===undefined?undefined:JSON.stringify({text:cod})});
 if(r.status===429)throw 'limite';if(!r.ok||!/json/.test(r.headers.get('content-type')||''))throw 'fora';const j=await r.json();if(!j.orderFormId)throw 'fora';return j}
async function direto(e){ // devolve true quando deu conta do teste inteiro
 let o;try{o=await pedido()}catch{return false}if(!o.items?.length||!(o.value>0))return false;
 const id=o.orderFormId,v=x=>x.value/100,ja=o.marketingData?.coupon||'';if(ja){try{o=await pedido('',id)}catch{return false}if(!e.cods.some(c=>c.toUpperCase()===ja.toUpperCase())){e.cods.unshift(ja);e.max.unshift(-1);e.pr.unshift(3)}}
 e.base=v(o);escala(e);e.ja=ja;let certo='';const melhor=()=>Object.values(e.res).reduce((a,t)=>Math.max(a,e.base-t),0);
 for(;e.i<e.cods.length&&!parar;e.i++){const g=melhor();if(g>.009&&((e.max[e.i]>=0&&e.max[e.i]<=g+.009)||e.pr[e.i]===0)){e.corte=1;continue}
  const cod=e.cods[e.i];e.mostra(cod);try{const x=await pedido(cod,id);const t=v(x),ok=(x.marketingData?.coupon||'').toUpperCase()===cod.toUpperCase();e.res[cod]=ok&&x.items?.length?t:e.base;certo=ok?cod:''}catch(m){if(m==='limite'){e.limite=1;break}e.res[cod]=e.base;await pausa(300)}await pausa(60)}
 const [m,t]=Object.entries(e.res).sort((a,b)=>a[1]-b[1])[0]||[],bom=m&&t<e.base-.009;try{if((bom?m:ja)!==certo)await pedido(bom?m:ja,id)}catch{}
 delete e.mostra;const fim={em:Date.now(),m:bom?m:'',de:e.base,por:t??e.base,n:Object.keys(e.res).length,corte:e.corte,limite:e.limite,era:!!ja&&bom&&m.toUpperCase()===ja.toUpperCase(),fora:e.fora};if(!bom&&!ja){rodando=false;gravar({...ler(),run:null,feito:Date.now()});await contar(fim,1);return true}
 gravar({...ler(),run:null,feito:Date.now(),fim});recarrega();await pausa(15000);return true}
// resultado de um teste que terminou recarregando a página
async function contar(f,ja){gravar({...ler(),fim:null});if(Date.now()-f.em>6e4)return;if(!ja)await pronto(VTEX.test(host)&&!noCarrinho()?1200:9000);
 if(f.m){const de=no('s','',real(f.de));mostrar(false);janela(f.era?'Seu cupom já era o melhor':'Melhor cupom aplicado',(f.corte?'Os que faltavam não descontariam mais. ':'')+'Confira antes de pagar.',undefined,{cod:f.m,num:'-'+Math.max(1,Math.round((f.de-f.por)/f.de*100))+'%',leg:'OFF',info:[['Antes',[de]],['Com o cupom',real(f.por)]]});$('#jv').hidden=false;$('#jv').textContent='-'+real(f.de-f.por);
  if(!f.era){const {economias=[]}=await chrome.storage.local.get('economias');await chrome.storage.local.set({economias:[...economias.filter(x=>!(x.loja===loja&&Date.now()-x.em<36e5)),{loja,cod:f.m,v:Math.round((f.de-f.por)*100)/100,em:Date.now()}].slice(-200)})}}
 else{mostrar(false);if(f.limite)janela('A loja pediu uma pausa','Ela limitou as tentativas de cupom. Espere alguns minutos e toque em Testar cupons de novo.');else janela('Nenhum cupom serviu desta vez',`Testei ${f.n} ${plural(f.n)} e nenhum baixou o total desta compra.`+(f.fora>0?` Outros ${f.fora} são de outros produtos, pedem um valor maior ou só valem no app.`:''))}
 dizer($('#jt').textContent+'. '+$('#js').textContent)}

// Loja sem campo de código: cada produto tem a própria caixinha de cupom, e pode haver um cupom de boas-vindas para o pedido
const caixinhas=()=>[...document.querySelectorAll('input[type=checkbox][data-str-cupom]')].filter(aparece);
const boasVindas=x=>[...document.querySelectorAll('button,a,span')].filter(aparece).find(b=>{if(!x.test(rotulo(b)))return false;for(let p=b.parentElement,i=0;i<4&&p;i++,p=p.parentElement){const t=p.innerText||'';if(t.length>160)return false;if(/boas-vindas/i.test(t))return true}return false});
function resumo(){const t=([...document.querySelectorAll('[class*="resum" i],[class*="summary" i]')].filter(aparece).map(e=>e.innerText||'').find(t=>/R\$/.test(t))||'').replace(/\s+/g,' '),m=t.match(/R\$ ?([\d.]+,\d{2})\s*(?:\d+% OFF)?\s*com desconto/i),g=t.match(/Você economizou R\$ ?([\d.]+,\d{2})/);return m?{v:din(m[1]),g:g?din(g[1]):0,firme:!/aguarde/i.test(t)}:null}
async function caixas(){
 rodando=true;parar=false;vigiar(true);mostrar(false);$('#dg').hidden=true;$('#jv').hidden=true;janela('Procurando o melhor cupom','Conferindo o carrinho',0);
 const calma=async a=>{await ate(()=>{const r=resumo();return (r&&r.firme&&(r.v!==a.v||r.g!==a.g))||todosBotoes().some(b=>/^ok$/i.test(rotulo(b)))},3000,60);const ok=todosBotoes().find(b=>/^ok$/i.test(rotulo(b)));if(ok){ok.click();await ate(()=>!todosBotoes().includes(ok),1200)}await ate(()=>{const r=resumo();return r&&r.firme},2500);await pausa(120);return resumo()||a};
 const cod=e=>e.dataset.strCupom||e.dataset.key||'cupom',blocoBv=b=>{let p=b;for(let i=0;i<4&&p&&!/boas-vindas/i.test(p.innerText||'');i++)p=p.parentElement;return p?.innerText||''},textoBv=b=>{return (blocoBv(b).match(/\b(?=[A-Z0-9-]*[A-Z])[A-Z0-9-]{5,24}\b/)||[''])[0]};
 let r=resumo();const base=r.v+r.g;let bom=[],n=0,bv='';const tira=boasVindas(/^remover$/i);
 if(tira){bv=textoBv(tira);const v=r.g;tira.click();r=await calma(r);bom=[[bv,v]]}
 await ate(()=>boasVindas(/^aplicar$/i),900);const bt=boasVindas(/^aplicar$/i),pc=+((bt?blocoBv(bt):'').match(/(\d+) ?% ?OFF/i)||[])[1]||0,vale=Math.max(bom[0]?.[1]||0,base*pc/100); // quanto o de boas-vindas dá
 const L=caixinhas(),tot=L.length+1,mostra=(c,i)=>janela('Procurando o melhor cupom','',Math.round(i/tot*100),{cod:c,num:n+' de '+tot,leg:'testados',info:[['Melhor até agora',r.g>.009?'-'+real(r.g):bom[0]?.[1]>.009?'-'+real(bom[0][1])+' com '+bom[0][0]:'Nenhum ainda'],['Neste carrinho',L.length+(L.length===1?' cupom':' cupons')+' de produto']]});
 const certas=[];
 for(let i=0;i<L.length&&!parar;i++){const c=cod(L[i]);n++;mostra(c,i);const e=caixinhas().find(e=>e.dataset.idproduto===L[i].dataset.idproduto&&cod(e)===c);if(!e)continue;if(!e.checked){const a=r.g;e.click();r=await calma(r);if(r.g<=a+.009)continue}certas.push(c)}
 const soma=r.g;
 // o cupom do pedido não soma com os dos produtos: comparo os dois
 if(!parar){const limpa=async()=>{for(const e of caixinhas().filter(e=>e.checked)){const x=caixinhas().find(y=>y.dataset.idproduto===e.dataset.idproduto);if(x?.checked){x.click();r=await calma(r)}}};
  let b=null;if(soma<=.009)b=boasVindas(/^aplicar$/i);else if(vale>soma+.009){await limpa();b=await ate(()=>boasVindas(/^aplicar$/i),2500)}
  if(b){bv=textoBv(b);n++;mostra(bv,tot-1);b.click();r=await calma(r);if(r.g<=soma+.009){boasVindas(/^remover$/i)?.click();r=await calma(r)}}}
 const final=r.g,qual=final>soma+.009?bv:certas.length>2?certas.length+' cupons':certas.join(' + ');vigiar(false);rodando=false;gravar({...ler(),run:null,feito:Date.now()});$('#go').textContent='Testar de novo';
 if(final>.009){const de=no('s','',real(base));janela('Melhor cupom aplicado','Confira antes de pagar.',undefined,{cod:qual,num:'-'+Math.max(1,Math.round(final/base*100))+'%',leg:'OFF',info:[['Antes',[de]],['Com o cupom',real(base-final)]]});$('#jv').hidden=false;$('#jv').textContent='-'+real(final);
  const {economias=[]}=await chrome.storage.local.get('economias');await chrome.storage.local.set({economias:[...economias.filter(x=>!(x.loja===loja&&Date.now()-x.em<36e5)),{loja,cod:qual,v:Math.round(final*100)/100,em:Date.now()}].slice(-200)})}
 else janela('Nenhum cupom serviu desta vez',n?`Testei ${n} ${plural(n)} deste carrinho e a loja recusou.`:'Nesta loja o cupom vem ligado ao produto, e os deste carrinho não têm nenhum agora. Veja a aba Itens com cupom.');
 dizer($('#jt').textContent+'. '+$('#js').textContent)}
// o total mudou ao tirar o cupom que já estava lá: os limites em % acompanham
const escala=e=>{if(e.t0&&e.base>e.t0){e.max=e.max.map(m=>m>0?m*e.base/e.t0:m);e.t0=e.base}};
// recarrega sem repetir um endereço que põe produto no carrinho
function recarrega(){if(/[?&](skus?|add|item|prod\w*|qty|quant\w*)[=\[]/i.test(location.search))location.replace(location.origin+location.pathname+location.hash);else location.reload()}
// a tela diz que o cupom entrou, mas o total ainda é o antigo: espero ele baixar
const baixou=e=>{const t=total();return t!==null&&t<e.base-.009};
// a resposta já trouxe o carrinho com o mesmo total: não há o que esperar
const mesmo=e=>{const tx=visto1?.l.find(x=>x.r)?.r.tx||'';return tx.length>500&&[e.base.toFixed(2),String(Math.round(e.base*100))].some(v=>tx.includes(v))};
async function tarde(e,ms){if(baixou(e))return true;if(ms<3000&&mesmo(e))ms=500;const f=campo(true);return !!(tirar()||f?.disabled||/aplicad[oa]|sucesso|parab[eé]ns/i.test(aviso()))&&!ERRO.test(aviso())&&!!await ate(()=>baixou(e),ms,70)}
async function testar(auto){
 if(rodando)return;if(!ler().run&&resumo()&&(caixinhas().length||boasVindas(/^(aplicar|remover)$/i)||(/terabyteshop/.test(host)&&!campo())))return caixas();
 let e=ler().run;const salva=()=>{e.em=Date.now();gravar({...ler(),run:e,feito:Date.now()})},larga=()=>gravar({...ler(),run:null});
 if(e&&!(Date.now()-e.em<9e4)){larga();e=null;if(auto)return}
 const nova=!e;
 if(nova){
  amplo=true;rodando=true;
  const falhou=m=>{vigiar(false);if(!auto)ajuda();rodando=false;larga();$('#fd').hidden=true;if(!auto){aba(1);mostrar(true);dizer(m)}};
  let t0=total(),longe=false;if(t0===null&&!auto&&VTEX.test(host)){rodando=true;try{const o=await pedido();if(o.items?.length&&o.value>0){t0=o.value/100;longe=true}}catch{}}
  const base=()=>lista.filter(c=>!/brinde|amostra|mimo/i.test(c.desc)).filter(c=>!/\b(no|pelo) app\b|aplicativo/i.test(c.tit||'')||/\bsite\b/i.test(c.tit));  // cupom só do app não funciona aqui
  if(t0===null)return falhou((noCarrinho()&&depois())||'Não encontrei o campo de cupom e o total nesta página. Abra o carrinho ou copie um código abaixo.');
  // tira os que pedem um valor maior que o da compra e começa pelos que podem descontar mais
  const ch=await chance(),n0=x=>x===Infinity?-1:x,boa=base().map(c=>[c,maximo(c,t0),ch(c)]).filter(x=>x[1]>0).sort((a,b)=>b[2]-a[2]||n0(b[1])-n0(a[1])).slice(0,40),fora=base().length-boa.length;
  if(!base().length&&lista.length)return falhou('Os cupons desta loja valem só no aplicativo dela. Copie o código e use por lá.');
  if(!boa.length)return falhou('Nenhum cupom desta loja vale para uma compra de '+real(t0)+'. Todos pedem um valor maior.');
  if(!auto&&!campo()&&!tirar()){mostrar(false);janela('Procurando o melhor cupom','Abrindo o campo de cupom',0)}
  e={cods:boa.map(x=>x[0].cod),max:boa.map(x=>n0(x[1])),pr:boa.map(x=>x[2]),fora,ja:'',i:0,ini:Date.now(),t0,base:t0,res:{},pend:null,atual:null,amplo,url:location.href};
  // lojas com resposta direta: testa sem mexer nos campos da página
  if(VTEX.test(host)){vigiar(false);mostrar(false);janela('Procurando o melhor cupom','Preparando o carrinho',0);const c={...e,cods:[...e.cods],max:[...e.max],pr:[...e.pr],res:{}};c.mostra=x=>janela('Procurando o melhor cupom','',Math.round(c.i/c.cods.length*100),fichaDe(c,x));parar=false;if(await direto(c))return;if(longe)return falhou('A loja não respondeu agora. Abra o carrinho e toque em Testar cupons.')}
  salva(); // abrir o campo pode trocar de página
  if(!(tirar()||await achar()||tirar()))return falhou((noCarrinho()&&depois())||'Não encontrei o campo de cupom e o total nesta página. Abra o carrinho ou copie um código abaixo.');
  // se já existe um cupom no carrinho, ele entra no teste e volta se for o melhor
  const ja=aplicado()?.cod??null;
  if(ja!==null&&!/^[\w-]{3,40}$/.test(ja))return falhou('Este carrinho já tem um cupom. Remova-o e toque em Testar cupons para eu comparar os outros.');
  if(ja){const k=e.cods.findIndex(c=>c.toUpperCase()===ja.toUpperCase());if(k>=0){e.cods.splice(k,1);e.max.splice(k,1);e.pr.splice(k,1)}e.cods.unshift(ja);e.max.unshift(-1);e.pr.unshift(3);e.ja=ja;e.base=null}}
 amplo=!!e.amplo;rodando=true;parar=false;mostrar(false);$('#dg').hidden=true;
 // melhor desconto até aqui e quanto falta, pela média do que já foi testado
 const ficha=c=>fichaDe(e,c);
 vigiar(true);const passo=c=>janela('Procurando o melhor cupom','',Math.round(e.i/e.cods.length*100),ficha(c));
 // t null: a loja não saiu da tela do cupom, então o código não valeu. preso: desconto que já estava lá e não saiu
 const anota=t=>{if(e.preso!=null&&(t===null||t>=e.preso-.009)){e.res[e.pend]=e.base}else{e.res[e.pend]=t??e.base;e.atual=t!==null&&t<e.base-.009?e.pend:null}e.pend=null};
 if(!nova){if(e.pend&&!e.fim)passo(e.pend);else janela(e.fim?'Aplicando o melhor cupom':'Procurando o melhor cupom',e.fim?'':'Abrindo o campo de cupom',Math.round(e.i/e.cods.length*100)); // a loja recarregou ou trocou de página
  if(!await pronto(noCarrinho()?9000:3000)){larga();rodando=false;$('#fd').hidden=true;return}}
 if(e.base===null){janela('Procurando o melhor cupom','Preparando o carrinho',0);salva();if(e.ja)await retirar();e.base=total();escala(e);salva()}
 if(e.pend){if(!nova)await ate(()=>{const t=total();return t!==null?t<e.base-.009:ERRO.test(aviso())},1500,80);if(!nova)await pausa(90);const pc=e.pend;anota(total());e.i++;salva();if(!nova&&!e.turbo&&e.res[pc]>=e.base-.009&&e.cods.length-e.i>2){await turbo(e,pc);salva()}}
 const melhor=()=>Object.values(e.res).reduce((a,t)=>Math.max(a,e.base-t),0);
 while(e.i<e.cods.length&&!parar&&!e.fim&&!e.volta){
  // pula o que não pode descontar mais do que o melhor já achado
  await reordena(e);const g=melhor();if(g>.009&&((e.max[e.i]>=0&&e.max[e.i]<=g+.009)||e.pr?.[e.i]<=1)){e.corte=1;e.i++;continue}
  if(e.pr?.[e.i]===-1&&(e.turbo===1||Object.keys(e.res).length>3)){e.fora++;e.i++;continue} // a lista deste cupom não tem o que está no carrinho
  // o total baixou depois do prazo: o desconto é do código anterior
  {const u=e.cods[e.i-1],t=total();if(u&&e.res[u]===e.base&&!e.atual&&e.preso==null&&t!==null&&t<e.base-.009){e.res[u]=t;e.atual=u}}
  const cod=e.cods[e.i];passo(cod);
  if(e.atual||tirar()){const a=e.atual;salva();await retirar();const t=total();e.preso=t!==null&&t<e.base-.009?t:null;e.atual=e.preso!=null?a:null}
  const antes=total(),av=aviso();
  if(!campo()){salva();if(!await achar()&&!tirar()){if(antes!==null||!await voltar(e)||!await achar())break}}
  e.pend=cod;salva();
  if(!await aplicar(cod)){e.pend=null;break}
  anota(await esperar(total()===null?null:antes,avTexto));if(!(e.res[cod]<e.base-.009)&&await tarde(e,2200)){e.res[cod]=total();e.atual=cod}await esgotou(cod,av,antes??0);
  // a loja aceitou no pedido repetido, mas a tela não mudou: recarrego uma vez para as duas ficarem iguais
  if(e.ver?.includes(cod)&&!(e.res[cod]<e.base-.009)&&!e.dnv&&g<.009&&!ERRO.test(aviso())&&!tirar()&&!/aplicad|sucesso/i.test(aviso())){e.dnv=1;delete e.res[cod];e.pend=null;salva();recarrega();await pausa(15000);return}
  e.i++;salva();
  if(!e.turbo&&(cod!==e.ja||e.res[cod]<e.base-.009)&&e.cods.length-e.i>0){await turbo(e,cod);salva()}
  // a loja pediu para parar: respeito e uso o melhor até aqui
  if(limitou()){e.limite=1;break}}
 if(total()===null&&!e.fim){e.volta=1;salva();janela('Procurando o melhor cupom','Voltando ao pagamento',100);await voltar(e)}
 const [m,v]=Object.entries(e.res).sort((a,b)=>a[1]-b[1])[0]||[];
 let fim,sub;
 if(m&&v<e.base-.009){
  // abrir o campo pode recarregar a página: conto as tentativas para nunca ficar indo e voltando
  if(e.atual!==m&&(e.fim||0)<3){{const f=ficha(m);janela('Aplicando o melhor cupom','',100,{...f,num:'-'+Math.round((e.base-v)/e.base*100)+'%',leg:'OFF',info:null})}e.fim=(e.fim||0)+1;e.i=e.cods.length;salva();if(e.atual&&total()!==null){await retirar();e.preso=null}const a=total();await achar();const av=aviso();e.pend=m;salva();if(await aplicar(m)){anota(await esperar(total()===null?null:a,avTexto));salva()}else e.pend=null}
  if(total()===null){e.fim=3;salva();await voltar(e)}
  await tarde(e,5000)||await ate(()=>baixou(e),3000,70);const t=total(); // este cupom já provou que serve: dou tempo ao total
  if(t!==null&&t<e.base-.009){const era=e.ja&&m.toUpperCase()===e.ja.toUpperCase();fim=era?'Seu cupom já era o melhor':'Melhor cupom aplicado';sub=`${m}. O total foi de ${real(e.base)} para ${real(t)}. ${e.corte?'Os que faltavam não descontariam mais. ':''}Confira antes de pagar.`;{const de=document.createElement('s');de.textContent=real(e.base);janela(fim,(e.corte?'Os que faltavam não descontariam mais. ':'')+'Confira antes de pagar.',undefined,{cod:m,num:'-'+Math.max(1,Math.round((e.base-t)/e.base*100))+'%',leg:'OFF',info:[['Antes',[de]],['Com o cupom',real(t)]]});$('#jv').hidden=false;$('#jv').textContent='-'+real(e.base-t)}
   if(!era){const {economias=[]}=await chrome.storage.local.get('economias');await chrome.storage.local.set({economias:[...economias.filter(x=>!(x.loja===loja&&Date.now()-x.em<36e5)),{loja,cod:m,v:Math.round((e.base-t)*100)/100,em:Date.now()}].slice(-200)})}}
  else{fim='Não ficou aplicado';sub=`O melhor foi ${m}. Cole o código no carrinho.`}}
 else if(e.limite){fim='A loja pediu uma pausa';sub='Ela limitou as tentativas de cupom. Espere alguns minutos e toque em Testar cupons de novo.'}
 else if(parar){fim='Teste interrompido';sub='Confira o carrinho antes de pagar.'}
 else if(Object.keys(e.res).length){fim='Nenhum cupom serviu desta vez';sub=`Testei ${Object.keys(e.res).length} ${plural(Object.keys(e.res).length)} e nenhum baixou o total desta compra.`+(e.fora>0?` Outros ${e.fora} são de outros produtos, pedem um valor maior ou só valem no app.`:'')}
 else{ajuda();fim='Não consegui testar aqui';sub='Toque em Cupons, copie um código e cole no carrinho.'}
 if($('#jt').textContent!==fim)janela(fim,sub);dizer(fim+'. '+sub);
 gravar({...ler(),run:null,feito:Date.now()});rodando=false;vigiar(false);$('#go').textContent='Testar de novo'}

// Itens com cupom: lê as páginas de cupom da própria loja e mostra os produtos que participam
const HORA=36e5,itens=new Map(); // produto -> {nome, preco, url, foto, cupons:[]}
let vistos=[],tela=[],abertos={},desenhado='',buscando=false,abriu=false;
const abre=async()=>(await chrome.storage.local.get({itens:{}})).itens;
let vez=Promise.resolve();const guarda=(u,l)=>vez=vez.then(()=>grava1(u,l)); // uma gravação por vez
const grava1=async(u,l)=>{const t=await abre();t[u]={em:Date.now(),l:l.slice(0,120),n:l.n||0,ks:[...new Set([...l.map(p=>p.k),...(l.sem||[])])].slice(0,500)};novas++;for(const k in t)if(Date.now()-t[k].em>7*24*HORA)delete t[k];try{await chrome.storage.local.set({itens:t})}catch{}};
// só conta como lista de participantes a página que é de um cupom só. Página geral de cupons não prova nada
const comLista=()=>lista.filter(c=>{try{const u=new URL(c.url);return raiz(u.hostname)===raiz(host)&&u.pathname.length>1&&!/^\/(m\/)?(cupo(m|ns)[\w-]*|quero-cupom|baixe-o-app)\/?$/i.test(u.pathname)&&lista.filter(x=>x.url===c.url).length===1}catch{return false}});
function junta(t){itens.clear();for(const c of comLista())for(const p of t[c.url]?.l||[]){const a=itens.get(p.k)||{...p,cupons:[]};if(!a.cupons.includes(c))a.cupons.push(c);a.preco=a.preco||p.preco;itens.set(p.k,a)}}
// preço com o cupom: null quando a descrição não basta para calcular
function comCupom(c,p){if(!p)return null;const t=c.tit||'',min=t.match(/acima de R\$ ?(\d[\d.,]*)/i),lim=t.match(/at[ée] R\$ ?(\d[\d.,]*)/i),q=(c.desc||'').match(/(\d+) ?%/),v=(c.desc||'').match(/R\$ ?(\d[\d.,]*)/);
 if(min&&p<din(min[1]))return {falta:din(min[1])};if(/^at[ée]/i.test(c.desc))return null;const d=v?din(v[1]):q?Math.min(p*q[1]/100,lim?din(lim[1]):Infinity):0;return d>0&&d<p?{por:p-d}:null}
const no=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
function linhaItem(p,c){const a=no('a','p'),s=no('span'),pr=no('span','pr');a.href=p.url;if(/^https:/.test(p.foto||'')){const f=no('img');f.src=p.foto;f.alt='';f.loading='lazy';f.onerror=()=>f.remove();a.append(f)}
 const k=c&&comCupom(c,p.preco);if(k?.por){pr.append(no('s','',real(p.preco)),' cerca de '+real(k.por)+' com cupom')}else{pr.textContent=p.preco?real(p.preco):'Ver preço na loja';if(k?.falta)pr.append(no('i','',' (o cupom pede '+real(k.falta)+')'))}
 s.append(no('span','nm',p.nome),pr);if(p.selo)s.append(no('span','pr',p.selo));a.append(s);return a}
function grupo(id,titulo,sub,l,c){const g=no('div','g'),h=no('div','gh'),d=no('div'),n=abertos[id]?l.length:4;d.append(no('strong','',titulo),sub);h.append(d);
 if(c){const b=no('button','v','Copiar');b.onclick=async()=>{try{await APP.copia(c.cod);b.textContent='Copiado'}catch{b.textContent=c.cod}};h.append(b)}
 g.append(h,...l.slice(0,n).map(p=>linhaItem(p,c)));if(l.length>n){const b=no('button','mais','Ver mais '+(l.length-n));b.onclick=()=>{abertos[id]=true;desenha(true)};g.append(b)}return g}
const sitetodo=()=>lista.filter(c=>/quase todo o site|em todo o site|^acima de R\$ ?[\d.,]+$/i.test(c.tit||'')&&!/\bapp\b/i.test(c.tit));
function desenha(ja){
 const G=[],aqui=itens.get(chaveItem(location.href));
 for(const c of new Set([...comLista(),...[...itens.values()].flatMap(p=>p.cupons)])){const l=[...itens.values()].filter(p=>p.cupons.includes(c)).sort((a,b)=>!!comCupom(c,a.preco)?.falta-!!comCupom(c,b.preco)?.falta||(b===aqui)-(a===aqui));if(l.length)G.push([c.cod,`${c.cod}: ${c.desc}`,`${c.tit}. ${l.length} ${l.length===1?'item':'itens'}`,l,c])}
 if(aqui)G.sort((a,b)=>b[3].includes(aqui)-a[3].includes(aqui)); // o cupom do produto aberto vem primeiro
 if(vistos.length)G.unshift(['_v','Marcados pela loja','Nesta página, a própria loja mostra cupom nestes itens',vistos,null]);
 // lojas que não publicam a lista: cupons que valem em quase todo o site, pelo preço do item na tela
 if(!itens.size&&tela.length)for(const c of sitetodo().slice(0,4)){const l=tela.filter(p=>comCupom(c,p.preco)?.por&&!vistos.some(v=>v.k===p.k)).slice(0,30);if(l.length)G.push(['s'+c.cod,`${c.cod}: ${c.desc}`,`${c.tit}. Pode valer nestes itens da página`,l,c])}
 const certos=new Set([...itens.keys(),...vistos.map(p=>p.k)]).size,n=certos||new Set(G.flatMap(g=>g[3].map(p=>p.k))).size;
 $('#mi').hidden=!n;$('#mi').textContent=aqui?'Este item tem cupom':n+(n===1?' item':' itens');$('#t2').textContent='Itens com cupom'+(n?` (${n})`:'');
 const ass=JSON.stringify([G.map(g=>[g[0],g[3].length]),abertos,aqui?.k,buscando]);if(!ja&&ass===desenhado)return n;desenhado=ass;
 const cab=[];if(aqui){const v=no('p','vz','Este produto aceita '+aqui.cupons.map(c=>c.cod).join(', ')+'.');v.style.marginBottom='12px';cab.push(v)}
 $('#it').replaceChildren(...cab,...(G.length?G.map(g=>grupo(...g)):[no('p','vz',buscando?'Procurando os itens que participam…':'Esta loja não publica a lista de itens de cada cupom. Na aba Cupons, toque em Ver produtos.')]));
 return n}
// melhor cupom para um preço: primeiro os que não são de primeira compra, depois o que desconta mais
function melhorCupom(l,p){return l.filter(c=>!/\b(no|pelo) app\b|aplicativo/i.test(c.tit||'')).map(c=>({c,k:comCupom(c,p),um:/primeira/i.test(c.tit||'')})).filter(x=>x.k?.por).sort((a,b)=>a.um-b.um||a.k.por-b.k.por)[0]}
const curto=n=>real(n).replace(/,00$/,'').replace(/\s/g,' ');
// bloco do preço dentro do cartão, para a etiqueta entrar logo abaixo dele
function blocoPreco(raizEl,preco){let a=null;
 for(const e of raizEl.querySelectorAll('span,div,p,strong,b,ins,h2,h3,h4')){const b=e.textContent||'';if(b.length>60||!/R\$/.test(b)||e.closest('del,s,strike,[data-cc]')||!aparece(e))continue;
  const m=textoItem(e).replace(/ \| /g,' ').trim().match(/^R\$ ?([\d.,]+)(?: ?(?:desconto:? ?)?-? ?\d+ ?%(?: OFF)?)?$/i);if(m&&Math.abs(valor(m[1])-preco)<.011){a=e;break}}
 return a&&sobe(a,raizEl)}
// sobe até o bloco inteiro do preço, para a etiqueta ficar embaixo e não ao lado
function sobe(a,raizEl){
 for(let i=0;i<6&&a.parentElement&&a.parentElement!==raizEl;i++){const q=a.parentElement,s=getComputedStyle(q),linha=(/flex/.test(s.display)&&!/^column/.test(s.flexDirection))||/^inline/.test(s.display)||/^inline/.test(getComputedStyle(a).display);if(!linha||(q.textContent||'').length>170)break;a=q}
 return a}
function etiqueta(raizEl,preco,por,texto,ancora){
 if(raizEl.querySelector('[data-cc="preco"]')||!(por>0&&por<preco))return;const a=ancora?sobe(ancora,raizEl):blocoPreco(raizEl,preco);if(!a)return;
 const d=document.createElement('div'),f='all:initial;display:inline-block;font:700 13px/1.3 "DM Sans",system-ui,sans-serif;border-radius:4px;padding:3px 7px;margin:0 5px 4px 0;white-space:normal;';d.dataset.cc='preco';d.style.cssText='all:initial;display:block;margin:5px 0 3px;max-width:100%;pointer-events:none;flex-basis:100%';
 const x=document.createElement('span'),y=document.createElement('span'),o=preco-por,q=Math.round(o/preco*100);
 x.style.cssText=f+'background:#d6e6ff;color:#1f4fb8';x.textContent=curto(por)+' '+texto;
 y.style.cssText=f+'background:#00a650;color:#fff';y.textContent=(q>0?q+'% OFF, ':'')+'-'+curto(o);d.append(x,y);a.insertAdjacentElement('afterend',d);
 // cartão de altura fixa: deixo crescer o necessário
 if(raizEl.scrollHeight>raizEl.clientHeight+2&&raizEl.clientHeight>120){raizEl.style.minHeight=raizEl.clientHeight+'px';raizEl.style.height='auto';raizEl.style.maxHeight='none'}
 // cartão de altura fixa que cortaria a etiqueta: tiro, e fica só o selo de cima
 const r=d.getBoundingClientRect(),c=raizEl.getBoundingClientRect();if(/hidden|clip/.test(getComputedStyle(raizEl).overflow)&&r.bottom>c.bottom+2)d.remove()}
function precos(){if(!cfg.precos)return;const geral=sitetodo().filter(c=>!/primeira/i.test(c.tit));
 for(const p of tela){if(!p.preco)continue;const q=itens.get(p.k),v=vistos.find(x=>x.k===p.k);
  // a loja já mostra o preço com cupom: digo quanto isso desconta
  const l=v&&p.texto.replace(/ \| /g,' ').match(/R\$ ?([\d.,]+) com cupom/i);if(l){etiqueta(p.cartao,p.preco,valor(l[1]),'com o cupom da loja');continue}
  const m=q&&melhorCupom(q.cupons,p.preco);if(m){etiqueta(p.cartao,p.preco,m.k.por,(m.um?'na 1ª compra com ':'com ')+m.c.cod);continue}
  if(q||v||itens.size)continue;const g=melhorCupom(geral,p.preco);if(g)etiqueta(p.cartao,p.preco,g.k.por,'se valer '+g.c.cod)}
 // página do produto: o preço em destaque
 const eu=chaveItem(location.href),q=itens.get(eu);if(!q&&!(EHPROD.test(location.pathname)||/\/MLB-?\d/i.test(location.pathname)))return;
 const h=[...document.querySelectorAll('h1')].find(aparece);if(!h)return;let alvo=null,tam=17;
 for(const e of document.querySelectorAll('span,div,p,strong,b,h2,h3,h4')){const b=e.textContent||'';if(b.length>40||!/R\$/.test(b)||e.closest('del,s,strike,[data-cc],a[href],nav,header,footer')||!aparece(e))continue;const t=textoItem(e).replace(/ \| /g,' ').trim();if(!/^R\$ ?[\d.,]+$/.test(t))continue;
  const y=e.getBoundingClientRect().top+scrollY;if(y>1400)continue;const f=Math.max(...[e,...e.querySelectorAll('*')].map(x=>parseFloat(getComputedStyle(x).fontSize)||0));if(f>tam){tam=f;alvo={e,v:valor(t.replace(/R\$ ?/,''))}}}
 // preço em contador animado, que não expõe o número: leio nos dados da página
 if(!alvo){const e=[...document.querySelectorAll('*')].find(x=>x.tagName.includes('-')&&x.shadowRoot&&/price|number-flow|preco/i.test(x.tagName)&&aparece(x)&&x.getBoundingClientRect().top+scrollY<1400&&parseFloat(getComputedStyle(x).fontSize)>17),d=e&&dados(document,location.href).find(x=>x.k===eu);if(d)alvo={e,v:d.preco,solto:true}}
 if(!alvo||!(alvo.v>1))return;const m=q?melhorCupom(q.cupons,alvo.v):itens.size?null:melhorCupom(geral,alvo.v);if(!m)return;
 if(document.querySelector('[data-cc="preco"][data-eu]'))return;let c=alvo.e;for(let i=0;i<5;i++){const q=c.parentElement;if(!q||q.tagName==='BODY'||q.querySelector('[data-cc="preco"]'))break;c=q}
 etiqueta(c,alvo.v,m.k.por,(q?(m.um?'na 1ª compra com ':'com '):'se valer ')+m.c.cod,alvo.solto?alvo.e:undefined);const n=c.querySelector('[data-cc="preco"]');if(n)n.dataset.eu='1'}
// selo nos produtos da página
function selos(){tela=cartoes(document,location.href,300);vistos=[];
 for(const p of tela){
  // etiqueta da loja com o código do cupom: ligo o item a ele
  const e=!itens.has(p.k)&&p.texto.match(/cupom:?[\s|]*([A-Z0-9][A-Z0-9-]{4,24})\b/i),d=e&&/^[A-Z0-9-]+$/.test(e[1])&&lista.find(c=>c.cod.toUpperCase()===e[1]);if(d)itens.set(p.k,{k:p.k,nome:p.nome,preco:p.preco,url:p.url,foto:p.foto,cupons:[d],tela:true});
  const q=itens.get(p.k),m=!q&&p.texto.match(/(?:\d+% OFF |R\$ ?[\d.,]+ (?:OFF )?)?(?:com )?cupom\b(?: de)?(?: \|)?(?: (?:\d+%|R\$ ?[\d.,]+)(?: OFF)?)?/i);
  if(m)vistos.push({k:p.k,nome:p.nome,preco:p.preco,url:p.url,foto:p.foto,selo:m[0].replace(/\s*\|\s*/g,' ').trim().slice(0,40)});
  if(!q||p.cartao.dataset.ccSelo)continue;const r=p.cartao.getBoundingClientRect();if(r.width<110||r.height<110||r.width>700)continue;
  p.cartao.dataset.ccSelo='1';if(getComputedStyle(p.cartao).position==='static')p.cartao.style.position='relative';
  const s=document.createElement('span');s.dataset.cc='selo';s.textContent=`Cupom ${q.cupons[0].cod}: ${q.cupons[0].desc}`;s.style.cssText='all:initial;position:absolute;top:6px;left:6px;z-index:4;max-width:calc(100% - 12px);box-sizing:border-box;background:#ff5436;color:#1f0500;font:700 12px/1.3 "DM Sans",system-ui,sans-serif;padding:4px 8px;border-radius:7px;pointer-events:none;box-shadow:0 2px 6px #0004';p.cartao.append(s)}
 precos()}
const velhasDe=(l,t)=>l.filter(u=>new URL(u).hostname===host&&!(t[u]&&Date.now()-t[u].em<(t[u].l.length?8:3)*HORA)).slice(0,30);
async function baixa(velhas,t,mostra){
 // na loja, uma página por vez e com calma. No carrinho ou durante o teste, três ao mesmo tempo
 const turno=async n=>{for(;velhas.length&&el.isConnected;){if(n&&!(rodando||noCarrinho())){await pausa(500);continue}
  const u=velhas.shift();NOSSAS.add(u);try{const r=await fetch(u,{priority:'low'});NOSSAS.add(r.url);if(r.ok){const p=participantes(await r.text(),r.url||u);t[u]={em:Date.now(),l:p};await guarda(u,p);mostra()}else if(r.status===403||r.status===429)velhas.length=0}catch{}await pausa(rodando||noCarrinho()?30:700)}};
 await Promise.all([0,1,2].map(turno))}
async function procurar(){
 const l=[...new Set(comLista().map(c=>c.url))],t=await abre(),mostra=()=>{if(rodando)return;junta(t);selos();desenha();abrirSozinha()};
 // lista que só aparece montada na tela: aprendo quando a pessoa abre a página do cupom
 const aprende=async()=>{const u=l.find(u=>{const x=new URL(u);return x.pathname.replace(/\/$/,'')===location.pathname.replace(/\/$/,'')&&(!x.search||location.search.includes(x.search.slice(1)))});if(u&&!t[u]?.l.length&&tela.length>2){t[u]={em:Date.now(),l:tela.map(({cartao,texto,...p})=>p)};await guarda(u,t[u].l);mostra()}};
 const velhas=velhasDe(l,t);
 buscando=!!velhas.length;mostra();
 await baixa(velhas,t,mostra);
 buscando=false;mostra();await aprende();
 let fila;new MutationObserver(()=>{clearTimeout(fila);fila=setTimeout(async()=>{if(rodando||!el.isConnected)return;selos();desenha();abrirSozinha();await aprende()},1500)}).observe(document.body,{childList:true,subtree:true})}
// abre a aba de itens ao entrar na loja, uma vez a cada 3 horas
async function abrirSozinha(){
 if(abriu||!cfg.abrir||noCarrinho()||innerWidth<900||rodando||!$('#cx').hidden||!desenha())return;abriu=true;
 const {entrou={}}=await chrome.storage.local.get('entrou');if(Date.now()-(entrou[chave(loja)]||0)<3*HORA)return;
 await chrome.storage.local.set({entrou:{...entrou,[chave(loja)]:Date.now()}});aba(2);mostrar(true)}
if(!noCarrinho())setTimeout(()=>procurar(),600);
else setTimeout(async()=>{const l=[...new Set(comLista().map(c=>c.url))],t=await abre();await baixa(velhasDe(l,t),t,()=>{})},250); // no carrinho as listas chegam antes do teste

if(ler().fim)contar(ler().fim);
if(ler().run)return testar(true);
setInterval(()=>{ // lojas que trocam de página sem recarregar
 if(!cfg.auto||rodando||!el.isConnected||!noCarrinho()||location.href===ultima||Date.now()-(ler().feito||0)<6e5)return;
 if((total()!==null||caixinhas().length||bv())&&(bv()||campo()||abrir()||tirar()||caixinhas().length||portas().length)){ultima=location.href;testar(true)}},700);
})();

};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(vai,0));else vai()})();
})();
