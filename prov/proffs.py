# Nivån Proffs: man skriver årtalet, och av dem som har namnet och regissören rätt tar den som är närmast filmen
from playwright.sync_api import sync_playwright
import os
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    def med(n):
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');return g
    for n in ['Ada','Bo','Cim']:med(n).wait_for_selector('#mstart')
    A,B,C=T;fas=lambda f,t=9000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t)
    # Proffs spelas alltid samtidigt, och En i taget byter tillbaka till Svår
    A.click('#mlage-tur');A.wait_for_selector('#mlage-tur[aria-pressed=true]');A.click('#mniva-proffs');A.wait_for_selector('#mniva-proffs[aria-pressed=true]');assert E('[__prov.H.lage,__prov.H.tid]')==['alla',60]
    A.click('#mlage-tur');A.wait_for_selector('#mniva-svar[aria-pressed=true]');A.click('#mniva-proffs');A.click('#mmal-5');A.wait_for_selector('#mniva-proffs[aria-pressed=true]');tv.screenshot(path='p0.png');A.screenshot(path='p1.png',full_page=True)
    A.click('#mstart');fas('regler');x=tv.inner_text('#app');assert 'Närmast vinner' in x and 'Den som skrev 2001 är närmast' in x and 'först hade premiär i världen' in x;tv.wait_for_timeout(300);tv.screenshot(path='p2.png');A.wait_for_selector('text=Vilket år?');A.screenshot(path='p3.png');[g.click('#mklar') for g in T];fas('gissa')
    ren=lambda f:f['d'].split(' och ')[0].replace(' m.fl.','')
    def svara(g,f,diff,namn=True,regi=True,klar=True):
        g.wait_for_selector('#mf-ar');g.type('#mf-ar',str(f['y']+diff));g.wait_for_function("document.activeElement.id==='mf-t'");g.fill('#mf-t',f['t'] if namn else 'helt fel film');g.fill('#mf-rg',ren(f) if regi else 'helt fel person')
        if klar:g.click('#mklar');g.wait_for_function("y=>{const d=document.querySelector('.duk');return __prov.M.d.fas!=='gissa'||d&&d.textContent.includes('Ditt svar är inne')&&d.textContent.includes(y)}",arg=str(f['y']+diff))
    # svaren per rond: (år fel, namn, regissör) för var och en, och vilka som ska ta filmen
    R=[([(-3,1,1),(2,1,1),(9,1,1)],[1]),([(1,0,1),(-4,1,1),(5,1,0)],[1]),([(-2,1,1),(2,1,1),(0,0,0)],[0,1]),([(0,1,1),(1,1,1),(-1,1,1)],[0]),([(0,0,1),(1,1,0),(2,0,0)],[])];tagna=[0,0,0]
    for n,(sv,vinner) in enumerate(R):
        fas('gissa');f=E('__prov.F[__prov.H.nu]');assert f'Film {n+1} av 5' in tv.inner_text('.tvfraga') and E('__prov.H.sp.every(p=>p.kort.length===p.tagna.length)')
        for g in T:assert not g.query_selector('#svep')
        if n==0:
            # inget årtal, inget svar. Årtalet står kvar efter en omladdning
            A.wait_for_selector('text=Skriv ett årtal med fyra siffror.');A.click('#mklar');A.type('#mf-ar','19x9');assert A.input_value('#mf-ar')=='199';A.click('#mklar');A.wait_for_timeout(300);assert E('__prov.H.sp[0].svar.g')is None and not A.evaluate('__prov.M.last');A.screenshot(path='p4.png')
            A.fill('#mf-ar',str(f['y']-3));A.wait_for_timeout(500);assert E('__prov.H.sp[0].svar.ar')==f['y']-3;A.reload();A.wait_for_selector('#mf-ar');assert A.input_value('#mf-ar')==str(f['y']-3);A.fill('#mf-ar','')
            # ledtrådar kommer aldrig medan klippet går, och utan klipp bara handlingen
            E('__prov.H.till=Date.now()+9000');tv.wait_for_timeout(500);assert 'Regi:' not in tv.inner_text('.scen');E('__prov.H.till=Date.now()+60000')
        if n==2:
            # årtal, namn och regissör utan att leta efter nästa fält: valt förslag eller Enter går vidare till regissören
            B.type('#mf-ar','1990');B.wait_for_function("document.activeElement.id==='mf-t'");B.keyboard.type(f['t'][:6],delay=20);x=[e for e in B.query_selector_all('#mfor-t [data-a=mtag]') if e.inner_text()==f['t']]
            if x:x[0].click()
            else:B.fill('#mf-t',f['t']);B.press('#mf-t','Enter')
            B.wait_for_function("document.activeElement.id==='mf-rg'");assert B.input_value('#mf-t')==f['t'];B.keyboard.type(ren(f)[:2]);B.press('#mf-rg','Enter');assert B.evaluate("document.activeElement.id")!='mf-rg';[B.fill('#mf-'+i,'') for i in('ar','t','rg')]
        if n==1:
            # skriva i ett fält får aldrig rita om sidan, för då stängs tangentbordet
            C.evaluate("window.__falt=document.getElementById('mf-ar')");C.type('#mf-ar',str(f['y']+5),delay=250);C.wait_for_timeout(1300);assert C.evaluate("window.__falt===document.getElementById('mf-ar')");C.fill('#mf-ar','')
        for g,(d,t,r) in zip(T,sv):svara(g,f,d,t,r,klar=n!=3)
        if n==3:A.screenshot(path='p5.png',full_page=True);tv.wait_for_function('__prov.H.frys!=null')
        fas('facit',16000);S=E('__prov.H.sp')
        for i,(q,(d,t,r)) in enumerate(zip(S,sv)):
            tagna[i]+=i in vinner;z=q['res'];assert z['tog']==(i in vinner) and z['fel']==abs(d) and z['ti']==bool(t) and z['re']==bool(r) and len(q['tagna'])==tagna[i]==len(q['kort']),(n,i,q)
        tv.wait_for_timeout(4100);x=tv.inner_text('#app');assert ['Bo var närmast, 2 år fel','Bo var närmast, 4 år fel','Ada och Bo var närmast, 2 år fel','Ada satte året exakt','Ingen hade både namnet och regissören rätt'][n] in x,x;assert str(f['y']+sv[0][0]) in x and E("[...document.querySelectorAll('.tvsp em .del')].every(d=>d.getBoundingClientRect().right<=d.parentNode.getBoundingClientRect().right+1)"),'alla märken ska synas';tv.screenshot(path=f'p6{n}.png')
        A.wait_for_timeout(300);x=A.inner_text('#app');assert ('Du tog filmen' if 0 in vinner else 'Du fick den inte') in x and ['3 år fel','Namnet blev fel.','Ada och Bo var närmast, 2 år fel.','exakt','Namnet blev fel.'][n] in x,(n,x);A.screenshot(path=f'p7{n}.png');C.click('#mnasta')
    fas('slut');tv.wait_for_timeout(500);x=tv.inner_text('#app');assert 'Bäst på årtal' in x and 'i snitt' in x and 'Bo' in tv.inner_text('.duk'),x;tv.screenshot(path='p8.png')
    # den som kommer sent får ingen film gratis när den sista inte har någon, och tio får plats
    A.click('#migen');A.wait_for_selector('#mstart');A.click('#mstart');fas('gissa');med('Didi');tv.wait_for_function('__prov.H.sp.length===4');assert E('__prov.H.sp[3].kort.length')==0
    f=E('__prov.F[__prov.H.nu]');T[3].wait_for_selector('#mf-ar');svara(T[3],f,1);assert not T[3].query_selector('text=undefined')
    E("while(__prov.H.sp.length<10)__prov.H.sp.push(Object.assign(JSON.parse(JSON.stringify(__prov.H.sp[0])),{id:'x'+__prov.H.sp.length+'aaaaaa',n:'Spelare '+__prov.H.sp.length,f:__prov.H.sp.length,sen:Date.now()+1e6,svar:{g:0,ar:1999,t:'x',rg:'y',klar:true}}));__prov.H.till=0");fas('facit');tv.wait_for_timeout(4200);assert E("document.documentElement.scrollHeight<=innerHeight&&[...document.querySelectorAll('.tvsp>div')].every(e=>e.getBoundingClientRect().bottom<innerHeight)");tv.screenshot(path='p9.png')
    # tv:n minns Proffs till nästa spel
    n2=tv.context.new_page();n2.goto(U);n2.click('#tv');n2.wait_for_selector('.kod');assert n2.evaluate('[__prov.H.niva,__prov.H.lage,__prov.H.tid,__prov.H.mal]')==['proffs','alla',60,5]
    assert not err,err
    print('PROFFS OK, sidfel:',err);b.close()
