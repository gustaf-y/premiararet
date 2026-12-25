# Ett kort i taget, förslag, regissör, vill se och nästa film av sig själv
from playwright.sync_api import sync_playwright
import os
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.route('**/fonts.*/**',lambda r:r.abort());g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.screenshot(path='s0.png');tv.click('#tv');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    for n in ['Ada','Bo','Cim']:
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
    A,B,C=T;fas=lambda f,t=9000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t)
    A.screenshot(path='s1.png');tv.screenshot(path='s2.png')
    A.click('#mpack-nord');tv.wait_for_function("__prov.H.pack==='nord'");A.click('#mstart');fas('gissa');nr=0
    def svep(g,fore):
        r=g.locator('#svep').bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2;g.mouse.move(x,y);g.mouse.down();g.mouse.move(x+(-40 if fore else 40),y);g.mouse.move(x+(-120 if fore else 120),y,steps=4);g.mouse.up()
    for rond in range(6):
        fas('gissa');f=E('__prov.F[__prov.H.nu]');i=E('__prov.H.nu')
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
            if j==0:
                g.type('#mtitel',f['d'].split(' och ')[0].split(' ')[-1][:5]);g.wait_for_selector('[data-a=mtag]')
                x=[e for e in g.query_selector_all('[data-a=mtag]') if e.inner_text()=='Regi: '+f['d'].split(' och ')[0]]
                if x:
                    x[0].click();g.wait_for_selector('.valt');g.type('#mtitel',f['t'][:6].lower());t=[e for e in g.query_selector_all('[data-a=mtag]') if e.inner_text()==f['t']]
                    if t:t[0].click()
                    if rond==3:g.screenshot(path='s4.png')
            if j==1:g.fill('#mtitel',f['d'].split(' och ')[0].replace(' m.fl.','').lower())
            if rond==0 and j==2:g.click('#mklar');g.wait_for_timeout(100);assert not g.evaluate('__prov.M.last'),'dubbeltryck ska inte låsa'
            g.wait_for_timeout(520);g.click('#mklar')
        fas('facit');S=E('__prov.H.sp');assert all(q['res']['ok'] for q in S),[q['res'] for q in S]
        assert S[1]['res']['re'],('regissören i fritext',f,S[1]['svar'])
        if x: assert S[0]['res']['re'],S[0]['svar']
        A.wait_for_timeout(2300)
        if rond in(1,3):
            A.click('#mvill');B.click('#mvill');A.wait_for_selector('#mvill[aria-pressed=true]');assert A.evaluate("!document.querySelector('.drojd')"),'facit ska inte blinka';A.screenshot(path='s5.png');tv.screenshot(path='s6.png')
        if rond==0:
            assert 'Nästa film om' in tv.inner_text('#tvnasta');A.click('#mvanta');tv.wait_for_function('__prov.H.vanta');C.click('#mnasta')
        elif rond==1:E('__prov.H.facitNar-=17000')
        elif rond<5:C.click('#mnasta')
        nr+=1
    assert any('Oavgjort' in x for x in E('__prov.H.handelser')) and 'en film till' in tv.inner_text('.tvhand')
    E('__prov.H.sp[1].stj=0;0');A.click('#mnasta');fas('slut');A.wait_for_selector('.vlista');assert '2 vill se' in A.inner_text('.vlista') and 'Till nästa filmkväll' in tv.inner_text('.tvvill');tv.wait_for_timeout(1500);tv.screenshot(path='s7.png');A.screenshot(path='s8.png')
    # för sent att ta regissören när ledtråden visar den
    A.click('#migen');A.wait_for_selector('#mstart');A.click('#mstart');fas('gissa');B.wait_for_selector('#svep');B.click('#mfore');E('__prov.H.till=Date.now()+14000');d=E('__prov.F[__prov.H.nu].d').split(' och ')[0];B.wait_for_timeout(1300);B.fill('#mtitel',d);B.wait_for_selector('.sent');assert not B.query_selector('text=Regi: '+d);B.click('#mklar');tv.wait_for_function("__prov.H.sp[1].svar.klar");assert E('__prov.H.sp[1].svar.rg')=='';assert d.split(' ')[-1] in tv.inner_text('#tvmer')
    B.reload();B.wait_for_selector('text=Ditt svar är inne')
    R=lambda t,g:E('([t,g])=>__prov.rattRegi(__prov.F.findIndex(f=>f.t===t),g)',[t,g])
    Q=lambda t,g:E('([t,g])=>__prov.rattTitel(__prov.F.findIndex(f=>f.t===t),g)',[t,g])
    for t,g in [('Parasit','Bong'),('Oldboy','park chan wook'),('Festen','vinterberg'),('Pans labyrint','del Toro'),('Gudfadern','coppola'),('Persona','Bergmann'),('La haine','kassovitz'),('Matrix','wachowski'),('Delicatessen','jeunet')]:assert R(t,g),(t,g)
    for t,g in [('Persona','Hallström'),('Hajen','Scorsese'),('Festen','thomas'),('Her','spike'),('Doktor Caligaris kabinett','Robert Wise')]:assert not R(t,g),(t,g)
    for t,g in [('Mad Max: Fury Road','Mad Max'),('Dune: Part Two','Dune'),('Top Gun: Maverick','Top Gun')]:assert not Q(t,g),(t,g)
    assert Q('Mission: Impossible','mission impossible') and Q('Arn: Tempelriddaren','arn')
    # det som står kvar i fältet räknas även när en tagg är vald
    skriv=lambda x:(C.evaluate("f=>{const e=document.getElementById('mtitel');e.value=f;e.dispatchEvent(new Event('input',{bubbles:true}))}",x),C.wait_for_timeout(700))
    C.wait_for_selector('#svep');C.click('#mfore');E('__prov.H.till=Date.now()+50000');C.wait_for_timeout(1300);f=E('__prov.F[__prov.H.nu]')
    C.evaluate("__prov.M.t='Fel film'");skriv(f['t']);assert E('__prov.rattTitel(__prov.H.nu,__prov.H.sp[2].svar.t)'),E('__prov.H.sp[2].svar')
    C.evaluate("f=>{__prov.M.t=f}",f['t']);skriv(f['d'].split(' och ')[0].replace(' m.fl.',''));s=E('__prov.H.sp[2].svar');assert s['t']==f['t'] and E('__prov.rattRegi(__prov.H.nu,__prov.H.sp[2].svar.rg)'),s
    # oavgjort ger högst tre filmer till
    lika="__prov.H.sp.forEach(p=>{p.stj=0;while(p.kort.length<7)p.kort.push(p.kort[0]);p.kort.length=7})";E(lika);extra=0
    while E('__prov.H.fas')!='slut':
        E("__prov.H.fas==='gissa'&&(__prov.H.till=0)");fas('facit');E(lika);tv.wait_for_timeout(1750);C.click('#mnasta');tv.wait_for_function("__prov.H.fas!=='facit'")
        if E("__prov.H.fas==='gissa'"):extra+=1
        assert extra<=3
    assert extra==3,extra
    A.click('#migen');A.wait_for_selector('#mstart');A.click('#mstart');fas('gissa')
    C.wait_for_selector('#svep');C.click('#mhj');C.wait_for_selector('.hjalp');C.wait_for_timeout(300);C.screenshot(path='s9.png');tv.screenshot(path='s10.png')
    print('SVEPET OK, ronder',nr,'sidfel:',err);b.close()
