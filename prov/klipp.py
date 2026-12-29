# Filmklippen på tv:n, med en låtsad YouTube-spelare: mobilen först tills titeln är borta, pling, reklam som går klart, spärrat klipp, paus, omstart och läget utan klipp
from playwright.sync_api import sync_playwright
import os
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
YT='''window.__yt={segt:300,allreklam:false,adtid:4000,sparr:{},spelstopp:false,noll:false,vol:0,seek:0,dur:150,logg:[]};window.YT={Player:function(id,o){const e=document.getElementById(id),i=document.createElement('iframe');e.replaceWith(i);let s=5,t0=0,v='',p=0,bas=0,ad=0;const y=window.__yt;y.spol=x=>{bas=x;t0=Date.now()};
 this.loadVideoById=a=>{v=a.videoId;bas=a.startSeconds;y.start=a.startSeconds;s=-1;ad=0;y.logg.push(v);clearTimeout(p);if(y.spelstopp)return;if(y.allreklam){ad=Date.now();p=setTimeout(()=>{ad=0;s=1;bas=a.startSeconds;t0=Date.now()},y.adtid);return}p=setTimeout(()=>{if(y.sparr[v]){o.events.onError({data:150});return}s=1;bas=a.startSeconds;t0=Date.now()},y.sparr[v]?50:y.segt)};
 this.getPlayerState=()=>s;this.getCurrentTime=()=>ad?(Date.now()-ad)/1000:s===1?bas+(Date.now()-t0)/1000:s===2||(s===-1&&y.spelstopp&&!y.noll)?bas:0;this.getDuration=()=>y.dur;this.setVolume=x=>y.vol=x;this.stopVideo=()=>{clearTimeout(p);s=5;ad=0;y.logg.push('stopp')};
 this.pauseVideo=()=>{bas+=(Date.now()-t0)/1000;s=2};this.playVideo=()=>{y.spelstopp=false;if(s!==1){s=1;t0=Date.now()}};this.seekTo=x=>{y.seek++;bas=x;t0=Date.now()};setTimeout(()=>o.events.onReady({}),50)}};onYouTubeIframeAPIReady()'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");c.route('**/iframe_api',lambda r:r.fulfill(body=YT,content_type='text/javascript'));g=c.new_page();g.set_default_timeout(12000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    tv.wait_for_selector('text=Slå på ljudet')
    for n in ['Ada','Bo','Cim']:
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
    E('__prov.H.due=false;0');A,B,C=T;fas=lambda f,t=12000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t);tv.screenshot(path='f0.png')
    syns=lambda:E("(c=>c.visibility==='visible'&&c.opacity==='1')(getComputedStyle(document.querySelector('#bio')))")
    def synlig(): # YouTubes krav: hel, minst 480 gånger 270, i vanlig storlek, inget ovanpå och möjlig att klicka på
        r=E('''()=>{const b=document.querySelector('#bio'),f=b.querySelector('iframe'),r=b.getBoundingClientRect(),q=f.getBoundingClientRect(),ut=[];for(let x=.02;x<1;x+=.12)for(let y=.02;y<1;y+=.12){const e=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);if(!e||e.tagName!=='IFRAME')ut.push(e&&e.className)}return{ut,w:q.width,h:q.height,skala:q.height/f.offsetHeight,lika:Math.abs(q.width-r.width)<2&&Math.abs(q.height-r.height)<2&&q.left>=0&&q.top>=0&&q.right<=innerWidth&&q.bottom<=innerHeight}}''')
        assert not r['ut'] and r['lika'] and syns() and r['w']>=479 and r['h']>=269 and abs(r['skala']-1)<.01,r
    def nasta(): # facit och vidare till nästa film
        E('__prov.H.film=1;__prov.H.till=0');fas('facit');tv.wait_for_timeout(1750);A.click('#mnasta');tv.wait_for_function("__prov.H.fas!=='facit'")
    assert not A.query_selector('#mlage-maskin')
    E("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0");A.click('#mniva-medel');A.wait_for_selector('#mniva-medel[aria-pressed=true]');E('__prov.H.tid=60')
    A.click('#mstart');fas('ladda');assert E("__prov.H.hog.concat(__prov.H.nu).every(i=>__prov.F[i].k.length)"),'bara filmer med klipp'
    assert E("__prov.H.sp.every(p=>p.kort.length===5&&p.kort.join()===__prov.H.sp[0].kort.join()&&p.kort.every(i=>!__prov.F[i].k.length))"),'samma startkort till alla, och de tar inga klipp'
    # först säger tv:n och mobilen till att titta i mobilen, sedan laddas klippet fullt synligt och med fullt ljud, och när titeln är borta startar klockan
    assert not syns() and 'Titta i mobilen' in tv.inner_text('.scen') and not E('__yt.logg.length')
    A.wait_for_selector('text=Titta inte på tv:n än');assert A.inner_text('#mupp') in '…';tv.wait_for_function("__yt.logg.length===1");synlig();assert E('__yt.vol')==100;tv.wait_for_function('__prov.H.rull>0');t0=E('Date.now()');synlig()
    A.wait_for_function("/^[1-5]$/.test(document.getElementById('mupp').textContent)");A.screenshot(path='f2.png');tv.screenshot(path='f1.png');titel=E('__prov.F[__prov.H.nu].t');assert titel not in tv.inner_text('#app') and titel not in A.inner_text('#app')
    fas('gissa');assert E('__yt.vol')==100 and E('Date.now()')-t0>4300 and E('__prov.H.till-Date.now()')>58500;synlig();A.wait_for_selector('text=Titta på tv:n nu!')
    A.wait_for_selector('#svep');A.screenshot(path='f3.png');tv.screenshot(path='f4.png')
    f=E('__prov.F[__prov.H.nu]');assert not E("document.getElementById('tvtext').textContent")
    E('__prov.H.till-=20000');tv.wait_for_function("t=>document.getElementById('tvtext').textContent===t",arg=f['c']);A.wait_for_function("t=>document.getElementById('mled').textContent===t",arg=f['c']);assert titel not in tv.inner_text('#app')
    # medel: platsen och filmens namn eller regissören
    assert 'och Namn eller Regissör' in tv.inner_text('.krav').replace('\n',' ')
    for g in T:
        while g.query_selector('#svep'):g.click('#mfore' if f['y']<=int(g.inner_text('#svep .ar')) else '#mefter');g.wait_for_timeout(60)
    A.fill('#mf-t',f['t']);A.screenshot(path='f5.png')
    B.fill('#mf-rg',f['d'].split(' och ')[0].replace(' m.fl.',''));C.wait_for_selector('text=Skriv namnet eller regissören.');C.wait_for_timeout(500);assert not A.inner_text('#msnart') and not B.inner_text('#msnart')
    assert E('__yt.seek')==0
    for g in T:g.click('#mklar')
    fas('facit');S=E('__prov.H.sp');r=[q['res'] for q in S]
    assert r[0]['ti'] and not r[0]['re'] and r[0]['tog'] and len(S[0]['kort'])==6,S[0]
    assert r[1]['ok'] and r[1]['re'] and not r[1]['ti'] and r[1]['tog'] and len(S[1]['kort'])==6 and r[2]['ok'] and not r[2]['tog'] and len(S[2]['kort'])==5,r
    C.wait_for_selector('text=Rätt plats, men du behövde namnet eller regissören också.')
    A.wait_for_selector('text=Du tog filmen');assert A.inner_text('.delar .matt')=='Regissör' and B.inner_text('.delar .matt')=='Namn' and not C.query_selector('.delar .matt'),'det som inte behövdes är varken rätt eller fel';A.wait_for_selector('text=Du har 1 film, plats 1 av 3.');tv.wait_for_timeout(700);assert E('__yt.vol')==35;synlig();tv.screenshot(path='f6.png');A.screenshot(path='f7.png')
    E('__yt.spol(139)');tv.wait_for_timeout(600);assert E('__yt.seek')==1,'klippet börjar om under facit'
    A.click('#mnasta');fas('ladda');tv.wait_for_timeout(300);assert not syns() and E('__yt.logg.slice(-1)[0]')=='stopp','gamla klippet ska bort';fas('gissa')
    # svår: inga ledtrådar så länge klippet går, och både namnet och regissören måste vara rätt
    E("__prov.H.niva='svar'");E('__prov.H.till-=50000');tv.wait_for_timeout(500);assert E("document.getElementById('tvtext').textContent+document.getElementById('tvmer').textContent")=='';f=E('__prov.F[__prov.H.nu]')
    for g in T:
        g.wait_for_selector('#svep')
        while g.query_selector('#svep'):g.click('#mfore' if f['y']<=int(g.inner_text('#svep .ar')) else '#mefter');g.wait_for_timeout(60)
    E('__prov.H.till=Date.now()+30000');assert A.inner_text('#mled')=='';A.fill('#mf-t',f['t']);A.fill('#mf-rg',f['d'].split(' och ')[0].replace(' m.fl.',''));B.fill('#mf-t',f['t']);B.fill('#mf-rg','Fel Person');C.wait_for_timeout(600);[g.click('#mklar') for g in T];fas('facit')
    assert E('__prov.H.sp.map(p=>p.res.tog)')==[True,False,False];B.wait_for_selector('text=Rätt plats, men regissören blev fel.');C.wait_for_selector('text=Rätt plats, men du behövde namnet och regissören också.');E("__prov.H.niva='medel'");nr=E('__prov.H.r');A.click('#mnasta');tv.wait_for_function('n=>__prov.H.r>n',arg=nr);fas('gissa')
    # paus: spelaren tas bort, annars visar YouTube titeln
    B.wait_for_selector('#mpaus');B.click('#mpaus');tv.wait_for_function("__prov.H.paus!=null&&__prov.H.klipp===''");tv.wait_for_timeout(300);assert not syns() and E('__yt.logg.slice(-1)[0]')=='stopp';B.click('#mpaus');tv.wait_for_function('__prov.H.paus==null');assert E('__prov.F[__prov.H.nu].c')in tv.inner_text('#tvtext')
    # klippet stannar: medan bilden är liten startas det om, under gissningen tas det bort eftersom YouTube visar titeln
    E("window.__steg=0;window.__n=setInterval(()=>{const H=__prov.H;if(__steg===0&&H.fas==='ladda'&&H.rull){__prov.yt().pauseVideo();__steg=1}else if(__steg===1&&H.rull===0)__steg=2;else if(__steg===2&&H.rull>0){__steg=3;clearInterval(__n)}},20);0")
    nasta();fas('gissa');assert E('__steg')==3 and syns(),E('JSON.stringify([__steg,__prov.H.fas,__prov.H.rull,__prov.H.klipp,__prov.yt().getPlayerState(),__yt.logg.slice(-4)])')
    E('__prov.yt().pauseVideo()');tv.wait_for_function("__prov.H.klipp===''");assert not syns() and E('__prov.H.fas')=='gissa'
    # klippet tar slut: ingen spolning, ledtråd i stället
    nasta();fas('gissa');n=E('__yt.seek');E('__yt.spol(139)');tv.wait_for_function("__prov.H.klipp===''");assert E('__yt.seek')==n and not syns() and E('__prov.H.fas')=='gissa'
    # klipp med start och slut: börjar på rätt ställe och bryts före titeln
    E("__prov.F.forEach(f=>{if(f.k.length)f.k=[f.k[0].slice(0,11)+'@26-62']})");nasta();fas('gissa');assert E('__yt.start')==26 and E('__prov.H.klipp').endswith('@26-62');E('__yt.spol(61)');tv.wait_for_timeout(400);assert E('__prov.H.klipp');tv.wait_for_function("__prov.H.klipp===''");assert not syns() and E('__prov.H.fas')=='gissa'
    # når klippet sitt slut i facit innan titeln är framme släcks bilden, för titeln eller året kan komma efter
    nasta();fas('gissa');tv.wait_for_timeout(400);assert syns();E('__yt.spol(60.6);__prov.H.till=0;0');fas('facit');tv.wait_for_timeout(300);assert syns();tv.wait_for_timeout(1500);assert not syns() and tv.inner_text('#tvtitel')=='Så svarade ni' and E('__prov.yt().getPlayerState()')==2,'klippet står still medan bilden är släckt';tv.wait_for_function("Date.now()-__prov.H.facitNar>4300");assert syns() and E('__prov.yt().getPlayerState()')==1 and tv.inner_text('#tvtitel')==E('__prov.F[__prov.H.nu].t')
    tv.reload();tv.click('#tvigen');tv.wait_for_function('__prov.yt()&&__prov.H')
    # spärrade klipp byts direkt, utan att klockan startar
    E("__prov.F.forEach(f=>f.k.slice(0,1).forEach(v=>__yt.sparr[v.slice(0,11)]=1))");nasta();fas('gissa',30000);i=E('__prov.H.klipp');assert i=='' or not E(f"__yt.sparr['{i[:11]}']"),i;assert E("(h=>new Set(h).size===h.length)(__prov.H.hog.concat(__prov.H.kast,__prov.H.nu))"),'ingen film dubbleras'
    # reklam får alltid gå klart, även en lång: samma klipp, full storlek, fullt ljud, ingen klocka, och mobilen kan inte hoppa över den
    E("__yt.sparr={};__prov.fel();__yt.allreklam=true;__yt.adtid=24000");nasta();fas('ladda');k=E('__prov.H.klipp');n=E('__yt.logg.length');A.wait_for_selector('text=Först lite reklam',timeout=9000);assert 'reklam' in tv.inner_text('#tvhjalp') and tv.is_hidden('#tvspela');synlig();tv.screenshot(path='f12.png');A.screenshot(path='f13.png')
    tv.wait_for_timeout(9000);assert not A.query_selector('#mutan');A.evaluate("__prov.anslut(__prov.M.kod).then(c=>c.skicka('m',{id:__prov.M.id,a:'utan',r:__prov.M.d.r}))");tv.wait_for_timeout(11000);assert tv.is_hidden('#tvspela') and 'reklam' in tv.inner_text('#tvhjalp') and 'reklam' in A.inner_text('#app') and not E('__prov.H.tryck'),'inget tryck får begäras under en lång reklam';assert E('__prov.H.fas')=='ladda' and E('__prov.H.klipp')==k and E('__yt.vol')==100;synlig()
    fas('gissa',20000);assert E('__prov.H.klipp')==k and E('__prov.H.byten')==0 and not E('__prov.H.reklam') and E("__yt.logg.slice(-1)[0]")==k[:11];E("__yt.allreklam=false")
    # tv:n laddas om mitt i: titeln får inte visas igen, men nästa film har klipp
    nasta();fas('gissa');assert E('__prov.H.klipp');tv.reload();tv.click('#tvigen');tv.wait_for_function('__prov.yt()&&__prov.H');tv.wait_for_timeout(900);assert E('__prov.H.klipp')=='' and not syns() and E('__prov.H.fas')=='gissa';nasta();fas('gissa');assert E('__prov.H.klipp')
    # och under ladda
    nasta();fas('ladda');tv.wait_for_timeout(3300);tv.reload();tv.click('#tvigen');fas('gissa',30000)
    # litet urval: filmer med klipp ligger överst, sedan de utan
    r=E('''()=>{const H=__prov.H,F=__prov.F,sett=JSON.parse(localStorage.getItem('premiaret-v1-sett')||'[]');H.fas='lobby';H.pack='sv';H.lage='alla';return sett}''');A.wait_for_selector('#mstart');A.click('#mstart');fas('ladda')
    r=E('''()=>{const H=__prov.H,F=__prov.F,sett=JSON.parse(localStorage.getItem('premiaret-v1-sett')).slice(0,-1),o=H.hog.concat(H.nu).reverse().map(i=>F[i].k.length?0:1),forst=H.hog.concat(H.nu).reverse().slice(0,3).map(i=>sett.includes(i));return[o.every((x,n)=>!n||o[n-1]<=x),o.filter(x=>x===0).length,o.filter(x=>x===1).length,forst]}''');assert r[0] and r[1]>=5 and r[2]>=20,r
    fas('gissa',30000)
    # klippet kommer aldrig: klockan startar ändå, och efter två i rad vilar klippen
    E("__yt.segt=1e6");nasta();fas('ladda');tv.wait_for_timeout(3200);E('__prov.H.laddar-=60000;__prov.H.ror-=20000');fas('gissa');assert E('__prov.H.klipp')=='' and E("__prov.F[__prov.H.nu].c") in tv.inner_text('#tvtext')
    nasta();fas('ladda');tv.wait_for_timeout(3200);E('__prov.H.ror-=9000;__prov.H.laddar-=9000');B.click('#mutan');fas('gissa');nasta();tv.wait_for_timeout(300);assert E('__prov.H.fas')=='gissa' and E('__prov.H.klipp')=='','två stillastående i rad ska vila klippen'
    # efter fyra filmer utan klipp provas det igen av sig självt
    E("__yt.segt=300");[nasta()or fas('gissa')for _ in range(3)];assert E('__prov.H.klipp')=='';nasta();fas('ladda');fas('gissa');assert E('__prov.H.klipp') and syns()
    # webbläsaren stoppar ljudet: tv:n och mobilerna ber om ett tryck, tv:n väntar längre, och knappen startar klippet
    E("__yt.spelstopp=true");nasta();fas('ladda');assert tv.is_hidden('#tvspela');A.wait_for_selector('text=Tryck på Starta klippet på tv:n');tv.wait_for_selector('#tvspela');assert 'väntar på ett tryck' in tv.inner_text('#tvhjalp') and E("document.activeElement.id")=='tvspela';synlig();tv.screenshot(path='f10.png');A.screenshot(path='f11.png')
    E('__prov.H.laddar-=60000;__prov.H.ror-=20000');tv.wait_for_timeout(700);assert E('__prov.H.fas')=='ladda' and E('__prov.H.klipp');tv.keyboard.press('Enter');tv.wait_for_function('__prov.H.rull>0');tv.wait_for_selector('#tvspela',state='hidden');A.wait_for_selector('text=Titta inte på tv:n än');fas('gissa');assert E('__prov.H.klipp') and syns()
    # hjälper inte knappen får man trycka i själva rutan
    E("window.__spela=__prov.yt().playVideo;__prov.yt().playVideo=()=>{};__yt.spelstopp=true");nasta();fas('ladda');tv.wait_for_selector('#tvspela');tv.click('#tvspela');tv.wait_for_selector('text=Hjälpte det inte?');synlig();E("__prov.yt().playVideo=__spela;__spela()");fas('gissa');synlig()
    # säger spelaren inte var klippet står kommer knappen först efter sex sekunder, och utan tryck gäller den vanliga tiden
    E("__yt.spelstopp=true;__yt.noll=true");nasta();fas('ladda');tv.wait_for_function('__yt.logg.length&&__prov.H.fas==="ladda"');tv.wait_for_timeout(4800);assert tv.is_hidden('#tvspela') and not E('__prov.H.tryck');tv.wait_for_selector('#tvspela');assert E('__prov.H.tryck')==1;E('__prov.H.laddar-=60000;__prov.H.ror-=20000');fas('gissa');assert E('__prov.H.klipp')=='';E("__yt.spelstopp=false;__yt.noll=false")
    nasta();fas('ladda');assert tv.is_hidden('#tvspela');tv.wait_for_timeout(4200);assert not E('__prov.H.tryck');fas('gissa')
    E("__prov.H.lage='tur';__prov.H.sp.forEach(p=>{p.kort=p.kort.slice(0,3);p.tagna=[]});0");nasta();fas('ladda');a=E("__prov.H.sp.findIndex(p=>p.id===__prov.H.akt)");assert 'har turen' in tv.inner_text('.bio');fas('gissa');g=T[a];g.wait_for_selector('#svep')
    while g.query_selector('#svep'):g.click('#mfore');g.wait_for_timeout(60)
    g.wait_for_timeout(520);g.click('#mklar');fas('utmana');synlig();tv.screenshot(path='f9.png');E("__prov.H.lage='alla'");nasta();fas('gissa')
    # en liten tv: spelaren får aldrig bli mindre än YouTube tillåter
    E("document.fullscreenElement&&document.exitFullscreen()");tv.wait_for_timeout(200)
    tv.set_viewport_size({'width':960,'height':540});tv.wait_for_timeout(600);synlig();tv.set_viewport_size({'width':1280,'height':720})
    # tio spelare får plats
    E("while(__prov.H.sp.length<10)__prov.H.sp.push(Object.assign(JSON.parse(JSON.stringify(__prov.H.sp[0])),{id:'x'+__prov.H.sp.length+'aaaaaa',n:'Spelare '+__prov.H.sp.length,f:__prov.H.sp.length,sen:Date.now()+1e6}));0");tv.wait_for_timeout(4500);synlig();q=E("[...document.querySelectorAll('.tvsp>div')].map(e=>e.getBoundingClientRect().bottom)");assert len(q)==10 and max(q)<=705,q;tv.screenshot(path='f8.png')
    E("document.fullscreenElement&&document.exitFullscreen()");tv.wait_for_timeout(200)
    tv.set_viewport_size({'width':960,'height':540});tv.wait_for_timeout(600);synlig();tv.set_viewport_size({'width':1280,'height':720})
    E("__prov.H.sp.splice(3);__prov.H.sp[0].tagna=Array(20).fill(__prov.H.sp[0].kort[0]);__prov.H.mal=10;__prov.H.film=10;0");E('__prov.H.till=0');fas('facit');tv.wait_for_timeout(1750);A.wait_for_selector('text=Visa resultatet');A.click('#mnasta');fas('slut');tv.wait_for_timeout(600);assert not syns() and E("__yt.logg.slice(-1)[0]")=='stopp'
    # nej till klipp: inget hämtas från YouTube, och reglerna talar om ledtrådar. Valet går att ändra
    n=ny(1280,720);yt=[];n.on('request',lambda q:'youtube' in q.url and yt.append(q.url));n.goto(U);n.click('#tv');n.wait_for_selector('text=YouTubes villkor');n.screenshot(path='f14.png');n.click('#tvnej');n.wait_for_selector('.kod');n.wait_for_timeout(600);assert 'ledtrådar i stället för filmklipp' in n.inner_text('.tvinfo') and 'Läs ledtråden' in n.inner_text('.tvregler') and not yt,yt
    n.reload();n.wait_for_timeout(400);assert not yt and 'Filmklipp är av' in n.inner_text('#app');n.screenshot(path='f15.png');n.click('#tvval');n.click('#tvja');n.wait_for_selector('text=Filmklipp är på');n.wait_for_timeout(500);assert yt
    # allt som skickas är låst med koden: varken namn eller läge går att läsa på servern
    # läser tills det egna rummet har varit med, högst tio sekunder. Andra rum från samma prov kan komma först
    las="(k)=>new Promise(o=>{const c=mqtt.connect('ws://127.0.0.1:8899'),ut=[],klar=()=>{clearTimeout(t);c.end(true);o(ut)},t=setTimeout(klar,10000);c.on('connect',()=>c.subscribe('premiaret-yv8/#'));c.on('message',(a,m)=>{ut.push([a,m.toString()]);if(ut.length>3&&ut.some(x=>x[0].includes(k)))klar()})})"
    r=(n if n.evaluate('!!window.mqtt') else tv).evaluate(las,kod[:4])
    assert all('Ada' not in m and '{' not in m and kod[4:] not in a+m and kod[4:8] not in a+m for a,m in r) and any(kod[:4] in a for a,m in r) and len(r)>3,r
    assert not err,err
    print('KLIPPEN OK, sidfel:',err);b.close()
