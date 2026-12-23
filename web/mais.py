import http.server,threading,functools,os
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.environ['RAIZ']));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_address[1]}/'
with sync_playwright() as p:
    b=p.webkit.launch()
    for v in range(8):
        g=b.new_context(viewport=dict(width=1366,height=768),service_workers='block').new_page();g.goto(U);g.wait_for_timeout(700);r=[]
        for i in range(4):
            g.locator('[data-mais]').scroll_into_view_if_needed();g.wait_for_timeout(500);g.locator('[data-mais]').click();g.wait_for_timeout(400);r.append(g.locator('#list .c').count())
        print('mais',v,r)
