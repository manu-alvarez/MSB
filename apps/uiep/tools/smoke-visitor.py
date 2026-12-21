import os,tempfile,pathlib,threading,functools,http.server,zipfile,hashlib,json
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[3];OUT=pathlib.Path(os.environ['EVIDENCE']);OUT.mkdir()
with tempfile.TemporaryDirectory() as d:
 pathlib.Path(d,'MSB').symlink_to(ROOT,target_is_directory=True)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=d));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
 try:
  with sync_playwright() as pw:
   browser=pw.chromium.launch(headless=True,args=['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']);results=[]
   for width in [390,1440]:
    ctx=browser.new_context(viewport={'width':width,'height':844 if width==390 else 1000},accept_downloads=True,service_workers='block');page=ctx.new_page();blocked=[];errors=[]
    ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') or r.request.url.startswith(('blob:','data:')) else (blocked.append(r.request.url),r.abort()));page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+'/MSB/apps/uiep/');expect(page.locator('#inicio')).to_be_visible();page.screenshot(path=str(OUT/f'home-{width}.png'));page.get_by_role('link',name='Crear un agente',exact=False).click();expect(page.locator('#type')).to_have_value('agent');assert json.loads(page.locator('#draft').input_value())['role'];page.get_by_role('button',name='Comprobar',exact=True).click();expect(page.locator('#generate')).to_be_enabled();expect(page.locator('#validation')).to_contain_text('Guardar versión');page.get_by_role('button',name='Guardar versión').click();expect(page.locator('#download')).to_be_enabled()
    with page.expect_download() as ev:page.locator('#download').click()
    dest=OUT/f'agent-{width}.zip';ev.value.save_as(dest)
    with zipfile.ZipFile(dest) as z:
     assert z.testzip() is None;m=json.loads(z.read('manifest.json'));assert all(hashlib.sha256(z.read(f['path'])).hexdigest()==f['sha256'] for f in m['files'])
    page.screenshot(path=str(OUT/f'agent-{width}.png'));page.locator('.brand').click();expect(page.locator('#inicio')).to_be_visible();page.get_by_role('link',name='Preparar un flujo',exact=False).click();expect(page.locator('#type')).to_have_value('workflow');p=json.loads(page.locator('#draft').input_value());assert p['steps'][0]['agent']=='public-agent'
    page.locator('#validate').click();expect(page.locator('#generate')).to_be_enabled();page.locator('#generate').click();expect(page.locator('#download')).to_be_enabled();assert page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth')
    assert not errors and not blocked,(errors,blocked);results.append({'width':width,'agentZip':hashlib.sha256(dest.read_bytes()).hexdigest(),'workflowFromRealAgent':True});ctx.close()
   browser.close();(OUT/'report.json').write_text(json.dumps(results,indent=2));print('PASS new visitor journeys:',results)
 finally:server.shutdown();server.server_close()
