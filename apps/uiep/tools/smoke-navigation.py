import os,pathlib,tempfile,threading,functools,http.server
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[3];OUT=pathlib.Path(os.environ['EVIDENCE']);OUT.mkdir()
with tempfile.TemporaryDirectory() as d:
 pathlib.Path(d,'MSB').symlink_to(ROOT,target_is_directory=True)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=d));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
 try:
  with sync_playwright() as pw:
   browser=pw.chromium.launch(headless=True,args=['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']);ctx=browser.new_context(viewport={'width':1440,'height':1000},service_workers='block');page=ctx.new_page();errors=[];blocked=[]
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else (blocked.append(r.request.url),r.abort()));page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+'/MSB/apps/uiep/');expect(page.locator('#inicio')).to_be_visible();page.locator('#advanced-toggle').click();nav=page.locator('[data-route]');routes=[n.get_attribute('data-route') for n in nav.all()]
   for route in routes:
    page.locator('[data-route="'+route+'"]').click();expect(page.locator('[data-route="'+route+'"]')).to_have_attribute('aria-current','page')
    assert page.locator('main>section:visible').count()==1
    assert page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth')
   page.locator('[data-route="/engineering"]').click();expect(page.locator('#catalog article')).to_have_count(20);page.get_by_role('link',name='Crear infrastructure-stack',exact=True).click();expect(page.locator('#type')).to_have_value('infrastructure-stack');page.screenshot(path=str(OUT/'generator-desktop.png'))
   page.set_viewport_size({'width':390,'height':844});page.evaluate("location.hash='/engineering'");expect(page.locator('#arquitectura')).to_be_visible();expect(page.locator('#sidebar')).to_be_hidden();page.screenshot(path=str(OUT/'catalog-mobile.png'));page.locator('#nav-open').click();expect(page.locator('#sidebar')).to_have_class('sidebar open');page.wait_for_timeout(240);page.screenshot(path=str(OUT/'drawer-mobile.png'));page.keyboard.press('Escape');expect(page.locator('#sidebar')).to_be_hidden()
   page.evaluate("location.hash='/'");expect(page.locator('#inicio')).to_be_visible();page.screenshot(path=str(OUT/'home-mobile.png'));assert not errors and not blocked,(errors,blocked)
   print('PASS',len(routes),'navigation routes + mobile drawer / direct generator links (no external requests/errors)');ctx.close();browser.close()
 finally:server.shutdown();server.server_close()
