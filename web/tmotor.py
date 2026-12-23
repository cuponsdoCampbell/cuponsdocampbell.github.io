# Vários códigos ao mesmo tempo: lojas simuladas com carrinho no servidor e resposta de 450 ms
import asyncio,sys,json,tempfile,urllib.parse,time
from playwright.async_api import async_playwright
D={'MELIZN':20,'ICMELI':36.9}
def tela(at,modo,msg=''):
    t=369-D.get(at,0);ex=f'<div>Cupom {at} -R$ {D[at]:.2f}'.replace('.',',')+' <button id=rm>Remover cupom</button></div>' if at else ''
    return f'''<h1>Carrinho</h1><p>Tv Smart Box</p><div id=ap>{ex}</div><form id=f method=post action="/carrinho/cupom"><label>Cupom de desconto <input name=cupom id=c></label><button>Aplicar</button></form><p id=er>{msg}</p><div><span>Total</span> <b>R$ {t:.2f}</b></div>'''.replace('.',',') if modo!='x' else ''
JS={'json':"fetch('/api/cupom',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:c.value,tk:window.TK})}).then(r=>r.json()).then(vai)",
'xhr':"{const x=new XMLHttpRequest();x.open('POST','/api/cupom');x.setRequestHeader('content-type','application/x-www-form-urlencoded');x.onload=()=>vai(JSON.parse(x.responseText));x.send('code='+encodeURIComponent(c.value)+'&tk='+(window.TK||''))}"}
async def roda(p,modo):
    S={'at':'','n':0,'tk':1,'ped':[]}
    async def rota(r):
        u=urllib.parse.urlparse(r.request.url)
        if 'mercadolivre' not in u.netloc: return await r.abort()
        if u.path=='/api/cupom' or u.path=='/carrinho/cupom':
            b=r.request.post_data or '';cod=(json.loads(b)['code'] if b.startswith('{') else (urllib.parse.parse_qs(b).get('code') or urllib.parse.parse_qs(b).get('cupom') or [''])[0]).upper();S['n']+=1;S['ped'].append(cod);await asyncio.sleep(.45)
            tk=json.loads(b).get('tk') if b.startswith('{') else None
            if modo=='token':
                if tk!=S['tk']: return await r.fulfill(status=403,body='{"error":"sessao invalida"}',content_type='application/json')
                S['tk']+=1
            if cod=='': S['at']='';msg=''
            elif modo=='jatem' and S['at'] and cod in D and cod!=S['at']: msg='Já existe um cupom aplicado neste carrinho'
            elif cod in D: S['at']=cod;msg=''
            else: msg='Este cupom não é válido para esta compra' if S['n']%5 or modo!='varia' else 'Cupom expirado'
            if u.path=='/carrinho/cupom': return await r.fulfill(body='<meta charset=utf-8>'+tela(S['at'],modo,msg)+SC,content_type='text/html')
            return await r.fulfill(body=json.dumps({'ok':not msg,'message':msg,'cart':{'total':round(369-D.get(S['at'],0),2),'discount':D.get(S['at'],0),'coupon':S['at']},'token':S['tk'],'ts':time.time()},ensure_ascii=False),content_type='application/json')
        await asyncio.sleep(.2)
        await r.fulfill(body='<meta charset=utf-8>'+tela(S['at'],modo)+SC,content_type='text/html')
    j='xhr' if modo in('xhr','varia') else 'json'
    SC='' if modo=='form' else '<script>window.TK=1;const vai=o=>{if(o.token)TK=o.token;er.textContent=o.message;const t=o.cart.total.toFixed(2).replace(".",",");document.querySelector("b").textContent="R$ "+t;ap.innerHTML=o.cart.coupon?"<div>Cupom "+o.cart.coupon+" <button id=rm>Remover cupom</button></div>":"";if(!o.message)c.value="";liga()};const liga=()=>{const x=document.getElementById("rm");if(x)x.onclick=()=>{c.value="";'+JS[j]+'}};f.onsubmit=e=>{e.preventDefault();'+JS[j]+'};liga()</script>'
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':392,'height':760},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36')
    await c.route('**/*',rota)
    import subprocess
    D0={'cupons':json.loads(open(__import__('os').environ.get('LISTA','/tmp/lista.json')).read())}
    async def ponte(o):
        o=json.loads(o)
        if o['op']=='le': return json.dumps({'id':o['id'],'v':{k:D0[k] for k in o['ks'] if k in D0}})
        if o['op']=='grava': D0.update(o['o']);return json.dumps({'id':o['id'],'v':{}})
        MSG.append(o);return ''
    MSG=[]
    await c.expose_function('__ponte',ponte)
    A='/home/claude/app/app/src/main/assets/'
    CSP=('<meta http-equiv="Content-Security-Policy" content="style-src \'self\'">' if '-csp' in sys.argv else '')
    await c.add_init_script("window.CampbellPonte={postMessage(s){window.__ponte(s).then(r=>{if(r)CampbellPonte.onmessage?.({data:r})})}};\n"+open(A+'pagina.js').read())
    await c.add_init_script(open(A+'motor.js').read())
    g=await c.new_page();g.on('pageerror',lambda e:print('ERR',e));T=time.time();await g.goto('https://www.mercadolivre.com.br/checkout/carrinho')
    try:
        await g.wait_for_selector('#ok',state='visible',timeout=90000);print(modo.ljust(7),round(time.time()-T,1),'s |',await g.inner_text('#jt'),'|',await g.inner_text('#jv') if await g.is_visible('#jv') else '','| servidor',S['at'],S['n'],'pedidos |',await g.inner_text('#js') if await g.is_visible('#js') else '')
        if '-v' in sys.argv: print(S['ped'])
        await g.wait_for_timeout(500);print(MSG[-1],D0.get('economias'));await g.screenshot(path=f'/tmp/app_{modo}.png')
        await g.click('#ok');await g.evaluate("CampbellPonte.onmessage({data:JSON.stringify({acao:'painel'})})");await g.wait_for_timeout(400);await g.screenshot(path='/tmp/app_painel.png')
    except Exception as x: print(modo,'FALHOU',str(x)[:80],(await g.evaluate('sessionStorage["cupons-campbell"]||""'))[:500]);await g.screenshot(path='/tmp/falha.png')
    await c.close();await b.close()
async def main():
    async with async_playwright() as p:
        for m in [a for a in sys.argv[1:] if a[0]!='-'] or ['json','xhr','varia','jatem','token','form']: await roda(p,m)
asyncio.run(main())
