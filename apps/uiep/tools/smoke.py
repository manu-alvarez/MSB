import json, tempfile, pathlib, threading, functools, http.server, zipfile, hashlib, subprocess, argparse, os
from playwright.sync_api import sync_playwright,expect
parser=argparse.ArgumentParser(); parser.add_argument('--output',type=pathlib.Path,required=True); parser.add_argument('--node',default=os.environ.get('NODE_BIN','node')); args=parser.parse_args(); ROOT=pathlib.Path(__file__).resolve().parents[3]; OUT=args.output.resolve(); OUT.mkdir(parents=True,exist_ok=True); assert not any(OUT.iterdir()), 'Use a new empty evidence directory'
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
sha=lambda x: hashlib.sha256(x).hexdigest()
reports=[]; blocked=[]; errors=[]; js=[]; viewport=[]
def audit(p):
 with zipfile.ZipFile(p) as z:
  assert z.testzip() is None
  m=json.loads(z.read('manifest.json')); assert set(z.namelist())=={f['path'] for f in m['files']}|{'manifest.json'}
  for f in m['files']:assert sha(z.read(f['path']))==f['sha256']
  reports.append({'file':p.name,'sha256':sha(p.read_bytes()),'contents':z.namelist()});return m
with tempfile.TemporaryDirectory() as d:
 pathlib.Path(d,'MSB').symlink_to(ROOT,target_is_directory=True)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=d)); threading.Thread(target=server.serve_forever,daemon=True).start(); origin=f'http://127.0.0.1:{server.server_port}'
 try:
  with sync_playwright() as pw:
   browser=pw.chromium.launch(headless=True,args=['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
   ctx=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True,service_workers='block'); page=ctx.new_page()
   ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') or route.request.url.startswith(('data:','blob:')) else (blocked.append(route.request.url),route.abort()))
   page.on('pageerror',lambda e:js.append(str(e)));page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None);page.on('response',lambda r:errors.append(f'{r.status} {r.url}') if r.status>=400 else None)
   page.goto(origin+'/MSB/apps/uiep/',wait_until='networkidle');expect(page.locator('#types-count')).to_have_text('20');expect(page.locator('#generator-count')).to_have_text('17'); expect(page.locator('#catalog article')).to_have_count(20)
   page.screenshot(path=str(OUT/'desktop.png'),full_page=False);page.evaluate("location.hash='/engineering/generar'");expect(page.locator('#laboratorio')).to_be_visible(); expect(page.locator('#generate')).to_be_disabled();page.locator('#validate').click();expect(page.locator('#generate')).to_be_enabled();page.locator('#draft').fill('{');expect(page.locator('#generate')).to_be_disabled();page.locator('#validate').click();expect(page.locator('#validation')).to_have_class('result error');page.locator('#preset').click()
   page.locator('#validate').click();page.locator('#generate').click();expect(page.locator('#artifact-title')).to_have_text('SkillPack/pack-de-revision@1.0.0');page.locator('#add-ref').click()
   def download(button,name):
    with page.expect_download() as ev:page.locator(button).click()
    p=OUT/name;ev.value.save_as(str(p));assert ev.value.failure() is None;audit(p);return p
   skill=download('#download','skill-v1.zip');page.screenshot(path=str(OUT/'skill.png'),full_page=False)
   v=json.loads(page.locator('#draft').input_value());v['skills'][0]['instructions']+=' Edición nueva.';page.locator('#draft').fill(json.dumps(v));expect(page.locator('#download')).to_be_disabled();page.locator('#validate').click();page.locator('#generate').click();expect(page.locator('#validation')).to_contain_text('ya existe');v['version']='1.0.1';page.locator('#draft').fill(json.dumps(v));page.locator('#validate').click();page.locator('#generate').click();expect(page.locator('#artifact-title')).to_have_text('SkillPack/pack-de-revision@1.0.1');download('#download','skill-v2.zip')
   page.set_viewport_size({'width':390,'height':844});page.locator('#type').select_option('prompt-system');page.locator('#validate').click();page.locator('#generate').click();expect(page.locator('#artifact-title')).to_have_text('PromptSystem/prompts-de-revision@1.0.0');prompt=download('#download','prompts.zip');page.locator('#add-ref').click()
   page.evaluate("location.hash='/engineering/compositor'");expect(page.locator('#compositor')).to_be_visible()
   # Cycle is rejected. Then compose a valid DAG and inspect exact references and order.
   page.locator('#dep-0').select_option('PromptSystem/prompts-de-revision@1.0.0');page.locator('#dep-1').select_option('SkillPack/pack-de-revision@1.0.0');page.locator('#compose').click();expect(page.locator('#composition-status')).to_contain_text('Ciclo de dependencias');page.locator('#dep-0').select_option('');p=download('#compose','project.zip')
   with zipfile.ZipFile(p) as z:
    project=json.loads(z.read('project.json'));assert project['order']==['SkillPack/pack-de-revision@1.0.0','PromptSystem/prompts-de-revision@1.0.0'];assert not any('pack-de-revision@1.0.1' in x for x in z.namelist())
   for section,route in [('inicio','/'),('laboratorio','/engineering/generar'),('registro','/engineering/registry'),('arquitectura','/engineering')]:
    page.evaluate('(r)=>location.hash=r',route);expect(page.locator('#'+section)).to_be_visible();w=page.evaluate('({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth})');assert w['scroll']<=w['width']+1,(section,w);viewport.append({section:w});page.screenshot(path=str(OUT/f'mobile-{section}.png'),full_page=False)
   page.locator('#catalog-filter').fill('mcp-server');expect(page.locator('#catalog article')).to_have_count(1);page.reload();expect(page.locator('#registry-count')).to_have_text('0 versiones');assert not blocked and not errors and not js,(blocked,errors,js);ctx.close();browser.close()
  # Execute only a generated synthetic prompt fixture offline; no models, network or tool calls.
  with tempfile.TemporaryDirectory() as x:
   with zipfile.ZipFile(prompt) as z:z.extractall(x)
   script=next(pathlib.Path(x).rglob('prompt.mjs')); cp=subprocess.run([args.node,str(script),'test'],cwd=script.parent,capture_output=True,text=True,check=True);print('portable fixture:',cp.stdout.strip());fixture=json.loads(cp.stdout)
  report={'status':'pass','url':'/MSB/apps/uiep/','downloads':reports,'viewport':viewport,'externalRequests':blocked,'consoleErrors':errors,'pageErrors':js,'offlinePromptFixture':fixture};(OUT/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
 finally:server.shutdown();server.server_close()
