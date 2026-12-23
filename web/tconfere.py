# iPhone de ponta a ponta com o endereço verdadeiro do site e o gerador verdadeiro: sem instalar, instalado e pelo ícone
import sys,os,re,mimetypes
from playwright.sync_api import sync_playwright
from PIL import Image
N=sys.argv[1] if len(sys.argv)>1 else 'chromium';O=os.environ.get('OUT','/tmp');R=os.environ.get('RAIZ','/home/claude/pub/site');J=os.environ.get('SCRIPT','/home/claude/cuponsdocampbell.github.io/iphone/cupons.user.js')
S='https://cuponsdocampbell.github.io/';ok=lambda n,c,x='':print('OK   ' if c else 'FALHA',n,x)
US=open(J,encoding='utf8').read();RX=re.search(r'@include\s+(/.*/)\n',US)[1]
def rota(r):
    u=r.request.url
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
        if tem:g.add_init_script("if(%s.test(location.href))setTimeout(()=>{const G={getValue:async()=>[{loja:'KaBuM!',cod:'X',v:12,em:5}],setValue:async()=>{},setClipboard:async()=>true,xmlHttpRequest:async()=>({})};Function('{GM}',%s)({GM:G})},%d)"%(RX,__import__('json').dumps(US),demora))
        return g
    v=lambda g,s:g.locator(s).is_visible()
    g=nova(False);g.goto(S);g.wait_for_timeout(2200);ok('sem instalar: faixa',v(g,'#dica') and 'Falta instalar' in g.inner_text('#dica'));g.screenshot(path=O+'/cf1.png')
    g.click('#dica a');g.wait_for_timeout(400);ok('leva aos passos',v(g,'#cps') and not v(g,'#cok') and not v(g,'#cnx'));g.locator('#cps li').nth(2).scroll_into_view_if_needed();g.wait_for_timeout(200);g.evaluate("document.querySelectorAll('#cps li')[2].scrollIntoView()");g.evaluate('scrollBy(0,-70)');g.wait_for_timeout(300);g.screenshot(path=O+'/cf2.png')
    g.click('#cbt');g.wait_for_timeout(800);ok('conferindo',v(g,'#cno'));g.wait_for_timeout(2600);ok('explica o que falta',v(g,'#cnx') and not v(g,'#cno') and g.url.startswith(S) and 'confere' not in g.url,g.url);g.screenshot(path=O+'/cf3.png');ok('sem sobra',g.evaluate('document.documentElement.scrollWidth<=innerWidth'));ok('sem erros',not g.er,g.er)
    g.goto(S+'ir.html#https%3A%2F%2Fwww.kabum.com.br%2Fcarrinho');g.wait_for_timeout(3200);ok('loja sem gerador: avisa',v(g,'#p') and 'ir.html' in g.url);g.screenshot(path=O+'/cf4.png');g.click('#a');g.wait_for_timeout(900);ok('abrir mesmo assim',g.url=='https://www.kabum.com.br/carrinho',g.url)
    for dm in(0,900):
        g=nova(True,demora=dm);g.goto(S+'?confere=1#extensao');g.wait_for_timeout(3400);ok(f'instalado ({dm} ms): tudo pronto',v(g,'#cok') and not v(g,'#cps') and not v(g,'#cnx') and not v(g,'#cno') and 'Coloque o ícone' in g.inner_text('#dica'));g.goto(S+'#economia');g.wait_for_timeout(300);ok('soma a economia uma vez','12,00' in g.inner_text('#tot') or '12,00' in g.text_content('#tot'),g.text_content('#tot'))
        g.goto(S+'ir.html#https%3A%2F%2Fwww.kabum.com.br%2Fcarrinho');g.wait_for_timeout(2000);ok('loja abre direto',g.url=='https://www.kabum.com.br/carrinho',g.url);ok('sem erros',not [e for e in g.er if 'kabum' not in e],g.er[:2])
    g=nova(False,True);g.goto(S);g.wait_for_timeout(2500);ok('ícone: sem faixa',not v(g,'#dica'));g.goto(S+'#extensao');g.wait_for_timeout(300);ok('ícone: ajuda',v(g,'#cps'))
I=[Image.open(f'{O}/cf{i}.png').convert('RGB') for i in(1,2,3,4)];o=Image.new('RGB',(1620,660),'#444')
for i,x in enumerate(I):x=x.resize((390,int(x.height*390/x.width)));o.paste(x,(i*410,0))
o.save(O+'/cf.jpg',quality=88)
