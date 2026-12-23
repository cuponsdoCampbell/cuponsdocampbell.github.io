import http.server,threading,functools,socketserver,sys,os
from playwright.sync_api import sync_playwright
R=os.environ.get('RAIZ','/home/claude/pub/site');N=sys.argv[1] if len(sys.argv)>1 else 'chromium';O=os.environ.get('OUT','/tmp')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def end_headers(self):self.send_header('Cache-Control','no-cache');super().end_headers()
Q.extensions_map={**Q.extensions_map,'.avif':'image/avif','.woff2':'font/woff2','.js':'text/javascript'}
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{S.server_address[1]}/';F=0
def ok(n,c,x=''):
    global F
    F+=not c;print('OK   ' if c else 'FALHA',n,str(x)[:170])
with sync_playwright() as p:
    b=getattr(p,N).launch()
    for m in(0,1):
        print('--- celular' if m else '--- computador')
        c=b.new_context(viewport={'width':390,'height':844} if m else {'width':1366,'height':768},has_touch=bool(m),**({'is_mobile':bool(m)} if N!='firefox' else {}),service_workers='block',**({'permissions':['clipboard-read','clipboard-write']} if N=='chromium' else {}));g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));ext=[];g.on('request',lambda r:ext.append(r.url) if not r.url.startswith(U) and not r.url.startswith('data') else 0)
        g.goto(U);g.wait_for_timeout(700);ct=lambda:g.inner_text('#count');n=lambda:g.locator('#list .c').count();lj=lambda:set(g.eval_on_selector_all('#list .st span','e=>e.map(x=>x.textContent)'));clip=lambda:g.evaluate('navigator.clipboard.readText()') if N=='chromium' else None
        y=g.evaluate("document.querySelector('#list .c').getBoundingClientRect().top");ok('primeiro cupom na primeira tela',y<(770 if m else 900),round(y));ok('nada de fora do site',not ext,ext[:3]);t0=ct()
        ok('categorias todas à vista',g.locator('#cats button').count()>=8)
        g.fill('#q','netshoes');g.wait_for_timeout(250);y=g.evaluate("document.querySelector('#list .c').getBoundingClientRect().top");ok('busca',lj()=={'Netshoes'} and y<(480 if m else 480),f'{ct()} | resultado a {y:.0f}px');ok('busca oferece a loja',g.locator('#sug button').count()==1);g.screenshot(path=f'{O}/t{m}_busca.png')
        g.fill('#q','tenis nets');g.wait_for_timeout(200);print('     duas palavras:',ct());g.fill('#q','zzzz');g.wait_for_timeout(200);ok('busca vazia',g.locator('#list .empty').is_visible(),g.inner_text('#list').replace('\n',' '));g.locator('[data-clear]').click();g.wait_for_timeout(250);ok('limpa a busca',ct()==t0 and g.input_value('#q')=='')
        g.fill('#q','renner');g.wait_for_timeout(200);g.click('#qx');g.wait_for_timeout(200);ok('botão de limpar',ct()==t0 and g.locator('#pn').is_visible())
        g.locator('#pop .lj').nth(1).click();g.wait_for_timeout(500);ok('loja',lj()=={'KaBuM!'} and g.url.endswith('#loja/kabum'),ct()+' | '+g.inner_text('#sh').replace('\n',' ')[:90]);g.screenshot(path=f'{O}/t{m}_loja.png')
        g.go_back();g.wait_for_timeout(500);ok('voltar do navegador',ct()==t0,g.url[-12:]);g.goto(U+'#loja/renner');g.wait_for_timeout(400);ok('link direto da loja',lj()=={'Renner'});g.locator('#qx' if m else '[data-all]').click();g.wait_for_timeout(400);ok('todas as lojas',ct()==t0 and len(lj())>5)
        g.goto(U+'#loja/renner');g.wait_for_timeout(300);g.fill('#q','kabum');g.wait_for_timeout(300);ok('buscar de dentro da loja',lj()=={'KaBuM!'} and '#inicio' in g.url);g.fill('#q','');g.wait_for_timeout(200)
        for i in('so','pr'):g.locator(f'label:has(#{i})').click();g.wait_for_timeout(150);print('    ',i,ct());g.locator(f'label:has(#{i})').click()
        g.locator('#cats button').nth(2).click();g.wait_for_timeout(200);ok('categoria',ct()!=t0,ct());g.locator('#cats button').first.click()
        g.select_option('#ord','maior');g.wait_for_timeout(200);print('     maior desconto:',g.locator('#list h3').all_inner_texts()[:5]);g.select_option('#ord','vence');g.wait_for_timeout(200);print('     vence:',g.locator('#list .pe').all_inner_texts()[:2]);g.select_option('#ord','novo');g.wait_for_timeout(200)
        k=n();g.locator('[data-mais]').scroll_into_view_if_needed();g.wait_for_timeout(500);g.locator('[data-mais]').click();g.wait_for_timeout(400);ok('mostrar mais',n()>=k+12,f'{k}->{n()} {g.locator("[data-mais]").inner_text()}');g.evaluate('scrollTo(0,0)')
        a=g.locator('#list .c').first;cod=a.locator('.cz b').text_content();a.locator('.cz .b').click();g.wait_for_timeout(350);ok('copia em um toque',(clip()==cod if N=='chromium' else True) and g.locator('#avs').is_visible() and a.locator('.cz .b').inner_text()=='Copiado',g.inner_text('#avs').replace('\n',' ')+' '+(g.get_attribute('#avs a','href') or ''));g.screenshot(path=f'{O}/t{m}_copia.png');g.locator('[data-av]').click();ok('fecha o aviso',not g.locator('#avs').is_visible())
        a.locator('.f').click();g.wait_for_timeout(100);ok('favorito marcado',a.locator('.f').get_attribute('aria-pressed')=='true')
        a.locator('h3 button').click();g.wait_for_timeout(700);ok('abre as regras',g.locator('#dlg').is_visible() and g.text_content('#code')==cod);g.screenshot(path=f'{O}/t{m}_regras.png')
        g.locator('[data-env]').click();g.wait_for_timeout(200)
        if N=='chromium' and not m:ok('mensagem para o amigo','#cupom/' in clip(),clip())
        g.locator('#sim').click();g.wait_for_timeout(100);g.fill('#eco','30');g.locator('#useF .b').click();g.wait_for_timeout(200);g.locator('#fx').click();g.wait_for_timeout(150);ok('fecha as regras',not g.locator('#dlg').is_visible())
        g.locator('#pl .pr').nth(1).click();g.wait_for_timeout(500);ok('painel abre o cupom',g.locator('#dlg').is_visible());g.keyboard.press('Escape')
        g.goto(U+'#favoritos');g.wait_for_timeout(500);ok('favorito guardado',g.locator('#favs .c').count()==1);g.locator('#favs .f').click();g.wait_for_timeout(200);ok('tira o favorito',g.locator('#favs .empty').is_visible());g.screenshot(path=f'{O}/t{m}_fav.png')
        # conta do carrinho
        g.goto(U+'#loja/mercadolivre');g.wait_for_timeout(500);g.fill('#val','399');g.wait_for_timeout(700);RR=g.inner_text('#res').replace('\n',' ');ok('conta: melhor cupom',"60,00" in ''.join(g.locator('#res .k b').all_text_contents()) and '339,00' in RR,RR);ok('conta: grupos na lista',g.locator('#list .gh').first.inner_text().startswith('Valem para a compra toda'),g.locator('#list .cta').first.inner_text());g.screenshot(path=f'{O}/t{m}_conta.png')
        g.fill('#val','990');g.wait_for_timeout(600);ok('conta: próximo degrau','9,00' in g.inner_text('#res .dica') and '160,00' in g.inner_text('#res .dica'),g.inner_text('#res .dica'));k=g.locator('#res .b').inner_text();g.locator('#res .b').click();g.wait_for_timeout(250);ok('conta: copia o melhor',k.startswith('Copiar ') and g.locator('#res .b').inner_text()=='Copiado' and k[7:] in g.inner_text('#avs'),k);g.locator('[data-av]').click()
        g.fill('#val','1.299,90');g.wait_for_timeout(500);ok('conta: entende ponto e vírgula','1.139,90' in g.inner_text('#res'),g.inner_text('#res').replace('\n',' ')[-110:])
        g.goto(U+'#loja/olx');g.wait_for_timeout(400);g.fill('#val','100');g.wait_for_timeout(300);ok('conta: valor baixo','Nenhum cupom' in g.inner_text('#res') and '200,00' in g.inner_text('#res'),g.inner_text('#res'))
        g.goto(U+'#loja/oboticario');g.wait_for_timeout(500);ok('conta zera ao trocar de loja',g.input_value('#val')=='');g.fill('#val','200');g.wait_for_timeout(400);a1=g.inner_text('#res').replace('\n',' ');g.locator('.ck').click();g.wait_for_timeout(500);a2=g.inner_text('#res').replace('\n',' ');ok('conta: primeira compra','30,00' in ''.join(g.locator('#res .k b').all_text_contents()) and a1!=a2,a1[:120]+' || '+a2[:120])
        # busca que entende
        # link de produto
        gh=lambda:[x.split('\n')[0] for x in g.locator('#list .gh').all_inner_texts()]
        cola=lambda t:(g.evaluate("t=>{const q=document.getElementById('q');q.value=t;q.dispatchEvent(new Event('input',{bubbles:true}))}",t),g.wait_for_timeout(600))
        g.goto(U+'#inicio');g.wait_for_timeout(400);cola('Olha: https://www.kabum.com.br/produto/528781/headset-gamer-hyperx-cloud-stinger-2-preto?utm=1')
        ok('link do produto abre a loja','#produto/' in g.url and 'Headset gamer hyperx' in g.inner_text('#sh') and gh()[:1]==['Combinam com este produto'],gh());ok('sugere já o melhor','HYPERX10' in g.inner_text('#res'),g.inner_text('#res').replace('\n',' '))
        ok('volta ao produto certo',g.locator('#sh a.b.p').get_attribute('href')=='https://www.kabum.com.br/produto/528781/headset-gamer-hyperx-cloud-stinger-2-preto?utm=1')
        g.fill('#val','400');g.wait_for_timeout(700);ok('preço com cupom','R$\xa0360,00' in g.inner_text('#res') and 'HYPERX10' in g.inner_text('#res'),g.inner_text('#res').replace('\n',' '))
        g.reload();g.wait_for_timeout(900);ok('recarrega no mesmo produto','Headset gamer hyperx' in g.inner_text('#sh'))
        g.locator('[data-so]').click();g.wait_for_timeout(500);ok('todos os cupons da loja',g.url.endswith('#loja/kabum') and not gh() and 'Headset gamer hyperx' not in g.inner_text('#sh'))
        g.go_back();g.wait_for_timeout(600);ok('voltar traz o produto','Headset gamer hyperx' in g.inner_text('#sh'));g.goto(U+'#inicio');g.wait_for_timeout(500);ok('início limpo',not g.locator('#sh').is_visible() and ct()==t0,ct())
        cola('https://mercadolivre.com/sec/2abCdEf');ok('link curto pede o nome',g.locator('#pnI').is_visible());g.fill('#pnI','fritadeira air fryer');g.keyboard.press('Enter');g.wait_for_timeout(600);ok('nome digitado','Fritadeira air fryer' in g.inner_text('#sh') and gh()[:1]==['Combinam com este produto'],gh())
        g.goto(U+'#inicio');g.wait_for_timeout(400);cola('https://www.kabum.com.br.golpe.com/produto/1/teste-de-link');ok('link de outra loja',ct()=='Loja não encontrada' and '#produto' not in g.url and g.locator('#list a[href="#lojas"]').count()==1,ct())
        g.goto(U+'#inicio');g.wait_for_timeout(300);g.locator('#qx').click() if g.locator('#qx').is_visible() else 0;g.wait_for_timeout(300)
        if N=='chromium':
            g.evaluate("navigator.clipboard.writeText('https://www.netshoes.com.br/p/tenis-converse-chuck-taylor-all-star-preto-2FW-1234-006')");g.locator('#cola').click();g.wait_for_timeout(700);ok('botão Colar link','CONVERSE20' in g.inner_text('#res'),g.inner_text('#sh').replace('\n',' ')[:120]);g.goto(U+'#inicio');g.wait_for_timeout(400)
            g.evaluate("navigator.clipboard.writeText('')");g.locator('#cola').click();g.wait_for_timeout(300);ok('nada copiado avisa','Nada copiado' in g.inner_text('#avs'),g.inner_text('#avs').replace('\n',' '));g.locator('[data-av]').click()
        # quanto vai gastar, na página inicial
        g.fill('#vg','500');g.wait_for_timeout(400);ec=[float(x.split('R$')[1].split('paga')[0].strip().replace('.','').replace(',','.')) for x in g.locator('#list .cta:not(.fa)').all_text_contents()];pr1=g.locator('#list .cta').first.inner_text();ok('ordem pelo desconto',gh()[:1]==['Valem para a compra toda'] and len(ec)>3 and ec[0]>=ec[1]>=ec[2],(ec[:4],pr1))
        g.goto(U+'#loja/mercado-livre');g.wait_for_timeout(600);ok('valor segue para a loja',g.input_value('#val')=='500',g.input_value('#val'));g.goto(U+'#inicio');g.wait_for_timeout(500);ok('valor sai com a loja',g.input_value('#vg')=='' and not gh(),repr(g.input_value('#vg')))
        g.goto(U+'#inicio');g.wait_for_timeout(400);g.fill('#q','kabun');g.wait_for_timeout(250);ok('busca com erro mostra a loja',lj()=={'KaBuM!'} and 'KaBuM!' in ct(),ct());g.locator('#sug [data-s]').click();g.wait_for_timeout(400);ok('leva à loja certa','#loja/kabum' in g.url)
        g.goto(U+'#inicio');g.wait_for_timeout(300);T=[]
        for w in('televisao','smartphone','headphone','sofá','perfumes'):g.fill('#q',w);g.wait_for_timeout(120);T.append((w,ct().split(' ')[0]))
        ok('sinônimos',all(x[1]!='0' for x in T),T);g.fill('#q','');g.wait_for_timeout(150)
        # novos e copiados
        g.evaluate("()=>{const v=JSON.parse(localStorage['cc-vistos']);v.ids=v.ids.slice(3);v.em-=2e7;localStorage['cc-vistos']=JSON.stringify(v)}");g.reload();g.wait_for_timeout(600);ok('novos',g.locator('#novos').is_visible() and '3 novos' in g.inner_text('#novos'),g.inner_text('#novos'));g.click('#novos');g.wait_for_timeout(200);ok('filtra os novos',n()==3 and g.locator('#list .nv').count()==3);g.screenshot(path=f'{O}/t{m}_novos.png');g.click('#novos');g.wait_for_timeout(150);g.reload();g.wait_for_timeout(500);ok('novos continuam na mesma visita','3 novos' in g.inner_text('#novos'))
        g.goto(U+'#favoritos');g.wait_for_timeout(400);ok('copiados por você',g.locator('#cops .c').count()>=2,g.locator('#cops .c').count());g.screenshot(path=f'{O}/t{m}_cops.png')
        g.goto(U+'#economia');g.wait_for_timeout(1200);ok('economia','30,00' in g.text_content('#tot') and '30,00' in ''.join(g.locator('#totp .k b').all_text_contents()),g.inner_text('#uses').replace('\n',' '));g.screenshot(path=f'{O}/t{m}_eco.png')
        g.goto(U+'#lojas');g.wait_for_timeout(400);ok('lojas',g.locator('#stores .lj').count()>20 and g.locator('#sem .lj').count()>3,g.locator('#stores .lj').count());g.screenshot(path=f'{O}/t{m}_lojas.png');g.locator('#stores .lj').nth(2).click();g.wait_for_timeout(500);ok('loja pela lista','#loja/' in g.url and n()>0,ct())
        g.goto(U+'#extensao');g.wait_for_timeout(1500);ok('extensão',g.locator('.jx .k').count()>0 or m);g.screenshot(path=f'{O}/t{m}_ext.png')
        g.goto(U);g.wait_for_timeout(300);cid=g.locator('#list h3 button').nth(3).get_attribute('data-o');g.goto(U+'#cupom/'+cid);g.wait_for_timeout(600);ok('link direto do cupom',g.locator('#dlg').is_visible());g.keyboard.press('Escape');g.goto('about:blank');g.goto(U+'#%E0%A4%A');g.wait_for_timeout(400);ok('endereço estragado não quebra',n()>0)
        g.evaluate('scrollTo(0,1400)');g.wait_for_timeout(300);ok('filtros e busca acompanham',g.locator('#lupa').is_visible() and 0<=g.evaluate("document.querySelector('.fx').getBoundingClientRect().top")<80);g.screenshot(path=f'{O}/t{m}_rola.png');g.click('#lupa');g.wait_for_timeout(200);ok('lupa leva à busca',g.evaluate("scrollY===0&&document.activeElement.id==='q'"))
        ok('sem sobra lateral',g.evaluate('document.documentElement.scrollWidth<=screen.width||document.documentElement.scrollWidth<=innerWidth&&innerWidth<=screen.width'),g.evaluate('[document.documentElement.scrollWidth,innerWidth,screen.width]'));g.wait_for_timeout(3500);ok('peças sobrando nas letras',g.evaluate("document.querySelectorAll('#pl .k i').length")<120,g.evaluate("document.querySelectorAll('*').length"));ok('sem erros',not er,er);c.close()
    c=b.new_context(reduced_motion='reduce');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(U);g.wait_for_timeout(500);T=lambda:''.join(g.locator('#pl .k b').all_text_contents());t=T();g.wait_for_timeout(3200);ok('movimento reduzido',t==T() and t.strip() and not er,er);c.close()
    c=b.new_context(java_script_enabled=False);g=c.new_page();g.goto(U);ok('sem JavaScript','JavaScript' in g.inner_text('#list'));c.close()
    if N=='chromium':
        print('--- cópia no aparelho');c=b.new_context();g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(U);g.wait_for_function("navigator.serviceWorker.controller!==null",timeout=8000);g.wait_for_timeout(500);ok('guardou',g.evaluate("caches.keys().then(async k=>(await(await caches.open(k[0])).keys()).length)")>=10,g.evaluate("caches.keys().then(async k=>(await(await caches.open(k[0])).keys()).map(r=>r.url.split('/').pop()).join(' '))"))
        c.set_offline(True);g.reload();g.wait_for_timeout(600);ok('abre sem internet',g.locator('#list .c').count()>0 and g.evaluate("[...document.querySelectorAll('.ceu img')].every(i=>i.naturalWidth>0)") and g.evaluate("document.fonts.check('20px Anton')"));c.set_offline(False)
        import shutil,re
        f=R+'/cupons.js';o=open(f,encoding='utf8').read();i=R+'/index.html';oi=open(i,encoding='utf8').read()
        try:
            open(f,'w',encoding='utf8').write(o.replace('window.CUPONS=[\n','window.CUPONS=[\n{"id":"zz1","loja":"KaBuM!","desc":"99% OFF","tit":"cupom novo de teste","cod":"NOVO99","st":"carrinho","cat":"Games"},\n',1));g.reload();g.wait_for_timeout(1500);ok('cupom novo entra sozinho','NOVO99' in g.inner_text('#list'))
            open(i,'w',encoding='utf8').write(oi.replace('Cace o cupom antes','Ache o cupom antes'));g.reload();g.wait_for_timeout(1800);ok('versão nova do site entra sozinha',g.inner_text('h1').startswith('Ache'),g.inner_text('h1'))
        finally:open(f,'w',encoding='utf8').write(o);open(i,'w',encoding='utf8').write(oi)
        for x in('ir.html','iphone/cupons.user.js'):ok('não guarda '+x,g.evaluate("u=>caches.match(u).then(x=>!x)",'/'+x))
        ok('sem erros',not er,er);c.close()
print('falhas:',F)
