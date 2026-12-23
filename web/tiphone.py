# Testa a versão do iPhone nas lojas simuladas. Uso: tiphone.py webkit|chromium modos...
import re,sys,os
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tmotor.py'),encoding='utf8').read()
N=sys.argv.pop(1)
i=s.index("    b=await p.chromium.launch()");j=s.index("    try:\n        await g.wait_for_selector('#ok'")
U=os.environ.get('SCRIPT','/home/claude/cuponsdocampbell.github.io/iphone/cupons.user.js')
novo='''    b=await p.%s.launch();d=dict(p.devices['iPhone 15']);d.pop('default_browser_type',None);c=await b.new_context(**d)
    await c.route('**/*',rota)
    GMS={}
    async def gm(o):
        o=json.loads(o)
        if o['op']=='get':return json.dumps(GMS.get(o['k']))
        if o['op']=='set':GMS[o['k']]=o['v']
        if o['op']=='xhr':return json.dumps({'status':200,'responseText':open(CUPONS,encoding='utf8').read()})
        return 'null'
    await c.expose_function('__gm',gm)
    await c.add_init_script("window.GM={getValue:async(k,d)=>JSON.parse(await __gm(JSON.stringify({op:'get',k})))??d,setValue:async(k,v)=>{await __gm(JSON.stringify({op:'set',k,v}))},setClipboard:async()=>true,xmlHttpRequest:async o=>JSON.parse(await __gm(JSON.stringify({op:'xhr',u:o.url})))};")
    await c.add_init_script(open(%r,encoding='utf8').read())
    g=await c.new_page();g.on('pageerror',lambda e:print('ERR',e));T=time.time();await g.goto('https://www.mercadolivre.com.br/checkout/carrinho')
'''%(N,U)
s=s[:i]+novo+s[j:]
k=s.index("        await g.wait_for_timeout(500);print(MSG[-1]");l=s.index("    except Exception as x:")
s=s[:k]+'''        await g.wait_for_timeout(500);print('economias',GMS.get('cdc-economias'),'lista',len(GMS.get('cdc-cupons') or []));await g.screenshot(path=f'{OUT}/ip_{modo}.png')
        await g.click('#ok');await g.wait_for_timeout(600);await g.screenshot(path=f'{OUT}/ip_mini.png');await g.click('#mini');await g.wait_for_timeout(500);await g.screenshot(path=f'{OUT}/ip_painel.png')
'''+s[l:]
s=s.replace('/tmp/falha.png',"'+OUT+'/ip_falha.png").replace("import asyncio","OUT=__import__('os').environ.get('OUT','/tmp');CUPONS=__import__('os').environ.get('CUPONS','/home/claude/cuponsdocampbell.github.io/cupons.js')\nimport asyncio",1)
exec(compile(s,'t','exec'))
