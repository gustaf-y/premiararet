# Flera mobiler i samma lag delar på svaret: en lägger filmen medan en annan skriver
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
    def med(n):
        g=ny();g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('.mtopp');return g
    def imed(lag):
        g=ny();g.goto(U+'#'+kod);g.wait_for_selector(f'[data-a=mlag]:has-text("{lag}")');g.click(f'[data-a=mlag]:has-text("{lag}")');g.wait_for_selector(f'.mtopp:has-text("{lag}")');return g
    A=med('Röda');B=med('Blåa');A2=imed('Röda');A3=imed('Röda');tv.wait_for_function('__prov.H.sp[0].m.length===2');assert E('__prov.H.sp.length')==2 and 'Röda 3 mobiler' in ' '.join(tv.inner_text('.tvnamn').split());tv.screenshot(path='l0.png');A2.wait_for_selector('text=Ni är 3 mobiler i laget och delar på svaret.');A2.screenshot(path='l1.png',full_page=True)
    G=ny();G.goto(U+'#'+kod);G.wait_for_selector('text=Eller var med i ett lag som redan finns');G.screenshot(path='l2.png');G.context.close()
    # byta lag i lobbyn
    A3.click('#mbytlag');A3.wait_for_selector('[data-a=mlag]:has-text("Blåa")');A3.click('[data-a=mlag]:has-text("Blåa")');tv.wait_for_function('__prov.H.sp[1].m.length===1&&__prov.H.sp[0].m.length===1');A3.click('#mbytlag');A3.wait_for_selector('[data-a=mlag]:has-text("Röda")');A3.click('[data-a=mlag]:has-text("Röda")');tv.wait_for_function('__prov.H.sp[0].m.length===2')
    A.click('#mniva-svar');A.click('#mmal-5');A.wait_for_selector('#mniva-svar[aria-pressed=true]');A3.click('#mstart');fas('gissa');film=lambda:E('__prov.F[__prov.H.nu]');namn=lambda f:f['d'].split(' och ')[0].replace(' m.fl.','')
    def steg(g,f):
        while g.query_selector('#svep'):g.click('#mfore' if f['y']<=int(g.inner_text('#svep .ar')) else '#mefter');g.wait_for_timeout(50)
    # en skriver namnet, en skriver regissören och en lägger filmen, samtidigt. Den som skriver tappar aldrig fältet
    f=film();[g.wait_for_selector('#mf-t') for g in(A,A2,A3)];assert B.query_selector('#svep') and not B.query_selector('#mf-t'),'en ensam mobil tar ett steg i taget'
    A2.click('#mf-t');A2.evaluate("window.__falt=document.activeElement");A2.keyboard.type(f['t'][:4],delay=30);A3.click('#mf-rg');A3.keyboard.type(namn(f)[:5],delay=30);steg(A,f);A2.wait_for_selector('.lagd');A2.screenshot(path='l3.png')
    assert A2.evaluate("window.__falt===document.activeElement&&document.activeElement.isConnected"),'fältet får inte ritas om medan man skriver';A2.keyboard.type(f['t'][4:],delay=15);A3.keyboard.type(namn(f)[5:],delay=15);tv.wait_for_function('([t,r])=>{const s=__prov.H.sp[0].svar;return s.g!=null&&s.t===t&&s.rg===r}',arg=[f['t'].strip(),namn(f)])
    A.wait_for_function('([t,r])=>document.getElementById("mf-t").value.trim()===t&&document.getElementById("mf-rg").value===r',arg=[f['t'].strip(),namn(f)]);assert A2.input_value('#mf-rg')==namn(f) and A3.input_value('#mf-t').strip()==f['t'].strip()
    # två skriver i samma fält: den som lämnar fältet ser det laget har
    A3.click('#mf-t');A3.wait_for_timeout(350);A2.keyboard.type('x');A2.wait_for_timeout(600);A2.keyboard.press('Backspace');tv.wait_for_function('t=>__prov.H.sp[0].svar.t===t',arg=f['t'].strip());A3.evaluate("document.activeElement.blur()");A3.wait_for_function('t=>document.getElementById("mf-t").value.trim()===t',arg=f['t'].strip())
    # två i samma fält: det som står på skärmen när man trycker Klar är det som låses, och efter en stund ser alla samma text
    A2.click('#mf-t');A2.keyboard.press('Control+A');A2.keyboard.type('Ava',delay=30);tv.wait_for_function("__prov.H.sp[0].svar.t==='Ava'");A3.click('#mf-t');A3.keyboard.press('Control+A');A3.keyboard.type('Zorba',delay=30);tv.wait_for_function("__prov.H.sp[0].svar.t==='Zorba'");assert A2.input_value('#mf-t')=='Ava','den som nyss skrev får inte texten utbytt';A2.wait_for_function("document.getElementById('mf-t').value==='Zorba'&&document.activeElement.id==='mf-t'")
    A2.keyboard.press('Control+A');A2.keyboard.type(f['t'].strip(),delay=15);tv.wait_for_function('t=>__prov.H.sp[0].svar.t===t',arg=f['t'].strip());A.wait_for_function('t=>document.getElementById("mf-t").value.trim()===t',arg=f['t'].strip())
    # någon ångrar platsen medan en annan skriver: fältet står kvar, och platsen läggs om
    A.click('#mangra');A2.wait_for_selector('#svep');assert A2.evaluate("window.__falt===document.activeElement") and E('__prov.H.sp[0].svar.g')is None;steg(A3,f);A.wait_for_selector('.lagd');tv.wait_for_function('__prov.H.sp[0].svar.g!=null')
    # en omladdad mobil hämtar lagets svar, och vem som helst trycker Klar för hela laget
    A3.reload();A3.wait_for_selector('.lagd');assert 'Ni lägger filmen' in A3.inner_text('.lagd');A3.wait_for_function('t=>document.getElementById("mf-t").value.trim()===t',arg=f['t'].strip());A3.wait_for_timeout(2600);A3.click('#mklar');[g.wait_for_selector('text=Lagets svar är inne') for g in(A,A2,A3)];A.screenshot(path='l4.png')
    steg(B,f);B.fill('#mf-t',f['t']);B.fill('#mf-rg',namn(f));B.wait_for_timeout(520);B.click('#mklar')
    # duellen: laget delar på årtalet också
    fas('duell');A2.wait_for_selector('#mf-ar');A2.click('#mf-ar');A2.keyboard.type(str(f['y']),delay=40);A.wait_for_function('y=>document.getElementById("mf-ar").value===y',arg=str(f['y']));A.click('#mklar');A.wait_for_selector('#mklar:has-text("Svara ändå")');A.wait_for_selector('text=Någon i laget ändrade precis. Är ni klara?');A.click('#mklar');B.fill('#mf-ar',str(f['y']+3));B.click('#mklar');fas('facit');assert E('__prov.H.sp.map(p=>p.tagna.length)')==[1,0];[g.wait_for_selector('text=Ni tog filmen') for g in(A,A2,A3)];B.wait_for_selector('text=Du fick den inte')
    # den första mobilen går: laget, filmerna och turen finns kvar hos de andra
    A.click('#mga');A.click('#mga');tv.wait_for_function('__prov.H.sp[0].m.length===1');assert E('__prov.H.sp.map(p=>[p.n,p.tagna.length])')==[['Röda',1],['Blåa',0]];tv.wait_for_function("Date.now()-__prov.H.facitNar>3900");A2.click('#mnasta');fas('gissa');f=film();A2.wait_for_selector('#mf-t');steg(A2,f);A3.wait_for_selector('.lagd');A2.wait_for_timeout(520);A2.click('#mklar');A2.wait_for_selector('#mklar:has-text("Svara ändå")');assert not E('__prov.H.sp[0].svar.klar'),'ett tryck räcker inte när namnet saknas';A3.fill('#mf-t',f['t']);A2.wait_for_selector('#mklar:text-is("Klar")');A2.click('#mklar');A2.wait_for_selector('#mklar:has-text("Svara ändå")');A3.fill('#mf-rg',namn(f));A2.wait_for_function('r=>document.getElementById("mf-rg").value===r',arg=namn(f));A2.click('#mklar');A2.wait_for_selector('text=Någon i laget ändrade precis. Är ni klara?');assert not E('__prov.H.sp[0].svar.klar');A2.click('#mklar');tv.wait_for_function('__prov.H.sp[0].svar.klar')
    # någon som kommer mitt i spelet kan gå med i ett lag
    C=imed('Blåa');C.wait_for_selector('#mf-t');steg(C,f);B.wait_for_selector('.lagd');C.wait_for_timeout(520);C.click('#mklar');C.wait_for_selector('#mklar:has-text("Svara ändå")');C.click('#mklar');fas('facit');assert E('__prov.H.sp[0].tagna.length')==2 and E('__prov.H.sp.length')==2
    # En i taget: hela laget svarar när det är lagets tur, och turen följer med när den första mobilen går
    E("__prov.H.fas='slut';0");B.reload();B.wait_for_selector('#migen');B.click('#migen');B.wait_for_selector('#mlage-tur');B.click('#mlage-tur');B.wait_for_selector('#mlage-tur[aria-pressed=true]');B.click('#mstart');fas('gissa');i=E('__prov.H.sp.findIndex(p=>p.id===__prov.H.akt)');L=[[A2,A3],[B,C]][i];M=[[A2,A3],[B,C]][1-i]
    f=film();[g.wait_for_selector('#mf-t') for g in L];[g.wait_for_selector('text=funderar') for g in M];steg(L[1],f);L[0].wait_for_selector('.lagd');L[0].fill('#mf-t',f['t']);L[0].fill('#mf-rg',namn(f));L[1].wait_for_function('r=>document.getElementById("mf-rg").value===r',arg=namn(f));L[1].wait_for_timeout(2600);L[1].click('#mklar');fas('utmana');[g.wait_for_selector('#mavsta:has-text("Nej, vi utmanar inte")') for g in M];M[1].click('#mavsta');fas('facit');assert E('i=>__prov.H.sp[i].tagna.length',i)==1
    # vilken mobil som helst i laget kan utmana och ta filmen
    # nästa film får inte ha samma årtal som en film i laget, för då är två platser rätt och det finns inget att utmana
    E("i=>{const H=__prov.H,F=__prov.F,k=H.sp[i].kort.map(x=>F[x].y),n=H.hog.findIndex(x=>!k.includes(F[x].y));H.hog.push(H.hog.splice(n,1)[0])}",1-i)
    tv.wait_for_function("Date.now()-__prov.H.facitNar>3900");L[0].click('#mnasta');fas('gissa');f=film();L,M=M,L;i=1-i;assert E('__prov.H.sp.findIndex(p=>p.id===__prov.H.akt)')==i;L[0].wait_for_selector('#svep')
    ny=int(L[0].inner_text('#svep .ar'));L[0].click('#mlista');L[0].wait_for_selector('[data-a=mlucka]');k=E('i=>__prov.H.sp[i].kort.map(x=>__prov.F[x].y)',i);ratt=sum(1 for y in k if y<=f['y']);fel=0 if ratt else len(k);L[0].click(f'#mlucka-{fel}');L[1].wait_for_selector('.lagd');L[1].wait_for_timeout(520);L[1].click('#mklar');L[1].click('#mklar');fas('utmana');M[1].wait_for_selector('#mavsta');M[1].click(f'#mlucka-{ratt}');M[1].click('#mklar');fas('facit');assert E('i=>__prov.H.sp[i].tagna.length',1-i)==2,'utmaningen från den andra mobilen räknas';[g.wait_for_selector('text=Er utmaning var rätt.') for g in M]
    assert E("document.documentElement.scrollHeight<=innerHeight")
    assert not err,err
    print('LAGEN OK, sidfel:',err);b.close()
