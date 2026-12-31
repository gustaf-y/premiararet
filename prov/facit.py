# Facit i steg: först vad lagen svarade, sedan årtalet från vänster till höger, sist vem som tog filmen. Inget får synas i förväg
from playwright.sync_api import sync_playwright
import os
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');fas=lambda f,t=12000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t)
    E("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0")
    T=[]
    def med(n):
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('.mtopp')
    med('Ada');med('Bo');A,B=T
    # allt man väljer syns utan att rulla på en vanlig mobil
    A.wait_for_selector('text=Bo');assert A.evaluate("document.querySelector('.valen').getBoundingClientRect().bottom<=document.querySelector('.fot').getBoundingClientRect().top"),'lobbyn ska rymmas på en skärm'
    A.click('#mlage-tur');A.wait_for_selector('text=Har du rätt på din tur är filmen din');A.click('#mlage-alla');A.click('#mmal-5');A.wait_for_selector('#mmal-5[aria-pressed=true]');A.click('#mstart')
    namn=lambda f:f['d'].split(' och ')[0].replace(' m.fl.','')
    def lagg(g,f,fel=False):
        while g.query_selector('#svep'):g.click('#mfore' if (f['y']<=int(g.inner_text('#svep .ar')))!=fel else '#mefter');g.wait_for_timeout(50)
    vid=lambda ms:tv.wait_for_function('ms=>Date.now()-__prov.H.facitNar>ms',arg=ms)
    rad=lambda i:E("i=>[...document.querySelectorAll('.tvsp>div')[i].querySelectorAll('.ruta i')].map(e=>e.firstChild.textContent)",i)
    fas('gissa');f=E('__prov.F[__prov.H.nu]');k=E('__prov.H.sp[0].kort.map(i=>__prov.F[i])');assert E("document.querySelector('.tvsp').className")=='tvsp en' and E("[...document.querySelectorAll('.tvsp>div')[0].querySelectorAll('.ti')].map(e=>e.textContent)")==[x['t'] for x in k],'två lag ser filmernas namn under årtalen'
    lagg(A,f);lagg(B,f,True);A.fill('#mf-t',f['t']);B.fill('#mf-t','Zorba');A.wait_for_timeout(520);A.click('#mklar');B.wait_for_timeout(200);B.click('#mklar');fas('facit')
    ar=str(f['y']);plats=sum(1 for x in k if x['y']<=f['y']);g=E('__prov.H.sp.map(p=>p.svar.g)');ut=lambda i:[str(x['y']) for x in k][:g[i]]+['?']+[str(x['y']) for x in k][g[i]:]
    x=tv.inner_text('#app');assert tv.inner_text('#tvar')=='????' and tv.inner_text('#tvtitel')=='Så svarade ni' and rad(0)==ut(0) and rad(1)==ut(1),(rad(0),ut(0),rad(1),ut(1));assert 'Zorba' in x and f['d'] not in x and '1 film' not in ' '.join(x.split()) and not tv.query_selector('.tvsp .j') and not tv.query_selector('.tvsp .del') and 'ledningen' not in x and 'Nästa film' not in x,x;tv.screenshot(path='x0.png')
    A.wait_for_selector('text=Titta på tv:n!');assert not A.query_selector('#mnasta');A.evaluate("__prov.M&&0");n0=E('__prov.H.r')
    vid(2100);assert tv.inner_text('#tvar')==ar[:2]+'??';vid(2750);assert tv.inner_text('#tvar')==ar[:3]+'?' and tv.inner_text('#tvtitel')=='Så svarade ni';vid(3380);assert tv.inner_text('#tvar')==ar
    vid(3950);x=tv.inner_text('#app');assert tv.inner_text('#tvtitel')==f['t'] and f['d'] in x and 'Ada tar ledningen, 1 mot 0' in x and '?' not in rad(0)+rad(1) and rad(0)==[str(y) for y in sorted([z['y'] for z in k]+[f['y']])] and E("[...document.querySelectorAll('.tvsp>div')].map(e=>e.className)")==['j',''],x;assert 'Gissade Zorba' in x;tv.screenshot(path='x1.png')
    A.wait_for_selector('text=Du tog filmen');A.click('#mnasta');tv.wait_for_function('r=>__prov.H.r>r',arg=n0)
    fas('gissa');E("__prov.H.due=false;__prov.H.niva='latt';__prov.H.sp.forEach(p=>p.svar.g=0);__prov.H.till=0;0");fas('facit');assert 'Skrev inget' not in tv.inner_text('.tvsp') and '?' in rad(0),'på Lätt skriver ingen något';E("__prov.H.due=true;__prov.H.niva='medel';0");A.wait_for_selector('#mnasta');A.click('#mnasta')
    # laddas tv:n om i facit visas resultatet direkt och spelet fortsätter, också när spelet är sparat av en äldre version
    fas('gissa');f=E('__prov.F[__prov.H.nu]');lagg(A,f);lagg(B,f,True);A.wait_for_timeout(520);A.click('#mklar');B.click('#mklar');fas('facit');assert 'Skrev inget' in tv.inner_text('.tvsp');E("__prov.H.sp.forEach(p=>{delete p.fore});0");tv.reload();tv.click('#tvigen');tv.wait_for_selector('#tvar');assert tv.inner_text('#tvar')==str(f['y']) and tv.inner_text('#tvtitel')==f['t'] and '?' not in rad(0) and 7000<14000-E('Date.now()-__prov.H.facitNar')<10300;fas('gissa',20000)
    # tre lag: två kolumner utan namn, som förut
    med('Cim');tv.wait_for_function("__prov.H.sp.length===3&&document.querySelector('.tvsp').className==='tvsp'");assert not tv.query_selector('.ti')
    # många filmer på raden: alla år syns och inget går utanför. Med väldigt många försvinner namnen
    for nn in(18,24):
        E("nn=>{const H=__prov.H;H.sp.length=2;H.sp.forEach(p=>{p.kort=__prov.F.map((_,i)=>i).filter(i=>i!==H.nu).sort((a,b)=>__prov.F[a].t.length<__prov.F[b].t.length?1:-1).slice(0,nn).sort((a,b)=>__prov.F[a].y-__prov.F[b].y);p.svar.klar=false;p.sen=Date.now()+1e6})}",nn);tv.wait_for_timeout(4500)
        assert E("document.documentElement.scrollHeight<=innerHeight&&[...document.querySelectorAll('.tvsp>div')].every(e=>e.getBoundingClientRect().bottom<innerHeight*.975)&&[...document.querySelectorAll('.ruta,.ruta i')].every(e=>e.scrollWidth<=e.clientWidth+1)"),nn;tv.screenshot(path=f'x{nn}.png')
    # En i taget: utmaningen syns i första steget, och går den som hade turen just då fortsätter tv:n
    E("__prov.H.fas='slut';0");A.reload();A.wait_for_selector('#migen');A.click('#migen');A.wait_for_selector('#mlage-tur');A.click('#mlage-tur');A.wait_for_selector('#mlage-tur[aria-pressed=true]');A.click('#mstart');fas('regler');[g.click('#mklar') for g in(A,B)];fas('gissa');i=E('__prov.H.sp.findIndex(p=>p.id===__prov.H.akt)');P,Q=[A,B][i],[A,B][1-i];P.wait_for_selector('#svep');lagg(P,E('__prov.F[__prov.H.nu]'),True);P.wait_for_timeout(520);P.click('#mklar');fas('utmana');E("(()=>{const H=__prov.H,a=H.sp.find(p=>p.id===H.akt);for(let n=0;n<4;n++){const x=__prov.F.findIndex((_,j)=>!a.kort.includes(j)&&j!==H.nu);a.kort.push(x)}a.kort.sort((x,y)=>__prov.F[x].y-__prov.F[y].y)})();0");tv.wait_for_timeout(4300);Q.click('[data-a=mlucka]:not([disabled]) >> nth=-1');Q.click('#mklar');fas('facit')
    x=tv.inner_text('.tvsp');assert 'Utmanar: ' in x and '?' in rad(i) and '?' not in rad(1-i),x;E("__prov.H.sp=__prov.H.sp.filter(p=>p.id!==__prov.H.akt);0");tv.wait_for_function("document.getElementById('app').classList.contains('visa')&&document.querySelectorAll('.tvsp>div').length===1")
    assert not err,err
    print('FACIT OK, sidfel:',err);b.close()
