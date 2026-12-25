# Filmklippen på tv:n, med en låtsad YouTube-spelare: reklam, spärrat klipp, paus, omstart och läget utan klipp
from playwright.sync_api import sync_playwright
import os,re
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
YT='''window.__yt={reklam:1500,sparr:{},vol:0,seek:0,logg:[]};window.YT={Player:function(id,o){const e=document.getElementById(id),i=document.createElement('iframe');e.replaceWith(i);let s=-1,t0=0,v='',st=0,p=0,bas=0,dur=150;const y=window.__yt;y.spol=x=>{bas=x;t0=Date.now()};
 this.loadVideoById=a=>{v=a.videoId;st=a.startSeconds;s=-1;y.logg.push(v);clearTimeout(p);p=setTimeout(()=>{if(y.sparr[v]){o.events.onError({data:150});return}s=1;bas=st;t0=Date.now()},y.sparr[v]?50:y.reklam)};
 this.getPlayerState=()=>s;this.getCurrentTime=()=>s===1?bas+(Date.now()-t0)/1000:s===2?bas:0;this.getDuration=()=>dur;this.setVolume=x=>y.vol=x;this.stopVideo=()=>{clearTimeout(p);s=5;y.logg.push('stopp')};
 this.pauseVideo=()=>{bas+=(Date.now()-t0)/1000;s=2};this.playVideo=()=>{if(s!==1){s=1;t0=Date.now()}};this.seekTo=x=>{y.seek++;bas=x;t0=Date.now()};setTimeout(()=>o.events.onReady({}),50)}};onYouTubeIframeAPIReady()'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.route('**/fonts.*/**',lambda r:r.abort());c.route('**/iframe_api',lambda r:r.fulfill(body=YT,content_type='text/javascript'));g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    tv.wait_for_selector('text=Slå på ljudet')
    for n in ['Ada','Bo','Cim']:
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
    A,B,C=T;fas=lambda f,t=9000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t);tv.screenshot(path='f0.png')
    assert not A.query_selector('#mlage-maskin')
    A.click('#mstart');fas('ladda');assert E("__prov.H.hog.concat(__prov.H.nu).every(i=>__prov.F[i].k.length)"),'bara filmer med klipp'
    def synlig(): # inget får ligga ovanpå spelaren
        r=E('''()=>{const r=document.querySelector('#bio').getBoundingClientRect(),ut=[];for(let x=.02;x<1;x+=.12)for(let y=.02;y<1;y+=.12){const e=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);if(!e||e.tagName!=='IFRAME')ut.push(e&&e.className)}return{ut,w:r.width,h:r.height,b:r.bottom,v:getComputedStyle(document.querySelector('#bio')).visibility}}''')
        assert not r['ut'] and r['w']>=480 and r['h']>=270 and r['v']=='visible',r
    synlig();A.wait_for_selector('text=Titta på tv:n');tv.screenshot(path='f1.png');A.screenshot(path='f2.png');titel=E('__prov.F[__prov.H.nu].t')
    tv.wait_for_timeout(700);assert E('__prov.H.fas')=='ladda','klockan ska vänta på reklamen'
    fas('gissa');assert E('__prov.H.till-Date.now()')>58500;synlig()
    A.wait_for_selector('#svep');assert titel not in tv.inner_text('#app');A.screenshot(path='f3.png');tv.screenshot(path='f4.png')
    E('__prov.H.till-=9000');tv.wait_for_function("t=>document.getElementById('tvtext').textContent===t",arg=titel);A.wait_for_function("t=>document.getElementById('mled').textContent===t",arg=titel)
    # exakt år och regissör, titeln ger inget när klippet visar den
    f=E('__prov.F[__prov.H.nu]')
    for g in T:
        while g.query_selector('#svep'):g.click('#mfore' if f['y']<=int(g.inner_text('#svep .ar')) else '#mefter');g.wait_for_timeout(60)
    A.fill('#mtitel',str(f['y']));A.click('[data-a=mtag]');A.wait_for_selector(f"text=År: {f['y']}");A.fill('#mtitel',f['d'].split(' och ')[0].replace(' m.fl.',''));A.wait_for_selector('[data-a=mtag]');A.screenshot(path='f5.png')
    B.fill('#mtitel',str(f['y']-1));C.fill('#mtitel',f['t'])
    # paus stoppar klippet
    B.wait_for_timeout(500);B.click('#mhj');B.click('#mpaus');tv.wait_for_function("__prov.H.paus!=null");tv.wait_for_timeout(600);x=E('__prov.yt().getPlayerState()');assert x==2,x;B.click('#mpaus');tv.wait_for_timeout(700);assert E('__prov.yt().getPlayerState()')==1
    # börjar om före slutet
    E('__yt.spol(139)');tv.wait_for_timeout(700);assert E('__yt.seek')==1 and E('__prov.yt().getCurrentTime()')<12
    for g in T:g.click('#mklar')
    fas('facit');S=E('__prov.H.sp');r=[q['res'] for q in S]
    assert r[0]['ex'] and r[0]['re'] and S[0]['stj']==5,S[0]
    assert not r[1]['ex'] and not r[2]['ti'] and S[1]['stj']==2 and S[2]['stj']==2,r
    A.wait_for_selector('text=Exakt rätt år, två stjärnor till');tv.wait_for_timeout(2300);assert E('__yt.vol')==35;synlig();tv.screenshot(path='f6.png');A.screenshot(path='f7.png')
    # nästa klipp laddas under facit och går sedan i gång direkt, utan att klockan startar för tidigt
    for g in T[:1]:
        E('__prov.H.facitNar=Date.now()-9500;__yt.logg.length');tv.wait_for_function('__prov.H.forh');i=E('__prov.H.forh.i');assert E('__prov.H.nu')!=i and E('__prov.H.fas')=='facit';tv.wait_for_timeout(500);assert E('__yt.logg.slice(-1)[0]')==E('__prov.H.forh.k')
        A.click('#mvanta');tv.wait_for_function('__prov.H.forh.klar');assert E('__prov.yt().getPlayerState()')==2;tv.wait_for_timeout(4500);assert E('__prov.H.fas')=='facit','de pratar än';synlig()
        E('__yt.reklam=60000');antal=E('__yt.logg.length');A.click('#mnasta');fas('gissa',2500);assert E('__prov.H.nu')==i and E('__yt.logg.length')==antal,'klippet ska inte laddas om';assert E('__prov.H.till-Date.now()')>58000 and E('__yt.vol')==100;E('__yt.reklam=1500')
        # utan paus går det vidare av sig självt, och en omladdad tv klarar sig
        E('__prov.H.till=0');fas('facit');E('__prov.H.facitNar=Date.now()-9500');tv.wait_for_function('__prov.H.forh&&__prov.H.forh.klar');tv.reload();tv.click('#tvigen');tv.wait_for_selector('#bio.pa');fas('gissa',15000)
        # spärrat klipp under förladdningen
        E("__prov.H.till=0");fas('facit');E("__prov.F.forEach(f=>f.k.forEach(v=>__yt.sparr[v]=1));__prov.H.facitNar=Date.now()-9500");tv.wait_for_function("__prov.H.forh&&__prov.H.forh.k===''");A.click('#mnasta');fas('gissa');assert E('__prov.H.klipp')=='';E("__yt.sparr={};__prov.fel();__prov.H.till=0");fas('facit');tv.wait_for_timeout(1700);A.click('#mnasta');fas('gissa');E("__prov.H.till=0");fas('facit');tv.wait_for_timeout(1700)
    # ett spärrat klipp byts mot filmens andra, eller mot ledtråden om inget finns
    E("__prov.F.forEach(f=>f.k.slice(0,1).forEach(v=>__yt.sparr[v]=1))");A.click('#mnasta');tv.wait_for_function("__prov.H.fas==='gissa'");i=E('__prov.H.klipp');assert i=='' or not E(f"__yt.sparr['{i}']"),i
    E("__prov.F.forEach(f=>f.k.forEach(v=>__yt.sparr[v]=1));__prov.H.till=0");fas('facit');tv.wait_for_timeout(1700);A.click('#mnasta');fas('gissa');assert E('__prov.H.klipp')=='' and E("__prov.F[__prov.H.nu].c") in tv.inner_text('#tvtext');assert E("getComputedStyle(document.querySelector('#bio')).visibility")=='hidden'
    A.wait_for_selector('[data-a=mfore]');E("__yt.sparr={};__prov.fel();__yt.reklam=60000;__prov.H.till=0");fas('facit');tv.wait_for_timeout(1700);A.click('#mnasta');fas('ladda')
    # tv:n laddas om mitt i, sedan kör någon utan klipp
    tv.reload();tv.click('#tvigen');tv.wait_for_selector('#bio.pa');E('__yt.reklam=60000');B.evaluate('__prov.M.fnar-=10000');B.click('#mutan');fas('gissa');assert E('__prov.H.klipp')==''
    E("__yt.reklam=200;__prov.H.till=0");fas('facit');tv.wait_for_timeout(1700);A.click('#mnasta');fas('gissa');assert E('__prov.H.klipp')
    # klippet kommer aldrig: klockan startar ändå, och efter två i rad stängs klippen av
    E("__yt.reklam=1e6;__prov.H.till=0");fas('facit');tv.wait_for_timeout(1700);A.click('#mnasta');fas('ladda');E('__prov.H.laddar-=45000');fas('gissa');assert E('__prov.H.klipp')=='' and E("__prov.F[__prov.H.nu].c") in tv.inner_text('#tvtext')
    E("__prov.H.till=0");fas('facit');tv.wait_for_timeout(1700);A.click('#mnasta');fas('ladda');B.evaluate('__prov.M.fnar-=10000');B.click('#mutan');fas('gissa');E("__prov.H.till=0");fas('facit');tv.wait_for_timeout(1700);A.click('#mnasta');fas('gissa',2000);assert E('__prov.H.klipp')=='','två stillastående i rad ska stänga av klippen'
    tv.reload();tv.click('#tvigen');tv.wait_for_function('__prov.yt()');tv.wait_for_timeout(400);E("__yt.reklam=200;__prov.H.lage='tur';__prov.H.till=0");fas('facit');tv.wait_for_timeout(1700);A.click('#mnasta');fas('ladda');a=E("__prov.H.sp.findIndex(p=>p.id===__prov.H.akt)");assert 'har turen' in tv.inner_text('.bio');fas('gissa');g=T[a];g.wait_for_selector('#svep')
    while g.query_selector('#svep'):g.click('#mfore');g.wait_for_timeout(60)
    g.wait_for_timeout(520);E("__prov.H.sp.forEach(p=>p.stj=3)");g.click('#mklar');fas('utmana');synlig();tv.screenshot(path='f9.png');E("__prov.H.till=0;__prov.H.lage='alla'");fas('facit');tv.wait_for_timeout(1700);A.click('#mnasta');fas('gissa')
    # en liten tv: spelaren får aldrig bli mindre än YouTube tillåter
    tv.set_viewport_size({'width':960,'height':540});tv.wait_for_timeout(600);synlig();tv.set_viewport_size({'width':1280,'height':720})
    # tio spelare får plats
    E("while(__prov.H.sp.length<10)__prov.H.sp.push(Object.assign(JSON.parse(JSON.stringify(__prov.H.sp[0])),{id:'x'+__prov.H.sp.length+'aaaaaa',n:'Spelare '+__prov.H.sp.length,f:__prov.H.sp.length,sen:Date.now()+1e6}));0");tv.wait_for_timeout(4500);synlig();q=E("[...document.querySelectorAll('.tvsp>div')].map(e=>e.getBoundingClientRect().bottom)");assert len(q)==10 and max(q)<=705,q;tv.screenshot(path='f8.png')
    tv.set_viewport_size({'width':960,'height':540});tv.wait_for_timeout(600);synlig();tv.set_viewport_size({'width':1280,'height':720})
    E("__prov.H.sp.splice(3);__prov.H.till=0;__prov.H.sp[0].kort=__prov.H.sp[0].kort.concat([0,1,2,3,4,5,6]);0");fas('facit');tv.wait_for_timeout(1700);A.click('#mnasta');fas('slut');tv.wait_for_timeout(600);assert E("getComputedStyle(document.querySelector('#bio')).visibility")=='hidden' and E("__yt.logg.slice(-1)[0]")=='stopp'
    print('KLIPPEN OK, sidfel:',err);b.close()
