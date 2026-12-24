import pathlib,threading,functools,http.server,os
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[3]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path=os.environ.get("CHROMIUM_PATH"),args=["--no-sandbox","--disable-background-networking"])
  for size in [(1440,1000),(390,844)]:
   context=browser.new_context(viewport={'width':size[0],'height':size[1]},service_workers='block');errors=[];blocked=[]
   context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else (blocked.append(r.request.url),r.abort()));page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+'/apps/uiep/');page.get_by_role('link',name='Catálogo de recursos IA').click();expect(page.locator('#resources-view')).to_be_visible();expect(page.locator('.resource-card')).to_have_count(42);expect(page.locator('#resource-count')).to_have_text('42 de 42 recursos')
   assert page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth')
   page.locator('#resource-search').fill('cuantizacion');expect(page.locator('.resource-card')).to_have_count(1);expect(page.locator('.resource-card h4')).to_have_text('llama.cpp')
   page.locator('#resource-reset').click();page.locator('#resource-category').select_option('workflows');page.locator('#resource-state').select_option('own');page.locator('#resource-search').fill('mcp');expect(page.locator('.resource-card')).to_have_count(2)
   page.locator('#resource-search').fill('qqqqq');expect(page.locator('.resource-empty')).to_be_visible();page.locator('#resource-reset').click();expect(page.locator('.resource-card')).to_have_count(42)
   assert page.locator('.resource-action[target="_blank"]').count()>20
   for link in page.locator('.resource-action[target="_blank"]').all(): assert link.get_attribute('rel')=='noopener noreferrer'
   page.locator('.resource-card').filter(has_text='SkillPack UIEP').get_by_role('link').click();expect(page.locator('#type')).to_have_value('skill-pack');page.get_by_role('link',name='Recursos IA').count()
   page.evaluate("location.hash='/recursos'");expect(page.locator('#resources-view')).to_be_visible();page.locator('.resource-card').filter(has_text='Dive BYOK').get_by_role('link').click();expect(page.locator('h1')).to_have_text('Dive BYOK');expect(page.locator('#speech-status')).to_contain_text('Safari/iPhone')
   assert not errors and not blocked,(errors,blocked)
   context.close();print(f'PASS catálogo {size[0]}x{size[1]}, filtros, navegación y BYOK, sin peticiones externas ni errores')
  browser.close()
finally: server.shutdown();server.server_close()
