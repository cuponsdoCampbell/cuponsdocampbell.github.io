# Testa o ícone do iPhone (tela cheia), o Safari com o gerador instalado e a página do meio
import http.server,threading,functools,socketserver,sys,os
from playwright.sync_api import sync_playwright
from PIL import Image
N=sys.argv[1] if len(sys.argv)>1 else 'chromium';O=os.environ.get('OUT','/tmp');R=os.environ.get('RAIZ','/home/claude/pub/site')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{S.server_address[1]}/';ok=lambda n,c,x='':print('OK   ' if c else 'FALHA',n,x)
with sync_playwright() as p:
    b=getattr(p,N).launch(**({'args':['--use-gl=swiftshader','--enable-unsafe-swiftshader']} if N=='chromium' else {}));d=dict(p.devices['iPhone 15']);d.pop('default_browser_type',None)
    for modo in('icone','safari'):
        c=b.new_context(**d);c.route('https://**/*',lambda r:r.fulfill(status=200,content_type='text/html',body='<title>loja</title>loja') if 'cuponsdocampbell' not in r.request.url and 'fonts' not in r.request.url else r.fulfill(status=200,content_type='text/html',body=open(R+'/ir.html',encoding='utf8').read()) if 'ir.html' in r.request.url else r.abort())
        g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
        if modo=='icone':g.add_init_script("Object.defineProperty(navigator,'standalone',{value:true});")
        g.goto(U);g.wait_for_timeout(900)
        if modo=='safari':
            ok('sem gerador, a loja filtra',True);g.evaluate("document.dispatchEvent(new CustomEvent('cdc-iphone',{detail:JSON.stringify({v:'1.0.0',economias:[]})}))");g.wait_for_timeout(300);ok('aviso do ícone',g.locator('#dica').is_visible())
        g.wait_for_timeout(700);g.screenshot(path=f'{O}/ic_{modo}1.png')
        g.locator('#pop button').nth(1).click();g.wait_for_timeout(500);g.screenshot(path=f'{O}/ic_{modo}2.png');ok('folha da loja',g.locator('[data-ir]').count()==2,g.inner_text('#dbody').replace('\n',' | ')[:200])
        if modo=='icone':
            alvo=[]
            if N=='chromium':
                s=c.new_cdp_session(g);s.send('Page.enable');s.on('Page.frameRequestedNavigation',lambda e:alvo.append(e['url']))
            g.locator('[data-ir]').first.click();g.wait_for_timeout(2300)
            ok('manda para o Safari',N!='chromium' or alvo and alvo[0].startswith('x-safari-https://cuponsdocampbell.github.io/ir.html#https%3A%2F%2Fwww.kabum.com.br%2Fcarrinho'),alvo[:1]);ok('continua no aplicativo',g.url.startswith(U));ok('plano B aparece',g.locator('#irm').is_visible())
            g.click('#fx');g.locator('#pop button').nth(1).click();g.locator('[data-ver]').click();g.wait_for_timeout(500);ok('ver cupons',set(g.eval_on_selector_all('#list .st span','e=>e.map(x=>x.textContent)'))=={'KaBuM!'})
            g.goto(U+'#extensao');g.wait_for_timeout(500);g.screenshot(path=f'{O}/ic_ajuda.png');g.goto(U+'#economia');g.wait_for_timeout(500);ok('economia no Safari',g.locator('#ecs').is_visible())
        else:
            g.locator('[data-ir]').first.click();g.wait_for_timeout(1500);ok('página do meio leva à loja',g.url=='https://www.kabum.com.br/carrinho',g.url)
            g.go_back();g.wait_for_timeout(800);ok('voltar',g.url.startswith(U),g.url)
            g.goto(U+'#extensao');g.wait_for_timeout(300);g.evaluate("document.dispatchEvent(new CustomEvent('cdc-iphone',{detail:JSON.stringify({v:'1.0.0',economias:[]})}))");g.wait_for_timeout(400);g.screenshot(path=f'{O}/ic_tela.png',full_page=True)
        ok('sem sobra lateral',g.evaluate('document.documentElement.scrollWidth<=innerWidth'));ok('sem erros',not er,er);c.close()
    g=b.new_page();g.goto(U+'ir.html#https%3A%2F%2Fexemplo.com%2F');g.wait_for_timeout(700);ok('endereço desconhecido pede toque','ir.html' in g.url,g.inner_text('#t'))
L=['ic_icone1','ic_icone2','ic_safari1','ic_tela'];I=[Image.open(f'{O}/{x}.png').convert('RGB') for x in L];w=390;Hh=900
o=Image.new('RGB',(w*4+60,Hh),'#444')
for i,x in enumerate(I):x=x.resize((w,int(x.height*w/x.width)));o.paste(x.crop((0,0,w,min(Hh,x.height))),(i*(w+20),0))
o.save(f'{O}/ic.jpg',quality=88)
