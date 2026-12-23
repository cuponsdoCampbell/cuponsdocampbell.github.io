# abre cada endereço uma vez e anota o que a loja respondeu
import json,re,sys,time,threading,collections,html as H
from playwright.sync_api import sync_playwright
L=json.load(open('web/links.json'));P=collections.defaultdict(list)
for u in L:P[re.sub(r'^https?://([^/]+).*',r'\1',u)].append(u)
R=[]
def vai(us):
    with sync_playwright() as p:
        b=p.chromium.launch();c=b.new_context(locale='pt-BR',timezone_id='America/Sao_Paulo',user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36');q=0
        c.route('**/*',lambda r:r.abort() if r.request.resource_type in('image','media','font','stylesheet') else r.continue_())
        for u in us:
            g=c.new_page();t='';s=0;f=''
            try:
                r=g.goto(u,timeout=25000,wait_until='domcontentloaded');s=r.status if r else 0;g.wait_for_timeout(1800);f=g.url;t=g.title();tx=g.evaluate("document.body?document.body.innerText.length:0")
            except Exception as e:t=str(e).split('\n')[0][:80];tx=0
            R.append(dict(u=u,s=s,f=f,t=t[:90],n=tx));g.close();q=q+1 if s in(403,429,503) else 0
            if q>=2:R.append(dict(u=u,s=-1,f='',t='loja recusa visita automática, parei',n=0));break
            time.sleep(1)
        b.close()
f=list(P.values());T=[]
def fila():
    while f:
        try:us=f.pop()
        except IndexError:return
        vai(us)
for i in range(4):
    t=threading.Thread(target=fila);t.start();T.append(t)
for t in T:t.join()
json.dump(R,open('saida/links.json','w'),ensure_ascii=False,indent=0)
