# Riktiga regler för ljud i Chrome: ett klick på tv-knappen ska räcka för att YouTubes ruta får spela, trots att helskärm förbrukar klicket.
# Spelaren är låtsad men ligger på en annan webbplats och spelar ett riktigt ljud. Inget här får köras som ett klick, därför CDP med userGesture av
from playwright.sync_api import sync_playwright
import os,sys,time
from vimeo import SIDA,LJUD
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
API="""window.YT={Player:function(id,o){const e=document.getElementById(id),i=document.createElement('iframe');i.allow='autoplay';i.src='http://localhost:8898/ruta.html';e.replaceWith(i);let s=5,t=0,till=0;window.__logg=[];
 addEventListener('message',e=>{if(e.source!==i.contentWindow)return;const d=e.data;if(d.klar)setTimeout(()=>o.events.onReady({}),window.__sen||0);else{if(d.s!==s)__logg.push(d.s);s=d.s;t=d.t}});const m=x=>i.contentWindow.postMessage(x,'*');
 this.loadVideoById=a=>{s=-1;t=a.startSeconds;m({a:'ladda',t})};this.playVideo=()=>m({a:'spela'});this.stopVideo=()=>{s=5;m({a:'stopp'})};this.setVolume=v=>m({a:'vol',v});this.getPlayerState=()=>s;this.getCurrentTime=()=>t;this.getDuration=()=>150;this.seekTo=()=>{};this.pauseVideo=()=>{}}};onYouTubeIframeAPIReady()"""
RUTA="""<script>const n=8000*60,b=new Uint8Array(44+n),w=new DataView(b.buffer),t=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));t(0,'RIFF');w.setUint32(4,36+n,true);t(8,'WAVEfmt ');w.setUint32(16,16,true);w.setUint16(20,1,true);w.setUint16(22,1,true);w.setUint32(24,8000,true);w.setUint32(28,8000,true);w.setUint16(32,1,true);w.setUint16(34,8,true);t(36,'data');w.setUint32(40,n,true);for(let i=0;i<n;i++)b[44+i]=128+20*Math.sin(i/3);
const l=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));let s=5,vol=.04;const ut=()=>parent.postMessage({s,t:l.currentTime},'*');const spela=()=>{l.volume=vol;l.play().then(()=>{s=1;ut()}).catch(()=>{s=-1;ut()})};
addEventListener('message',e=>{const d=e.data;if(d.a==='vol'){vol=d.v/100;l.volume=vol}if(d.a==='ladda'){s=-1;l.currentTime=d.t;spela()}if(d.a==='spela')spela();if(d.a==='stopp'){l.pause();s=5}});setInterval(()=>{if(s===1&&l.paused)s=2;ut()},100);parent.postMessage({klar:1},'*')</script>"""
with sync_playwright() as p:
    def ny(sen):
        # sen: spelaren blir klar först så här många millisekunder efter att sidan hämtat den
        b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--autoplay-policy=document-user-activation-required','--site-per-process']);c=b.new_context(viewport={'width':1280,'height':720});c.route('**/iframe_api',lambda r:r.fulfill(body='window.__sen=%d;'%sen+API,content_type='text/javascript'));c.route('**/ruta.html',lambda r:r.fulfill(body=RUTA,content_type='text/html'));c.route('https://player.vimeo.com/**',lambda r:r.fulfill(body='<script>window.__sen=%d</script>'%sen+SIDA+LJUD,content_type='text/html'));g=c.new_page();s=c.new_cdp_session(g)
        def E(x):
            r=s.send('Runtime.evaluate',{'expression':x,'returnByValue':True,'userGesture':False});assert 'exceptionDetails' not in r,r;return r['result'].get('value')
        def vanta(x,t=20):
            slut=time.time()+t
            while time.time()<slut:
                if E('!!('+x+')'):return
                time.sleep(.1)
            raise AssertionError('väntade på '+x+' '+str(E('JSON.stringify([window.__logg,__prov.H&&__prov.H.fas,__prov.H&&__prov.H.tryck])')))
        return b,g,E,vanta
    def lobby(b,g,E,vanta,vila,U=U,val='tvja'):
        g.goto(U);vanta("document.getElementById('tv')");time.sleep(vila);r=E("JSON.stringify((r=>[r.x+r.width/2,r.y+r.height/2])(document.getElementById('tv').getBoundingClientRect()))");x,y=eval(r);g.mouse.click(x,y);vanta("document.getElementById('%s')"%val);assert not E("!!window.YT||!!document.querySelector('script[src*=youtube],iframe')"),'inget får laddas före svaret';r=E("JSON.stringify((r=>[r.x+r.width/2,r.y+r.height/2])(document.getElementById('%s').getBoundingClientRect()))"%val);x,y=eval(r);g.mouse.click(x,y);vanta("__prov.H&&document.querySelector('.kod')")
        c=b.new_context(viewport={'width':390,'height':664});m=c.new_page();m.goto(U+'#'+E('__prov.H.kod'));m.fill('#mnamn','Ada');m.click('#mmed');m.wait_for_selector('#mstart');return m
    # ett vanligt klick räcker, både när spelaren hunnit laddas före klicket och när den inte har det
    for sen,vila in((0,1.5),(0,0),(1500,0)):
        b,g,E,vanta=ny(sen);m=lobby(b,g,E,vanta,vila);vanta('!!document.fullscreenElement',6);time.sleep(1.5);E("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0");m.click('#mstart')
        for varv in range(2):
            vanta("__prov.H.fas==='gissa'&&__prov.H.klipp",12);assert not E('__prov.H.tryck') and -1 not in (E('__logg')or[]),E('__logg')
            E('__prov.H.till=0;0');vanta("__prov.H.fas==='facit'");time.sleep(1.8);m.click('#mnasta');vanta("__prov.H.fas!=='facit'")
        b.close()
    # utan klick får sidan inte spela: då kommer knappen, och den räcker för resten av spelet
    b,g,E,vanta=ny(0);g.goto(U);vanta("document.getElementById('tv')");E("document.getElementById('tv').click();document.getElementById('tvja').click();0");vanta("document.querySelector('.kod')")
    c=b.new_context(viewport={'width':390,'height':664});m=c.new_page();m.goto(U+'#'+E('__prov.H.kod'));m.fill('#mnamn','Ada');m.click('#mmed');E("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0");m.click('#mstart')
    vanta('__prov.H.tryck',12);m.wait_for_selector('text=Tryck på Starta klippet på tv:n');r=E("JSON.stringify((r=>[r.x+r.width/2,r.y+r.height/2])(document.getElementById('tvspela').getBoundingClientRect()))");x,y=eval(r);g.mouse.click(x,y);vanta("__prov.H.fas==='gissa'&&__prov.H.klipp",12)
    E('__prov.H.till=0;0');vanta("__prov.H.fas==='facit'");time.sleep(6);m.click('#mnasta');vanta("__prov.H.r===2&&__prov.H.fas==='gissa'&&__prov.H.klipp",12);assert not E('__prov.H.tryck');b.close()
    # Vimeos ruta har samma krav: den skapas vid klicket och får spela film efter film också när helskärm har förbrukat trycket. Bara filmer med klipp från Vimeo är med här
    BARA="__prov.F.forEach(f=>{f.k=f.k.filter(v=>v.startsWith('vimeo:'));if(!f.k.length)f.n=true});Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0"
    for sen,vila in((60,1.5),(1500,0)):
        b,g,E,vanta=ny(sen);m=lobby(b,g,E,vanta,vila,U+'&fria=1','tvfria');vanta('!!document.fullscreenElement',6);time.sleep(1.5);E(BARA);m.click('#mstart')
        for varv in range(3):
            vanta("__prov.H.fas==='gissa'&&__prov.H.klipp",12);assert E('__prov.H.klipp').startswith('vimeo:') and not E('__prov.H.tryck') and E("getComputedStyle(document.querySelector('#bio .vm')).visibility")=='visible'
            E('__prov.H.till=0;0');vanta("__prov.H.fas==='facit'");time.sleep(4.2);m.click('#mnasta');vanta("__prov.H.fas!=='facit'")
        b.close()
    b,g,E,vanta=ny(60);g.goto(U+'&fria=1');vanta("document.getElementById('tv')");E("document.getElementById('tv').click();document.getElementById('tvfria').click();0");vanta("document.querySelector('.kod')");c=b.new_context(viewport={'width':390,'height':664});m=c.new_page();m.goto(U+'#'+E('__prov.H.kod'));m.fill('#mnamn','Ada');m.click('#mmed');E(BARA);m.click('#mstart')
    vanta('__prov.H.tryck',12);m.wait_for_selector('text=Tryck på Starta klippet på tv:n');r=E("JSON.stringify((r=>[r.x+r.width/2,r.y+r.height/2])(document.getElementById('tvspela').getBoundingClientRect()))");x,y=eval(r);g.mouse.click(x,y);vanta("__prov.H.fas==='gissa'&&__prov.H.klipp",12);b.close()
    print('LJUDET OK')
