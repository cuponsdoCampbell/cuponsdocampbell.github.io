import subprocess,time,json,urllib.request,websocket
P='io.github.cuponsdocampbell.teste'
def adb(*a,**k):return subprocess.run(['adb',*a],capture_output=True,**k)
def foto(n):open(f'saida/{n}.png','wb').write(adb('exec-out','screencap','-p').stdout);print('foto',n,flush=True)
def abas():
    pid=adb('shell','pidof',P).stdout.decode().split()
    if not pid:return []
    adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+pid[0])
    try:return json.load(urllib.request.urlopen('http://127.0.0.1:9222/json',timeout=5))
    except Exception as e:print('abas',e);return []
def js(url,x):
    for a in abas():
        if url in a.get('url',''):
            w=websocket.create_connection(a['webSocketDebuggerUrl'],suppress_origin=True,timeout=15);w.send(json.dumps({'id':1,'method':'Runtime.evaluate','params':{'expression':x,'awaitPromise':True,'returnByValue':True}}))
            while True:
                r=json.loads(w.recv())
                if r.get('id')==1:w.close();return r['result'].get('result',{}).get('value',r['result'])
    return None
foto('1-inicio')
print('site',js('cuponsdocampbell','JSON.stringify({ponte:!!window.CampbellPonte,app:document.documentElement.className,n:document.getElementById("count").textContent,cena:document.getElementById("cena").className,letra:document.fonts.check("20px Anton")})'))
js('cuponsdocampbell',"location.hash='lojas'");time.sleep(2);foto('2-lojas')
# loja simulada: abrir a página inicial deve levar ao carrinho e testar sem nenhum toque
js('cuponsdocampbell',"CampbellPonte.postMessage(JSON.stringify({op:'abrir',url:'https://www.netshoes.com.br/'}))")
t=time.time();fim=None
for i in range(40):
    time.sleep(1)
    if i in(3,6):foto(f'3-andamento{i}')
    v=js('netshoes',"(()=>{const h=[...document.documentElement.children].find(e=>e.shadowRoot);return h?h.shadowRoot.getElementById('jt').textContent+' | '+h.shadowRoot.getElementById('jv').textContent+' | '+location.href:location.href})()")
    print(round(time.time()-t),v,flush=True)
    if v and 'aplicado' in v:break
time.sleep(1);foto('4-resultado')
js('netshoes',"[...document.documentElement.children].find(e=>e.shadowRoot).shadowRoot.getElementById('ok').click()")
W,H=[int(x) for x in adb('shell','wm','size').stdout.decode().split()[-1].split('x')]
dens=int(adb('shell','wm','density').stdout.decode().split()[-1])/160
adb('shell','input','tap',str(int(120*dens)),str(int(H-24*dens-34*dens)));time.sleep(2);foto('5-cupons')
adb('shell','input','keyevent','4');time.sleep(1);foto('6-fechou-painel')
for i in range(4):
    adb('shell','input','keyevent','4');time.sleep(1.2)
    if not [a for a in abas() if 'netshoes' in a.get('url','')]:break
time.sleep(2);js('cuponsdocampbell',"location.hash='economia'");time.sleep(2);foto('7-economia')
print('economia',js('cuponsdocampbell',"document.getElementById('tot').textContent+' '+document.getElementById('totn').textContent"))
# produto compartilhado de outro aplicativo, em uma loja de verdade
adb('shell','am','start','-n',P+'/io.github.cuponsdocampbell.Principal','-a','android.intent.action.SEND','-t','text/plain','--es','android.intent.extra.TEXT','Olha:https://www.quemdisseberenice.com.br/');time.sleep(32);foto('8-loja-real')
print('loja real',js('quemdisse',"JSON.stringify({t:document.title,motor:!!window.__cdm,ponte:!!window.CampbellPonte,h:!!document.querySelector('header'),u:location.href})"))
# botão principal fora do carrinho leva ao carrinho
adb('shell','input','tap',str(int(W*.7)),str(int(H-58*dens)));time.sleep(12);foto('8b-sacola');print('sacola',js('quemdisse','location.href'))
# sem internet
adb('shell','am','force-stop',P);adb('shell','svc','wifi','disable');adb('shell','svc','data','disable');time.sleep(3)
adb('shell','am','start','-W','-n',P+'/io.github.cuponsdocampbell.Principal');time.sleep(8);foto('9-sem-internet')
print('sem internet',js('cuponsdocampbell','document.getElementById("count")?.textContent'))
