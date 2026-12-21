"""Integration QA of the public browser AI page using a pre-downloaded pinned model.
No inference network, no provider account, no secrets. Pass weights via WEIGHTS."""
import os,pathlib,tempfile,threading,functools,http.server,hashlib,time,json
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[3];OUT=pathlib.Path(os.environ['EVIDENCE']);OUT.mkdir()
weights=pathlib.Path(os.environ['WEIGHTS']);assert weights.stat().st_size==137147981
assert hashlib.file_digest(weights.open('rb'),'sha256').hexdigest()=='ecc1a19eece6494e2963cf74f78ace35916e8d0b803168ddd41db00979f18e39'
with tempfile.TemporaryDirectory() as d:
 pathlib.Path(d,'MSB').symlink_to(ROOT,target_is_directory=True)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=d));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
 try:
  with sync_playwright() as pw:
   browser=pw.chromium.launch(headless=True,args=['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']);ctx=browser.new_context(viewport={'width':1440,'height':1000},service_workers='block');page=ctx.new_page();errors=[];blocked=[];requests=[]
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else (blocked.append(r.request.url),r.abort()));ctx.on('request',lambda r:requests.append(r.url));page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+'/MSB/apps/uiep/#/engineering/generar');expect(page.locator('#laboratorio')).to_be_visible();page.locator('#validate').click();expect(page.locator('#generate')).to_be_enabled();page.locator('#generate').click();expect(page.locator('#download')).to_be_enabled()
   page.evaluate("location.hash='/engineering/ejecuciones'");expect(page.locator('#local-title')).to_have_text('Laboratorio')
   with ctx.expect_page() as ev:page.get_by_role('link', name='Abrir IA local experimental · nueva pestaña').click()
   ai=ev.value;ai.on('pageerror',lambda e:errors.append(str(e)));ai.wait_for_load_state('networkidle');assert '/browser-ai/' in ai.url;expect(ai.locator('#download')).to_be_disabled();expect(ai.locator('#run')).to_be_disabled();assert not any('model_quantized.onnx' in x for x in requests)
   expect(page.locator('#registry-count')).to_have_text('1 versión');ai.screenshot(path=str(OUT/'desktop.png'))
   ai.set_viewport_size({'width':390,'height':844});assert ai.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth')
   ai.locator('#consent').check();ai.locator('#weights').set_input_files(weights);expect(ai.locator('#load')).to_be_enabled();t=time.monotonic();ai.locator('#load').click();expect(ai.locator('#status')).to_contain_text('Modelo local listo',timeout=180000);loadtime=time.monotonic()-t
   ai.locator('#text').fill('Write two short steps to check a text for errors.');n=len(requests);t=time.monotonic();ai.locator('#run').click();expect(ai.locator('#status')).to_contain_text('Borrador local',timeout=90000);gentime=time.monotonic()-t;output=ai.locator('#result').inner_text();assert output.strip();assert len(requests)==n,(requests[n:]);ai.screenshot(path=str(OUT/'mobile-inference.png'));ai.locator('#stop').click();expect(ai.locator('#status')).to_contain_text('liberado');expect(ai.locator('#run')).to_be_disabled();ai.close()
   page.evaluate("location.hash='/models'");expect(page.locator('#local-title')).to_have_text('Modelos');expect(page.get_by_role('link',name='Abrir IA local experimental · nueva pestaña')).to_be_visible();assert not blocked and not errors,(blocked,errors)
   result={'status':'pass','modelSize':weights.stat().st_size,'loadSeconds':loadtime,'generationSeconds':gentime,'output':output,'requestsDuringInference':0,'externalRequests':blocked,'pageErrors':errors,'mobileWidth':390,'registryPreserved':True};(OUT/'report.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2));ctx.close();browser.close()
 finally:server.shutdown();server.server_close()
