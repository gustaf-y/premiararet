# Ett kort i taget, förslag, regissör, vill se och nästa film av sig själv
from playwright.sync_api import sync_playwright
import os
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.screenshot(path='s0.png');tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    for n in ['Ada','Bo','Cim']:
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
    E('__prov.H.due=false;0');A,B,C=T;fas=lambda f,t=9000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t)
    A.screenshot(path='s1.png');tv.screenshot(path='s2.png')
    assert E('__prov.H.pack')=='kanda' and E('__prov.H.mal')==10 and E('__prov.H.niva')=='medel' and E('__prov.H.tid')==90;A.click('#mpack-nord');A.click('#mmal-5');A.click('#mniva-svar');tv.wait_for_function("__prov.H.pack==='nord'&&__prov.H.mal===5&&__prov.H.niva==='svar'&&__prov.H.tid===90")
    # reglerna gås igenom före första filmen, och den startar när alla har tryckt på Jag fattar
    assert 'Skriv både filmens namn och regissören' in tv.inner_text('.tvregler');A.click('#mstart');fas('regler');assert 'Så tar du en film' in tv.inner_text('#app') and 'Vad heter den?' in tv.inner_text('.tvregler');A.wait_for_selector('text=Skriv både filmens namn och regissören');A.screenshot(path='s13.png');tv.screenshot(path='s14.png')
    A.click('#mklar');A.wait_for_selector('text=Väntar på Bo och Cim');B.click('#mklar');tv.wait_for_timeout(500);assert E('__prov.H.fas')=='regler';C.click('#mklar');fas('gissa');nr=0
    def svep(g,fore):
        r=g.locator('#svep').bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2;g.mouse.move(x,y);g.mouse.down();g.mouse.move(x+(-40 if fore else 40),y);g.mouse.move(x+(-120 if fore else 120),y,steps=4);g.mouse.up()
    for rond in range(5):
        fas('gissa');innan=[len(q['tagna']) for q in E('__prov.H.sp')];assert f'Film {rond+1} av 5' in tv.inner_text('.tvfraga') and 'och Regissör' in tv.inner_text('.krav').replace('\n',' ');f=E('__prov.F[__prov.H.nu]');i=E('__prov.H.nu')
        for j,g in enumerate(T):
            g.wait_for_selector('#svep');k=g.evaluate('__prov.M.d.sp.find(p=>p.id===__prov.M.id).kort');ys=[E(f'__prov.F[{x}].y') for x in k];n=0
            assert g.evaluate("document.querySelector('#svep').getBoundingClientRect().bottom<document.querySelector('.fot').getBoundingClientRect().top"),'kortet ska synas utan att rulla'
            while g.query_selector('#svep'):
                y=int(g.inner_text('#svep .ar'));fore=f['y']<=y
                if rond==3 and j==0 and n==0:
                    g.wait_for_timeout(300);g.screenshot(path='s3.png')
                    lo=g.evaluate('[__prov.M.lo,__prov.M.hi]');svep(g,fore);g.click('#mangra');assert g.evaluate('[__prov.M.lo,__prov.M.hi]')==lo;g.wait_for_selector('#svep')
                    r=g.locator('#svep').bounding_box();g.mouse.move(r['x']+99,r['y']+60);g.mouse.down();g.mouse.move(r['x']+130,r['y']+60);g.mouse.up();assert g.evaluate('[__prov.M.lo,__prov.M.hi]')==lo,'kort drag ska inte svara'
                if j%2==0:svep(g,fore)
                else:g.click('#mfore' if fore else '#mefter')
                n+=1;g.wait_for_timeout(60);assert n<=4
            assert g.evaluate('document.documentElement.scrollWidth')<=390
            if j==0: # förslagen hör till sitt eget fält
                r=f['d'].split(' och ')[0].replace(' m.fl.','');g.type('#mf-rg',r.split(' ')[-1][:5]);g.wait_for_selector('#mfor-rg [data-a=mtag]');assert not g.query_selector('#mfor-t [data-a=mtag]')
                x=[e for e in g.query_selector_all('#mfor-rg [data-a=mtag]') if e.inner_text()==r]
                if x:x[0].click();assert g.input_value('#mf-rg')==r and not g.query_selector('#mfor-rg [data-a=mtag]')
                g.type('#mf-t',f['t'][:6].lower());t=[e for e in g.query_selector_all('#mfor-t [data-a=mtag]') if e.inner_text()==f['t']]
                if t:t[0].click();assert g.input_value('#mf-t')==f['t']
                if not t:g.fill('#mf-t',f['t'])
                if not x:g.fill('#mf-rg',r)
                if rond==3:g.screenshot(path='s4.png')
            if j==1:g.fill('#mf-t',f['t'].lower())
            if j==1 and rond!=3:g.fill('#mf-rg',f['d'].split(' och ')[0].replace(' m.fl.','').lower())
            if j==2:g.wait_for_selector('text=/Skriv båda för att ta filmen|Ada och Bo är klara. Du har/')
            if j==2 and rond==2:g.fill('#mf-t','fel film');g.fill('#mf-rg','fel person')
            if rond==0 and j==2:g.click('#mklar');g.wait_for_timeout(100);assert not g.evaluate('__prov.M.last'),'dubbeltryck ska inte låsa'
            g.wait_for_timeout(520)
            if rond!=2:g.click('#mklar')
            if rond==1 and j==0:g.wait_for_selector('text=Väntar på Bo och Cim')
        if rond==2: # alla har svarat men ingen har tryckt på Klar: åtta sekunder till, ledtråden fryser, den som skriver får lite mer tid, sedan facit av sig självt
            tv.wait_for_function('__prov.H.frys!=null');assert E('__prov.H.till-Date.now()')<=8000 and E('__prov.H.frys')>20000;A.wait_for_selector('text=Alla har svarat. Facit om');assert f['d'].split(' och ')[0] not in tv.inner_text('.scen');A.screenshot(path='s11.png');tv.screenshot(path='s12.png')
            E('__prov.H.till=Date.now()+2500');C.type('#mf-t','x');tv.wait_for_function('__prov.H.forl===1');assert 4000<E('__prov.H.till-Date.now()')<=6000
        fas('facit',16000);S=E('__prov.H.sp');assert all(q['res']['ok'] for q in S),[q['res'] for q in S]
        for q,p0 in zip(S,innan):
            z=q['res'];assert z['tog']==(z['ok'] and z['ti'] and z['re']) and len(q['tagna'])==p0+z['tog'] and len(q['kort'])==7+len(q['tagna']),(rond,p0,q)
        assert S[0]['res']['tog'] and S[1]['res']['tog']==(rond!=3) and not S[2]['res']['tog'];C.wait_for_selector('text=Rätt plats, men du behövde namnet och regissören också.');A.wait_for_selector('text=Du tog filmen')
        assert rond==3 or S[1]['res']['re'],('regissören i fritext',f,S[1]['svar'])
        A.wait_for_timeout(4200)
        if rond in(1,3):
            A.click('#mvill');B.click('#mvill');A.wait_for_selector('#mvill[aria-pressed=true]');A.screenshot(path='s5.png');tv.screenshot(path='s6.png')
        if rond==0:
            assert 'Nästa film om' in tv.inner_text('#tvnasta');A.click('#mvanta');tv.wait_for_function('__prov.H.vanta');C.click('#mnasta')
        elif rond==1:E('__prov.H.facitNar-=11500')
        elif rond<4:C.click('#mnasta')
        nr+=1
    assert 'Resultatet om' in tv.inner_text('#tvnasta');A.wait_for_selector('text=Visa resultatet');A.click('#mnasta');fas('slut');S=E('__prov.H.sp');assert max(S,key=lambda q:len(q['tagna']))['n'] in tv.inner_text('.duk') and len(A.query_selector_all('.tabell li'))==3;A.wait_for_selector('.vlista');assert '2 vill se' in A.inner_text('.vlista') and 'Till nästa filmkväll' in tv.inner_text('#app') and 'Kvällens ställning' in tv.inner_text('#app');tv.wait_for_timeout(1500);tv.screenshot(path='s7.png');A.screenshot(path='s8.png')
    # när regissören ger filmen visas den aldrig som ledtråd, och samma regler gås inte igenom två gånger
    A.click('#migen');A.wait_for_selector('#mstart');A.click('#mstart');fas('gissa');B.wait_for_selector('#svep');E('__prov.H.till=Date.now()+12000');tv.wait_for_timeout(700);assert 'Regi:' not in tv.inner_text('.scen')
    # det man hunnit skriva räknas när tiden går ut, även utan Klar
    f=E('__prov.F[__prov.H.nu]')
    while B.query_selector('#svep'):B.click('#mfore' if f['y']<=int(B.inner_text('#svep .ar')) else '#mefter');B.wait_for_timeout(60)
    B.type('#mf-t',f['t'].lower());B.fill('#mf-rg',f['d'].split(' och ')[0].replace(' m.fl.',''));B.wait_for_timeout(700);E('__prov.H.till=0');fas('facit');assert E('__prov.H.sp[1].res.tog'),E('__prov.H.sp[1]')
    tv.wait_for_timeout(1750);B.click('#mnasta');fas('gissa');B.wait_for_selector('#svep')
    while B.query_selector('#svep'):B.click('#mfore');B.wait_for_timeout(60)
    B.wait_for_timeout(600);B.click('#mklar');tv.wait_for_function('__prov.H.sp[1].svar.klar');B.reload();B.wait_for_selector('text=Ditt svar är inne')
    R=lambda t,g:E('([t,g])=>__prov.rattRegi(__prov.F.findIndex(f=>f.t===t),g)',[t,g])
    Q=lambda t,g:E('([t,g])=>__prov.rattTitel(__prov.F.findIndex(f=>f.t===t),g)',[t,g])
    for t,g in [('Parasit','Bong'),('Oldboy','park chan wook'),('Festen','vinterberg'),('Pans labyrint','del Toro'),('Gudfadern','coppola'),('Persona','Bergmann'),('La haine','kassovitz'),('Matrix','wachowski'),('Delicatessen','jeunet')]:assert R(t,g),(t,g)
    for t,g in [('Persona','Hallström'),('Hajen','Scorsese'),('Festen','thomas'),('Her','spike'),('Doktor Caligaris kabinett','Robert Wise')]:assert not R(t,g),(t,g)
    for t,g in [('Mad Max: Fury Road','Mad Max'),('Dune: Part Two','Dune'),('Top Gun: Maverick','Top Gun')]:assert not Q(t,g),(t,g)
    assert Q('Mission: Impossible','mission impossible') and Q('Arn: Tempelriddaren','arn')
    # oavgjort ger högst tre filmer till
    lika="__prov.H.sp.forEach(p=>{p.tagna=[0,0,0]})";E('__prov.H.film=__prov.H.mal;0');extra=0
    while E('__prov.H.fas')!='slut':
        E("__prov.H.fas==='gissa'&&(__prov.H.till=0)");fas('facit');E(lika);tv.wait_for_timeout(1750);C.click('#mnasta');tv.wait_for_function("__prov.H.fas!=='facit'")
        if E("__prov.H.fas==='gissa'"):extra+=1;assert 'Utslagsfilm' in tv.inner_text('.tvfraga')
        assert extra<=3
    assert extra==3,extra
    # lätt: bara platsen räknas, inga fält, och regissören är en ledtråd
    A.click('#migen');A.wait_for_selector('#mstart');A.click('#mniva-latt');A.wait_for_selector('#mniva-latt[aria-pressed=true]');A.click('#mstart');fas('regler');[g.click('#mklar') for g in T];fas('gissa');f=E('__prov.F[__prov.H.nu]')
    for g in T:
        g.wait_for_selector('#svep')
        while g.query_selector('#svep'):g.click('#mfore' if f['y']<=int(g.inner_text('#svep .ar')) else '#mefter');g.wait_for_timeout(60)
        assert not g.query_selector('#mf-t')
    tv.wait_for_function('__prov.H.frys!=null');fas('facit',12000);assert E('__prov.H.sp.every(p=>p.res.tog&&p.kort.length===2)');tv.wait_for_timeout(1750);A.click('#mnasta');fas('gissa');E('__prov.H.till=Date.now()+9000');tv.wait_for_function("document.getElementById('tvmer').textContent.includes('Regi: ')")
    C.wait_for_selector('#svep');C.wait_for_timeout(300);C.screenshot(path='s9.png');tv.screenshot(path='s10.png')
    # tv:n minns valen till nästa spel, och trasiga värden ger förvalen
    val=lambda g:[g.evaluate('__prov.H.'+x) for x in('niva','pack','mal','tid','lage')];n2=tv.context.new_page();n2.set_default_timeout(9000);n2.goto(U);n2.click('#tv');n2.wait_for_selector('.kod');assert val(n2)==['latt','nord',5,60,'alla'],val(n2)
    n2.evaluate("localStorage.setItem('premiaret-val2','{\"niva\":\"x\",\"mal\":6,\"tid\":null,\"pack\":\"toString\"}')");n2.reload();n2.click('#tv');n2.wait_for_selector('.kod');assert val(n2)==['latt','kanda',10,60,'tur'],val(n2)
    assert not err,err
    print('SVEPET OK, ronder',nr,'sidfel:',err);b.close()
