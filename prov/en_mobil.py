import random,re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME'))
    pg=b.new_page(viewport={'width':390,'height':844});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto('file://'+__import__('os').path.abspath('index.html')+'',wait_until='domcontentloaded')
    pg.click('#en');F=pg.evaluate('__prov.F');print(len(F),'filmer',sum(f['s'] for f in F),'svenska','dubbletter',len(F)-len({f['t'] for f in F}),'trasiga',[f['t'] for f in F if not f['c'] or not 1930<f['y']<2027])
    for f in F:
        w=[x for x in re.findall(r'\w{4,}',f['t'].lower()) if x in re.findall(r'\w+',f['c'].lower())]
        if w: print('läcker',f['t'],w)
    pg.screenshot(path='1.png');seen={};
    for game in range(12):
        n=[2,3,6,1][game%4]
        if game%3==2: pg.click('#pack-sv')
        while pg.evaluate('__prov.S.namn.length')<n: pg.click('#till')
        while pg.evaluate('__prov.S.namn.length')>n: pg.click('#bort-0')
        pg.click('#borja')
        for st in range(900):
            s=pg.evaluate('__prov.S')
            f=s['fas'];seen[f]=seen.get(f,0)+1
            for q in s['sp']:
                ys=[F[i]['y'] for i in q['kort']];assert ys==sorted(ys) and q['stj']>=0,s
            u=[i for q in s['sp'] for i in q['kort']]+s['hog']+s['kast'];assert len(u)==len(set(u)),'dubbla kort'
            assert pg.evaluate('document.documentElement.scrollWidth')<=390
            if f=='slut': break
            if f=='skicka': pg.click('#redo')
            elif f=='gissa':
                r=random.random();me=s['sp'][s['tur']]
                if r<.1 and me['stj']>0: pg.click('#byt');continue
                if me['stj']>=3 and r<.5: pg.click('#kop');continue
                if r>.8 and not s['visad']: pg.click('#titel')
                g=random.randint(0,len(me['kort']))
                if random.random()<.6: g=[k for k in range(len(me['kort'])+1) if pg.evaluate('([k,g,y])=>__prov.ratt(k,g,y)',[me['kort'],k,F[s['nu']]['y']])][0]
                pg.click(f'#lucka-{g}')
                if game==1 and len(me['kort'])>2: pg.screenshot(path='2.png')
                pg.click('#las')
            elif f=='utmana':
                c=pg.query_selector_all('[data-a=ut]')
                if random.random()<.4:
                    c[0].click();x=pg.query_selector_all('[data-a=lucka]:not([disabled])');random.choice(x).click()
                    if game==1: pg.screenshot(path='3.png')
                pg.click('#avgor')
            else:
                if game==1: pg.screenshot(path='4.png')
                if pg.query_selector('#stj') and random.random()<.4: pg.click('#stj')
                if game==0 and st<9:
                    pg.reload(wait_until='domcontentloaded');assert pg.evaluate('__prov.S.fas')=='facit'
                pg.click('#nasta')
        assert f=='slut';pg.click('#igen')
    assert not err,err
    print(seen,'fel',err);b.close()
