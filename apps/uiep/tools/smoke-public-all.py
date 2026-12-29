import os,json,pathlib,threading,functools,http.server,tempfile,hashlib,zipfile,subprocess
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[3]
OUT=pathlib.Path(os.environ['EVIDENCE']);OUT.mkdir()
node=os.environ['NODE_BIN']
errors=[];blocked=[];files=[]
with tempfile.TemporaryDirectory() as d:
 pathlib.Path(d,'MSB').symlink_to(ROOT,target_is_directory=True)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=d));threading.Thread(target=server.serve_forever,daemon=True).start();origin=f'http://127.0.0.1:{server.server_port}'
 try:
  with sync_playwright() as pw:
   browser=pw.chromium.launch(headless=True,args=['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
   ctx=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True,service_workers='block');page=ctx.new_page()
   ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') or route.request.url.startswith(('data:','blob:')) else (blocked.append(route.request.url),route.abort()))
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
   page.goto(origin+'/MSB/apps/uiep/',wait_until='networkidle')
   expect(page.locator('#inicio')).to_be_visible();page.screenshot(path=str(OUT/'home-desktop.png'));page.evaluate("location.hash='/engineering/generar'");expect(page.locator('#laboratorio')).to_be_visible();expect(page.locator('#type option')).to_have_count(20);expect(page.locator('#catalog article')).to_have_count(20)
   def add(t,change=None,target='api-contract',suffix=''):
    page.locator('#type').select_option(t)
    if t=='source-project':page.locator('#target').select_option(target)
    page.locator('#preset').click()
    data=json.loads(page.locator('#draft').input_value())
    if change:
      change(data);page.locator('#advanced-editor').evaluate('(el) => { el.open = true; }');page.locator('#draft').fill(json.dumps(data))
    page.locator('#validate').click();expect(page.locator('#generate')).to_be_enabled()
    page.locator('#generate').click();expect(page.locator('#download')).to_be_enabled()
    with page.expect_download() as ev:page.locator('#download').click()
    dest=OUT/(t+suffix+'.zip');ev.value.save_as(dest)
    with zipfile.ZipFile(dest) as z:
     assert z.testzip() is None
     m=json.loads(z.read('manifest.json'));assert set(z.namelist())=={f['path'] for f in m['files']}|{'manifest.json'}
     for f in m['files']:assert hashlib.sha256(z.read(f['path'])).hexdigest()==f['sha256']
     doc=json.loads(z.read(next(n for n in z.namelist() if n.startswith('artifacts/'))))
     files.append({'type':t,'kind':doc['kind'],'count':len(z.namelist()),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
    return doc
   a=add('agent');b=add('agent',lambda p:p.update(id='second-agent',name='Segundo agente'),suffix='-2')
   add('workflow',lambda p:p.update(steps=[{'agent':a['metadata']['id']},{'agent':b['metadata']['id']}]))
   add('multi-agent-system');add('knowledge-base');add('rag-system');add('tool-collection');add('mcp-server');ev=add('evaluation');page.locator('#fixture-input').fill(json.dumps({c['id']:c['expected'] for c in ev['spec']['cases']}));page.locator('#fixture-run').click();assert json.loads(page.locator('#fixture-result').inner_text())['agentExecuted'] is False;add('harness');add('framework')
   page.screenshot(path=str(OUT/'desktop.png'))
   page.set_viewport_size({'width':390,'height':844})
   add('skill-pack');add('prompt-system');add('api-platform');page.locator('#fixture-run').click();assert json.loads(page.locator('#fixture-result').inner_text())['status']==200;add('application');add('agentic-app');add('saas');add('source-project');add('source-project',lambda p:p.update(id='extension-project'),target='browser-extension',suffix='-extension')
   add('enterprise-architecture');add('infrastructure-stack');add('deployment-architecture');
   page.evaluate("location.hash='/engineering/wasm-lab'");expect(page.locator('#wasm-lab')).to_be_visible();page.locator('#wasm-generate').click();page.locator('#wasm-inspect').click();expect(page.locator('#wasm-confirm')).to_be_enabled();page.locator('#wasm-confirm').check();page.locator('#wasm-run').click();expect(page.locator('#wasm-status')).to_contain_text('completada');assert json.loads(page.locator('#wasm-output').inner_text())['value']==42
   for section,route in [('inicio','/'),('laboratorio','/engineering/generar'),('registro','/engineering/registry'),('wasm-lab','/engineering/wasm-lab'),('arquitectura','/engineering'),('compositor','/engineering/compositor'),('local-view','/agents'),('quality-view','/engineering/calidad'),('export-view','/engineering/export')]:
    page.evaluate('(r)=>location.hash=r',route);expect(page.locator('#'+section)).to_be_visible();w=page.evaluate('({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})');assert w['scroll']<=w['width']+1,(section,w)
   page.screenshot(path=str(OUT/'mobile.png'));page.locator('#nav-open').click();expect(page.locator('#sidebar')).to_have_class('sidebar open');page.locator('#sidebar a[data-route="/engineering/ejecuciones"]').click();expect(page.locator('#local-title')).to_have_text('Laboratorio');expect(page.locator('#sidebar')).to_have_class('sidebar')
   assert not errors and not blocked,(errors,blocked)
   ctx.close();browser.close()
 finally:server.shutdown();server.server_close()
# Verify actual source contract project tests offline, no third-party deps.
for name in ['source-project','source-project-extension']:
 with tempfile.TemporaryDirectory() as d:
  with zipfile.ZipFile(OUT/(name+'.zip')) as z:z.extractall(d)
  p=pathlib.Path(d,'source');proc=subprocess.run([node,'--test'],cwd=p,check=True,capture_output=True,text=True);(OUT/(name+'-test.txt')).write_text(proc.stdout)
(OUT/'report.json').write_text(json.dumps({'status':'pass','downloads':files,'errors':errors,'externalRequests':blocked},indent=2));print('PASS',len(files),'ZIPs, all 20 families and extension alternative')
