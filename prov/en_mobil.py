# Läget för en mobil: hela partier på alla nivåer, med reglerna räknade för sig i Python
import os,random,re
from playwright.sync_api import sync_playwright
random.seed(7)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'))
    pg=b.new_page(viewport={'width':390,'height':664});pg.set_default_timeout(9000);err=[];pg.on('pageerror',lambda e:err.append(str(e)));E=pg.evaluate
    U='file://'+os.path.abspath('index.html');pg.goto(U,wait_until='domcontentloaded')
    # ett sparat spel från tiden med stjärnor går inte att fortsätta, men namnen följer med
    E("localStorage.setItem('premiaret-v1',JSON.stringify({fas:'gissa',namn:['Ada','Bo'],mal:7,pack:'alla',en:true,sp:[{n:'Ada',kort:[1],stj:2}],tur:0,nu:3}))");pg.reload(wait_until='domcontentloaded');assert E('__prov.S.fas')=='start' and E('__prov.S.namn')==['Ada','Bo'] and E('__prov.S.niva')=='latt'
    pg.click('#en');F=E('__prov.F');print(len(F),'filmer',sum(f['s'] for f in F),'svenska','dubbletter',len(F)-len({f['t'] for f in F}),'trasiga',[f['t'] for f in F if not f['c'] or not 1919<f['y']<2027])
    for f in F:
        w=[x for x in re.findall(r'\w{4,}',f['t'].lower()) if x in re.findall(r'\w+',f['c'].lower())]
        if w: print('läcker',f['t'],w)
    # ett dubbeltryck på den stora knappen hoppar inte över ett steg
    pg.click('#niva-latt');pg.click('#borja');pg.wait_for_timeout(450);pg.click('#redo');pg.wait_for_timeout(450)
    while pg.query_selector('#svep'): pg.click('#mfore')
    pg.wait_for_timeout(510);r=pg.locator('#las').bounding_box();x,y=r['x']+90,r['y']+20;[pg.mouse.click(x,y) for _ in range(3)];assert E('__prov.S.fas')=='utmana';pg.wait_for_timeout(450);[pg.mouse.click(x,y) for _ in range(3)];assert E('__prov.S.fas')=='facit'
    # trasiga sparade lägen ger startsidan, inte en tom sida, och två lag får aldrig samma namn
    for v in ('{"v":3,"fas":"gissa"}','{"v":3,"fas":"facit","sp":[{}],"namn":3}','{"v":2,"fas":"gissa","sp":[{"n":"Ada","kort":[1,2,3,4,5],"tagna":[]}],"tur":0,"nu":9}','[]','7'):
        pg.evaluate("v=>{localStorage.setItem('premiaret-v1',v);localStorage.setItem('premiaret-v1-sett','{}')}",v);pg.reload(wait_until='domcontentloaded');assert E('__prov.S.fas')=='start' and pg.query_selector('#en'),v
    pg.click('#en');pg.click('#bort-0');pg.click('#till');assert sorted(E('__prov.S.namn'))==['Lag 1','Lag 2'];pg.click('#borja');assert E('__prov.S.fas')=='skicka';E("localStorage.removeItem('premiaret-v1')");om=lambda:(pg.reload(wait_until='domcontentloaded'),E('__prov.sparr(0)'));om();pg.click('#en')
    assert 'stjärn' not in pg.inner_text('#app').lower();pg.screenshot(path='1.png',full_page=True)
    TUR={1:.7,2:.8,3:.85,6:.92} # flera lag ska hinna bli klara
    seen={};START={'latt':1,'medel':5,'svar':7};ratt=lambda k,g,y:(g==0 or F[k[g-1]]['y']<=y) and (g==len(k) or F[k[g]]['y']>=y)
    for parti in range(12):
        n=[2,3,6,1][parti%4];niva=['latt','medel','svar'][parti%3];mal=[10,7,5][parti%4] if n>1 else 10
        if parti%5==2:
            if not pg.query_selector('#pack-sv'):pg.click('#fler')
            pg.click('#pack-sv')
        while E('__prov.S.namn.length')<n: pg.click('#till')
        while E('__prov.S.namn.length')>n: pg.click('#bort-0')
        pg.click('#niva-'+niva)
        if n>1: pg.click(f'#mal-{mal}')
        assert E('document.documentElement.scrollWidth')<=390
        rekord=E(f"JSON.parse(localStorage.getItem('premiaret-v1-bast-{niva}')||'0')")
        pg.click('#borja');s=E('__prov.S');kort=[q['kort'][:] for q in s['sp']];tagna=[[] for _ in range(n)];liv=3;film=0;start=[i for k in kort for i in k];forst=s['tur']
        # flera lag: en egen startfilm var, och den äldsta börjar. Ensam: startfilmer efter nivå
        if n>1:assert [len(k) for k in kort]==[1]*n and len(set(start))==n and F[kort[forst][0]]['y']==min(F[i]['y'] for i in start),(start,forst)
        else:assert len(start)==START[niva] and len({F[i]['y'] for i in start})==len(start),(niva,start)
        while True:
            s=E('__prov.S');f=s['fas'];seen[f]=seen.get(f,0)+1
            assert [q['kort'] for q in s['sp']]==kort and [q['tagna'] for q in s['sp']]==tagna and (n>1 or s['liv']==liv),(parti,film,f)
            for k in kort: ys=[F[i]['y'] for i in k];assert ys==sorted(ys)
            u=set(start);alla=[i for t in tagna for i in t]+s['hog']+s['kast'];assert len(alla)==len(set(alla)) and not u&set(alla),'dubbla kort'
            assert E('document.documentElement.scrollWidth')<=390
            if f=='slut': break
            if f=='skicka': pg.click('#redo');continue
            assert f=='gissa';film+=1;t=s['tur'];nu=s['nu'];y=F[nu]['y'];assert t==(forst+film-1)%n and s['film']==film and (n==1 or (f'Matchboll! En film till och {s["sp"][t]["n"]} vinner' if len(kort[t])==mal-1 else f'Först till {mal} filmer') in pg.inner_text('#app'))
            if s.get('allt') or random.random()<.2: # hela tidslinjen
                if not s.get('allt'): pg.click('#mlista')
                ok=[g for g in range(len(kort[t])+1) if ratt(kort[t],g,y)];g=random.choice(ok) if random.random()<TUR[n] else random.randint(0,len(kort[t]));pg.click(f'#lucka-{g}')
                if random.random()<.5: pg.click('#mlista');assert not pg.query_selector('#svep')
            else:
                assert pg.locator('#svep').bounding_box()['y']<480;r=random.random()<TUR[n];steg=0
                if steg==0 and random.random()<.2: lo=E('[__prov.S.lo,__prov.S.hi]');pg.click('#mfore');pg.click('#mangra');assert E('[__prov.S.lo,__prov.S.hi]')==lo
                while pg.query_selector('#svep'):
                    fore=y<=int(pg.inner_text('#svep .ar'));fore=fore if r else not fore
                    if steg%2: x=pg.locator('#svep').bounding_box();a=x['x']+x['width']/2;c=x['y']+60;pg.mouse.move(a,c);pg.mouse.down();pg.mouse.move(a+(-120 if fore else 120),c,steps=3);pg.mouse.up()
                    else: pg.click('#mfore' if fore else '#mefter')
                    steg+=1;assert steg<=6
                g=E('__prov.S.g')
            nr=ti=re_=False
            if niva=='latt': assert not pg.query_selector('#mf-t')
            else:
                assert pg.inner_text('#msnart')==('Skriv namnet eller regissören.' if niva=='medel' else 'Skriv båda för att ta filmen.')
                v=random.random();t0=F[nu]['t']
                if v<(.6 if n==1 else .78): pg.fill('#mf-t',t0.lower());ti=True
                elif v<.8: pg.fill('#mf-t','helt fel film')
                elif v<.9:
                    pg.type('#mf-t',t0[:5]);x=[e for e in pg.query_selector_all('#mfor-t [data-a=mtag]') if e.inner_text()==t0]
                    if x: x[0].click();assert pg.input_value('#mf-t')==t0;ti=True
                    else: ti=E('([i,g])=>__prov.rattTitel(i,g)',[nu,t0[:5]])
                if random.random()<((.7 if n==1 else .9) if niva=='svar' else .4): pg.fill('#mf-rg',F[nu]['d'].split(' och ')[0].replace(' m.fl.',''));re_=True
                if film==2: # det man skrivit och valt står kvar efter en omladdning
                    w=[pg.input_value('#mf-t'),E('__prov.S.g')];om();assert [pg.input_value('#mf-t'),E('__prov.S.g')]==w
            if random.random()<.3 and pg.query_selector('#mer'):
                x=F[nu]['a'] or F[nu]['d'];pg.click('#mer');x2=pg.inner_text('.duk');assert x in x2 and (niva=='latt')==('Regi:' in x2),(F[nu],x2)
            pg.wait_for_timeout(510);pg.click('#las');plats=ratt(kort[t],g,y);tog=plats and (niva=='latt' or (ti or re_ if niva=='medel' else ti and re_));kvar=kort[t][:];utm=None
            if n>1:
                assert E('__prov.S.fas')=='utmana';seen['utmana']=seen.get('utmana',0)+1;knappar=pg.query_selector_all('[data-a=ut]');assert len(knappar)==n-1
                if random.random()<.5:
                    e=random.choice(knappar);q=int(e.get_attribute('data-v'));e.click();x=pg.query_selector_all('[data-a=lucka]:not([disabled])');assert len(x)==len(kvar);e=random.choice(x);ug=int(e.get_attribute('data-v'));e.click();utm=(q,ratt(kvar,ug,y))
                pg.click('#avgor')
            def in_(k): # samma plats som spelet: efter andra filmer från samma år
                z=0
                while z<len(k) and F[k[z]]['y']<=y: z+=1
                k.insert(z,nu)
            if tog: in_(kort[t]);tagna[t].append(nu)
            if utm:
                q,rätt=utm
                if rätt and not plats: in_(kort[q]);tagna[q].append(nu)
                elif not rätt and tagna[q]: i=tagna[q].pop();kort[q].remove(i)
            if n==1 and not tog: liv-=1
            s=E('__prov.S');assert s['fas']=='facit',(parti,film,s['fas']);seen['facit']=seen.get('facit',0)+1
            assert [q['kort'] for q in s['sp']]==kort and [q['tagna'] for q in s['sp']]==tagna and (n>1 or s['liv']==liv),(parti,film,niva,plats,ti,re_,utm,s['res'],s['utm'])
            x=pg.inner_text('#app');assert str(y) in x and F[nu]['t'] in x and (('tar filmen' if utm and utm[1] and not plats else 'tog filmen' if tog else 'fick den inte') in x)
            if parti==1: pg.screenshot(path='4.png',full_page=True)
            if parti==0 and film<4: om();assert E('__prov.S.fas')=='facit'
            slut=liv==0 if n==1 else max(map(len,kort))>=mal;assert pg.inner_text('#nasta')==('Visa resultatet' if slut else 'Nästa film');pg.click('#nasta');assert (E('__prov.S.fas')=='slut')==slut
        x=pg.inner_text('.duk');rad=tagna if n==1 else kort;m=max(map(len,rad));v=[q['n'] for q,t in zip(s['sp'],rad) if len(t)==m]
        if n==1: assert str(m) in x and ('Nytt rekord' in x)==(m>rekord) and E(f"JSON.parse(localStorage.getItem('premiaret-v1-bast-{niva}')||'0')")==max(m,rekord)
        else: assert m==mal and len(v)==1 and v[0] in x and 'Vinnare' in x,(m,v,x)
        pg.click('#igen');assert E('__prov.S.fas')=='start' and E('__prov.S.niva')==niva
    assert not err,err
    print(seen,'fel',err);b.close()
