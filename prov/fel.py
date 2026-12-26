from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME'));err=[]
    def ny(w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script("localStorage.getItem('premiaret-allt')??localStorage.setItem('premiaret-allt','true')");c.route('**/fonts.*/**',lambda r:r.abort());g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    for n in 'ABCD':
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
    namn=lambda:E("__prov.H.sp.find(p=>p.id===__prov.H.akt).n")
    fas=lambda f:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=9000)
    T[0].click('#mlage-tur');T[0].wait_for_selector('#mlage-tur[aria-pressed=true]');T[0].click('#mstart');fas('gissa');assert namn()=='A'
    # 5 titel överlever omladdning
    T[0].fill('#mtitel','gudfad');T[0].wait_for_timeout(500);T[0].reload();T[0].wait_for_selector('#mtitel');assert T[0].input_value('#mtitel')=='gudfad';T[0].click('#mlucka-0');T[0].wait_for_timeout(500);assert E("__prov.H.sp[0].svar.t")=='gudfad'
    # 4 dubbel paus
    for g in T[:1]:g.evaluate("(()=>{const e=document.getElementById('mpaus');e.click();e.click()})()")
    tv.wait_for_timeout(400);assert E('__prov.H.paus')is not None;T[0].click('#mpaus');T[0].wait_for_selector('#mklar');T[0].click('#mklar');fas('utmana')
    # 3 omladdad tv under utmaning
    tv.reload();tv.click('#tvigen');tv.wait_for_selector('.tvbar');k=E('__prov.H.till-Date.now()');assert 3000<k<=20500,k
    for g in T[1:]:g.click('#mavsta')
    fas('facit')
    # 2 ordning när någon lämnar: A har spelat och går, B ska stå på tur
    T[0].click('#mga');tv.wait_for_function("__prov.H.sp.length===3");(tv.wait_for_function("Date.now()-__prov.H.facitNar>1700"),T[1].click('#mnasta'));fas('gissa');assert namn()=='B',namn()
    # 8 trasigt meddelande
    T[2].evaluate("0");E("0")
    tv.evaluate("""k=>new Promise(r=>{const c=mqtt.connect('ws://127.0.0.1:8899');c.on('connect',()=>{c.publish('premiaret-yv7/'+k+'/m',JSON.stringify({id:__prov.H.akt,a:'klar',r:__prov.H.r,v:{g:0,t:{toString:1}}}));setTimeout(r,500)})})""",kod)
    T[1].click('#mtio');tv.wait_for_function("__prov.H.sp.some(p=>p.svar.tio)")
    # 1 aktiv spelare borta: spelet går vidare efter 20 s, och borta hoppas över
    T[1].context.close();tv.wait_for_function("__prov.H.fas==='utmana'",timeout=27000);[g.click('#mavsta') for g in T[2:]];fas('facit');(tv.wait_for_function("Date.now()-__prov.H.facitNar>1700"),T[2].click('#mnasta'));fas('gissa');assert namn()=='C'
    # 7 dubbla på tom lek
    T[2].click('#mdub');tv.wait_for_function("__prov.H.sp.some(p=>p.svar.dub)");E("(()=>{const H=__prov.H,p=H.sp.find(p=>p.id===H.akt);H.hog=[];H.kast=[];p.stj=0})()")
    r=E("(()=>{const H=__prov.H,p=H.sp.find(p=>p.id===H.akt);return [...Array(p.kort.length+1).keys()].find(g=>__prov.ratt(p.kort,g,__prov.F[H.nu].y))})()")
    T[2].click(f'#mlucka-{r}');T[2].click('#mklar');fas('utmana');T[3].click('#mavsta');fas('facit');assert E("__prov.H.sp.find(p=>p.id===__prov.H.akt).stj")==2,E('__prov.H.handelser')
    # 10 slutskärm kan fortsättas
    E("__prov.H.fas='slut'");T[3].evaluate("0");tv.wait_for_timeout(4500);tv.reload();tv.click('#tvigen');tv.wait_for_selector('.tvsp');T[3].wait_for_selector('#migen')
    # 6 titlar
    for t,g in [('Gladiator II','gladiator 2'),('Kill Bill','kill bill vol 1'),('Zootropolis','zootopia'),('Borg','Borg McEnroe'),('Dum och dummare','dumb and dumber'),('Härskarringen','Lord of the Rings: The Fellowship of the Ring'),('Törnrosa','sleeping beauty'),('Det femte elementet','det 5e elementet femte'),('Goonies','Dödskallegänget')]:
        print(t,g,E('([t,g])=>__prov.rattTitel(__prov.F.findIndex(f=>f.t===t),g)',[t,g]))
    F=E('__prov.F');fel=[f['t'] for i,f in enumerate(F) if not E('([i,g])=>__prov.rattTitel(i,g)',[i,f['t']])];print('titlar som inte godkänner sig själva',fel)
    # 9 samma kod två gånger när nätet är nere
    g=ny();g.goto(U.replace('8899','8897'));g.set_default_timeout(12000)
    for _ in range(2):g.fill('#kod','ABCD');g.click('#gamed');g.wait_for_selector('text=Letar efter tv');g.wait_for_selector('text=Det gick inte att koppla upp')
    assert not err,err
    print('ALLA FEL RÄTTADE, sidfel:',err);b.close()
