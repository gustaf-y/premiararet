from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME'));err=[]
    def ny(w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");c.add_init_script("localStorage.getItem('premiaret-allt')??localStorage.setItem('premiaret-allt','true')");g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    def med(n):
        g=ny();g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');T.append(g);return g
    for n in 'ABC':med(n).wait_for_selector('#mstart')
    fas=lambda f:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=9000)
    E("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0");T[0].click('#mstart');fas('gissa')
    for g in T:g.click('#mlucka-0');g.click('#mklar')
    fas('facit');T[0].wait_for_selector('text=Titta på tv:n!');f=E('__prov.F[__prov.H.nu]');s=T[0].inner_text('#app');assert f['t'] not in s and str(f['y']) not in s and not T[0].query_selector('.mtopp,#mnasta'),'mobilen får inte avslöja facit före tv:n'
    y=str(E('__prov.F[__prov.H.nu].y'));tv.wait_for_timeout(3700);assert tv.inner_text('#tvar')==y
    T[2].evaluate("0");T[2].click('#mga');T[2].click('#mga');tv.wait_for_function('__prov.H.sp.length===2')
    for _ in range(6):assert tv.inner_text('#tvar')==y;tv.wait_for_timeout(80)
    med('D');tv.wait_for_function('__prov.H.sp.length===3');assert tv.inner_text('#tvar')==y and 'D' in tv.inner_text('.tvsp')
    # ensam kvar i trailerläget får gissa
    E("(()=>{const H=__prov.H;H.lage='alla';H.sp.length=2;H.sp[1].sen=0})()");T[1].context.close();E("__prov.H.sp[1].sen=0");T[0].click('#mnasta');fas('gissa');T[0].wait_for_selector('#mklar')
    assert not err,err
    print('ANDRA VARVETS FYND RÄTTADE, sidfel:',err);b.close()
