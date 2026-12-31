# Klippen utan titel: en riktig videofil i stället för Wikimedia Commons, och Vimeos eget bibliotek mot en låtsad Vimeo-spelare.
# Alla tittar på tv:n från början, klockan startar när filmen rullar, paus är bara en paus och namnet syns aldrig
from playwright.sync_api import sync_playwright
import os,re
from vimeo import SIDA as VIMEO
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899&fria=1'
KLIPP=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'klipp.webm'),'rb').read()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[];natet=[];sparr=set()
    def fil(r):
        natet.append(r.request.url)
        if any(x in r.request.url for x in sparr):return r.fulfill(status=404,body='')
        m=re.match(r'bytes=(\d+)-(\d*)',r.request.headers.get('range',''));a=int(m[1]) if m else 0;z=min(int(m[2]) if m and m[2] else len(KLIPP)-1,len(KLIPP)-1)
        r.fulfill(status=206 if m else 200,body=KLIPP[a:z+1],headers={'content-type':'video/webm','accept-ranges':'bytes','content-range':f'bytes {a}-{z}/{len(KLIPP)}','content-length':str(z-a+1)})
    def ny(w=390,h=664,val=None):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))")
        if val:c.add_init_script("try{localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify(%s))}catch{}"%val)
        c.route('https://upload.wikimedia.org/**',fil);c.route('https://player.vimeo.com/**',lambda r:(natet.append(r.request.url),r.fulfill(body=VIMEO,content_type='text/html'))[1]);c.route(re.compile('youtube|google'),lambda r:(natet.append(r.request.url),r.abort())[1])
        g=c.new_page();g.set_default_timeout(12000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720,"{lage:'alla',niva:'latt',mal:10,tid:60,pack:'kanda'}");tv.goto(U)
    # inget hämtas före svaret, och frågan säger vem som får veta vad
    tv.click('#tv');tv.wait_for_selector('#tvfria');x=tv.inner_text('#app');assert 'Vimeos villkor' in x and 'Wikimedia' in x and 'ip-adress' in x and not natet,natet;tv.screenshot(path='v0.png')
    tv.click('#tvfria');tv.wait_for_selector('text=Slå på ljudet');E=tv.evaluate;kod=E('__prov.H.kod');T=[]
    assert E("localStorage.getItem('premiaret-klipp2')")=='"fria"' and not any('google' in u or 'youtube' in u for u in natet),natet
    tv.wait_for_selector('#bio .vm iframe',state='attached');vimeo=lambda:[f for f in tv.frames if 'player.vimeo.com' in f.url][0];assert all(x in vimeo().evaluate('__v.frag') for x in('title=0','byline=0','portrait=0','dnt=1','chromecast=0'))
    for n in ['Ada','Bo']:
        g=ny();T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
    A,B=T;fas=lambda f,t=12000:tv.wait_for_function(f"__prov.H.fas==='{f}'",timeout=t);syns=lambda v:E("v=>getComputedStyle(document.querySelector(v)).visibility==='visible'",v);FRI,VM,YT='#fri','#bio .vm','#bio .yt'
    E("Object.defineProperty(__prov.H,'visat',{get(){return window.__regler?'':this.lage+this.niva},set(){},enumerable:true,configurable:true});window.__regler=1;__prov.H.due=false;0")
    # reglerna: ingen ska titta bort
    A.click('#mstart');fas('regler');x=tv.inner_text('#app');assert 'klipp ur filmen' in x and 'Titta i mobilen' not in x and 'plingar' not in x,x;A.wait_for_selector('text=klipp ur filmen');E('window.__regler=0;0')
    # urvalet: klipp och ledtrådar blandas, de med klipp först i sitt årtionde, och startfilmen tar inget klipp
    r=E("""()=>{const H=__prov.H,F=__prov.F,k=i=>F[i].k.some(x=>/^(fri|vimeo):/.test(x)),l=H.hog.slice().reverse(),d=l.slice(0,20),e=y=>d.filter(i=>F[i].y>=y).length;return{klipp:d.filter(k).length,nya:e(2000),start:H.sp.some(p=>p.kort.some(k)),tio:l.filter(i=>F[i].y>=2010&&F[i].y<2020).slice(0,3).every(k),alla:l.length}}""")
    assert 11<=r['klipp']<=19 and 9<=r['nya']<=15 and not r['start'] and r['tio'] and r['alla']>400,r
    ORD="""([i,k])=>{const H=__prov.H;H.fas='facit';H.facitNar=Date.now()-60000;H.vanta=true;H.film=1;H.spelade=1;H.hog=H.hog.filter(x=>x!==i);H.hog.push(i);if(k)__prov.F[i].k=[k];return H.r}"""
    F=lambda t:E("t=>__prov.F.findIndex(f=>f.t===t)",t)
    def film(titel,klipp=None,vanta='gissa'): # nästa film blir den här
        n=E(ORD,[F(titel),klipp]);A.wait_for_selector('#mnasta');A.click('#mnasta');tv.wait_for_function('n=>__prov.H.r>n',arg=n)
        if vanta:fas(vanta)
    T0="window.__t0||(window.__t0=[],setInterval(()=>{const H=__prov.H,b=document.getElementById('bio');__t0.push([H.fas,b.className,document.getElementById('fri').currentTime])},15));0"
    for g in T:g.click('#mklar')
    fas('gissa') if E("!__prov.H.klipp") else tv.wait_for_function("['ladda','gissa'].includes(__prov.H.fas)")
    # en fri trailer: rätt adress, rätt ställe, syns först när den rullar, och klockan startar då
    E(T0);film('Fönstret åt gården',vanta=None);tv.wait_for_function("__prov.H.nu===%d"%F('Fönstret åt gården'));fas('gissa')
    assert natet[-1]=='https://upload.wikimedia.org/wikipedia/commons/transcoded/0/0c/Rear_Window_(1954)_-_Trailer.webm/Rear_Window_(1954)_-_Trailer.webm.1080p.vp9.webm',natet[-1]
    r=E("[__prov.H.klipp,document.getElementById('fri').currentTime,__prov.H.till-Date.now(),document.getElementById('fri').volume]");assert r[0].endswith('@36-96') and 36<r[1]<38 and r[2]>58500 and r[3]==1,r;assert syns(FRI) and not syns(VM)
    logg=E('__t0');forst=[x for x in logg if x[0]=='ladda'];assert forst and all(x[1]=='' for x in forst),'rutan ska vara borta tills filmen rullar'
    r=E("(r=>[r.left,r.top,r.right,r.bottom,innerWidth,innerHeight])(document.getElementById('fri').getBoundingClientRect())");assert r[0]>0 and r[1]>0 and r[2]<r[4] and r[3]<r[5] and abs((r[2]-r[0])/(r[3]-r[1])-16/9)<.02,r;tv.screenshot(path='v1.png');A.wait_for_selector('#svep');A.screenshot(path='v2.png')
    titel=E('__prov.F[__prov.H.nu].t');assert titel not in tv.inner_text('#app') and titel not in A.inner_text('#app') and 'Titta på tv:n nu' not in A.inner_text('#app') and 'lyssna' not in tv.inner_text('#app').lower()
    # ledtråden kommer vid sidan av klippet, som på YouTubes klipp
    E('__prov.H.till-=20000;0');tv.wait_for_function("document.getElementById('tvtext').textContent===__prov.F[__prov.H.nu].c");assert syns(FRI)
    # paus: filmen står still och syns, och går vidare från samma ställe
    B.click('#mpaus');tv.wait_for_function("__prov.H.paus!=null&&document.getElementById('fri').paused");t=E("document.getElementById('fri').currentTime");tv.wait_for_timeout(900);assert E("document.getElementById('fri').currentTime")==t and E('!!__prov.H.klipp') and syns(FRI)
    B.click('#mpaus');tv.wait_for_function("t=>!document.getElementById('fri').paused&&document.getElementById('fri').currentTime>t",arg=t)
    # klippet tar slut: på Lätt börjar det om, och går aldrig in i det som kommer efter
    E("__prov.H.till=Date.now()+40000;document.getElementById('fri').currentTime=94;0");tv.wait_for_function("document.getElementById('fri').currentTime<45");assert max(x[2] for x in E('__t0'))<96.3 and syns(FRI) and E('!!__prov.H.klipp')
    # facit: lägre ljud, och slutet får inte passeras förrän titeln är framme
    E("document.getElementById('fri').currentTime=94.5;__t0.length=0;__prov.H.vanta=true;__prov.H.till=0;0");fas('facit');tv.wait_for_timeout(1500);assert abs(E("document.getElementById('fri').volume")-.35)<.01 and syns(FRI);r=E("__t0.filter(x=>x[0]==='facit').map(x=>x[2])");assert max(r)<96.3,max(r);tv.screenshot(path='v3.png')
    tv.wait_for_function("Date.now()-__prov.H.facitNar>4200");E("document.getElementById('fri').currentTime=97;0");tv.wait_for_timeout(700);assert E("document.getElementById('fri').currentTime")>97 and tv.inner_text('#tvtitel')=='Fönstret åt gården'
    # Vimeo: samma ruta byter film, börjar på rätt ställe och syns först när filmen rullar. Den fria är tyst och borta
    E('__t0.length=0;0');vimeo().evaluate("__v.syns=[];setInterval(()=>__v.syns.push(t()),20);0");E("window.__vm=[];setInterval(()=>{if(getComputedStyle(document.querySelector('#bio .vm')).visibility==='visible')__vm.push(Date.now())},10);0")
    film('Birdman');n0=E('__vm[0]');r=vimeo().evaluate('n=>bas+(n-nar)/1000',n0);assert r>=12.5,('omslaget får inte synas',r);r=vimeo().evaluate('[__v.id,__v.t,__v.s,__v.vol,__v.logg]');assert r[0]==102502147 and 12<r[1]<15 and r[2]=='spela' and r[3]==1,r;l=[x.split(':')[0] for x in r[4]];assert l.index('loadVideo')<l.index('setCurrentTime')<l.index('play'),l
    assert syns(VM) and not syns(FRI) and E("!document.getElementById('fri').getAttribute('src')") and E("document.querySelectorAll('#bio iframe').length")==1;tv.screenshot(path='v4.png')
    B.click('#mpaus');tv.wait_for_function('__prov.H.paus!=null');tv.wait_for_timeout(700);r=vimeo().evaluate('[__v.s,__v.t]');assert r[0]=='stopp' and syns(VM);B.click('#mpaus');tv.wait_for_timeout(800);assert vimeo().evaluate('__v.s')=='spela' and vimeo().evaluate('__v.t')>r[1]
    # Svår: inga ledtrådar så länge klippet går, och när det tar slut kommer ledtråden
    E("__prov.H.niva='svar';__prov.H.till=Date.now()+20000;0");tv.wait_for_timeout(600);assert E("document.getElementById('tvtext').textContent+document.getElementById('tvmer').textContent")==''
    vimeo().evaluate('bas=71.4;nar=Date.now();0');tv.wait_for_function("__prov.H.klipp===''");assert not syns(VM) and E("document.getElementById('tvtext').textContent===__prov.F[__prov.H.nu].c");tv.wait_for_timeout(400);assert vimeo().evaluate('__v.s')=='stopp';E("__prov.H.niva='latt';0")
    # sena tider från förra Vimeo-filmen startar inte nästa films klocka
    film('Moulin Rouge!');vimeo().evaluate('bas=15;nar=Date.now();__v.sena=1;__v.seg=1500;0');film('Parasit',vanta='ladda');tv.wait_for_timeout(900);assert E('__prov.H.fas')=='ladda' and not syns(VM),'förra filmens tid räknas inte';fas('gissa');vimeo().evaluate('__v.sena=0;__v.seg=120;0');assert syns(VM)
    # paus medan klippet hoppar till början: filmen står still tills någon trycker Fortsätt
    vimeo().evaluate('__v.hopp=1200;__v.logg.length=0;bas=till=200;0'.replace('bas=till=200','bas=%s'%(int(E("__prov.H.klipp").split('-')[-1])-.2)));tv.wait_for_timeout(700);assert any(x.startswith('setCurrentTime') for x in vimeo().evaluate('__v.logg'));B.click('#mpaus');tv.wait_for_function('__prov.H.paus!=null');tv.wait_for_timeout(1500);assert vimeo().evaluate('__v.s')=='stopp','hoppet får inte starta filmen under paus'
    B.click('#mpaus');tv.wait_for_timeout(900);assert vimeo().evaluate('__v.s')=='spela' and syns(VM)
    # nästa film medan klippet hoppar: Vimeo får inte låta under den
    tv.wait_for_timeout(1200);vimeo().evaluate('__v.hopp=-1;__v.logg.length=0;bas=%s;nar=Date.now();0'%(int(E("__prov.H.klipp").split('-')[-1])-.2));tv.wait_for_timeout(700);assert any(x.startswith('setCurrentTime') for x in vimeo().evaluate('__v.logg'));film('Bambi');assert vimeo().evaluate('__v.s')=='stopp';vimeo().evaluate('__v.slapp();0');tv.wait_for_timeout(900);assert vimeo().evaluate('__v.s')=='stopp','Vimeo låter under nästa film';vimeo().evaluate('__v.hopp=0;0')
    # ett hopp som aldrig får svar får inte ta de andra filmernas svar, så att Vimeos klipp uteblir resten av kvällen
    film('Wonder Woman');vimeo().evaluate('__v.tappa=true;__v.logg.length=0;bas=69.8;nar=Date.now();0');tv.wait_for_timeout(700);assert any(x.startswith('setCurrentTime') for x in vimeo().evaluate('__v.logg'));vimeo().evaluate('__v.tappa=false')
    for t in ['Black Panther','Superman']:film(t);assert E('__prov.H.klipp').startswith('vimeo:') and syns(VM),t
    # en film med både YouTube och klipp utan titel använder aldrig YouTube här
    assert E("__prov.F.find(f=>f.t==='Birdman').k.length")==4 and not any('google' in u or 'youtube' in u for u in natet)
    # Vimeo säger nej: filmens andra klipp, annars en annan film, utan att klockan har startat. Klippet hoppas över ett tag
    vimeo().evaluate('__v.sparr=[456293878]');E("i=>{__prov.F[i].k=['vimeo:456293878@12-72','fri:0/0c/Rear_Window_(1954)_-_Trailer.webm@20-60']}",F('Dune'));E("window.__slump=Math.random;Math.random=()=>0;0");film('Dune');E('Math.random=__slump;0');assert E('__prov.H.klipp').startswith('fri:0/0c') and E('__prov.F[__prov.H.nu].t')=='Dune' and E("Object.keys(JSON.parse(localStorage.getItem('premiaret-sparrat')))")==['vimeo:456293878@12-72'] and syns(FRI)
    # en fil som inte finns längre: samma sak, och går inget av bytena blir det ledtråd
    sparr.add('Psycho');film('Psycho',vanta=None);tv.wait_for_function("__prov.H.fas==='gissa'&&__prov.F[__prov.H.nu].t!=='Psycho'");assert E("(h=>new Set(h).size===h.length)(__prov.H.hog.concat(__prov.H.kast,__prov.H.nu))"),'ingen film dubbleras'
    # segt nät: efter tolv sekunder kommer ledtråden, och mobilen erbjuder det efter fem
    vimeo().evaluate('__v.seg=1e6');film('Interstellar',vanta='ladda');tv.wait_for_timeout(500);assert 'Klippet kommer' in tv.inner_text('#app') and not syns(VM);tv.screenshot(path='v5.png');A.wait_for_selector('text=Titta på tv:n');assert 'Titta inte' not in A.inner_text('#app');A.screenshot(path='v6.png');A.wait_for_selector('#mutan',timeout=9000);E('__prov.H.laddar-=8000;__prov.H.ror-=8000;0');fas('gissa');assert E('__prov.H.klipp')=='' and E("document.getElementById('tvtext').textContent===__prov.F[__prov.H.nu].c");vimeo().evaluate('__v.seg=120')
    # webbläsaren vill ha ett tryck: knappen startar klippet
    film('Pinocchio');vimeo().evaluate('__v.tyst=true');film('Interstellar',vanta='ladda');tv.wait_for_selector('#tvspela');A.wait_for_selector('text=Tryck på Starta klippet på tv:n');vimeo().evaluate('__v.tyst=false');tv.click('#tvspela');fas('gissa');assert syns(VM) and vimeo().evaluate('__v.id')==1030871131
    # klippet stannar mitt i: ledtråden kommer i stället för en död ruta
    vimeo().evaluate("s='stopp';bas=30;0");tv.wait_for_function("__prov.H.klipp===''",timeout=12000);assert not syns(VM) and E('__prov.H.fas')=='gissa'
    # En i taget: de andra får utmana medan klippet går
    E("__prov.H.lage='tur';__prov.H.sp.forEach(p=>{p.kort=p.kort.slice(0,1);p.tagna=[]});0");film('Dumbo');n=E("__prov.H.sp.findIndex(p=>p.id===__prov.H.akt)");g=T[n];g.wait_for_selector('#svep')
    while g.query_selector('#svep'):g.click('#mfore');g.wait_for_timeout(60)
    g.wait_for_timeout(520);g.click('#mklar');fas('utmana');assert syns(FRI) and E('!document.getElementById("fri").paused');T[1-n].click('#mavsta');fas('facit')
    # duellen också, och Proffs har samma klipp utan lyssningen
    E("__prov.H.lage='alla';__prov.H.niva='proffs';0");film('Goldfinger');assert 'Bara lyssna' not in tv.inner_text('#app');A.wait_for_selector('#mf-ar');E("__prov.H.niva='latt';0")
    # tv:n laddas om: klippet är borta i den film som pågår och tillbaka i nästa
    tv.reload();tv.click('#tvigen');tv.wait_for_function('__prov.H&&document.querySelector(".tvsp")');tv.wait_for_timeout(700);assert E('__prov.H.klipp')=='';E("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0");film('Diktatorn');assert syns(FRI);tv.screenshot(path='v7.png')
    # slutskärmen: allt är tyst
    E("__prov.H.fas='facit';__prov.H.facitNar=Date.now()-60000;__prov.H.sp[0].tagna=Array(9).fill(__prov.H.sp[0].kort[0]);__prov.H.mal=5;__prov.H.film=5;__prov.H.spelade=5;0");fas('slut');tv.wait_for_timeout(400);assert not syns(FRI) and not syns(VM) and E("!document.getElementById('fri').getAttribute('src')")
    # valet på startsidan: byter man till nej försvinner spelarna, och den som svarat bara för YouTube får frågan igen
    n=ny(1280,720);n.goto(U);n.evaluate("localStorage.setItem('premiaret-klipp','\"ja\"')");n.reload();n.click('#tv');n.wait_for_selector('#tvfria');n.click('#tvavbryt');n.evaluate("localStorage.setItem('premiaret-klipp2','\"fria\"')");n.reload();n.wait_for_selector('text=Filmklipp är på, utan titel');n.wait_for_selector('#bio .vm iframe',state='attached');k=len(natet);n.click('#tvval');n.click('#tvnej');n.wait_for_selector('text=Filmklipp är av');n.wait_for_timeout(500);assert not n.query_selector('#bio') and len(natet)==k
    # klipp också från YouTube: har filmen ett klipp utan titel används det, annars YouTubes, och bara en spelare i taget låter
    YT="window.__yt=[];window.YT={Player:function(id,o){const e=document.getElementById(id),i=document.createElement('iframe');e.replaceWith(i);let s=5,t0=0,b=0;this.loadVideoById=a=>{__yt.push(a.videoId);s=1;b=a.startSeconds;t0=Date.now()};this.getPlayerState=()=>s;this.getCurrentTime=()=>s===1?b+(Date.now()-t0)/1000:0;this.getDuration=()=>150;this.stopVideo=()=>{if(s!==5)__yt.push('stopp');s=5};this.setVolume=this.seekTo=()=>{};this.playVideo=()=>{s=1};this.pauseVideo=()=>{s=2};setTimeout(()=>o.events.onReady({}),50)}};onYouTubeIframeAPIReady()"
    c=ny(1280,720,"{lage:'alla',niva:'latt',mal:10,tid:60,pack:'kanda'}");c.context.unroute(re.compile('youtube|google'));c.context.route('**/iframe_api',lambda r:r.fulfill(body=YT,content_type='text/javascript'));c.goto(U);c.click('#tv');c.click('#tvja');c.wait_for_selector('text=Slå på ljudet');c.wait_for_function('__prov.yt()&&document.querySelectorAll("#bio iframe").length===2');k=c.evaluate('__prov.H.kod');g=ny();T.append(g);g.goto(U+'#'+k);g.fill('#mnamn','Dag');g.click('#mmed');g.wait_for_selector('#mstart')
    assert 'Titta i mobilen först' in c.inner_text('.tvregler');c.evaluate("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0");g.click('#mstart');c.wait_for_function("['ladda','gissa'].includes(__prov.H.fas)");assert c.evaluate('__prov.H.hog.concat(__prov.H.nu).every(i=>__prov.F[i].k.length)') and c.evaluate('__prov.H.hog.length')>200
    def nytt(t):
        n=c.evaluate(ORD,[F(t),None]);g.wait_for_selector('#mnasta');g.click('#mnasta');c.wait_for_function('n=>__prov.H.r>n',arg=n)
    vis=lambda:c.evaluate("['#fri','#bio .vm','#bio .yt'].filter(v=>getComputedStyle(document.querySelector(v)).visibility==='visible').join()")
    nytt('Shrek');c.wait_for_function("__prov.H.fas==='ladda'");g.wait_for_selector('text=Titta inte på tv:n än');assert 'Titta i mobilen' in c.inner_text('#app');c.wait_for_function("__prov.H.fas==='gissa'",timeout=15000);assert vis()=='#bio .yt' and c.evaluate('__yt.length')>0
    nytt('Birdman');c.wait_for_function("__prov.H.fas==='gissa'");assert c.evaluate('__prov.H.klipp').startswith('vimeo:') and vis()=='#bio .vm' and c.evaluate('__yt.slice(-1)[0]')=='stopp'
    nytt('Casablanca');c.wait_for_function("__prov.H.fas==='gissa'");assert c.evaluate('__prov.H.klipp').startswith('fri:') and vis()=='#fri' and [f for f in c.frames if 'player.vimeo.com' in f.url][0].evaluate('__v.s')=='stopp'
    nytt('Shrek');c.wait_for_function("__prov.H.fas==='gissa'",timeout=15000);assert vis()=='#bio .yt' and c.evaluate("!document.getElementById('fri').getAttribute('src')")
    # klippet utan titel går inte att spela och YouTubes tar över: alla får tre sekunder på sig att titta ner innan titeln kommer
    c.evaluate("i=>{__prov.F[i].k=['fri:5/55/Psycho_Theatrical_Trailer_(1960).webm@48-108','siLUup2dh2I@8-62'];window.__byt=[];const n=__yt.length;const l=setInterval(()=>{if(__prov.H.nu===i&&__prov.H.tit&&!__byt.length)__byt.push(Date.now());if(__byt.length&&__yt.slice(n).includes('siLUup2dh2I')){__byt.push(Date.now());clearInterval(l)}},10)}",F('Moderna tider'));nytt('Moderna tider');g.wait_for_selector('text=Titta inte på tv:n än');c.wait_for_selector('h1:has-text("Titta i mobilen")',timeout=1500);assert vis()=='';c.wait_for_function('__byt.length===2',timeout=9000);r=c.evaluate('__byt[1]-__byt[0]');assert r>2700,('titeln kom utan förvarning',r)
    # tv:n når inte Vimeo: de fria går ändå, och Vimeos klipp räknas inte
    c=ny(1280,720,"{lage:'alla',niva:'latt',mal:10,tid:60,pack:'nya'}");c.context.unroute('https://player.vimeo.com/**');c.context.route('https://player.vimeo.com/**',lambda r:r.abort());c.goto(U);c.click('#tv');c.click('#tvfria');c.wait_for_selector('text=Slå på ljudet');k=c.evaluate('__prov.H.kod');g=ny();g.goto(U+'#'+k);g.fill('#mnamn','Cim');g.click('#mmed');g.click('#mstart');c.wait_for_function("__prov.H.fas==='regler'");g.click('#mklar');c.wait_for_function("__prov.H.fas==='gissa'");assert not c.evaluate('__prov.H.klipp')
    assert not err,err
    print('KLIPPEN UTAN TITEL OK, sidfel:',err);b.close()
