"""Isolated UI verification. Provider replies injected: not a real inference."""
import functools,http.server,threading,pathlib,json,tempfile,os
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
models={'data':[{'id':'vendor/check:free','architecture':{'input_modalities':['text'],'output_modalities':['text']},'pricing':{'prompt':'0','completion':'0','request':'0'}}]}
calls=[];errors=[]
def intercept(route):
 url=route.request.url
 if url.startswith(origin+'/'):return route.continue_()
 if url=='https://openrouter.ai/api/v1/models':
  calls.append('models');return route.fulfill(json=models,headers={'Access-Control-Allow-Origin':'*'})
 if url=='https://openrouter.ai/api/v1/chat/completions':
  if route.request.method=='OPTIONS':return route.fulfill(status=204,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'authorization,content-type'})
  calls.append('chat');b=route.request.post_data_json;assert b['provider']['max_price']=={'prompt':0,'completion':0,'request':0};assert b['model']=='vendor/check:free'
  return route.fulfill(json={'model':'vendor/check:free','usage':{'cost':0},'choices':[{'message':{'content':json.dumps({'action':'agent','explanation':'Prueba de interfaz, no inferencia.'})}}]},headers={'Access-Control-Allow-Origin':'*'})
 if url.startswith(('blob:','data:')):return route.continue_()
 raise AssertionError('Unexpected URL '+url)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),headless=True,args=['--no-sandbox','--disable-background-networking'])
  ctx=b.new_context(viewport={'width':390,'height':844},accept_downloads=True,service_workers='block');ctx.route('**/*',intercept)
  p=ctx.new_page();p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(origin+'/index.html#/dives');p.get_by_role('link',name='Abrir Dive BYOK').click();expect(p.get_by_role('heading',name='Dive BYOK')).to_be_visible()
  assert p.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth+1')
  p.locator('#models').click();expect(p.locator('#model')).to_be_enabled()
  p.locator('#key').fill('fake-test-only');p.locator('#question').fill('crear agente')
  p.locator('#ask').click();expect(p.locator('#ask-status')).to_contain_text('Confirma');assert 'chat' not in calls
  p.locator('#send-consent').check();p.locator('#question').fill('crear otro agente');expect(p.locator('#send-consent')).not_to_be_checked()
  p.locator('#source').fill('Manual VPN');p.locator('#document').fill('Diagnóstico VPN, revisar DNS y contraseña.');p.locator('#add').click();p.locator('#query').fill('diagnostico DNS');p.locator('#retrieve').click();expect(p.locator('#hits')).to_contain_text('[D1-1] Manual VPN')
  p.locator('#eval-candidate').fill('DNS VPN');p.locator('#eval-expected').fill('DNS VPN papel');p.locator('#evaluate').click();expect(p.locator('#evaluation')).to_contain_text('2/3')
  with p.expect_download() as ev:p.locator('#save').click()
  with tempfile.TemporaryDirectory() as d:
   out=pathlib.Path(d)/'corpus.json';ev.value.save_as(out);data=json.loads(out.read_text());assert data['schema']=='uiep-local-corpus-v1' and data['documents'][0]['name']=='Manual VPN';assert 'fake-test-only' not in out.read_text();p.locator('#clear').click();p.locator('#restore').set_input_files(out);expect(p.locator('#corpus-count')).to_contain_text('1 documentos')
  p.locator('#send-consent').check();p.locator('#ask').click();expect(p.locator('#answer')).to_contain_text('Prueba de interfaz');assert calls.count('chat')==1
  assert p.url.endswith('dive-byok.html');expect(p.locator('#apply')).to_be_enabled();p.locator('#apply').click();expect(p.locator('#laboratorio')).to_be_visible();assert p.url.endswith('#/engineering/generar?type=agent')
  p.go_back();expect(p.locator('#key')).to_have_value('');assert p.evaluate('localStorage.length===0 && sessionStorage.length===0')
  assert not errors,errors
  ctx.close();b.close()
 print('Chromium mobile viewport: RAG, evaluación, exportación/importación, consentimiento y navegación aprobada correctos. Proveedor simulado SOLO en test; cero llamadas reales de IA.')
finally:server.shutdown();server.server_close()
