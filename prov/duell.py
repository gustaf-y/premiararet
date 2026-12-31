# Duellen när flera har rätt, tempot när någon är klar, lyssna först, matchens ställning och revanschen
from playwright.sync_api import sync_playwright
import os,re
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'klipp.py'),encoding='utf8').read();YT=re.search(r"YT='''(.*?)'''",src,re.S).group(1)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");c.route('**/iframe_api',lambda r:r.fulfill(body=YT,content_type='text/javascript'));g=c.new_page();g.set_default_timeout(12000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('text=Slå på ljudet');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    def med(n):
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');return g
    A,B=[med(n) for n in('Ada','Bo')];[g.wait_for_selector('#mstart') for g in T];fas=lambda f,t=20000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t)
    assert E('__prov.H.due')is True;A.click('#mmal-10');A.wait_for_selector('#mmal-10[aria-pressed=true]');A.click('#mstart');fas('regler');assert 'Då blir det duell' in tv.inner_text('.tvregler');A.wait_for_selector('text=Har flera rätt?');tv.screenshot(path='d0.png');A.screenshot(path='d1.png');[g.click('#mklar') for g in T]
    namn=lambda f:f['d'].split(' och ')[0].replace(' m.fl.','')
    def lagg(g,f,ratt=True):
        g.wait_for_selector('#svep')
        while g.query_selector('#svep'):g.click('#mfore' if (f['y']<=int(g.inner_text('#svep .ar')))==ratt else '#mefter');g.wait_for_timeout(50)
        g.wait_for_timeout(520)
    film=lambda:E('__prov.F[__prov.H.nu]');tal=lambda:E('__prov.H.sp.map(p=>p.tagna.length)')
    def gissa(ra=True,rb=True):
        fas('gissa');f=film()
        for g,r in((A,ra),(B,rb)):lagg(g,f);g.fill('#mf-t',f['t'] if r else 'helt fel film')
        # vänta tills tv:n har fått båda svaren. Annars kan provet nolla klockan medan Bos svar är på väg, och då blir det ingen duell
        A.click('#mklar');B.click('#mklar');tv.wait_for_function("__prov.H.fas!=='gissa'||['Ada','Bo'].every(n=>__prov.H.sp.find(p=>p.n===n).svar.klar)");return f
    def vidare():tv.wait_for_timeout(1750);A.click('#mnasta');tv.wait_for_function("__prov.H.fas!=='facit'")
    def ar(g,y,klar=True):
        g.wait_for_selector('h1:text-is("Duell!")');g.fill('#mf-ar',str(y));g.wait_for_timeout(400)
        if klar:g.click('#mklar')
    # 1 båda har rätt: exakt årtal, närmast tar filmen, och ingenting avslöjas under tiden
    f=gissa();fas('duell');x=tv.inner_text('#app');assert 'Duell!' in x and 'Ada och Bo har rätt. Exakt vilket år? Närmast tar filmen.' in x and str(f['y']) not in tv.inner_text('.duk') and f['t'] not in x,x
    assert E('__prov.H.klipp') and E("getComputedStyle(document.querySelector('#bio')).visibility")=='visible' and E('__prov.H.till-Date.now()')>18000;tv.wait_for_timeout(400);tv.screenshot(path='d2.png')
    A.wait_for_selector('text=Båda har rätt. Exakt vilket år kom den?');A.wait_for_selector('text=Skriv ett årtal med fyra siffror.');A.click('#mklar');assert not A.evaluate('__prov.M.last');A.screenshot(path='d3.png');ar(A,f['y']-3);A.wait_for_selector('text=Väntar på Bo');assert str(f['y']-3) in A.inner_text('.duk');tv.wait_for_selector('.tvsp em:text-is("Klar")')
    ar(B,f['y']+2);fas('facit');S=E('__prov.H.sp');assert [q['res']['tog'] for q in S]==[False,True] and tal()==[0,1] and [q['res']['fel'] for q in S]==[3,2],S
    tv.wait_for_timeout(4200);x=tv.inner_text('#app');assert 'Bo vinner duellen, 2 år fel' in x and 'Bo tar ledningen, 1 mot 0' in x and str(f['y']-3) in x,x;tv.screenshot(path='d4.png');A.wait_for_selector(f"text=Rätt svar, men i duellen skrev du {f['y']-3}, 3 år fel.");A.screenshot(path='d5.png');B.wait_for_selector('text=Du tog filmen');B.screenshot(path='d6.png');vidare()
    # 2 bara en har rätt: ingen duell
    gissa(True,False);fas('facit');assert tal()==[1,1] and 'Ada kvitterar, 1 mot 1' in E("__prov.H.handelser.join()");vidare()
    # 3 lika nära: båda får den. Mobilen laddas om mitt i duellen och har kvar årtalet
    f=gissa();fas('duell');ar(A,f['y']+1,False);A.reload();A.wait_for_selector('#mf-ar');assert A.input_value('#mf-ar')==str(f['y']+1);A.click('#mklar');ar(B,f['y']-1);fas('facit');assert tal()==[2,2] and 'Ada och Bo var lika nära, ett år fel, och får filmen' in E("__prov.H.handelser.join()") and 'Fortfarande lika, 2 mot 2' in E("__prov.H.handelser.join()");vidare()
    # 4 tv:n laddas om mitt i duellen, och bara en hinner skriva
    f=gissa();fas('duell');ar(B,f['y'],False);tv.reload();tv.click('#tvigen');tv.wait_for_function("__prov.H&&__prov.H.fas==='duell'");tv.wait_for_selector('text=Duell!');assert 3000<E('__prov.H.till-Date.now()')<=20500;tv.wait_for_timeout(600);E('__prov.H.till=0;0');fas('facit');assert tal()==[2,3] and 'Bo satte året exakt och vinner duellen' in E("__prov.H.handelser.join()");A.wait_for_selector('text=Rätt svar, men du hann inte skriva något år i duellen.');vidare()
    # 5 ingen hinner skriva: båda får filmen. Någon som kommer in mitt i duellen är med från nästa film
    f=gissa();fas('duell');C=med('Cim');tv.wait_for_function('__prov.H.sp.length===3');C.wait_for_selector('text=Ada och Bo har rätt och gör upp om filmen.');E('__prov.H.till=0;0');fas('facit');assert tal()[:2]==[3,4] and E('__prov.H.sp[2].res')is None;C.wait_for_selector('text=Nu är du med');vidare()
    # 6 någon går mitt i duellen: den som är kvar tar filmen
    f=gissa();C.wait_for_selector('#svep');E('__prov.H.till=0;0');fas('duell');n=tal();B.evaluate("__prov.M&&0");C.click('#mpaus') if C.query_selector('#mpaus') else 0
    A.evaluate("document.body.dataset.x=1");E("__prov.H.sp.find(p=>p.n==='Ada').sen-=30000;0");ar(B,f['y']+9);fas('facit');assert tal()[1]==n[1]+1,tal();vidare()
    # 6b tre har rätt och en har somnat: den som sover får inte filmen gratis, och ingen väntar på den
    fas('gissa');f=film();n=tal()
    for g in T:lagg(g,f);g.fill('#mf-t',f['t']);g.wait_for_timeout(400)
    E("__prov.H.sp.find(p=>p.n==='Cim').sen=Date.now()-3e4;window.__sov=setInterval(()=>{const c=__prov.H.sp.find(p=>p.n==='Cim');if(c)c.sen=Date.now()-3e4},50);0");A.click('#mklar');B.click('#mklar');fas('duell');assert len(E('__prov.H.duell'))==3;ar(A,f['y']+8);ar(B,f['y']+1);fas('facit');E('clearInterval(__sov);0');assert [y-x for x,y in zip(n,tal())]==[0,1,0],(n,tal());vidare()
    # 7 tempot: när en av tre är klar händer inget, när två är det får den tredje 25 sekunder
    fas('gissa');f=film();lagg(A,f);A.fill('#mf-t',f['t']);A.click('#mklar');tv.wait_for_function('__prov.H.sp[0].svar.klar');tv.wait_for_timeout(500);assert E('__prov.H.frys')is None
    lagg(B,f,False);B.fill('#mf-t',f['t']);B.click('#mklar');tv.wait_for_function("__prov.H.press");k=E('__prov.H.till-Date.now()');assert 23000<k<=25000 and E('__prov.H.press')=='Ada och Bo är klara';tv.wait_for_timeout(400);assert 'Ada och Bo är klara, nu är det bråttom' in tv.inner_text('#tvmer');C.wait_for_selector('text=Ada och Bo är klara. Du har');assert E("[...document.querySelectorAll('.ruta i')].every(e=>e.scrollWidth<=e.clientWidth+1)"),'avklippta årtal';tv.screenshot(path='d7.png');C.screenshot(path='d8.png')
    lagg(C,f,False);C.fill('#mf-t','x');tv.wait_for_function("__prov.H.press===''");assert E('__prov.H.till-Date.now()')<=8000;C.click('#mklar');fas('facit');vidare()
    # 8 duellen går att stänga av, och tv:n minns det
    C.wait_for_selector('.mtopp');E("__prov.H.due=false;0");f=film();n=tal();[lagg(g,f) for g in T];[g.fill('#mf-t',f['t']) for g in T];[g.click('#mklar') for g in T];fas('facit');assert [y-x for x,y in zip(n,tal())]==[1,1,1]
    # 9 slutet: kvällens ställning och revansch med samma val
    E("__prov.H.film=__prov.H.spelade=50;__prov.H.extra=3;__prov.H.sp.find(p=>p.n==='Bo').tagna.push(0,1,2,3);0");tv.wait_for_timeout(1750);A.click('#mnasta');fas('slut');tv.wait_for_timeout(500);assert 'Kvällens ställning Bo 1' in re.sub(r'\s+',' ',tv.inner_text('.tvvill')) ,tv.inner_text('#app');assert E("[...document.querySelectorAll('.ruta i')].every(e=>e.scrollWidth<=e.clientWidth+1)"),'avklippta årtal';tv.screenshot(path='d9.png');A.wait_for_selector('text=Kvällens ställning: Bo 1');A.screenshot(path='d10.png')
    A.click('#mrevansch');fas('ladda');assert E('[__prov.H.film,__prov.H.mal,__prov.H.niva,__prov.H.due]')==[1,10,'medel',False] and tal()==[0,0,0]
    E("__prov.H.film=__prov.H.spelade=50;__prov.H.extra=3;__prov.H.sp.find(p=>p.n==='Bo').tagna.push(0,1,2,3);0");fas('gissa');E('__prov.H.till=0;0');fas('facit');E("__prov.H.sp.forEach(p=>p.tagna=p.n==='Bo'?[0,1]:[]);0");tv.wait_for_timeout(1750);A.click('#mnasta');fas('slut');A.wait_for_selector('text=Kvällens ställning: Bo 2')
    # 10 Svår: klockan går, men man lyssnar i femton sekunder innan man får titta upp. Spelaren är densamma hela tiden
    A.click('#migen');A.wait_for_selector('#mstart');A.click('#mniva-svar');A.wait_for_selector('#mniva-svar[aria-pressed=true]');assert E("JSON.parse(localStorage.getItem('premiaret-val2')).due")is False;A.click('#mstart');fas('regler');assert 'Lyssna först' in tv.inner_text('.tvregler');[g.click('#mklar') for g in T];fas('ladda');tv.wait_for_selector('text=Lyssna, mobilen säger till');A.wait_for_selector('text=Titta inte på tv:n än');fas('gissa');tv.wait_for_timeout(500)
    h=lambda:E("Math.round(document.querySelector('#bio').getBoundingClientRect().height)");h0=h();assert h0>=270 and 'Bara lyssna. Titta upp om' in tv.inner_text('#tvmer');A.wait_for_selector('text=Bara lyssna. Titta upp om');tv.screenshot(path='d11.png');E('__prov.H.till-=14500');A.evaluate('__prov.M.till-=14500');A.wait_for_selector('.titta');A.screenshot(path='d13.png');tv.wait_for_timeout(900);assert h()==h0 and tv.inner_text('#tvmer')=='Titta på tv:n nu!';tv.screenshot(path='d12.png')
    assert E("document.documentElement.scrollHeight<=innerHeight")
    assert not err,err
    print('DUELLEN OK, sidfel:',err);b.close()
