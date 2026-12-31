# Sådant som händer i en soffa: nätet blinkar, någon trycker fel, går ut och in igen, laddar om tv:n eller vänder på mobilen
from playwright.sync_api import sync_playwright
import os
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
WS="const W=WebSocket;window.__ws=[];window.WebSocket=class extends W{constructor(...a){super(...a);__ws.push(this)}addEventListener(t,f,o){super.addEventListener(t,e=>{if(!this.dod)f.call(this,e)},o)}send(x){if(!this.dod)super.send(x)}};window.__vak=0;Object.defineProperty(navigator,'wakeLock',{value:{request:()=>{window.__vak++;return Promise.resolve({})}},configurable:true})"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664,c=None):
        if not c:c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script(WS)
        g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1366,768);tv.goto(U);tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');fas=lambda f,t=9000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t)
    utan=lambda:E("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});__prov.H.due=false;0");utan()
    def med(n):
        g=ny();g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('.mtopp');return g
    A=med('Ada');B=med('Ada');tv.wait_for_function('__prov.H.sp.length===2');assert E('__prov.H.sp.map(p=>p.n)')==['Ada','Ada 2'],'två med samma namn går att skilja åt';B.reload();B.wait_for_selector('#mstart');assert E('__prov.H.sp.map(p=>p.n)')==['Ada','Ada 2']
    film=lambda:E('__prov.F[__prov.H.nu]')
    def lagg(g,f):
        g.wait_for_selector('#svep')
        while g.query_selector('#svep'):g.click('#mfore' if f['y']<=int(g.inner_text('#svep .ar')) else '#mefter');g.wait_for_timeout(300)
    def vidare():
        r=E('__prov.H.r');tv.wait_for_function("Date.now()-__prov.H.facitNar>3900");B.click('#mnasta');tv.wait_for_function('r=>__prov.H.r>r',arg=r);fas('gissa')
    # skärmen hålls vaken även efter en omladdning, från första trycket
    A.reload();A.wait_for_selector('#mstart');assert A.evaluate('__vak')==0;A.click('#mmal-5');A.wait_for_timeout(200);assert A.evaluate('__vak')==1
    A.click('#mstart');fas('gissa')
    # tv:n är utan nät medan Ada svarar utan att trycka på Klar: svaret kommer fram ändå
    f=film();tv.context.set_offline(True);E('__ws.forEach(w=>w.close());0');lagg(A,f);A.fill('#mf-t',f['t']);A.wait_for_timeout(1500);assert E('__prov.H.sp[0].svar.g')is None;tv.context.set_offline(False);tv.wait_for_function('__prov.H.sp[0].svar.g!=null&&__prov.H.sp[0].svar.t',timeout=16000)
    # samma svar en gång till ger ingen extratid
    E('__prov.H.frys=5000;__prov.H.till=Date.now()+5500;__prov.H.forl=0;0');A.evaluate("0");tv.wait_for_timeout(5200);assert E('__prov.H.forl')==0;fas('facit');assert E('__prov.H.sp[0].res.tog');vidare()
    # mobilens uppkoppling har dött utan att den märkt det
    f=film();A.wait_for_selector('#svep');A.evaluate('__ws.forEach(w=>w.dod=1);0');lagg(A,f);A.fill('#mf-t',f['t']);tv.wait_for_function('__prov.H.sp[0].svar.g!=null&&__prov.H.sp[0].svar.t',timeout=30000);E('__prov.H.till=0;0');fas('facit');assert E('__prov.H.sp[0].res.tog')
    # Lämna spelet kräver två tryck, och den som kommer tillbaka har filmerna kvar
    A.wait_for_selector('#mga');A.click('#mga');assert A.inner_text('#mga')=='Tryck igen för att lämna' and E('__prov.H.sp.length')==2;n=E('__prov.H.sp[0].tagna.length');assert n==2;A.click('#mga');tv.wait_for_function('__prov.H.sp.length===1');A.goto(U+'&x=1#'+kod);A.fill('#mnamn','Ada');A.click('#mmed');tv.wait_for_function('__prov.H.sp.length===2');assert E("__prov.H.sp.find(p=>p.n==='Ada').tagna.length")==2;vidare()
    # två flikar på samma mobil: den senaste gäller
    A.wait_for_selector('#svep');A2=ny(c=A.context);A2.goto(U+'#'+kod);A2.wait_for_selector('#svep');A.wait_for_selector('text=Spelet är öppet i en annan flik');f=film();lagg(A2,f);tv.wait_for_function("__prov.H.sp.find(p=>p.n==='Ada').svar.g!=null");A2.close();A.click('#mhar');A.wait_for_selector('.lagd')
    # dubbeltryck på Före svarar bara på ett kort
    B.wait_for_selector('#svep');r=B.locator('#mfore').bounding_box();x,y=r['x']+40,r['y']+20;h=B.evaluate('[__prov.M.lo,__prov.M.hi]');B.mouse.dblclick(x,y);assert B.evaluate('__prov.M.steg.length')==1,B.evaluate('[__prov.M.lo,__prov.M.hi]')
    # liggande mobil: kortets årtal syns ovanför knapparna
    B.click('#mangra');B.set_viewport_size({'width':667,'height':375});B.wait_for_timeout(200);B.evaluate('scrollTo(0,0)');assert B.evaluate("document.querySelector('#svep .ar').getBoundingClientRect().bottom<=document.querySelector('.fot').getBoundingClientRect().top+1"),B.evaluate("[document.querySelector('#svep .ar').getBoundingClientRect().bottom,document.querySelector('.fot').getBoundingClientRect().top]");B.screenshot(path='o1.png');B.set_viewport_size({'width':390,'height':664})
    # många kort: inget årtal klipps av i mobilens lilla tidslinje, inte ens på en smal mobil
    E("(()=>{const H=__prov.H,F=__prov.F,p=H.sp.find(p=>p.n==='Ada 2');while(p.kort.length<14){const i=H.hog.shift();p.tagna.push(i);p.kort.push(i)}p.kort.sort((a,b)=>F[a].y-F[b].y);p.svar={g:null,t:'',rg:'',klar:false}})();0");E('__prov.H.till=0;0');fas('facit');vidare();B.wait_for_selector('.mini')
    for w in(390,320):B.set_viewport_size({'width':w,'height':568});B.wait_for_timeout(1200);assert B.evaluate("[...document.querySelectorAll('.mini i')].length>=14&&[...document.querySelectorAll('.mini i')].every(e=>e.scrollWidth<=e.clientWidth+1)"),w
    B.screenshot(path='o2.png');B.set_viewport_size({'width':390,'height':664})
    # en omladdad tv: Fortsätt spelet är förvalet, och ett nytt tomt rum skriver inte över det gamla
    tv.reload();tv.wait_for_selector('#tvigen');assert E('document.activeElement.id')=='tvigen' and 'Starta ett nytt spel' in tv.inner_text('#tv');tv.click('#tv');tv.wait_for_selector('.kod');assert E('__prov.H.kod')!=kod;tv.wait_for_timeout(4500);tv.reload();tv.wait_for_selector(f'text=Fortsätt spelet {kod[:4]} {kod[4:8]} {kod[8:]}');tv.keyboard.press('Enter');tv.wait_for_selector('.tvsp');assert E('__prov.H.kod')==kod and E('__prov.H.sp.length')==2;utan()
    # En i taget: först till fem filmer vinner direkt, startfilmen medräknad
    E("__prov.H.fas='slut';0");A.reload();A.wait_for_selector('#migen');A.click('#migen');A.wait_for_selector('#mstart');A.click('#mlage-tur');A.click('#mniva-latt');A.wait_for_selector('#mniva-latt[aria-pressed=true]');A.click('#mstart')
    for v in range(7):
        fas('gissa');r=E('__prov.H.r');E("(()=>{const H=__prov.H,F=__prov.F,p=H.sp.find(p=>p.id===H.akt),y=F[H.nu].y;let g=0;while(g<p.kort.length&&F[p.kort[g]].y<=y)g++;p.svar.g=g;p.svar.klar=true})();0");fas('utmana');E('__prov.H.till=0;0');fas('facit');tv.wait_for_function("Date.now()-__prov.H.facitNar>3900");A.wait_for_selector('#mnasta')
        if v==0: # den som hade turen går vid facit: de andra ser ingen rubrik utan namn
            i=E('__prov.H.akt');E("(()=>{const H=__prov.H;window.__spar=H.sp.find(p=>p.id===H.akt);H.sp=H.sp.filter(p=>p!==__spar)})();0");g=B if E("__spar.n")=='Ada' else A;tv.wait_for_timeout(4500);assert g.inner_text('.plus').strip()=='',g.inner_text('.plus');E("__spar.sen=Date.now()+1e6;__prov.H.sp.splice(__prov.H.tur,0,__spar);0")
        A.click('#mnasta')
    fas('slut');assert sorted(E('__prov.H.sp.map(p=>p.kort.length)'))==[4,5] and 'Vinnare' in tv.inner_text('.duk') and E('__prov.H.sp.find(p=>p.kort.length===5).n') in tv.inner_text('.duk'),E('__prov.H.sp.map(p=>p.kort.length)')
    # slutskärmen med många spelare där alla delar på allt: inget hamnar utanför eller ovanpå annat
    E("while(__prov.H.sp.length<10)__prov.H.sp.push(Object.assign(JSON.parse(JSON.stringify(__prov.H.sp[0])),{id:'x'+__prov.H.sp.length+'aaaaaa',n:'Farmor Gun '+__prov.H.sp.length,f:__prov.H.sp.length,sen:Date.now()+1e6,vill:[1,2,3]}));__prov.H.sp.forEach(p=>p.st={r:3,ti:3,re:2,max:3,rad:0,f:9,a:3});0")
    for w,h in((1366,768),(1280,620),(1920,1080)):
        tv.set_viewport_size({'width':w,'height':h});E("__prov.H.sp[0].vill=[4];0");A.click('#mvill') if A.query_selector('#mvill') else 0;E("document.fullscreenElement&&document.exitFullscreen();0");tv.wait_for_timeout(4500);r=E("[Math.max(...[...document.querySelectorAll('.tvsp>div')].map(e=>e.getBoundingClientRect().bottom)),document.querySelector('.tvkod').getBoundingClientRect().top,document.querySelectorAll('.tvsp>div').length,innerHeight]");assert r[2]==10 and r[0]<=r[1]+1,(w,h,r)
    tv.screenshot(path='o3.png')
    assert not err,err
    print('SOFFAN OK, sidfel:',err);b.close()
