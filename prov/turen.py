# En i taget, förvalet: en egen startfilm var, den äldsta börjar, rätt plats räcker på Lätt, de andra får utmana och först till målet vinner direkt
from playwright.sync_api import sync_playwright
import os
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    # valen från tiden före de här reglerna gäller inte längre
    tv=ny(1280,720);tv.goto(U);tv.evaluate("localStorage.setItem('premiaret-val','{\"lage\":\"alla\",\"niva\":\"svar\",\"mal\":15,\"tid\":90}')");tv.click('#tv');tv.click('#tvnej');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T={}
    assert E('[__prov.H.lage,__prov.H.niva,__prov.H.mal,__prov.H.tid]')==['tur','latt',10,60]
    def med(n):
        g=ny();g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('.mtopp');T[n]=g;return g
    A,B=med('Ada'),med('Bo');fas=lambda f,t=12000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t)
    # lobbyn: målet hör till spelsättet, och allt ryms utan att rulla
    A.wait_for_selector('#mlage-tur[aria-pressed=true]');A.wait_for_selector('text=Har du rätt på din tur är filmen din');ryms="document.querySelector('.valen').getBoundingClientRect().bottom<=document.querySelector('.fot').getBoundingClientRect().top";B.wait_for_selector('.vilka');assert A.evaluate(ryms) and [e.inner_text() for e in A.query_selector_all('[data-a=mmal]')]==['Först till 5','Först till 7','Först till 10']
    A.click('#mmal-7');A.wait_for_selector('#mmal-7[aria-pressed=true]');A.click('#mlage-alla');A.wait_for_selector('#mmal-10[aria-pressed=true]');assert [e.inner_text() for e in A.query_selector_all('[data-a=mmal]')]==['5 filmer','10 filmer','15 filmer'];A.click('#mmal-15');A.wait_for_selector('#mmal-15[aria-pressed=true]');A.click('#mlage-tur');A.wait_for_selector('#mmal-10[aria-pressed=true]')
    A.click('#mmal-7');A.wait_for_selector('#mmal-7[aria-pressed=true]');A.click('#mniva-proffs');A.wait_for_selector('#mlage-alla[aria-pressed=true]');assert E('__prov.H.mal')==10;A.click('#mniva-svar');A.wait_for_selector('text=Tätare årtal');A.click('#mlage-tur');A.wait_for_selector('#mlage-tur[aria-pressed=true]');assert 'Tätare' not in A.inner_text('.valen');A.click('#mniva-latt');A.click('#mmal-5');A.wait_for_selector('#mmal-5[aria-pressed=true]');A.wait_for_selector('#mniva-latt[aria-pressed=true]')
    tv.wait_for_function("document.querySelector('.tvinfo').textContent.includes('en i taget, först till 5 filmer')");A.click('#mstart');fas('regler');x=tv.inner_text('#app');assert 'Först till 5 filmer vinner' in x and 'Har någon fel?' in x and 'duell' not in x.lower(),x;A.wait_for_selector('text=Först till 5 filmer vinner');[g.click('#mklar') for g in(A,B)]
    ar=lambda i:E('i=>__prov.F[i].y',i);sp=lambda:{q['n']:q for q in E('__prov.H.sp')};filmer=lambda:{n:len(q['kort']) for n,q in sp().items()};tur=lambda:E('__prov.H.sp.find(p=>p.id===__prov.H.akt).n');rubrik=lambda:tv.inner_text('.tvfraga')
    fas('gissa');s=sp();start={n:q['kort'][0] for n,q in s.items()};assert all(len(q['kort'])==1 and not q['tagna'] for q in s.values()) and len(set(start.values()))==2
    forst=min(start,key=lambda n:ar(start[n]));assert ar(start['Ada'])==ar(start['Bo']) or tur()==forst,(start,tur());forst=tur();assert rubrik()==f'{forst} har den äldsta filmen och börjar. Först till 5 filmer',rubrik()
    assert E("[...document.querySelectorAll('.tvsp small')].map(e=>e.innerText.replace(/\\s+/g,''))")==['1film','1film'] and not tv.query_selector('.tvsp .sk') and tv.inner_text('.krav')=='När kom filmen?'
    def ratt(k,y):return [g for g in range(len(k)+1) if (g==0 or ar(k[g-1])<=y) and (g==len(k) or ar(k[g])>=y)]
    def film(): # en film som ligger tydligt före eller efter allt i raden, så att det alltid finns en felaktig plats
        return E("""()=>{const H=__prov.H,F=__prov.F,upp=new Set([].concat(...H.sp.map(p=>p.kort))),a=H.sp.find(p=>p.id===H.akt).kort,ys=a.map(i=>F[i].y),i=F.findIndex((f,j)=>!upp.has(j)&&!H.kast.includes(j)&&j!==H.nu&&!f.n&&ys.every(y=>Math.abs(y-f.y)>1));H.nu=i;H.hog=H.hog.filter(x=>x!==i);H.till=Date.now()+60000;return i}""")
    def lagg(g,plats):
        g.wait_for_selector('#svep')
        while g.query_selector('#svep'):
            lo,hi=g.evaluate('[__prov.M.lo,__prov.M.hi]');g.click('#mfore' if plats<=(lo+hi)//2 else '#mefter');g.wait_for_timeout(60)
        assert not g.query_selector('#mf-t');g.wait_for_timeout(520);g.click('#mklar')
    def rond(svar,utm=None,nasta=True): # svar: lägger den som har turen rätt? utm: None ingen utmanar, annars om utmaningen är rätt
        fas('gissa');n=tur();m=[x for x in T if x!=n and x in sp()][0];i=film();tv.wait_for_timeout(4300);k=sp()[n]['kort'];y=ar(i);ok=ratt(k,y);fel=[g for g in range(len(k)+1) if g not in ok];g0=ok[0] if svar else fel[0];lagg(T[n],g0);fas('utmana');T[m].wait_for_selector('#mavsta');x=tv.inner_text('.scen');assert E('__prov.F[__prov.H.nu].c') in x and 'Regi:' not in x and 'Regi:' not in T[m].inner_text('#app') and 'Med '+E('__prov.F[__prov.H.nu].a||"?"') not in x,'utmanarna får inte fler ledtrådar än laget som svarade'
        assert E("g=>{const r=document.querySelectorAll('.tvsp>div')[__prov.H.sp.findIndex(p=>p.id===__prov.H.akt)],l=[...r.querySelectorAll('.ruta i')];return l.length===__prov.H.sp.find(p=>p.id===__prov.H.akt).kort.length+1&&l.findIndex(e=>e.innerText.trim()==='?')===g&&document.querySelectorAll('.tvsp .fraga').length===1}",g0),'filmen ligger med baksidan upp där laget la den'
        if utm is None:T[m].click('#mavsta')
        else:
            v=[g for g in(ok if utm else fel) if g!=g0][0];T[m].click(f'#mlucka-{v}');T[m].click('#mklar')
        fas('facit');tv.wait_for_function("Date.now()-__prov.H.facitNar>3950");r=(n,m,i)
        if nasta:T[n].wait_for_selector('#mnasta');T[n].click('#mnasta')
        return r
    # rätt plats räcker, fel plats ger ingenting, och turen går vidare
    n,m,i=rond(True);assert filmer()=={n:2,m:1} and i in sp()[n]['tagna'];fas('gissa');assert tur()==m and rubrik()==f'{m} har turen. Först till 5 filmer',rubrik()
    n2,m2,_=rond(False,nasta=False);assert n2==m and filmer()=={n:2,m:1} and 'Ingen tog filmen' in tv.inner_text('#app');T[m].wait_for_selector('text=Ingen tog filmen.');T[m].click('#mnasta')
    # den som utmanar rätt tar filmen, den som utmanar fel lämnar tillbaka sin senaste, men aldrig startfilmen
    a=rond(False,True);assert a[0]==n and filmer()=={n:2,m:2},filmer()
    # tar klippet slut under utmaningen kommer inget nytt. Det finns ingen spelare i det här provet, så klippet låtsas vi om
    for niva in('latt','svar'):
        fas('gissa');x=tur();g=T[x];i=film();E("n=>{__prov.H.klipp='AAAAAAAAAAA';__prov.H.niva=n;__prov.H.till=Date.now()+50000}",niva);E("()=>{const p=__prov.H.sp.find(p=>p.id===__prov.H.akt);p.svar.g=0;p.svar.klar=true}");fas('utmana');E("__prov.H.klipp='';0");y=[z for z in T if z!=x][0];T[y].wait_for_selector('#mavsta');tv.wait_for_timeout(4500);hint=E('__prov.F[__prov.H.nu].c')
        assert hint not in tv.inner_text('.scen') and 'Med ' not in tv.inner_text('.scen') and hint not in T[y].inner_text('#app'),niva
        E("__prov.H.niva='latt';__prov.H.sp.forEach(p=>{if(p.id!==__prov.H.akt)p.svar.klar=true});0");fas('facit');E("(()=>{const H=__prov.H;H.sp.forEach(p=>{if(p.res&&p.res.tog){p.kort=p.kort.filter(i=>i!==H.nu);p.tagna.pop()}})})();0");tv.wait_for_function("Date.now()-__prov.H.facitNar>3950");g.wait_for_selector('#mnasta');g.click('#mnasta')
    assert filmer()=={n:2,m:2},filmer()
    rond(True,False);assert filmer()=={n:1,m:3} and sp()[n]['kort']==[start[n]],filmer()
    rond(False);rond(True,False);assert filmer()=={n:1,m:4} and sp()[n]['kort']==[start[n]],filmer()
    # den som kommer mitt i spelet får lika många filmer som den som ligger sist
    fas('gissa');E("(()=>{const H=__prov.H,F=__prov.F,p=H.sp.find(q=>q.kort.length===1);const i=H.hog.pop();p.tagna.push(i);p.kort.push(i);p.kort.sort((a,b)=>F[a].y-F[b].y)})();0");C=med('Cim');tv.wait_for_function('__prov.H.sp.length===3');assert filmer()['Cim']==2 and len(sp()['Cim']['tagna'])==1;C.click('#mga') if C.query_selector('#mga') else 0;E("__prov.H.sp=__prov.H.sp.filter(p=>p.n!=='Cim');0");del T['Cim'];C.context.close()
    # matchboll: den som har fyra av fem behöver en till. Utan en rätt går spelet vidare, och den femte vinner direkt fast den andra har haft färre turer
    if tur()!=m:rond(False)
    fas('gissa');tv.wait_for_timeout(4300);assert rubrik()==f'Matchboll för {m}. Först till 5 filmer',rubrik();tv.screenshot(path='t1.png');rond(False)
    rond(False);fas('gissa');assert tur()==m;rond(True,nasta=False);assert filmer()[m]==5;T[m].wait_for_selector('text=Visa resultatet');assert 'Resultatet om' in tv.inner_text('#tvnasta') and 'Oavgjort' not in tv.inner_text('#app');T[m].click('#mnasta');fas('slut');tv.wait_for_timeout(500);x=tv.inner_text('.duk');assert 'Vinnare' in x and m in x and '5 filmer' in x,x;T[m].wait_for_selector('text=Du kom på plats');tv.screenshot(path='t2.png')
    # utmaningen kan också avgöra matchen. Revansch ger nya startfilmer med samma val, och ingen film finns på två ställen
    assert E('new Set(__prov.H.kast).size===__prov.H.kast.length'),'en film som lämnas tillbaka får inte ligga två gånger bland de spelade'
    T[m].click('#mrevansch');fas('gissa');s=sp();assert all(len(q['kort'])==1 for q in s.values()) and E('[__prov.H.lage,__prov.H.niva,__prov.H.mal,__prov.H.film]')==['tur','latt',5,1]
    assert E("(h=>new Set(h).size===h.length)([].concat(...__prov.H.sp.map(p=>p.kort),__prov.H.hog,__prov.H.kast,__prov.H.nu))")
    v=[x for x in T if x!=tur()][0];E("v=>{const H=__prov.H,F=__prov.F,p=H.sp.find(q=>q.n===v);while(p.kort.length<4){const i=H.hog.pop();p.tagna.push(i);p.kort.push(i)}p.kort.sort((a,b)=>F[a].y-F[b].y);return 0}",v);r=rond(False,True,nasta=False);assert r[1]==v and filmer()[v]==5 and f'{v} utmanade rätt och tar filmen' in tv.inner_text('#app');T[v].wait_for_selector('text=Visa resultatet');T[v].click('#mnasta');fas('slut')
    # fyra lag: går laget som skulle börja, börjar det av de andra som har den äldsta startfilmen
    for x in('Cim','Dan'):med(x)
    tv.wait_for_function('__prov.H.sp.length===4');A.click('#mrevansch');fas('gissa')
    for _ in range(2):
        tv.wait_for_function("document.querySelector('.tvfraga')?.textContent.includes('har den äldsta filmen och börjar')");s=sp();x=tur();assert ar(s[x]['kort'][0])==min(ar(q['kort'][0]) for q in s.values()) and rubrik().startswith(x),(x,rubrik())
        if len(s)<4:break
        r=E('__prov.H.r');T[x].evaluate("(async()=>{const k=await __prov.anslut(__prov.M.kod);await k.skicka('m',{id:__prov.M.id,a:'ga',r:__prov.M.d.r},{qos:1});k.end()})()");T.pop(x).context.close();tv.wait_for_function("r=>__prov.H.sp.length===3&&__prov.H.r>r&&__prov.H.fas==='gissa'",arg=r);tv.wait_for_timeout(300)
    # tre lag: raderna på tv:n ligger lika högt vid rätt och fel tills årtalet är framme
    def facit(ratt):
        fas('gissa');film();E("r=>{const H=__prov.H,p=H.sp.find(p=>p.id===H.akt),y=__prov.F[H.nu].y;p.svar.g=[...p.kort,0].map((_,g)=>g).find(g=>__prov.ratt(p.kort,g,y)===r);p.svar.klar=true}",ratt);fas('utmana');E("__prov.H.sp.forEach(p=>{if(p.id!==__prov.H.akt)p.svar.klar=true});0");fas('facit');tv.wait_for_timeout(700)
        ut=E("(()=>{const e=document.querySelector('.tvsp');return[Math.round(e.getBoundingClientRect().top),Math.round(e.getBoundingClientRect().height),e.style.getPropertyValue('--z'),document.querySelector('.tvhand').textContent.trim(),Date.now()-__prov.H.facitNar<1900]})()")
        tv.wait_for_function("Date.now()-__prov.H.facitNar>4100");assert tv.inner_text('.tvhand').strip()==('' if ratt else 'Ingen tog filmen') and E("getComputedStyle(document.querySelector('.tvhand')).visibility")=='visible';g=[*T.values()][0];g.wait_for_selector('#mnasta');g.click('#mnasta');return ut
    x,y=facit(True),facit(False);assert x==y and x[3]=='' and x[4],(x,y)
    # ett sparat spel från tiden då alla hade samma startfilmer börjar om i lobbyn, med lagen kvar
    fas('gissa');s=set(sp());E('__prov.H.start=[1,2,3];0');tv.wait_for_function("(JSON.parse(localStorage.getItem('premiaret-tv')).start||[]).length===3",timeout=9000);tv.reload();tv.click('#tvigen');tv.wait_for_function("window.__prov&&__prov.H&&__prov.H.fas==='lobby'");assert set(sp())==s and all(not q['kort'] and not q['tagna'] for q in sp().values());g=[*T.values()][0];g.wait_for_selector('#mstart');g.click('#mstart');fas('regler');assert all(len(q['kort'])==1 for q in sp().values()) and E('__prov.H.start')==[]
    # tv:n minns valen till nästa spel
    n3=tv.context.new_page();n3.goto(U);n3.click('#tv');n3.wait_for_selector('.kod');assert n3.evaluate('[__prov.H.lage,__prov.H.niva,__prov.H.mal,__prov.H.tid]')==['tur','latt',5,60]
    assert E("document.documentElement.scrollHeight<=innerHeight")
    assert not err,err
    print('TUREN OK, sidfel:',err);b.close()
