import functools, http.server, pathlib, threading
from playwright.sync_api import sync_playwright, expect
ROOT=pathlib.Path(__file__).resolve().parents[3]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=ROOT))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
mock="""window.SpeechRecognition=class {
  constructor(){this.processLocally=false;window.rec=this;}
  static async available(){return window.localSpeech||'unavailable';}
  start(){window.starts=(window.starts||0)+1;this.onstart();}
  abort(){window.aborts=(window.aborts||0)+1;}
}"""
try:
 with sync_playwright() as pw:
  br=pw.chromium.launch(headless=True)
  for width in (390,1440):
   ctx=br.new_context(viewport={'width':width,'height':920},service_workers='block')
   ctx.add_init_script(mock);page=ctx.new_page();errors=[];external=[]
   page.on('pageerror',lambda e: errors.append(str(e)))
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else (external.append(r.request.url),r.abort()))
   page.goto(base+'/apps/uiep/');assert 'MSB Control' not in page.locator('header').inner_text()
   page.get_by_role('link',name='Explorar herramientas y flujos de IA').click()
   expect(page.locator('#resources-view')).to_be_visible();expect(page.locator('#resource-content .resource-list a')).to_have_count(13)
   assert page.evaluate('document.documentElement.scrollWidth===document.documentElement.clientWidth')
   page.evaluate("location.hash='#/dives'");expect(page.locator('#dive-lab')).to_be_visible()
   page.locator('#dive-voice-mic').click();expect(page.locator('#dive-voice-status')).to_contain_text('No hay reconocimiento local')
   assert page.evaluate('window.starts||0')==0
   page.locator('#dive-voice-consent').check();page.locator('#dive-voice-mic').click()
   expect(page.locator('#dive-voice-status')).to_contain_text('Escuchando')
   page.evaluate("rec.onresult({results:[[{transcript:'¡Abre el catálogo!'}]]})")
   expect(page.locator('#dive-voice-apply')).to_have_text('Abrir catálogo')
   assert page.evaluate("location.hash")== '#/dives'
   page.locator('#dive-voice-apply').click();expect(page.locator('#arquitectura')).to_be_visible()
   page.evaluate("location.hash='#/dives'");expect(page.locator('#dive-lab')).to_be_visible()
   expect(page.locator('#dive-voice-consent')).not_to_be_checked()
   page.evaluate("window.localSpeech='available'");page.locator('#dive-voice-mic').click()
   expect(page.locator('#dive-voice-status')).to_contain_text('Escuchando')
   assert page.evaluate('rec.processLocally')
   page.locator('#dive-voice-cancel').click();page.evaluate("rec.onresult({results:[[{transcript:'crea un agente'}]]})")
   expect(page.locator('#dive-voice-apply')).to_be_disabled()
   field=page.locator('#dive-voice-input');field.fill('ejecuta rm -rf');field.press('Enter')
   expect(page.locator('#dive-voice-apply')).to_be_disabled()
   field.fill('siguiente paso');field.press('Enter');page.locator('#dive-voice-apply').click()
   expect(page.locator('#dive-voice-status')).to_contain_text('no está disponible')
   field.fill('prepara plan');field.press('Enter');page.locator('#dive-voice-apply').click()
   expect(page.locator('#dive-consent')).to_be_enabled()
   assert not errors and not external,(errors,external)
   ctx.close()
  br.close()
 print('PASS: 390/1440, catálogo, voz simulada, consentimiento, cancelación, texto y guardas del plan')
finally: server.shutdown();server.server_close()
