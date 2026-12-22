// Lê, nas páginas de cupom da própria loja, quais produtos participam. Usado pela aba "Itens com cupom".
const chaveItem=u=>{try{const x=new URL(u,location.href),p=decodeURIComponent(x.pathname).toLowerCase().replace(/\/+$/,''),m=p.match(/^\/produto\/(\d+)/);return x.hostname.replace(/^www\./,'')+(m?'/produto/'+m[1]:p)}catch{return ''}};
// texto do cartão em ordem, com "R$", "369" e "00" juntos quando vêm separados
function textoItem(e){const P=[],w=e.ownerDocument.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const p=n.parentElement;if(p&&!/^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)&&!p.closest('del,s,strike')&&n.nodeValue.trim())P.push(n.nodeValue.replace(/\s+/g,' ').trim())}
 return P.join('\u0001').replace(/R\$\s*\u0001*\s*(\d[\d.]*)\s*\u0001*\s*,?\s*\u0001+\s*(\d{2})(?=\s*(\u0001|$))/g,'R$ $1,$2').replace(/(\d),\u0001(\d{2})(?!\d)/g,'$1,$2').replace(/\u0001/g,' | ')}
const PRECO=/R\$[\s|]*(\d[\d.]*,\d{2})/g;
// menor preço à vista do cartão: ignora parcela ("10x de R$ 9,90"), preço antigo e valores de economia
function precoItem(t){const v=[];for(const m of t.matchAll(PRECO)){const a=t.slice(Math.max(0,m.index-26),m.index).toLowerCase(),d=t.slice(m.index+m[0].length,m.index+m[0].length+12).toLowerCase();
  if(/(\d\s*x[\s|]*(de)?|parcelas? de|economi[a-z]*( de)?|frete[^|]*|acima de|ganhe|cashback|cupom( de)?|até|desconto de|(^|[\s|])de:?)[\s|]*$/.test(a)||/^[\s|]*(off|de desconto|de cashback)/.test(d))continue;v.push(+m[1].replace(/\./g,'').replace(',','.'))}
 return v.filter(x=>x>1).sort((a,b)=>a-b)[0]||0}
// cartões de produto: o menor bloco com link, preço e um só produto dentro
function cartoes(doc,base,max=400){const fim=new Map(),host=new URL(base).hostname.replace(/^www\./,'');
 for(const a of doc.querySelectorAll('a[href]')){const h=a.getAttribute('href');if(!h||/^(#|javascript|mailto|tel)/i.test(h)||a.closest('nav,header,footer'))continue;
  let u;try{u=new URL(h,base)}catch{continue}if(u.hostname.replace(/^www\./,'')!==host||u.pathname.length<6)continue;const k=chaveItem(u.href);if(fim.has(k)&&fim.get(k).preco)continue;
  let c=null;for(let p=a,i=0;i<7&&p&&p.tagName!=='BODY';i++,p=p.parentElement){const t=p.textContent||'';if(t.length>1500)break;if(/R\$/.test(t)){c=p;break}}
  if(!c)continue;const ks=new Set([...c.querySelectorAll('a[href]')].map(x=>chaveItem(new URL(x.getAttribute('href')||'#',base).href)).filter(x=>x&&x.split('/').length>1&&x!==chaveItem(base)));if(ks.size>2)continue;
  const t=textoItem(c),preco=precoItem(t);if(!preco)continue;
  const img=c.querySelector('img'),nomes=[a.getAttribute('title'),...[...c.querySelectorAll('h2,h3,h4,[class*="name" i],[class*="title" i],[class*="nome" i]')].map(x=>x.textContent),img?.getAttribute('alt'),a.textContent].map(x=>(x||'').replace(/\s+/g,' ').trim()).filter(x=>x.length>7&&x.length<190&&!/R\$/.test(x));
  if(!nomes.length)continue;fim.set(k,{k,nome:nomes[0].slice(0,140),preco,url:u.origin+u.pathname,cartao:c});if(fim.size>=max)break}
 return [...fim.values()]}
// lojas que mandam a lista em dados, sem o cartão pronto no HTML
const num=x=>typeof x==='number'?x:typeof x==='string'&&/^\s*(R\$\s*)?\d[\d.,]*\s*$/.test(x)?+(x=x.replace(/R\$|\s/g,''),/,\d{1,2}$/.test(x)?x.replace(/\./g,'').replace(',','.'):x):0;
function precoDado(o,f=0){if(!o||typeof o!=='object'||f>4)return 0;
 for(const k of ['priceWithDiscount','promotionalPrice','bestPrice','salePrice','spotPrice','lowPrice','finalPrice','currentPrice','sellingPrice','price','Price','preco','value']){const v=num(o[k]);if(v>1)return v}
 for(const k of ['price','prices','offers','offer','priceRange','commertialOffer','sellers','items','sellingPrice','salesPrice','installments'])if(o[k]&&typeof o[k]==='object'){const v=precoDado(Array.isArray(o[k])?o[k][0]:o[k],f+1);if(v>1)return v}return 0}
function dados(doc,base,max=400){const fim=new Map(),origem=new URL(base).origin,host=new URL(base).hostname.replace(/^www\./,'');let passos=0;
 const ver=o=>{if(!o||typeof o!=='object'||fim.size>=max||++passos>9e4)return;
  if(!Array.isArray(o)){const nome=o.name||o.productName||o.title||o.nome||o.displayName;
   if(typeof nome==='string'&&nome.length>7){const l=o.code&&o.friendlyName?`/produto/${o.code}/${o.friendlyName}`:o.linkText?`/${o.linkText}/p`:[o.url,o.link,o.productUrl,o.href,o.permalink,o.path,o.offers?.url,o.slug&&/\//.test(o.slug)?o.slug:''].find(x=>typeof x==='string'&&/^(https?:\/\/|\/)/.test(x)),p=l&&precoDado(o);
    if(l&&p){let u;try{u=new URL(l,origem)}catch{}if(u&&u.hostname.replace(/^www\./,'')===host&&u.pathname.length>5){const k=chaveItem(u.href);if(!fim.has(k))fim.set(k,{k,nome:nome.replace(/<[^>]+>/g,'').slice(0,140),preco:p,url:u.origin+u.pathname})}return}}}
  for(const k in o)if(typeof o[k]==='object')ver(o[k])};
 for(const s of doc.querySelectorAll('script')){let t=s.textContent.trim();if(t.length<200)continue;if(!/^[\[{]/.test(t)){const m=t.match(/^(?:window\.|var |let |const )?[\w.$\[\]"']+\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);if(!m)continue;t=m[1]}try{ver(JSON.parse(t))}catch{}}
 return [...fim.values()]}
function participantes(html,base){const doc=new DOMParser().parseFromString(html,'text/html'),m=new Map();for(const x of [...cartoes(doc,base),...dados(doc,base)]){delete x.cartao;const a=m.get(x.k);if(!a)m.set(x.k,x)}return [...m.values()]}
