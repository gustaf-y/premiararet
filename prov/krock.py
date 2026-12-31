# Två i samma lag i samma fält, på alla nivåer där man skriver och i duellen: det som står på skärmen när man trycker Klar är det som låses
from playwright.sync_api import sync_playwright
import os
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    def rum(niva):
        tv=ny(1280,720);tv.goto(U);tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');E("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0")
        def med(n,lag=None):
            g=ny();g.goto(U+'#'+kod)
            if lag:g.wait_for_selector(f'[data-a=mlag]:has-text("{lag}")');g.click(f'[data-a=mlag]:has-text("{lag}")')
            else:g.fill('#mnamn',n);g.click('#mmed')
            g.wait_for_selector('.mtopp');return g
        A=med('Röda');B=med('Blåa');A2=med('',lag='Röda');A.click('#mniva-'+niva);A.wait_for_selector(f'#mniva-{niva}[aria-pressed=true]');A.click('#mstart');tv.wait_for_function("__prov.H.fas==='gissa'");return tv,A,B,A2,E,E('__prov.F[__prov.H.nu]')
    def steg(g,f):
        while g.query_selector('#svep'):g.click('#mfore' if f['y']<=int(g.inner_text('#svep .ar')) else '#mefter');g.wait_for_timeout(50)
    def lat(g,t,sel='#mf-t'):
        g.evaluate("document.activeElement.blur()");g.click(sel);g.keyboard.press('Control+A');g.keyboard.press('Backspace') if not t else g.keyboard.type(t,delay=25)
    for niva,fall,vanta in(('medel','Ava',0),('medel','',0),('medel','Ava',3600),('svar','',3600)):
        tv,A,B,A2,E,f=rum(niva);namn=f['d'].split(' och ')[0].replace(' m.fl.','');steg(A,f);A2.wait_for_selector('.lagd')
        if niva=='svar':lat(A2,namn,'#mf-rg');A.wait_for_function('r=>document.getElementById("mf-rg").value===r',arg=namn)
        lat(A,f['t'].strip());tv.wait_for_function('t=>__prov.H.sp[0].svar.t===t',arg=f['t'].strip());lat(A2,fall);tv.wait_for_function('t=>__prov.H.sp[0].svar.t===t',arg=fall);A.wait_for_timeout(vanta+150)
        for _ in range(3):
            ser=A.input_value('#mf-t').strip() if A.query_selector('#mf-t') else ser
            if E('__prov.H.sp[0].svar.klar'):break
            A.click('#mklar');A.wait_for_timeout(350)
        s=E('__prov.H.sp[0].svar');assert s['klar'] and s['t']==ser and ser==(fall if vanta else f['t'].strip()),(niva,fall,vanta,ser,s);[g.context.close() for g in(tv,A,B,A2)]
    # duellen
    tv,A,B,A2,E,f=rum('latt')
    for g in(A,B):steg(g,f);g.wait_for_timeout(520);g.click('#mklar')
    tv.wait_for_function("__prov.H.fas==='duell'");lat(A,str(f['y']),'#mf-ar');tv.wait_for_function('y=>__prov.H.sp[0].svar.ar===y',arg=f['y']);lat(A2,'','#mf-ar');tv.wait_for_function('__prov.H.sp[0].svar.ar==null');A.click('#mklar');tv.wait_for_function('y=>__prov.H.sp[0].svar.klar&&__prov.H.sp[0].svar.ar===y',arg=f['y']);A2.wait_for_selector(f"text={f['y']}");B.fill('#mf-ar',str(f['y']+2));B.click('#mklar');tv.wait_for_function("__prov.H.fas==='facit'");assert E('__prov.H.sp.map(p=>p.tagna.length)')==[1,0]
    assert not err,err
    print('KROCK OK, sidfel:',err);b.close()
