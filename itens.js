// Lê, nas páginas de cupom da própria loja, quais produtos participam. Usado pela aba "Itens com cupom".
const chaveItem=u=>{try{const x=new URL(u,location.href),p=decodeURIComponent(x.pathname).toLowerCase().replace(/\/+$/,''),m=p.match(/^\/produto\/(\d+)/);return x.hostname.replace(/^www\./,'')+(m?'/produto/'+m[1]:p)}catch{return ''}};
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
function dados(doc,base,max=400){const fim=new Map(),origem=new URL(base).origin,dono=raiz(new URL(base).hostname);let passos=0;
 const ver=o=>{if(!o||typeof o!=='object'||fim.size>=max||++passos>9e4)return;
  if(!Array.isArray(o)){const nome=o.name||o.productName||o.title||o.nome||o.displayName;
   if(typeof nome==='string'&&nome.length>7){const l=o.code&&o.friendlyName?`/produto/${o.code}/${o.friendlyName}`:o.linkText?`/${o.linkText}/p`:[o.productSlug,o.url,o.link,o.productUrl,o.href,o.permalink,o.path,o.offers?.url,o.slug&&/\//.test(o.slug)?o.slug:''].find(x=>typeof x==='string'&&/^(https?:\/\/|\/)/.test(x)),p=l&&precoDado(o);
    if(l&&p){let u;try{u=new URL(l,origem)}catch{}if(u&&raiz(u.hostname)===dono&&u.pathname.length>5&&!NAOPROD.test(u.pathname)){const k=chaveItem(u.href),ja=fim.get(k);if(ja)ja.preco=Math.min(ja.preco,p);else fim.set(k,{k,nome:nome.replace(/<[^>]+>/g,'').slice(0,140),preco:p,url:u.origin+u.pathname,foto:[o.thumbnail,o.image,o.photo,o.imageUrl,o.images,o.photos].flatMap(x=>Array.isArray(x)?x.slice(0,1):[x]).map(x=>x&&typeof x==='object'?x.medium||x.url||x.imageUrl||x.src||'':x).find(x=>typeof x==='string'&&/^https:/.test(x))||''})}return}}}
  for(const k in o)if(typeof o[k]==='object')ver(o[k])};
 for(const s of doc.querySelectorAll('script')){let t=s.textContent.trim();if(t.length<200)continue;if(!/^[\[{]/.test(t)){const m=/(__INITIAL_STATE__|__STATE__|__PRELOADED_STATE__|__APOLLO_STATE__|__NEXT_DATA__)["'\]]*\s*=\s*\{/.exec(t);if(!m)continue;t=recorte(t,m.index+m[0].length-1)}try{ver(JSON.parse(t))}catch{}}
 return [...fim.values()]}
function participantes(html,base){const doc=new DOMParser().parseFromString(html,'text/html'),m=new Map();for(const x of [...dados(doc,base),...cartoes(doc,base,400,true)]){delete x.cartao;delete x.texto;const a=m.get(x.k);if(!a)m.set(x.k,x);else{a.preco=a.preco||x.preco;a.foto=a.foto||x.foto}}const eu=chaveItem(base);
 // o cupom vale para um produto só: a página é a dele, e o resto são sugestões
 if(EHPROD.test(new URL(base).pathname)){const a=m.get(eu);if(a)return [a];const nome=(doc.querySelector('h1')?.textContent||'').replace(/\s+/g,' ').trim();return nome.length>7?[{k:eu,nome:nome.slice(0,140),preco:0,url:base.split(/[?#]/)[0],foto:doc.querySelector('meta[property="og:image"]')?.content||''}]:[]}
 const l=[...m.values()],p=l.filter(x=>EHPROD.test(new URL(x.url).pathname));return p.length>l.length*.6?p:l}
