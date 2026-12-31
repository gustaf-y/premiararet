from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME'));err=[]
    def ny(w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");c.add_init_script("localStorage.getItem('premiaret-allt')??localStorage.setItem('premiaret-allt','true')");g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    for n in 'ABCD':
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
    namn=lambda:E("__prov.H.sp.find(p=>p.id===__prov.H.akt).n")
    fas=lambda f:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=9000)
    E("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0");T[0].click('#mniva-medel');T[0].click('#mlage-tur');T[0].wait_for_selector('#mlage-tur[aria-pressed=true]');T[0].click('#mstart');fas('gissa')
    # den med äldst startfilm börjar, men här ska A göra det
    E("(()=>{const H=__prov.H;H.tur=0;H.akt=H.sp[0].id})();0");T[0].wait_for_selector('#mlucka-0');assert namn()=='A'
    # 5 titel överlever omladdning
    T[0].click('#mlucka-0');T[0].fill('#mf-t','gudfad');T[0].wait_for_timeout(500);T[0].reload();T[0].wait_for_selector('#mf-t');assert T[0].input_value('#mf-t')=='gudfad';T[0].wait_for_timeout(500);assert E("__prov.H.sp[0].svar.t")=='gudfad'
    # 4 dubbel paus
    for g in T[:1]:g.evaluate("(()=>{const e=document.getElementById('mpaus');e.click();e.click()})()")
    tv.wait_for_timeout(400);assert E('__prov.H.paus')is not None;T[0].click('#mpaus');T[0].wait_for_selector('#mklar');T[0].click('#mklar');fas('utmana')
    # 3 omladdad tv under utmaning
    tv.reload();tv.click('#tvigen');tv.wait_for_selector('.tvbar');k=E('__prov.H.till-Date.now()');assert 3000<k<=20500,k
    for g in T[1:]:g.click('#mavsta')
    fas('facit')
    # 2 ordning när någon lämnar: A har spelat och går, B ska stå på tur
    T[0].click('#mga');T[0].click('#mga');tv.wait_for_function("__prov.H.sp.length===3");(tv.wait_for_function("Date.now()-__prov.H.facitNar>3900"),T[1].click('#mnasta'));fas('gissa');assert namn()=='B',namn()
    # 8 trasigt meddelande
    T[2].evaluate("0");E("0")
    tv.evaluate("""k=>__prov.anslut(k).then(c=>c.skicka('m',{id:__prov.H.akt,a:'klar',r:__prov.H.r,v:{g:0,t:{toString:1}}})).then(()=>new Promise(r=>setTimeout(r,500)))""",kod)
    # 1 aktiv spelare borta: spelet går vidare efter 20 s, och borta hoppas över
    T[1].context.close();tv.wait_for_function("__prov.H.fas==='utmana'",timeout=27000);[g.click('#mavsta') for g in T[2:]];fas('facit');(tv.wait_for_function("Date.now()-__prov.H.facitNar>3900"),T[2].click('#mnasta'));fas('gissa');assert namn()=='C'
    # 7 utmaning: rätt tar filmen, fel lämnar tillbaka den senaste men aldrig startfilmen
    satt="(g=>{const H=__prov.H,F=__prov.F,p=H.sp.find(p=>p.id===H.akt);p.kort=p.kort.slice(0,1);p.tagna=[];const y=F[p.kort[0]].y,tagna=[].concat(...H.sp.map(q=>q.kort));H.nu=F.findIndex((f,i)=>(f.y>y+3||f.y<y-3)&&!tagna.includes(i));H.klipp='';H.till=Date.now()+60000;return F[H.nu].y<y?0:1})()"
    n0=E("__prov.H.sp.map(p=>p.kort.length)");r=E(satt);T[2].wait_for_timeout(4300);T[2].wait_for_selector(f'#mlucka-{1-r}')
    T[2].click(f'#mlucka-{1-r}');T[2].click('#mklar');fas('utmana');T[3].wait_for_selector(f'#mlucka-{r}');T[3].click(f'#mlucka-{r}');T[3].click('#mklar');fas('facit');x=E("__prov.H.sp.map(p=>[p.n,p.res&&p.res.tog,p.kort.length,(p.tagna||[]).length])");d=[y for y in x if y[0]=='D'][0];c=[y for y in x if y[0]=='C'][0];assert d[1] and d[2]==n0[-1]+1 and d[3]==1 and not c[1] and c[2]==1,(x,n0)
    T[3].wait_for_selector('text=Din utmaning var rätt.')
    # D är på tur och C utmanar fel med bara startfilmen: inget att lämna. Sedan utmanar D fel och lämnar tillbaka sin
    tv.wait_for_function("Date.now()-__prov.H.facitNar>3900");T[2].click('#mnasta');fas('gissa');assert namn()=='D';E("__prov.H.sp.find(p=>p.n==='D').spar=__prov.H.sp.find(p=>p.n==='D').kort.slice();__prov.H.sp.find(p=>p.n==='D').spart=__prov.H.sp.find(p=>p.n==='D').tagna.slice();0")
    r=E(satt);T[3].wait_for_timeout(4300);T[3].wait_for_selector(f'#mlucka-{r}');T[3].click(f'#mlucka-{r}');T[3].click('#mklar');fas('utmana');T[2].wait_for_selector(f'#mlucka-{1-r}');T[2].click(f'#mlucka-{1-r}');T[2].click('#mklar');fas('facit');assert E("(p=>p.kort.length===1&&!p.res.tog&&!p.res.miste)(__prov.H.sp.find(p=>p.n==='C'))");T[2].wait_for_selector('text=Din utmaning var fel.')
    # rätt plats men inget namn på nivå medel: ingen får filmen
    assert not E("__prov.H.sp.find(p=>p.n==='D').res.tog");T[3].wait_for_selector('text=Rätt plats, men du behövde namnet eller regissören också.');E("(p=>{p.kort=p.spar;p.tagna=p.spart})(__prov.H.sp.find(p=>p.n==='D'));0")
    tv.wait_for_function("Date.now()-__prov.H.facitNar>3900");T[2].click('#mnasta');fas('gissa');assert namn()=='C';n1=E("__prov.H.sp.find(p=>p.n==='D').kort.length");r=E(satt);T[2].wait_for_timeout(4300);T[2].wait_for_selector(f'#mlucka-{r}');T[2].click(f'#mlucka-{r}');T[2].click('#mklar');fas('utmana');T[3].wait_for_selector(f'#mlucka-{1-r}');T[3].click(f'#mlucka-{1-r}');T[3].click('#mklar');fas('facit');assert E("__prov.H.sp.find(p=>p.n==='D').kort.length")==n1-1 and E("__prov.H.sp.find(p=>p.n==='D').res.miste");T[3].wait_for_selector('text=Du lämnar tillbaka din senaste film.')
    # 10 slutskärm kan fortsättas
    E("__prov.H.fas='slut'");T[3].evaluate("0");tv.wait_for_timeout(4500);tv.reload();tv.click('#tvigen');tv.wait_for_selector('.tvsp');T[3].wait_for_selector('#migen')
    # 6 titlar
    for t,g in [('Gladiator II','gladiator 2'),('Kill Bill','kill bill vol 1'),('Zootropolis','zootopia'),('Borg','Borg McEnroe'),('Dum och dummare','dumb and dumber'),('Härskarringen','Lord of the Rings: The Fellowship of the Ring'),('Törnrosa','sleeping beauty'),('Det femte elementet','det 5e elementet femte'),('Goonies','Dödskallegänget')]:
        print(t,g,E('([t,g])=>__prov.rattTitel(__prov.F.findIndex(f=>f.t===t),g)',[t,g]))
    F=E('__prov.F');fel=[f['t'] for i,f in enumerate(F) if not E('([i,g])=>__prov.rattTitel(i,g)',[i,f['t']])];print('titlar som inte godkänner sig själva',fel)
    # 9 samma kod två gånger när nätet är nere
    g=ny();g.goto(U.replace('8899','8897'));g.set_default_timeout(12000)
    for _ in range(2):g.fill('#kod','ABCDEFGHIJKL');g.click('#gamed');g.wait_for_selector('text=Letar efter tv');g.wait_for_selector('text=Det gick inte att koppla upp')
    assert not err,err
    print('ALLA FEL RÄTTADE, sidfel:',err);b.close()
