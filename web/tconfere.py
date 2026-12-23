# iPhone de ponta a ponta com o endereço verdadeiro do site e o gerador verdadeiro: sem instalar, instalado e pelo ícone
import sys,os,re,mimetypes
from playwright.sync_api import sync_playwright
from PIL import Image
N=sys.argv[1] if len(sys.argv)>1 else 'chromium';O=os.environ.get('OUT','/tmp');R=os.environ.get('RAIZ','/home/claude/pub/site');J=os.environ.get('SCRIPT','/home/claude/cuponsdocampbell.github.io/iphone/cupons.user.js')
S='https://cuponsdocampbell.github.io/';ok=lambda n,c,x='':print('OK   ' if c else 'FALHA',n,x)
US=open(J,encoding='utf8').read();RX=re.search(r'@include\s+(/.*/)\n',US)[1]
def rota(r):
    u=r.request.url
    if u.startswith('x-safari'):return r.abort()
    if u.startswith(S):
        p=R+'/'+(u[len(S):].split('?')[0].split('#')[0] or 'index.html')
        return r.fulfill(status=200,content_type=mimetypes.guess_type(p)[0] or 'text/html',body=open(p,'rb').read()) if os.path.exists(p) else r.fulfill(status=404,body='')
    if 'fonts' in u:return r.abort()
    return r.fulfill(status=200,content_type='text/html',body='<title>loja</title><h1>loja</h1>')
with sync_playwright() as p:
    b=getattr(p,N).launch();d=dict(p.devices['iPhone 15']);d.pop('default_browser_type',None)
    def nova(tem,icone=False,demora=0):
        c=b.new_context(**d);c.route('**/*',rota);g=c.new_page();g.er=[];g.on('pageerror',lambda e:g.er.append(str(e)))
        if icone:g.add_init_script("Object.defineProperty(navigator,'standalone',{value:true});")
        if tem:g.add_init_script("if(%s.test(location.href))setTimeout(()=>{const G={getValue:async k=>/economias/.test(k)?[{loja:'KaBuM!',cod:'X',v:12,em:5}]:undefined,setValue:async()=>{},setClipboard:async()=>true,xmlHttpRequest:async()=>({})};Function('{GM}',%s)({GM:G})},%d)"%(RX,__import__('json').dumps(US),demora))
        return g
    v=lambda g,s:g.locator(s).is_visible()
    g=nova(False);g.goto(S);g.wait_for_timeout(2200);ok('sem instalar: faixa',v(g,'#dica') and 'Falta instalar' in g.inner_text('#dica'));g.screenshot(path=O+'/cf1.png')
    g.click('#dica a');g.wait_for_timeout(400);ok('leva aos passos',v(g,'#cps') and not v(g,'#cok') and not v(g,'#cnx'));g.locator('#cps li').nth(2).scroll_into_view_if_needed();g.wait_for_timeout(200);g.evaluate("document.querySelectorAll('#cps li')[2].scrollIntoView()");g.evaluate('scrollBy(0,-70)');g.wait_for_timeout(300);g.screenshot(path=O+'/cf2.png')
    g.click('#cbt');g.wait_for_timeout(800);ok('conferindo',v(g,'#cno'));g.wait_for_timeout(2600);ok('explica o que falta',v(g,'#cnx') and not v(g,'#cno') and g.url.startswith(S) and 'confere' not in g.url,g.url);g.screenshot(path=O+'/cf3.png');ok('sem sobra',g.evaluate('document.documentElement.scrollWidth<=innerWidth'));ok('sem erros',not g.er,g.er)
    g.goto(S+'ir.html#https%3A%2F%2Fwww.kabum.com.br%2Fcarrinho');g.wait_for_timeout(4300);ok('loja sem gerador: avisa',v(g,'#p') and 'ir.html' in g.url);g.screenshot(path=O+'/cf4.png');g.click('#a');g.wait_for_timeout(2000);ok('abrir mesmo assim',g.url=='https://www.kabum.com.br/carrinho#megadash.kabum.com.br',g.url)
    for dm in(0,900):
        g=nova(True,demora=dm);g.goto(S+'?confere=1#extensao');g.wait_for_timeout(3400);ok(f'instalado ({dm} ms): tudo pronto',v(g,'#cok') and not v(g,'#cps') and not v(g,'#cnx') and not v(g,'#cno') and 'Coloque o ícone' in g.inner_text('#dica'));g.goto(S+'#economia');g.wait_for_timeout(300);ok('soma a economia uma vez','12,00' in g.inner_text('#tot') or '12,00' in g.text_content('#tot'),g.text_content('#tot'))
        g.goto(S+'ir.html#https%3A%2F%2Fwww.kabum.com.br%2Fcarrinho');g.wait_for_timeout(2000);ok('loja abre direto',g.url=='https://www.kabum.com.br/carrinho#megadash.kabum.com.br',g.url);ok('sem erros',not [e for e in g.er if 'kabum' not in e],g.er[:2])
    # ícone: abre direto no Safari, pergunta na volta e explica cada caso
    g=nova(False,True);alvo=[];g.goto(S);g.wait_for_timeout(1800);ok('ícone: sem faixa',not v(g,'#dica'))
    if N=='chromium':
        c=g.context.new_cdp_session(g);c.send('Page.enable');c.on('Page.frameRequestedNavigation',lambda e:alvo.append(e['url']))
    g.locator('#pop button').nth(1).click();g.wait_for_timeout(300);g.locator('[data-ir]').first.click();g.wait_for_timeout(1300);ok('ícone: loja direto no Safari',N!='chromium' or alvo[:1]==['x-safari-https://www.kabum.com.br/carrinho#megadash.kabum.com.br'],alvo[:1]);ok('ícone: pergunta na volta','etiqueta' in g.inner_text('#dbody'));g.screenshot(path=O+'/ic_volta.png')
    g.locator('[data-nv]').click();g.wait_for_timeout(200);ok('ícone: três casos',g.locator('[data-nv]').count()==3);g.screenshot(path=O+'/ic_casos.png')
    g.locator('[data-nv=perm]').click();g.wait_for_timeout(200);g.screenshot(path=O+'/ic_perm.png');ok('ícone: permissão',v(g,'#dbody .pm') and g.locator('[data-ir]').count()==1)
    alvo.clear();g.locator('[data-ir]').click();g.wait_for_timeout(1300);g.locator('[data-nv]').click();g.locator('[data-nv=app]').click();g.wait_for_timeout(200);g.screenshot(path=O+'/ic_app.png');alvo.clear();g.locator('[data-sf]').click();g.wait_for_timeout(500);ok('ícone: ensina a trocar para o Safari',N!='chromium' or alvo and alvo[0].startswith('x-safari-'+S+'ir.html?app=1#https'),alvo[:1])
    g.click('#fx');g.locator('#pop button').nth(1).click();g.locator('[data-ir]').first.click();g.wait_for_timeout(1300);g.locator('[data-vi]').click();g.wait_for_timeout(200);g.locator('#pop button').nth(1).click();g.locator('[data-ir]').first.click();g.wait_for_timeout(1300);ok('ícone: depois de dar certo, não pergunta mais','etiqueta' not in g.inner_text('#dbody') and 'Não funcionou' in g.inner_text('#dbody'));ok('ícone: sem erros',not g.er,g.er)
    g.goto(S+'#extensao');g.wait_for_timeout(300);ok('ícone: ajuda',v(g,'#cps'))
    g=nova(False);g.goto(S+'ir.html?app=1#https%3A%2F%2Fwww.lojasrenner.com.br%2Fsacola');g.wait_for_timeout(500);g.screenshot(path=O+'/ic_segure.png');g.click('#a');g.wait_for_timeout(1500);ok('segurar: um toque simples não leva ao aplicativo','ir.html' in g.url,g.inner_text('#t'))
    g=nova(True);g.goto(S+'?confere=1#extensao');g.wait_for_timeout(1500);ok('sem nenhuma loja no diário: mostra a permissão',v(g,'#cpm'));g.locator('#cpm').scroll_into_view_if_needed();g.screenshot(path=O+'/ic_cpm.png')
    g.goto(S);g.wait_for_timeout(700);g.locator('#pop button').nth(1).click();g.locator('[data-ir]').first.click();g.wait_for_timeout(400);ok('no Safari: espera antes de ir',v(g,'#indo') and g.url.startswith(S));g.wait_for_timeout(1500);ok('no Safari: chega à loja','kabum' in g.url,g.url)
L=['ic_volta','ic_casos','ic_perm','ic_app','ic_segure','ic_cpm'];o=Image.new('RGB',(6*300,500),'#444')
for i,x in enumerate(L):m=Image.open(f'{O}/{x}.png').convert('RGB');m=m.resize((290,int(m.height*290/m.width)));o.paste(m,(i*300,0))
o.save(O+'/direto.jpg',quality=90)
I=[Image.open(f'{O}/cf{i}.png').convert('RGB') for i in(1,2,3,4)];o=Image.new('RGB',(1620,660),'#444')
for i,x in enumerate(I):x=x.resize((390,int(x.height*390/x.width)));o.paste(x,(i*410,0))
o.save(O+'/cf.jpg',quality=88)
