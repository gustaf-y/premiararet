from playwright.sync_api import sync_playwright
import random
random.seed(5);U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME'));err=[]
    def ny(w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script("localStorage.getItem('premiaret-allt')??localStorage.setItem('premiaret-allt','true')");c.route('**/fonts.*/**',lambda r:r.abort());g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    for n in ['Ada','Bo','Cim','Didi']:
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
    J=lambda g:g.evaluate('__prov.M.id');fas=lambda f,t=9000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t)
    T[0].click('#mlage-maskin');T[0].wait_for_selector('#mlage-maskin[aria-pressed=true]');T[0].click('#mmal-5');T[0].wait_for_selector('#mmal-5[aria-pressed=true]');T[0].click('#mstart');masker=[];rond=0
    while True:
        tv.wait_for_function("['ladda','slut'].includes(__prov.H.fas)")
        if E('__prov.H.fas')=='slut':break
        rond+=1;m=E('__prov.H.mask');mg=[g for g in T if J(g)==m][0];andra=[g for g in T if g is not mg];masker.append(T.index(mg))
        mg.wait_for_selector('.knapp');assert 'youtube.com/results' in mg.get_attribute('.knapp','href')
        for g in andra:
            g.wait_for_selector('#mhoppa');t=E('__prov.F[__prov.H.nu].t')
            assert t not in g.inner_text('#app') and t not in tv.inner_text('#app'),'titeln läcker'
        if rond==1:
            r0=E('__prov.H.nu');mg.click('#mny');tv.wait_for_function(f'__prov.H.nu!=={r0}');mg.wait_for_timeout(300);tv.screenshot(path='k1.png');mg.screenshot(path='k2.png');andra[0].screenshot(path='k3.png')
            tv.reload();tv.click('#tvigen');tv.wait_for_selector('.tvinfo2');andra[0].wait_for_timeout(400)
        if rond==2:
            andra[0].click('#mhoppa');tv.wait_for_function(f"__prov.H.mask!=='{m}'");continue
        s0=E(f"__prov.H.sp.find(p=>p.id==='{m}').stj");E(f"__prov.H.sp.find(p=>p.id==='{m}').sen=0")
        andra[0].click('#mkor');fas('gissa');y=E('__prov.F[__prov.H.nu].y')
        for g in andra: g.wait_for_selector('#mklar')
        if rond==1:
            assert '🔊' in tv.inner_text('#tvem') and '🔊' in andra[0].inner_text('#mem')
            E('__prov.H.till=Date.now()+20000');tv.wait_for_timeout(1500);assert '🔊' not in tv.inner_text('#tvem') and tv.inner_text('#tvtext');tv.screenshot(path='k4.png')
        for g in andra:
            k=g.evaluate('__prov.M.d.sp.find(p=>p.id===__prov.M.id).kort');ok=[x for x in range(len(k)+1) if g.evaluate('([k,g,y])=>__prov.ratt(k,g,y)',[k,x,y])][0]
            
            try: g.click(f'#mlucka-{ok if random.random()<.7 else 0}',timeout=4000);g.click('#mklar',timeout=4000)
            except Exception as e:
                print('RUND',rond,'MASK',m,[J(x) for x in T],E("JSON.stringify([__prov.H.fas,__prov.H.r,__prov.H.till-Date.now(),__prov.H.sp.map(p=>[p.n,p.svar.g,p.svar.klar,Date.now()-p.sen])])"),g.inner_text('#app')[:200]);raise SystemExit
        fas('facit');assert E(f"__prov.H.sp.find(p=>p.id==='{m}').stj")==min(6,s0+1)
        tv.wait_for_timeout(2200);assert tv.inner_text('#tvar')==str(y)
        if rond==1:tv.screenshot(path='k5.png')
        (tv.wait_for_function("Date.now()-__prov.H.facitNar>1700"),andra[0].click('#mnasta'))
        if rond==5: # maskinisten lämnar mitt i laddningen
            tv.wait_for_function("['ladda','slut'].includes(__prov.H.fas)")
            if E('__prov.H.fas')=='ladda':
                m2=E('__prov.H.mask');g=[g for g in T if J(g)==m2][0];g.evaluate("0");E("0");g.context.close();T.remove(g);E(f"__prov.H.sp.splice(__prov.H.sp.findIndex(p=>p.id==='{m2}'),1)");tv.wait_for_function(f"__prov.H.fas==='ladda'&&__prov.H.mask!=='{m2}'")
    tv.wait_for_timeout(1200);tv.screenshot(path='k6.png');print('ronder',rond,'maskinister',masker,'fel',err);b.close()
