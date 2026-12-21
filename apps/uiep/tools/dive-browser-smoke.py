import json, hashlib, pathlib, threading, functools, zipfile, re, sys
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
root=pathlib.Path(__file__).resolve().parents[3];output=pathlib.Path(sys.argv[1]);output.mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
http=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)));threading.Thread(target=http.serve_forever,daemon=True).start();origin=f'http://127.0.0.1:{http.server_port}';report={'external':[],'errors':[],'cases':[]}
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=["--disable-background-networking","--no-proxy-server","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"])
  for width,type in [(390,'skill-pack'),(1440,'prompt-system')]:
   page=browser.new_page(viewport={'width':width,'height':920},accept_downloads=True);page.on('pageerror',lambda e:report['errors'].append(str(e)))
   page.on('request',lambda r:report['external'].append(r.url) if not r.url.startswith(origin) else None)
   page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) or r.request.url.startswith(('blob:','data:')) else r.abort());page.goto(origin+'/apps/uiep/');page.get_by_role('link',name='Ejecutar paso a paso',exact=False).click();expect(page.locator('#dive-lab')).to_be_visible();page.locator('#dive-type').select_option(type);assert page.locator('#dive-step').is_disabled();assert page.locator('#dive-download').is_disabled();page.locator('#dive-plan').click();assert page.locator('#dive-confirm').is_disabled();page.locator('#dive-consent').check();page.locator('#dive-confirm').click();
   for i in range(4):
    page.locator('#dive-step').click();expect(page.locator('#dive-steps li').filter(has_text='HECHO')).to_have_count(i+1)
   expect(page.locator('#dive-status')).to_contain_text('completado');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');digest=page.locator('#dive-digest').inner_text().split('SHA-256 ')[1];
   with page.expect_download() as downloaded:page.locator('#dive-download').click()
   dest=output/f'{type}-{width}.zip';downloaded.value.save_as(dest);assert hashlib.sha256(dest.read_bytes()).hexdigest()==digest
   with zipfile.ZipFile(dest) as z:
    assert z.testzip() is None;manifest=json.loads(z.read('manifest.json'));assert manifest['validation']=='static' and not manifest['codeExecuted'] and not manifest['modelExecuted'];assert all(hashlib.sha256(z.read(f['path'])).hexdigest()==f['sha256'] for f in manifest['files']);assert len(manifest['files'])>=3
   page.screenshot(path=str(output/f'{type}-{width}.png'),full_page=True);report['cases'].append({'type':type,'width':width,'zipSha256':digest,'manifestFiles':[f['path'] for f in manifest['files']]})
   page.locator('#dive-reset').click();page.locator('#dive-plan').click();page.locator('#dive-consent').check();page.locator('#dive-confirm').click();page.locator('#dive-step').click();expect(page.locator('#dive-steps li').filter(has_text='HECHO')).to_have_count(1);page.locator('#dive-stop').click();expect(page.locator('#dive-status')).to_contain_text('cancelado');assert page.locator('#dive-download').is_disabled();page.locator('#dive-reset').click();page.locator('#dive-draft').fill('{}');page.locator('#dive-plan').click();page.locator('#dive-consent').check();page.locator('#dive-confirm').click();page.locator('#dive-step').click();page.locator('#dive-step').click();expect(page.locator('#dive-status')).to_contain_text('error');assert page.locator('#dive-download').is_disabled();report['cases'][-1].update(cancel=True,invalid=True);page.close()
  browser.close();assert not report['errors'] and not report['external']
finally:
 http.shutdown();(output/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
