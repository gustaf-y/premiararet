# Mobilen har sovit och uppkopplingen är död utan att någon märkt det: en ny ska öppnas av sig själv
from playwright.sync_api import sync_playwright
import os
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
SPARA='const W=WebSocket;window.__ws=[];window.WebSocket=class extends W{constructor(...a){super(...a);__ws.push(this)}addEventListener(t,f,o){super.addEventListener(t,e=>{if(!this.dod)f.call(this,e)},o)}send(x){if(!this.dod)super.send(x)}}'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");c.add_init_script(SPARA);g=c.new_page();g.set_default_timeout(12000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');A=ny();B=ny()
    for g,n in((A,'Ada'),(B,'Bo')):g.goto(U+'#'+kod);g.fill('#mnamn',n);g.press('#mnamn','Enter');g.wait_for_selector('#mstart')
    tv.evaluate("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0");A.click('#mstart');tv.wait_for_function("__prov.H.fas==='gissa'");A.wait_for_selector('#svep')
    A.evaluate("__ws.forEach(w=>w.dod=1)")
    E('__prov.H.till=0');tv.wait_for_function("__prov.H.fas==='facit'");tv.wait_for_timeout(1500);assert A.query_selector('#svep'),'uppkopplingen ska vara död'
    E('__prov.H.vanta=true');A.wait_for_selector('#mnasta',timeout=20000);assert A.evaluate('__ws.length')>=2;tv.wait_for_timeout(300)
    r=E('__prov.H.r');A.click('#mnasta');tv.wait_for_function(f"__prov.H.r==={r+1}");assert E('__prov.H.sp.length')==2,'samma spelare, ingen dubblett'
    # tv:n tystnar: mobilen säger till, och hittar tillbaka när den är igång igen
    tv.reload();A.wait_for_selector('text=Tv:n svarar inte',timeout=25000);tv.click('#tvigen');A.wait_for_selector('text=Tv:n svarar inte',state='detached',timeout=20000)
    # tv:n har en nyare version: mobilen hämtar sidan på nytt en gång och är kvar i spelet
    falsk="k=>__prov.anslut(k).then(c=>c.skicka('tv',{ver:'00000000',fas:'lobby',sp:[]}).then(()=>new Promise(r=>setTimeout(()=>{c.end(true);r()},400))))"
    tv.evaluate(falsk,kod);B.wait_for_function("location.search.includes('v=00000000')&&window.__prov&&__prov.M&&__prov.M.d&&__prov.M.d.sp.length===2");B.evaluate('window.__kvar=1');tv.evaluate(falsk,kod);tv.wait_for_timeout(900);assert B.evaluate('window.__kvar')==1 and E('__prov.H.sp.length')==2
    assert not err,err;print('VILAN OK, sidfel:',err);b.close()
