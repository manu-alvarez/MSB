import os,pathlib,tempfile,threading,functools,http.server
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[3];OUT=pathlib.Path(os.environ['EVIDENCE']);OUT.mkdir()
legacy=['/agents','/playground','/workflows','/knowledge','/tools','/integrations','/engineering/despliegues','/engineering/admin','/project','/observability','/sistema','/models','/memory']
with tempfile.TemporaryDirectory() as d:
 pathlib.Path(d,'MSB').symlink_to(ROOT,target_is_directory=True)
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=d));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
 try:
  with sync_playwright() as pw:
   browser=pw.chromium.launch(headless=True,args=['--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']);ctx=browser.new_context(viewport={'width':1440,'height':1000},service_workers='block');page=ctx.new_page();errors=[];blocked=[]
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else (blocked.append(r.request.url),r.abort()));page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+'/MSB/apps/uiep/');expect(page.locator('#inicio')).to_be_visible();nav=page.locator('#sidebar [data-route]');expect(nav).to_have_count(4);assert [n.inner_text().strip() for n in nav.all()]==['Inicio','Crear','Mis proyectos','Laboratorio'];expect(page.locator('.task-card')).to_have_count(4);assert 'Dives' not in page.locator('#sidebar').inner_text();page.screenshot(path=str(OUT/'home-desktop.png'))
   routes=[n.get_attribute('data-route') for n in nav.all()]
   for route in routes:
    page.locator('[data-route="'+route+'"]').click();expect(page.locator('[data-route="'+route+'"]')).to_have_attribute('aria-current','page')
    assert page.locator('main>section:visible').count()==1
    assert page.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth')
    if route!='/':
     tabs=page.locator('#context-nav a');assert tabs.count()<=3
     hrefs=[n.get_attribute('href') for n in tabs.all()]
     for h in hrefs:
      page.locator('#context-nav a[href="'+h+'"]').click();expect(page.locator('#context-nav a[href="'+h+'"]')).to_have_attribute('aria-current','page');assert page.locator('main>section:visible').count()==1
   for route in legacy:
    page.evaluate('(r)=>location.hash=r',route);expect(page.locator('#local-view')).to_be_visible();assert page.locator('main>section:visible').count()==1
   page.evaluate("location.hash='/'");expect(page.locator('#inicio')).to_be_visible();page.get_by_role('link',name='Ejecutar paso a paso',exact=False).click();expect(page.locator('#dive-lab')).to_be_visible();page.locator('[data-route="/engineering"]').click();expect(page.locator('#catalog article')).to_have_count(20);page.get_by_role('link',name='Crear infrastructure-stack',exact=True).click();expect(page.locator('#type')).to_have_value('infrastructure-stack');page.screenshot(path=str(OUT/'generator-desktop.png'))
   page.set_viewport_size({'width':390,'height':844});page.evaluate("location.hash='/engineering'");expect(page.locator('#arquitectura')).to_be_visible();expect(page.locator('#sidebar')).to_be_hidden();page.screenshot(path=str(OUT/'catalog-mobile.png'));page.locator('#nav-open').click();expect(page.locator('#sidebar')).to_have_class('sidebar open');page.wait_for_timeout(240);page.screenshot(path=str(OUT/'drawer-mobile.png'));expect(page.locator('#sidebar [data-route]')).to_have_count(4);page.keyboard.press('Escape');expect(page.locator('#sidebar')).to_be_hidden()
   page.locator('#nav-open').click();page.locator('#sidebar [data-route="/engineering/ejecuciones"]').click();expect(page.locator('#sidebar')).to_be_hidden();expect(page.locator('#local-title')).to_have_text('Laboratorio');expect(page.get_by_role('link',name='Abrir IA local experimental · nueva pestaña')).to_be_visible()
   page.evaluate("location.hash='/'");expect(page.locator('#inicio')).to_be_visible();page.screenshot(path=str(OUT/'home-mobile.png'));assert not errors and not blocked,(errors,blocked)
   print('PASS 4 primary navigation routes, contextual tabs, 13 legacy deep links + active Dive + mobile drawer/Escape/direct generator links (no external requests/errors)');ctx.close();browser.close()
 finally:server.shutdown();server.server_close()
