import random,sys
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899';random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 1)
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME'));err=[]
    def ny(w,h):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);c.add_init_script("addEventListener('DOMContentLoaded',()=>window.__prov&&__prov.sparr(0))");c.add_init_script("localStorage.getItem('premiaret-allt')??localStorage.setItem('premiaret-allt','true')")
        g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    tv=ny(1280,720);tv.goto(U);tv.screenshot(path='0.png');tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');kod=tv.evaluate('__prov.H.kod')
    T=[]
    for n in (['Ada','Bo <b>x</b>','Cim','Didi','Eva']+(['Farmor','Gustavsson','Hilda','Ivar Wwwwww','Jojo'] if len(sys.argv)>2 else [])):
        g=ny(390,844);T.append(g);g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
    J=lambda g:g.evaluate('__prov.M.d.sp.find(p=>p.id===__prov.M.id)')
    sett=set()
    def kolla():
        H=tv.evaluate('__prov.H')
        for q in H['sp']:
            ys=[tv.evaluate(f'__prov.F[{i}].y') for i in q['kort']];assert ys==sorted(ys);assert len(set(q['kort']))==len(q['kort']),'dubblett';assert len(q['kort'])>=(H['fas']!='lobby') and (H['fas'] in('lobby','regler') or len(q['kort'])==(1 if H['lage']=='tur' else {'latt':1,'medel':5,'svar':7}[H['niva']])+len(q.get('tagna',[])))
        assert tv.evaluate('document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth'),'tv rullar'
        m=tv.evaluate("[...document.querySelectorAll('main.tv>*')].filter(e=>e.getBoundingClientRect().bottom>innerHeight+1).map(e=>e.className)");
        if m: sett.add('utanför tv '+H['fas']+str(m))
        return H
    for lage in ['alla','tur']:
        T[0].click('#mlage-'+lage);T[0].wait_for_selector(f'#mlage-{lage}[aria-pressed=true]');T[0].click('#mmal-'+{'alla':'10','tur':'5'}[lage]);T[0].wait_for_selector('#mmal-'+{'alla':'10','tur':'5'}[lage]+'[aria-pressed=true]');tv.wait_for_timeout(300)
        if lage=='alla': tv.screenshot(path='a.png');T[0].screenshot(path='m0.png')
        T[0].click('#mniva-'+{'alla':'medel','tur':'svar'}[lage]);T[0].wait_for_selector('#mniva-'+{'alla':'medel','tur':'svar'}[lage]+'[aria-pressed=true]');T[1].click('#mstart');tv.wait_for_function("__prov.H.fas==='regler'");tv.wait_for_timeout(300);tv.screenshot(path='r-'+lage+'.png');kolla();[g.click('#mklar') for g in T];rundor=0
        while True:
            tv.wait_for_timeout(120);H=kolla();f=H['fas'];sett.add(lage+':'+f)
            if f=='slut':break
            F=tv.evaluate('__prov.F[__prov.H.nu]')
            if f=='gissa':
                rundor+=1
                vem=[g for g in T if not H['akt'] or J(g)['id']==H['akt']]
                for g in vem: g.wait_for_selector('#mklar')
                if rundor==2:
                    vem[0].click('#mpaus');vem[0].wait_for_selector('text=Klockan står still');k=tv.evaluate('__prov.H.paus');tv.wait_for_timeout(700);assert tv.evaluate('__prov.H.paus')==k;vem[0].click('#mpaus');vem[0].wait_for_selector('#mklar')
                if rundor==3 and lage=='alla': tv.reload();tv.click('#tvigen');tv.wait_for_selector('.tvbar')
                for g in vem:
                    me=J(g);k=me['kort'];r=random.random()
                    ok=[x for x in range(len(k)+1) if g.evaluate('([k,g,y])=>__prov.ratt(k,g,y)',[k,x,F['y']])][0]
                    g.click(f"#mlucka-{ok if random.random()<{'alla':.55,'tur':.85}[lage] else random.randint(0,len(k))}")
                    if r<{'alla':.75,'tur':.9}[lage]: g.fill('#mf-t',F['t'].lower())
                    elif r<.95: g.fill('#mf-t','den där med båten')
                    if g.query_selector('#mf-rg') and random.random()<{'alla':.7,'tur':.9}[lage]: g.fill('#mf-rg',F['d'].split(' och ')[0].replace(' m.fl.','').lower())
                    assert g.evaluate('document.documentElement.scrollWidth')<=390
                    if rundor==5 and g is vem[0]:
                        tv.evaluate('__prov.H.till=Date.now()+16000');tv.wait_for_timeout(700);tv.screenshot(path='c-'+lage+'.png');g.screenshot(path='m1-'+lage+'.png')
                    g.click('#mklar')
            elif f=='duell':
                sett.add('duell')
                for g in T:
                    if J(g)['id'] in H['duell'] and random.random()<.8 and g.query_selector('#mf-ar'):g.fill('#mf-ar',str(F['y']+random.randint(-4,4)));g.query_selector('#mklar') and g.click('#mklar')
                if tv.evaluate("__prov.H.fas==='duell'"):tv.evaluate('__prov.H.till=Math.min(__prov.H.till,Date.now()+700);0')
            elif f=='utmana':
                for g in T:
                    a=H['akt'];me=J(g)
                    if me['id']==a: continue
                    try: g.wait_for_selector('#mavsta',timeout=2500)
                    except Exception: assert tv.evaluate('__prov.H.fas')!='utmana';break
                    if random.random()<.8/len(T): # den som utmanar fel tappar en film, så med för många slumpade utmaningar blir ingen klar
                        x=g.query_selector_all('[data-a=mlucka]');random.choice(x).click()
                        if rundor==4: tv.screenshot(path='u.png');g.screenshot(path='mu.png')
                        g.click('#mklar');sett.add('utmaning')
                    else: g.click('#mavsta')
            elif f=='facit':
                for x in H['handelser']: sett.add(' '.join(w for w in x.split() if w in('utmanade','Oavgjort')))
                if H['handelser'] or rundor==4: tv.screenshot(path='d-'+lage+'.png');T[0].screenshot(path='m2-'+lage+'.png')
                r0=H['r'];T[2].wait_for_selector('#mnasta');(tv.wait_for_function("Date.now()-__prov.H.facitNar>3900"),T[2].click('#mnasta'));T[4].evaluate("document.getElementById('mnasta')?.click()");tv.wait_for_timeout(250);assert tv.evaluate('__prov.H.r')<=r0+1
        n=[len(q['kort']) for q in H['sp']]
        assert H['film']==rundor and (H['spelade']-H['extra']==10 if lage=='alla' else max(n)==5 and n.count(5)==1 and not H['extra']),(H['spelade'],H['extra'],rundor,n)
        tv.screenshot(path='e-'+lage+'.png');T[0].screenshot(path='m3-'+lage+'.png');print(lage,'rundor',rundor,[(q['n'],len(q['kort']),len(q['tagna']),q['st']) for q in H['sp']])
        T[0].click('#migen');T[0].wait_for_selector('#mstart')
    # aktiv spelare lämnar mitt i sin tur
    T[0].click('#mlage-tur');T[0].click('#mstart');tv.wait_for_function("__prov.H.fas!=='lobby'");[g.click('#mklar') for g in T if tv.evaluate("__prov.H.fas==='regler'")];tv.wait_for_function("__prov.H.fas==='gissa'");a=tv.evaluate('__prov.H.akt')
    g=[g for g in T if J(g)['id']==a][0];g.evaluate("(()=>{})()");tv.evaluate("0");g.evaluate("[...document.querySelectorAll('button')].length")
    assert not err and not [x for x in sett if x.startswith('utanför')],(err,sett)
    print(sorted(sett));print('fel',err);b.close()
