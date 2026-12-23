# lê uma vez a página oficial de cupons de cada loja que aceita a visita
import json,time
from playwright.sync_api import sync_playwright
P=dict(cobasi='https://www.cobasi.com.br/institucional/cupom-de-desconto',terabyte='https://www.terabyteshop.com.br/cupons',kabum='https://www.kabum.com.br/hotsite/cupons/',renner='https://www.lojasrenner.com.br/cupom-de-desconto',cea='https://www.cea.com.br/cupons-de-desconto',madeira='https://www.madeiramadeira.com.br/landing/cupons',epoca='https://www.epocacosmeticos.com.br/quero-cupom',decathlon='https://www.decathlon.com.br/campanha/ofertas-decathlon-com-cupom',natura='https://www.natura.com.br/c/especial-primeira-compra',samsung='https://www.samsung.com/br/offer/')
R={}
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(locale='pt-BR',timezone_id='America/Sao_Paulo',viewport=dict(width=1366,height=900),user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36')
    c.route('**/*',lambda r:r.abort() if r.request.resource_type in('media','font') else r.continue_())
    for k,u in P.items():
        g=c.new_page()
        try:
            r=g.goto(u,timeout=30000,wait_until='domcontentloaded');g.wait_for_timeout(3500)
            for i in range(12):g.mouse.wheel(0,1100);g.wait_for_timeout(250)
            R[k]=dict(s=r.status,f=g.url,t=g.evaluate("document.body.innerText"),l=g.evaluate("[...document.querySelectorAll('a[href]')].map(a=>[a.innerText.trim().replace(/\\s+/g,' ').slice(0,80),a.href]).filter(x=>/cupom|hotsite|promocao|lst|codigo|campanha/i.test(x[1]))"),alt=g.evaluate("[...document.querySelectorAll('img[alt]')].map(i=>[i.alt,i.closest('a')?.href||'']).filter(x=>/cupom|%|off/i.test(x[0]))"))
        except Exception as e:R[k]=dict(e=str(e)[:200])
        g.close();time.sleep(1)
    b.close()
json.dump(R,open('saida/oficial.json','w'),ensure_ascii=False)
