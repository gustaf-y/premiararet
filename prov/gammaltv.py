# globalThis finns först i Chrome 71: mqtt-filen ska klara sig utan
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));g=b.new_page();fel=[];g.on('pageerror',lambda e:fel.append(str(e)));g.route('**/fonts.*/**',lambda r:r.abort())
    g.add_init_script("delete self.globalThis");g.goto('http://127.0.0.1:8898/?b=ws://127.0.0.1:8899');g.click('#tv');g.wait_for_selector('.kod',timeout=9000);assert not fel,fel
    print('GAMMAL TV OK');b.close()
