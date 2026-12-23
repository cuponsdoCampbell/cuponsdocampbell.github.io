# confere o site que está no ar: cópia no aparelho, volta rápida e uso sem internet
from playwright.sync_api import sync_playwright
import sys
U='https://cuponsdocampbell.github.io/'
with sync_playwright() as p:
    for N in('chromium','webkit'):
        b=getattr(p,N).launch();d=dict(p.devices['iPhone 15' if N=='webkit' else 'Pixel 7']);d.pop('default_browser_type',None);c=b.new_context(**d);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));mal=[];g.on('response',lambda r:mal.append((r.status,r.url)) if r.status>399 else 0)
        M="({dcl:performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd|0,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime|0,sw:!!navigator.serviceWorker?.controller,cupons:document.getElementById('count').textContent,novo:!!document.getElementById('avs')})"
        g.goto(U);g.wait_for_timeout(5000);print(N,'1a',g.evaluate(M))
        for i in(2,3):g.reload();g.wait_for_timeout(1500);print(N,i,g.evaluate(M))
        if N=='chromium':
            c.set_offline(True);g.reload();g.wait_for_timeout(1000);print(N,'sem internet',g.evaluate(M));c.set_offline(False)
        for q in('dia','tarde','noite'):
            g.goto(U+'?ceu='+q);g.wait_for_timeout(1500);print(N,'ceu',q,g.evaluate("[...document.querySelectorAll('.ceu img')].map(i=>i.currentSrc.split('/').pop()+' '+i.naturalWidth).join(', ')"))
        g.goto(U+'#loja/kabum');g.wait_for_timeout(1500);g.fill('#val','1200');g.wait_for_timeout(900);print(N,'conta',g.inner_text('#res').replace('\n',' ')[:260]);g.goto(U+'#inicio');g.wait_for_timeout(500);g.fill('#q','netshoos');g.wait_for_timeout(600);print(N,'busca',g.inner_text('#count'),'|',g.inner_text('#list').replace('\n',' ')[:120])
        print(N,'erros',er,mal);b.close()
