// Caixa de cupons nas lojas e teste automático no carrinho.
// Só mexe no campo de cupom e no botão de aplicar. Nunca finaliza compra nem lê dados de pagamento.
(async()=>{
if(window.top!==window)return;
const host=location.hostname,loja=LOJAS.find(l=>host===l[1]||host.endsWith('.'+l[1]))?.[0];if(!loja)return;
const cfg=await lerDados(),lista=cfg.cupons.filter(c=>chave(c.loja)===chave(loja));
const avisar=m=>{try{chrome.runtime.sendMessage(m).catch(()=>{})}catch{}};
avisar({contagem:lista.length});
chrome.runtime.onMessage.addListener((m,_,ok)=>{if(m==='loja')ok({loja})});
if(!cfg.caixa||!lista.length||cfg.mudas.includes(chave(loja)))return;
const K='cupons-campbell',pausa=ms=>new Promise(r=>setTimeout(r,ms));
const ler=()=>{try{return JSON.parse(sessionStorage.getItem(K))||{}}catch{return{}}},gravar=o=>{try{sessionStorage.setItem(K,JSON.stringify(o))}catch{}};
const real=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
// a loja pode abrir o cupom em um quadro da mesma origem: procuro nele também
const docs=()=>{const d=[document];for(const f of document.querySelectorAll('iframe'))try{if(f.contentDocument?.body&&aparece(f))d.push(f.contentDocument)}catch{}return d};
const todos=q=>docs().flatMap(d=>[...d.querySelectorAll(q)]);
const noCarrinho=()=>/cart|carrinho|sacola|checkout|basket|\/bag|pagamento|payment|trade\/confirm|finaliza/i.test(location.pathname+location.hash+location.hostname);
const aparece=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'},visivel=e=>aparece(e)&&!e.disabled&&e.getAttribute('aria-disabled')!=='true';
const rotulo=e=>(e.innerText||(e.tagName==='INPUT'?e.value:'')||e.getAttribute('aria-label')||(e.getAttribute('aria-labelledby')||'').split(' ').map(i=>i&&e.ownerDocument.getElementById(i)?.innerText||'').join(' ')).replace(/\s+/g,' ').trim();

// travado=true também aceita o campo bloqueado, como algumas lojas deixam depois de aplicar
const CUPOM=/cupo[mn]|coupon|promo.?code|c[oó]digo (promocional|de desconto)|voucher/i,FORA=/cart[aã]o|card|cvv|cpf|cep|e-?mail|busca|search|telefone|celular|quantidade|quantity/i;
const PRESENTE=/(cart[aã]o|vale)[- ](de )?presente|gift ?card/gi;
function campo(travado){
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
 let b=[...document.querySelectorAll('[data-testid*="remove-c" i],[data-testid*="removecoupon" i],[data-testid*="remover-cupom" i],[aria-label*="remover cupom" i],[aria-label*="remover o cupom" i]')].filter(e=>/cupom|coupon/i.test((e.dataset.testid||'')+(e.getAttribute('aria-label')||''))).find(visivel)||remover();
 if(!b)b=[...document.querySelectorAll('[class*="remov" i],[class*="close" i],[class*="delete" i],[class*="trash" i],[aria-label*="remov" i],[aria-label*="exclu" i]')].filter(e=>/^(A|BUTTON|I|SPAN|SVG)$/i.test(e.tagName)&&visivel(e)).find(e=>{const c=e.parentElement?.closest(DE),t=c?.innerText||'';return c&&t.length<120&&COD.test(t)&&!c.querySelector('img')});
 for(let p=f?.parentElement,i=0;!b&&i<4&&p&&p!==document.body;i++,p=p.parentElement){if((p.innerText||'').length>220)break;b=botoes(p).find(x=>/^(remover|excluir|retirar|limpar)( cupom)?$/i.test(rotulo(x)))}
 return b?{b,cod:cod(b)}:null}
const tirar=()=>aplicado()?.b;
async function retirar(){if(!tirar())await achar();const b=tirar();if(!b)return false;b.click();await pausa(2000);return true}
// texto na ordem da tela, sem o que está riscado ou escondido. Junta "R$", "369" e "00" quando a loja escreve os centavos à parte
function escrito(e){
 const P=[],w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
 for(let n;n=w.nextNode();){const v=n.nodeValue.replace(/\s+/g,' ');if(!v.trim())continue;
  const p=n.parentElement,q=p.getBoundingClientRect();if((q.width<3||q.height<3)&&getComputedStyle(p).display!=='contents')continue;
  let risco=false;for(let x=p;x;x=x.parentElement){if(/^(DEL|S|STRIKE)$/.test(x.tagName)||getComputedStyle(x).textDecorationLine.includes('line-through')){risco=true;break}if(x===e)break}
  if(!risco)P.push(v.trim())}
 return P.join('\u0001').replace(/R\$\s*\u0001*\s*(\d[\d.]*)\s*\u0001*\s*,?\s*\u0001+\s*(\d{2})(?=\s*(\u0001|$))/g,'R$ $1,$2').replace(/(\d),\u0001(\d{2})(?!\d)/g,'$1,$2').replace(/\u0001/g,' ').replace(/\s+/g,' ').trim()}
// lê o menor bloco que começa com "Total" e tem preço. Ignora preço riscado e texto só para leitor de tela
function soma(sim,nao){
 const v=[];
 for(const e of document.querySelectorAll('div,span,p,strong,b,td,tr,li,dt,dd,dl,h2,h3,h4,section')){
  const bruto=e.textContent||'';if(e.childElementCount>8||bruto.length>260||!/total|final|pagar/i.test(bruto)||e.closest('del,s,strike')||!visivel(e))continue;
  const t=escrito(e);if(t.length>140||!sim.test(t)||nao.test(t))continue;
  let r=e;for(let f;f=[...r.children].find(c=>sim.test((c.textContent||'').trim()));)r=f;
  const q=r.getBoundingClientRect();if(q.width<3||q.height<3)continue;
  const m=t.match(/R\$\s?([\d.]+,\d{2})/)||(/,\d{2}/.test(t)?null:t.match(/R\$\s?(\d[\d.]*)(?![\d.,])/));if(m)v.push([t.length,+m[1].replace(/\./g,'').replace(',','.')])}
 return v.length?v.sort((a,b)=>a[0]-b[0])[0][1]:null}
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
const total=()=>soma(/^((valor|estimativa|pre[çc]o|soma) )?(total|final|a pagar)\b/i,/^(valor )?total (de |dos |em )?(produtos|itens|desconto|frete)/i)??porLinha()??soma(/^sub ?total\b/i,/^$/)
async function achar(){let f=campo();if(f)return f;for(const a of amplo?portas():[abrir()]){if(!a||!a.isConnected)continue;tocar(a);for(let i=0;i<(amplo?6:8);i++){await pausa(300);if(f=campo())return f}}return null}
function digitar(f,v){f.focus();Object.getOwnPropertyDescriptor((f.ownerDocument.defaultView||window).HTMLInputElement.prototype,'value').set.call(f,v);f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}))}
// janela da loja dizendo que o cupom não vale: fecha para o próximo teste
function fecharAviso(){
 const b=todosBotoes().find(b=>{if(!/^(ok|fechar|entendi)$/i.test(rotulo(b)))return false;
  for(let p=b.parentElement,i=0;i<7&&p&&p.tagName!=='BODY';i++,p=p.parentElement){const t=p.innerText||'';if(t.length>240)return false;if(getComputedStyle(p).position==='fixed'||p.getAttribute('role')==='dialog')return /cupom/i.test(t)&&/inv[aá]lid|n[aã]o|expirad|esgotad|encerrad|erro/i.test(t)}return false});
 if(b)b.click();return !!b}
const LIMITE=/muitas tentativas|limite de tentativas|tente (de novo|novamente) (mais tarde|em alguns)|temporariamente bloquead/i,ERRO=/esgotad|inv[aá]lid|expirad|vencid|encerrad|incorret|n[aã]o (é|est[aá]|foi|pode|encontr|existe|eleg|se aplica|vale|cumpre|atinge|[eé] v[aá]lid)|indispon[ií]vel|j[aá] (foi )?(usad|utilizad)/i;
async function esperar(antes,avAntes){
 for(let i=0,igual=0,ult=null;i<(antes===null||total()===null?22:15);i++){await pausa(400);const t=total(),d=aviso();igual=t===ult?igual+1:0;ult=t;
  if(t===null){ // tela só do cupom, sem o total: espero a volta ao pagamento ou a recusa
   if(i>=(d!==avAntes?1:7)&&ERRO.test(d)&&igual>=2)break;if(i>=1&&fecharAviso()){await pausa(500);break}if(i>=14&&campo())break;continue}
  if(antes===null&&igual>=2&&!campo())return t;
  if(t!==antes&&igual>=2&&(antes!==null||i>=6))return t;
  if(i>=1&&fecharAviso()){await pausa(500);break}
  if(i>=5&&d&&d!==avAntes&&igual>=4)break;const f=campo();if(i>=4&&igual>=3&&f&&!f.value)break;if(i>=(d!==avAntes?2:6)&&ERRO.test(d))break}
 return total()}
// texto ao redor do campo, para ler a resposta da loja
const aviso=()=>{const f=campo();return f?(f.closest('form,section,fieldset,[role=dialog]')||f.parentElement?.parentElement)?.innerText||'':''};
async function esgotou(cod,antes,t0){
 const d=aviso(),t=total();if(d===antes||(t!==null&&t<t0-.009))return;
 if(!/cupom[^.\n]{0,60}(esgotad|expirad|encerrad)|(esgotad|expirad|encerrad)[^.\n]{0,40}cupom/i.test(d))return;
 const {esgotados=[]}=await chrome.storage.local.get('esgotados');const id=chave(loja)+':'+cod;await chrome.storage.local.set({esgotados:[...esgotados.filter(x=>x.id&&x.id!==id),{id,em:Date.now()}].slice(-500)});
 const i=lista.findIndex(c=>c.cod===cod);if(i>=0){lista.splice(i,1);linhas();avisar({contagem:lista.length})}}
async function aplicar(cod){
 if(!campo()&&tirar())await retirar();const f=await achar();if(!f)return false;digitar(f,cod);
 let b;for(let i=0;i<6&&!(b=botaoAplicar(f));i++)await pausa(200);
 if(!b&&tirar()){await retirar();const g=await achar();if(!g)return false;digitar(g,cod);for(let i=0;i<6&&!(b=botaoAplicar(g));i++)await pausa(200)}
 if(!b)return false;b.click();return true}

// Interface: aba na lateral, painel de cupons e janela de teste no carrinho
const el=document.createElement('div');el.style.cssText='all:initial;position:fixed;z-index:2147483647;top:0;left:0;width:0;height:0';
const R=el.attachShadow({mode:'open'});
const LOGO='<svg class="lg" width="38" height="31" viewBox="0 0 42 34" aria-hidden="true"><path d="M4 2h34a3 3 0 0 1 3 3v7a5 5 0 0 0 0 10v7a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3v-7a5 5 0 0 0 0-10V5a3 3 0 0 1 3-3z" fill="#ff5436"/><path d="M27.2 11.4A8.3 8.3 0 1 0 27.2 22.6" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/><circle cx="21" cy="17" r="2.300" fill="#fff"/></svg>';
const SERRA='<svg class="sr" viewBox="0 0 420 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V34h34l7-20h46l8 20h62l5-12h34l6 12h60l9-26h52l10 26h40l6-14h41v40z" fill="#93203a"/><path d="M0 60V42c30-2 48 0 62 3l10-25h34l11 26c50 4 96 3 150-1l12-31h44l13 32c30 2 58 0 84-3v17z" fill="#3b1549"/><path d="M0 60v-9c70-8 130-6 210-1s150 3 210-4v14z" fill="#0d1440"/></svg>';
R.innerHTML=`<style>*{box-sizing:border-box;font-family:'DM Sans',system-ui,sans-serif}[hidden]{display:none!important}p{margin:0}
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
#mi{font-style:normal;font-weight:700;font-size:12px;line-height:1.15;text-align:center;background:#ff5436;color:#1f0500;border-radius:7px;padding:4px 5px;width:100%}
.ab{display:flex;gap:6px;padding:0 16px 10px;flex:none}.ab button{flex:1;min-height:40px;padding:6px 8px;background:#1b2568;color:#c8d0f5}.ab button[aria-selected=true]{background:#fff;color:#0d1440}
#it{flex:1;overflow:auto;padding:0 16px 12px}#it .g{margin-bottom:16px}#it .gh{display:flex;gap:10px;align-items:center;margin-bottom:8px}#it .gh div{flex:1;min-width:0;font-size:13px;line-height:1.35;color:#c8d0f5}#it .gh strong{display:block;color:#fff;font-size:15px;overflow-wrap:anywhere}#it .gh button{min-height:36px;padding:6px 12px}
#it a.p{display:flex;gap:10px;align-items:center;background:#fff;color:#0d1440;border-radius:9px;padding:8px 10px;margin-bottom:6px;text-decoration:none;font-size:13px;line-height:1.35}#it a.p:hover{background:#eef1ff}#it a.p img{width:48px;height:48px;object-fit:contain;flex:none}#it a.p>span{flex:1;min-width:0}#it .nm{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#it .pr{display:block;font-weight:700;margin-top:2px}#it .pr s{font-weight:400;color:#566}#it .pr i{font-style:normal;font-weight:500;color:#445}
#it .mais{width:100%;background:#1b2568;color:#fff;margin-top:2px}#it .vz{font-size:14px;line-height:1.45;color:#c8d0f5}
#cx>footer{padding:6px 10px;border-top:1px solid #3d4a9a}
#fd{position:fixed;inset:0;background:#04071cd0;display:grid;place-items:center;padding:16px}#jn{overflow:hidden;background:#0d1440;color:#fff;border-radius:16px;width:min(430px,100%);max-height:calc(100vh - 24px);text-align:center;box-shadow:0 20px 60px #000a}
.ceu{position:relative;height:178px;overflow:hidden;background:radial-gradient(60% 100% at 50% 100%,#ff8a4a,#ff8a4a00),linear-gradient(#7d1535,#d23a2d)}.ceu .d{position:absolute;width:210px;height:210px;left:50%;margin-left:-105px;top:22px;box-shadow:0 0 50px 8px #ffb36b66}.ceu .d::after{content:"";position:absolute;inset:36%;border-radius:50%;border:4px solid #1f0500;border-right-color:#0000}.ceu .lg{position:absolute;left:14px;top:13px}.gira .d{animation:g 1.800s linear infinite}@keyframes g{to{transform:rotate(1turn)}}
.jc{padding:14px 26px 24px}#jt{font-size:31px;line-height:1.15;margin:0 0 6px}#js{color:#c8d0f5;font-size:15px;line-height:1.45;min-height:22px;overflow-wrap:anywhere}#br{height:12px;background:#1b2568;border-radius:6px;overflow:hidden;margin:16px 0 4px}#br i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c22b2f,#ff8a4a);transition:width .3s}
#jv{font-size:58px;line-height:1.1;margin:8px 0 0;color:#ffd9b8}#jn .ac{display:flex;gap:8px;justify-content:center;margin-top:16px;flex-wrap:wrap}#jn .ac button{min-height:46px;padding-inline:22px;font-size:15px}@media(max-height:520px){.ceu{height:110px}}@media(prefers-reduced-motion:reduce){#br i,#mini b{transition:none}.gira .d{animation:none}}</style>
<button id="mini"><b></b><span></span><em id="mi" hidden></em></button>
<div id="cx" role="region" aria-label="Cupons do Campbell" hidden><header><div class="d"></div>${SERRA}<div class="hl">${LOGO}<span class="tt">Cupons do Campbell</span><button id="x">Fechar</button></div></header><div class="c"><p id="msg" role="status"></p><button id="go" class="v">Testar cupons</button><p id="nv" hidden></p><p id="dg" hidden></p></div><div class="ab" role="tablist"><button id="t1" role="tab" aria-selected="true">Cupons</button><button id="t2" role="tab" aria-selected="false">Itens com cupom</button></div><ul></ul><div id="it" role="tabpanel" hidden></div><footer><button id="mu" class="l">Não mostrar nesta loja</button></footer></div>
<div id="fd" hidden><div id="jn" role="dialog" aria-modal="true" aria-labelledby="jt"><div class="ceu"><div class="d"></div>${SERRA}${LOGO}</div><div class="jc"><p id="jt"></p><p id="js" role="status"></p><div id="br"><i></i></div><p id="jv" hidden></p><div class="ac"><button id="ok" class="v" hidden>Continuar a compra</button><button id="pa" class="n">Parar</button></div></div></div></div>`;
document.documentElement.append(el);
const $=s=>R.querySelector(s),plural=n=>n===1?'cupom':'cupons';
const aba=n=>{$('.c').hidden=n===2;$('.ab').style.paddingTop=n===2?'14px':'';$('ul').hidden=n!==1;$('#it').hidden=n!==2;$('#t1').setAttribute('aria-selected',n===1);$('#t2').setAttribute('aria-selected',n===2)};
const mostrar=a=>{$('#cx').hidden=!a;$('#mini').hidden=a};
const dizer=t=>{$('#msg').textContent=t};
const janela=(t,s,p)=>{$('#fd').hidden=false;$('#jt').textContent=t;$('#jn').classList.toggle('gira',p!==undefined);$('#js').textContent=s;$('#br').hidden=p===undefined;if(p!==undefined)$('#br i').style.width=p+'%';$('#jv').hidden=true;$('#ok').hidden=p!==undefined;$('#pa').hidden=p===undefined};
function linhas(){$('#mini b').textContent=lista.length;$('#mini span').textContent=plural(lista.length);$('#mini').setAttribute('aria-label',lista.length+' '+plural(lista.length)+' para '+loja+'. Abrir');
 $('ul').replaceChildren(...lista.map(c=>{const li=document.createElement('li'),d=document.createElement('div'),b=document.createElement('b'),i=document.createElement('i'),k=document.createElement('button');
 b.textContent=c.desc;i.textContent=c.cod;d.append(b,c.tit||'',document.createElement('br'),i);k.className='v';k.textContent='Copiar';
 k.onclick=async()=>{try{await navigator.clipboard.writeText(c.cod);k.textContent='Copiado'}catch{k.textContent=c.cod}};if(/^https:\/\//.test(c.url||'')){const a=document.createElement('a');a.href=c.url;a.textContent='Ver produtos';d.append(' ',a)}li.append(d,k);return li}))}
linhas();dizer(lista.length+' '+plural(lista.length)+' para '+loja+'. No carrinho, eu testo os códigos e deixo o melhor.');
let rodando=false,parar=false;
try{chrome.runtime.sendMessage('versao').then(v=>{if(v){$('#nv').hidden=false;$('#nv').textContent='A versão '+v+' já está na pasta. Feche e abra o navegador para usar.'}}).catch(()=>{})}catch{}
$('#mini').onclick=()=>mostrar(true);$('#x').onclick=()=>mostrar(false);
$('#ok').onclick=()=>{$('#fd').hidden=true};$('#pa').onclick=()=>{parar=true;const o=ler();if(o.run)gravar({...o,run:{...o.run,volta:1}});$('#js').textContent='Parando…'};
$('#mu').onclick=async()=>{await chrome.storage.local.set({mudas:[...cfg.mudas,chave(loja)]});el.remove();parar=true};
$('#go').onclick=()=>testar();$('#t1').onclick=()=>aba(1);$('#t2').onclick=()=>{aba(2);desenha()};

// valor máximo que o cupom pode dar nesta compra: 0 se o mínimo não foi atingido, Infinity se a descrição não diz
const din=x=>+x.replace(/\.(?=\d{3})/g,'').replace(',','.').replace(/[.,]$/,'');
function maximo(c,base){const t=c.tit||'',min=t.match(/acima de R\$ ?(\d[\d.,]*)/i),lim=t.match(/at[ée] R\$ ?(\d[\d.,]*)/i),p=(c.desc||'').match(/(\d+) ?%/),v=(c.desc||'').match(/R\$ ?(\d[\d.,]*)/);
 if(min&&din(min[1])>base*1.2)return 0;  // folga: o total pode já ter desconto do Pix
 if(v)return din(v[1]);if(p)return Math.min(base*1.2*p[1]/100,lim?din(lim[1]):Infinity);return Infinity}
// fecha a tela do cupom e volta para onde o total aparece
async function voltar(e){
 if(total()!==null)return true;
 const f=campo(true);let d=null;for(let p=f?.parentElement;p&&p.tagName!=='BODY';p=p.parentElement)if(p.getAttribute('role')==='dialog'||getComputedStyle(p).position==='fixed'){d=p;break}
 const b=d&&botoes(d).find(x=>/^(fechar|voltar|cancelar|close|x|×)$/i.test(rotulo(x)));if(b){b.click();await pausa(1500);if(total()!==null)return true}
 if(location.href!==e.url&&history.length>1){history.back();for(let i=0;i<10;i++){await pausa(400);if(total()!==null)return true}}
 if(new URL(e.url).origin===location.origin){location.href=e.url;await pausa(15000)}
 return total()!==null}
const pronto=async ms=>{for(let i=0;i<ms/400;i++){if(total()!==null||campo())return true;await pausa(400)}return false};

function visto(){const c=x=>String(x||'').replace(/\s+/g,' ').replace(/\d{3,}/g,'#').slice(0,26),L=abrir(),q=[...document.querySelectorAll('iframe')].filter(aparece);
 return ['v'+chrome.runtime.getManifest().version,'tela '+location.pathname.slice(0,44),'total '+(total()??'não'),'link '+(L?L.tagName+' '+c((L.getAttribute('href')||'').split('?')[0]):'não'),'campo '+(campo()?'sim':'não'),
  'entradas '+(todos('input,textarea,[contenteditable=true]').filter(aparece).filter(e=>!/radio|checkbox|hidden/.test(e.type)).slice(0,5).map(e=>c([e.type,e.name||e.id,e.placeholder||e.getAttribute('aria-label')].join('/'))).join(', ')||'nenhuma'),
  'janela '+(todos('[role=dialog],[aria-modal=true],dialog[open]').filter(aparece).slice(0,2).map(d=>c(d.innerText)+' ['+botoes(d).slice(0,4).map(b=>c(rotulo(b))).join('; ')+']').join(', ')||'nenhuma'),
  'quadros '+(q.map(f=>{try{return f.contentDocument?'mesmo site':'outro site'}catch{return 'outro site'}}).join(', ')||'nenhum')].join(' | ')}
const ajuda=()=>{const o=$('#dg');o.hidden=false;o.textContent='Detalhes: '+visto()};

async function testar(auto){
 if(rodando)return;
 let e=ler().run;const salva=()=>{e.em=Date.now();gravar({...ler(),run:e,feito:Date.now()})},larga=()=>gravar({...ler(),run:null});
 if(e&&!(Date.now()-e.em<9e4)){larga();e=null;if(auto)return}
 const nova=!e;
 if(nova){
  amplo=!auto||chave(loja)==='aliexpress';rodando=true;
  const falhou=m=>{if(!auto)ajuda();rodando=false;larga();$('#fd').hidden=true;if(!auto){aba(1);mostrar(true);dizer(m)}};
  const t0=total(),base=()=>lista.filter(c=>!/brinde|amostra|mimo/i.test(c.desc)).filter(c=>!/\b(no|pelo) app\b|aplicativo/i.test(c.tit||'')||/\bsite\b/i.test(c.tit));  // cupom só do app não funciona aqui
  if(t0===null)return falhou((noCarrinho()&&depois())||'Não encontrei o campo de cupom e o total nesta página. Abra o carrinho ou copie um código abaixo.');
  // tira os que pedem um valor maior que o da compra e começa pelos que podem descontar mais
  const boa=base().map(c=>[c,maximo(c,t0)]).filter(x=>x[1]>0).sort((a,b)=>(b[1]===Infinity?-1:b[1])-(a[1]===Infinity?-1:a[1])).slice(0,40),fora=base().length-boa.length;
  if(!boa.length)return falhou('Nenhum cupom desta loja vale para uma compra de '+real(t0)+'. Todos pedem um valor maior.');
  if(!auto&&!campo()&&!tirar()){mostrar(false);janela('Procurando o melhor cupom','Abrindo o campo de cupom',0)}
  e={cods:boa.map(x=>x[0].cod),max:boa.map(x=>x[1]===Infinity?-1:x[1]),fora,ja:'',i:0,base:t0,res:{},pend:null,atual:null,amplo,url:location.href};
  salva(); // abrir o campo pode trocar de página
  if(!(tirar()||await achar()))return falhou((noCarrinho()&&depois())||'Não encontrei o campo de cupom e o total nesta página. Abra o carrinho ou copie um código abaixo.');
  // se já existe um cupom no carrinho, ele entra no teste e volta se for o melhor
  const ja=aplicado()?.cod??null;
  if(ja!==null&&!/^[\w-]{3,40}$/.test(ja))return falhou('Este carrinho já tem um cupom. Remova-o e toque em Testar cupons para eu comparar os outros.');
  if(ja){const k=e.cods.findIndex(c=>c.toUpperCase()===ja.toUpperCase());if(k>=0){e.cods.splice(k,1);e.max.splice(k,1)}e.cods.unshift(ja);e.max.unshift(-1);e.ja=ja;e.base=null}}
 amplo=!!e.amplo;rodando=true;parar=false;mostrar(false);$('#dg').hidden=true;
 const passo=c=>janela('Procurando o melhor cupom',`${e.i+1} de ${e.cods.length}: ${c}`,Math.round(e.i/e.cods.length*100));
 // t null: a loja não saiu da tela do cupom, então o código não valeu. preso: desconto que já estava lá e não saiu
 const anota=t=>{if(e.preso!=null&&(t===null||t>=e.preso-.009)){e.res[e.pend]=e.base}else{e.res[e.pend]=t??e.base;e.atual=t!==null&&t<e.base-.009?e.pend:null}e.pend=null};
 if(!nova){janela('Procurando o melhor cupom',e.pend?`${Math.min(e.i+1,e.cods.length)} de ${e.cods.length}: ${e.pend}`:'Abrindo o campo de cupom',Math.round(e.i/e.cods.length*100)); // a loja recarregou ou trocou de página
  if(!await pronto(noCarrinho()?9000:3000)){larga();rodando=false;$('#fd').hidden=true;return}}
 if(e.base===null){janela('Procurando o melhor cupom','Preparando o carrinho',0);salva();if(e.ja)await retirar();e.base=total();salva()}
 if(e.pend){for(let i=0;i<5&&!nova;i++){await pausa(400);const t=total();if(t!==null?t<e.base-.009&&i>0:ERRO.test(aviso()))break}anota(total());e.i++;salva()}
 const melhor=()=>Object.values(e.res).reduce((a,t)=>Math.max(a,e.base-t),0);
 while(e.i<e.cods.length&&!parar&&!e.fim&&!e.volta){
  // pula o que não pode descontar mais do que o melhor já achado
  const g=melhor();if(g>.009&&e.max[e.i]>=0&&e.max[e.i]<=g+.009){e.corte=1;e.i++;continue}
  const cod=e.cods[e.i];passo(cod);
  if(e.atual||tirar()){const a=e.atual;salva();await retirar();const t=total();e.preso=t!==null&&t<e.base-.009?t:null;e.atual=e.preso!=null?a:null}
  const antes=total(),av=aviso();
  if(!campo()){salva();if(!await achar()){if(antes!==null||!await voltar(e)||!await achar())break}}
  e.pend=cod;salva();
  if(!await aplicar(cod)){e.pend=null;break}
  anota(await esperar(total()===null?null:antes,av));await esgotou(cod,av,antes??0);e.i++;salva();
  // a loja pediu para parar: respeito e uso o melhor até aqui
  if(LIMITE.test(aviso())||docs().some(d=>[...d.querySelectorAll('[role=dialog],[role=alert]')].some(x=>LIMITE.test(x.innerText||'')))){e.limite=1;break}}
 if(total()===null&&!e.fim){e.volta=1;salva();janela('Procurando o melhor cupom','Voltando ao pagamento',100);await voltar(e)}
 const [m,v]=Object.entries(e.res).sort((a,b)=>a[1]-b[1])[0]||[];
 let fim,sub;
 if(m&&v<e.base-.009){
  // abrir o campo pode recarregar a página: conto as tentativas para nunca ficar indo e voltando
  if(e.atual!==m&&(e.fim||0)<3){janela('Aplicando o melhor cupom',m,100);e.fim=(e.fim||0)+1;e.i=e.cods.length;salva();if(e.atual&&total()!==null){await retirar();e.preso=null}const a=total();await achar();const av=aviso();e.pend=m;salva();if(await aplicar(m)){anota(await esperar(total()===null?null:a,av));salva()}else e.pend=null}
  if(total()===null){e.fim=3;salva();await voltar(e)}
  const t=total();
  if(t!==null&&t<e.base-.009){const era=e.ja&&m.toUpperCase()===e.ja.toUpperCase();fim=era?'Seu cupom já era o melhor':'Melhor cupom aplicado';sub=`${m}. O total foi de ${real(e.base)} para ${real(t)}. ${e.corte?'Os que faltavam não descontariam mais. ':''}Confira antes de pagar.`;janela(fim,sub);$('#jv').hidden=false;$('#jv').textContent='- '+real(e.base-t);
   if(!era){const {economias=[]}=await chrome.storage.local.get('economias');await chrome.storage.local.set({economias:[...economias.filter(x=>!(x.loja===loja&&Date.now()-x.em<36e5)),{loja,cod:m,v:Math.round((e.base-t)*100)/100,em:Date.now()}].slice(-200)})}}
  else{fim='Não ficou aplicado';sub=`O melhor foi ${m}. Cole o código no carrinho.`}}
 else if(e.limite){fim='A loja pediu uma pausa';sub='Ela limitou as tentativas de cupom. Espere alguns minutos e toque em Testar cupons de novo.'}
 else if(parar){fim='Teste interrompido';sub='Confira o carrinho antes de pagar.'}
 else if(Object.keys(e.res).length){fim='Nenhum cupom serviu desta vez';sub=`Testei ${Object.keys(e.res).length} ${plural(Object.keys(e.res).length)} e nenhum baixou o total desta compra.`+(e.fora>0?` Outros ${e.fora} pedem um valor maior ou só valem no app.`:'')}
 else{ajuda();fim='Não consegui testar aqui';sub='Copie um código na aba lateral e cole no carrinho.'}
 if($('#jt').textContent!==fim)janela(fim,sub);dizer(fim+'. '+sub);
 gravar({...ler(),run:null,feito:Date.now()});rodando=false;$('#go').textContent='Testar de novo'}

// Itens com cupom: lê as páginas de cupom da própria loja e mostra os produtos que participam
const HORA=36e5,itens=new Map(); // produto -> {nome, preco, url, foto, cupons:[]}
let vistos=[],tela=[],abertos={},desenhado='',buscando=false,abriu=false;
const abre=async()=>(await chrome.storage.local.get({itens:{}})).itens;
const guarda=async(u,l)=>{const t=await abre();t[u]={em:Date.now(),l:l.slice(0,120)};for(const k in t)if(Date.now()-t[k].em>7*24*HORA)delete t[k];try{await chrome.storage.local.set({itens:t})}catch{}};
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
 if(c){const b=no('button','v','Copiar');b.onclick=async()=>{try{await navigator.clipboard.writeText(c.cod);b.textContent='Copiado'}catch{b.textContent=c.cod}};h.append(b)}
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
async function procurar(){
 const l=[...new Set(comLista().map(c=>c.url))],t=await abre(),mostra=()=>{junta(t);selos();desenha();abrirSozinha()};
 // lista que só aparece montada na tela: aprendo quando a pessoa abre a página do cupom
 const aprende=async()=>{const u=l.find(u=>{const x=new URL(u);return x.pathname.replace(/\/$/,'')===location.pathname.replace(/\/$/,'')&&(!x.search||location.search.includes(x.search.slice(1)))});if(u&&!t[u]?.l.length&&tela.length>2){t[u]={em:Date.now(),l:tela.map(({cartao,texto,...p})=>p)};await guarda(u,t[u].l);mostra()}};
 const velhas=l.filter(u=>new URL(u).hostname===host&&!(t[u]&&Date.now()-t[u].em<(t[u].l.length?8:3)*HORA)).slice(0,30);
 buscando=!!velhas.length;mostra();
 for(const u of velhas){if(!el.isConnected)return;try{const r=await fetch(u,{priority:'low'});if(r.ok){const p=participantes(await r.text(),r.url||u);t[u]={em:Date.now(),l:p};await guarda(u,p);mostra()}else if(r.status===403||r.status===429)break}catch{}await pausa(700)}
 buscando=false;mostra();await aprende();
 let fila;new MutationObserver(()=>{clearTimeout(fila);fila=setTimeout(async()=>{if(rodando||!el.isConnected)return;selos();desenha();abrirSozinha();await aprende()},1500)}).observe(document.body,{childList:true,subtree:true})}
// abre a aba de itens ao entrar na loja, uma vez a cada 3 horas
async function abrirSozinha(){
 if(abriu||!cfg.abrir||noCarrinho()||innerWidth<900||rodando||!$('#cx').hidden||!desenha())return;abriu=true;
 const {entrou={}}=await chrome.storage.local.get('entrou');if(Date.now()-(entrou[chave(loja)]||0)<3*HORA)return;
 await chrome.storage.local.set({entrou:{...entrou,[chave(loja)]:Date.now()}});aba(2);mostrar(true)}
if(!noCarrinho())setTimeout(()=>procurar(),600);

if(ler().run)return testar(true);
let ultima='';
setInterval(()=>{ // lojas que trocam de página sem recarregar
 if(!cfg.auto||rodando||!el.isConnected||!noCarrinho()||location.href===ultima||Date.now()-(ler().feito||0)<6e5)return;
 if(total()!==null&&(campo()||abrir()||tirar()||(chave(loja)==='aliexpress'&&portas().length))){ultima=location.href;testar(true)}},1500);
})();
