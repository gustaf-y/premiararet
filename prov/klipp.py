# Filmklippen på tv:n, med en låtsad YouTube-spelare: titta ner, pling, reklam, spärrat klipp, paus, omstart och läget utan klipp
from playwright.sync_api import sync_playwright
import os
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
YT='''window.__yt={segt:300,reklam:{},allreklam:false,sparr:{},vol:0,seek:0,dur:150,logg:[]};window.YT={Player:function(id,o){const e=document.getElementById(id),i=document.createElement('iframe');e.replaceWith(i);let s=5,t0=0,v='',p=0,bas=0,ad=0;const y=window.__yt;y.spol=x=>{bas=x;t0=Date.now()};
 this.loadVideoById=a=>{v=a.videoId;y.start=a.startSeconds;s=-1;ad=0;y.logg.push(v);clearTimeout(p);if(y.allreklam||y.reklam[v]){ad=Date.now();return}p=setTimeout(()=>{if(y.sparr[v]){o.events.onError({data:150});return}s=1;bas=a.startSeconds;t0=Date.now()},y.sparr[v]?50:y.segt)};
 this.getPlayerState=()=>s;this.getCurrentTime=()=>ad?(Date.now()-ad)/1000:s===1?bas+(Date.now()-t0)/1000:s===2?bas:0;this.getDuration=()=>y.dur;this.setVolume=x=>y.vol=x;this.stopVideo=()=>{clearTimeout(p);s=5;ad=0;y.logg.push('stopp')};
 this.pauseVideo=()=>{bas+=(Date.now()-t0)/1000;s=2};this.playVideo=()=>{if(s!==1){s=1;t0=Date.now()}};this.seekTo=x=>{y.seek++;bas=x;t0=Date.now()};setTimeout(()=>o.events.onReady({}),50)}};onYouTubeIframeAPIReady()'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.route('**/fonts.*/**',lambda r:r.abort());c.route('**/iframe_api',lambda r:r.fulfill(body=YT,content_type='text/javascript'));g=c.new_page();g.set_default_timeout(12000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    tv.wait_for_selector('text=Slå på ljudet')
    for n in ['Ada','Bo','Cim']:
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
    A,B,C=T;fas=lambda f,t=12000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t);tv.screenshot(path='f0.png')
    syns=lambda:E("getComputedStyle(document.querySelector('#bio')).visibility==='visible'")
    def synlig(): # inget får ligga ovanpå spelaren
        r=E('''()=>{const r=document.querySelector('#bio').getBoundingClientRect(),ut=[];for(let x=.02;x<1;x+=.12)for(let y=.02;y<1;y+=.12){const e=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);if(!e||e.tagName!=='IFRAME')ut.push(e&&e.className)}return{ut,w:r.width,h:r.height}}''')
        assert not r['ut'] and r['w']>=480 and r['h']>=270 and syns(),r
    def nasta(): # facit och vidare till nästa film
        E('__prov.H.till=0');fas('facit');tv.wait_for_timeout(1750);A.click('#mnasta');tv.wait_for_function("__prov.H.fas!=='facit'")
    assert not A.query_selector('#mlage-maskin')
    A.click('#mstart');fas('ladda');assert E("__prov.H.hog.concat(__prov.H.nu).every(i=>__prov.F[i].k.length)"),'bara filmer med klipp'
    assert E("__prov.H.sp.every(p=>!__prov.F[p.kort[0]].k.length)"),'startkorten tar inga klipp'
    # först tittar alla ner, sedan börjar klippet, och först när titeln är borta startar klockan
    assert not syns() and 'Titta ner på mobilen' in tv.inner_text('.scen') and E('__yt.logg.length')==0
    A.wait_for_selector('text=Titta hit!');assert A.inner_text('#mupp') in '…';tv.wait_for_function("__yt.logg.length===1");synlig();assert E('__yt.vol')==4,'nästan tyst tills filmen rullar';t0=E('Date.now()')
    A.wait_for_function("/^[1-5]$/.test(document.getElementById('mupp').textContent)");A.screenshot(path='f2.png');tv.screenshot(path='f1.png');titel=E('__prov.F[__prov.H.nu].t');assert titel not in tv.inner_text('#app') and titel not in A.inner_text('#app')
    fas('gissa');assert E('__yt.vol')==100 and E('Date.now()')-t0>4700 and E('__prov.H.till-Date.now()')>58500;synlig()
    A.wait_for_selector('#svep');A.wait_for_selector('text=Titta upp!');A.screenshot(path='f3.png');tv.screenshot(path='f4.png')
    f=E('__prov.F[__prov.H.nu]');assert not E("document.getElementById('tvtext').textContent")
    E('__prov.H.till-=20000');tv.wait_for_function("t=>document.getElementById('tvtext').textContent===t",arg=f['c']);A.wait_for_function("t=>document.getElementById('mled').textContent===t",arg=f['c']);assert titel not in tv.inner_text('#app')
    # titel, regissör och exakt år
    for g in T:
        while g.query_selector('#svep'):g.click('#mfore' if f['y']<=int(g.inner_text('#svep .ar')) else '#mefter');g.wait_for_timeout(60)
    A.fill('#mtitel',str(f['y']));A.click('[data-a=mtag]');A.wait_for_selector(f"text=År: {f['y']}");A.fill('#mtitel',f['d'].split(' och ')[0].replace(' m.fl.',''));A.wait_for_selector('[data-a=mtag]');A.screenshot(path='f5.png')
    B.fill('#mtitel',str(f['y']-1));C.fill('#mtitel',f['t']);C.wait_for_timeout(500)
    assert E('__yt.seek')==0
    for g in T:g.click('#mklar')
    fas('facit');S=E('__prov.H.sp');r=[q['res'] for q in S]
    assert r[0]['ex'] and r[0]['re'] and S[0]['stj']==5,S[0]
    assert not r[1]['ex'] and S[1]['stj']==2 and r[2]['ti'] and S[2]['stj']==3,r
    A.wait_for_selector('text=Exakt rätt år, två stjärnor till');tv.wait_for_timeout(2300);assert E('__yt.vol')==35;synlig();tv.screenshot(path='f6.png');A.screenshot(path='f7.png')
    E('__yt.spol(139)');tv.wait_for_timeout(600);assert E('__yt.seek')==1,'klippet börjar om under facit'
    A.click('#mnasta');fas('ladda');tv.wait_for_timeout(300);assert not syns(),'gamla klippet ska bort';fas('gissa')
    # paus: spelaren tas bort, annars visar YouTube titeln
    B.wait_for_selector('#mhj');B.click('#mhj');B.click('#mpaus');tv.wait_for_function("__prov.H.paus!=null&&__prov.H.klipp===''");tv.wait_for_timeout(300);assert not syns() and E('__yt.logg.slice(-1)[0]')=='stopp';B.click('#mpaus');tv.wait_for_function('__prov.H.paus==null');assert E('__prov.F[__prov.H.nu].c')in tv.inner_text('#tvtext')
    # klippet stannar: medan alla tittar ner startas det om, under gissningen tas det bort eftersom YouTube visar titeln
    nasta();fas('ladda');tv.wait_for_function('__prov.H.rull>0');E('__prov.yt().pauseVideo()');tv.wait_for_function('__prov.H.rull===0');tv.wait_for_function('__prov.H.rull>0');fas('gissa');assert syns()
    E('__prov.yt().pauseVideo()');tv.wait_for_function("__prov.H.klipp===''");assert not syns() and E('__prov.H.fas')=='gissa'
    # klippet tar slut: ingen spolning, ledtråd i stället
    nasta();fas('gissa');n=E('__yt.seek');E('__yt.spol(139)');tv.wait_for_function("__prov.H.klipp===''");assert E('__yt.seek')==n and not syns() and E('__prov.H.fas')=='gissa'
    # klipp med start och slut: börjar på rätt ställe och bryts före titeln
    E("__prov.F.forEach(f=>{if(f.k.length)f.k=[f.k[0].slice(0,11)+'@26-62']})");nasta();fas('gissa');assert E('__yt.start')==26 and E('__prov.H.klipp').endswith('@26-62');E('__yt.spol(61)');tv.wait_for_timeout(400);assert E('__prov.H.klipp');tv.wait_for_function("__prov.H.klipp===''");assert not syns() and E('__prov.H.fas')=='gissa'
    tv.reload();tv.click('#tvigen');tv.wait_for_function('__prov.yt()&&__prov.H')
    # reklam och spärrade klipp byts direkt, utan att klockan startar
    E("__prov.F.forEach(f=>f.k.slice(0,1).forEach(v=>__yt.reklam[v.slice(0,11)]=1))");nasta();fas('gissa',30000);i=E('__prov.H.klipp');assert i=='' or not E(f"__yt.reklam['{i[:11]}']"),i;assert E("(h=>new Set(h).size===h.length)(__prov.H.hog.concat(__prov.H.kast,__prov.H.nu))"),'ingen film dubbleras'
    E("__yt.reklam={};__prov.fel();__prov.F.forEach(f=>f.k.slice(0,1).forEach(v=>__yt.sparr[v.slice(0,11)]=1))");nasta();fas('gissa',30000);i=E('__prov.H.klipp');assert i=='' or not E(f"__yt.sparr['{i[:11]}']"),i
    E("__yt.sparr={};__prov.fel();__yt.allreklam=true");nasta();t0=E('Date.now()');fas('gissa',30000);assert E('__prov.H.klipp')=='' and E('__prov.H.byten')>=3 and E('Date.now()')-t0<20000 and E("__prov.F[__prov.H.nu].c") in tv.inner_text('#tvtext');assert E("Object.keys(JSON.parse(localStorage.getItem('premiaret-reklam'))).length")>=3,'tv:n kommer ihåg vilka klipp som visade reklam';E("__yt.allreklam=false;__prov.fel()")
    # tv:n laddas om mitt i: titeln får inte visas igen, men nästa film har klipp
    nasta();fas('gissa');assert E('__prov.H.klipp');tv.reload();tv.click('#tvigen');tv.wait_for_function('__prov.yt()&&__prov.H');tv.wait_for_timeout(900);assert E('__prov.H.klipp')=='' and not syns() and E('__prov.H.fas')=='gissa';nasta();fas('gissa');assert E('__prov.H.klipp')
    # och under ladda
    nasta();fas('ladda');tv.wait_for_timeout(3300);tv.reload();tv.click('#tvigen');fas('gissa',30000)
    # litet urval: osedda filmer med klipp ligger överst, sedan osedda utan
    r=E('''()=>{const H=__prov.H,F=__prov.F,sett=JSON.parse(localStorage.getItem('premiaret-v1-sett')||'[]');H.fas='lobby';H.pack='sv';H.lage='alla';return sett}''');A.wait_for_selector('#mstart');A.click('#mstart');fas('ladda')
    r=E('''()=>{const H=__prov.H,F=__prov.F,sett=JSON.parse(localStorage.getItem('premiaret-v1-sett')).slice(0,-1),o=H.hog.concat(H.nu).reverse().map(i=>sett.includes(i)?2:F[i].k.length?0:1);return[o.every((x,n)=>!n||o[n-1]<=x),o.filter(x=>x===0).length,o.filter(x=>x===1).length]}''');assert r[0] and r[1]>=5 and r[2]>=20,r
    fas('gissa',30000)
    # klippet kommer aldrig: klockan startar ändå, och efter två i rad stängs klippen av
    E("__yt.segt=1e6");nasta();fas('ladda');tv.wait_for_timeout(3200);E('__prov.H.laddar-=20000');fas('gissa');assert E('__prov.H.klipp')=='' and E("__prov.F[__prov.H.nu].c") in tv.inner_text('#tvtext')
    nasta();fas('ladda');tv.wait_for_timeout(3200);B.evaluate('__prov.M.fnar-=10000');B.click('#mutan');fas('gissa');nasta();tv.wait_for_timeout(300);assert E('__prov.H.fas')=='gissa' and E('__prov.H.klipp')=='','två stillastående i rad ska vila klippen'
    # efter fyra filmer utan klipp provas det igen av sig självt
    E("__yt.segt=300");[nasta()or fas('gissa')for _ in range(3)];assert E('__prov.H.klipp')=='';nasta();fas('ladda');fas('gissa');assert E('__prov.H.klipp') and syns()
    # ett klipp som fastnar laddas om en gång
    E("__yt.segt=1e6");nasta();fas('ladda');n=E('__yt.logg.length');tv.wait_for_function('n=>__yt.logg.length>n',arg=n);n=E('__yt.logg.length');E("__yt.segt=300");fas('gissa',15000);assert E('__yt.logg.length')==n+1 and E('__yt.logg[__yt.logg.length-1]')==E('__yt.logg[__yt.logg.length-2]') and E('__prov.H.klipp')
    # fönstret ligger bakom något annat: mobilerna säger till, det räknas inte, och klippet kommer när fönstret är framme
    dold=lambda x:E("x=>Object.defineProperty(document,'hidden',{configurable:true,get:()=>x})",x)
    E("__yt.segt=1e6");nasta();fas('ladda');dold(True);A.wait_for_selector('text=Ta fram spelet på tv:n');A.screenshot(path='f10.png');E('__prov.H.laddar-=20000');fas('gissa');assert E('__prov.H.klipp')==''
    nasta();fas('ladda');E('__prov.H.laddar-=20000');fas('gissa');nasta();fas('ladda');assert E('__prov.H.klipp'),'fönster bakom något annat räknas inte som miss'
    tv.wait_for_timeout(3200);dold(False);E("__yt.segt=300");A.wait_for_selector('text=Titta hit!');fas('gissa',9000);assert E('__prov.H.klipp') and syns()
    # samma sak när webbläsaren bara ritar en bild i sekunden
    E("window.__raf=requestAnimationFrame;window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),1000);0");tv.wait_for_function('__prov.H.bak===true');E("window.requestAnimationFrame=window.__raf;0");tv.wait_for_function('__prov.H.bak===false')
    assert E('__prov.H.klipp') and syns() and E('__prov.H.fas')=='gissa','klippet som redan rullar rörs inte'
    E("__prov.H.lage='tur'");nasta();fas('ladda');a=E("__prov.H.sp.findIndex(p=>p.id===__prov.H.akt)");assert 'har turen' in tv.inner_text('.bio');fas('gissa');g=T[a];g.wait_for_selector('#svep')
    while g.query_selector('#svep'):g.click('#mfore');g.wait_for_timeout(60)
    g.wait_for_timeout(520);E("__prov.H.sp.forEach(p=>p.stj=3)");g.click('#mklar');fas('utmana');synlig();tv.screenshot(path='f9.png');E("__prov.H.lage='alla'");nasta();fas('gissa')
    # en liten tv: spelaren får aldrig bli mindre än YouTube tillåter
    E("document.fullscreenElement&&document.exitFullscreen()");tv.wait_for_timeout(200)
    tv.set_viewport_size({'width':960,'height':540});tv.wait_for_timeout(600);synlig();tv.set_viewport_size({'width':1280,'height':720})
    # tio spelare får plats
    E("while(__prov.H.sp.length<10)__prov.H.sp.push(Object.assign(JSON.parse(JSON.stringify(__prov.H.sp[0])),{id:'x'+__prov.H.sp.length+'aaaaaa',n:'Spelare '+__prov.H.sp.length,f:__prov.H.sp.length,sen:Date.now()+1e6}));0");tv.wait_for_timeout(4500);synlig();q=E("[...document.querySelectorAll('.tvsp>div')].map(e=>e.getBoundingClientRect().bottom)");assert len(q)==10 and max(q)<=705,q;tv.screenshot(path='f8.png')
    E("document.fullscreenElement&&document.exitFullscreen()");tv.wait_for_timeout(200)
    tv.set_viewport_size({'width':960,'height':540});tv.wait_for_timeout(600);synlig();tv.set_viewport_size({'width':1280,'height':720})
    E("__prov.H.sp.splice(3);__prov.H.sp[0].kort=__prov.H.sp[0].kort.concat([0,1,2,3,4,5,6]);0");nasta();fas('slut');tv.wait_for_timeout(600);assert not syns() and E("__yt.logg.slice(-1)[0]")=='stopp'
    assert not err,err
    print('KLIPPEN OK, sidfel:',err);b.close()
