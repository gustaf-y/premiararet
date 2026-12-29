# Tv:ns rader: årtalen går att läsa och inget hamnar utanför, med olika många lag, filmer och skärmar
from playwright.sync_api import sync_playwright
import os
# raderna mäts både med sidans eget typsnitt och med webbläsarens, ifall det inte går att läsa in
U='http://127.0.0.1:8898/?b=ws://127.0.0.1:8899'
# proven av Alla samtidigt väljer det själva, för En i taget är förvalt
ALLA="localStorage.getItem('premiaret-val2')||localStorage.setItem('premiaret-val2',JSON.stringify({lage:'alla',niva:'medel',mal:10,tid:90,pack:'kanda'}))"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'));err=[]
    def ny(w=390,h=664,typsnitt=False):
        c=b.new_context(viewport={'width':w,'height':h});c.add_init_script(ALLA);typsnitt or c.add_init_script("addEventListener('DOMContentLoaded',()=>document.querySelectorAll('style').forEach(e=>{if(e.textContent.includes('data:font'))e.textContent=e.textContent.replace('data:font/woff2;base64,','data:font/woff2;base64,AA')}))");g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:err.append(str(e)));return g
    antal=0
    for typsnitt in(True,False):
        tv=ny(1280,720,typsnitt);tv.goto(U);tv.click('#tv');tv.click('#tvja');tv.wait_for_selector('.kod');E=tv.evaluate;kod=E('__prov.H.kod');E("Object.defineProperty(__prov.H,'visat',{get(){return this.lage+this.niva},set(){},enumerable:true,configurable:true});0")
        for n in('Ada','Bo'):
            g=ny();g.goto(U+'#'+kod);g.fill('#mnamn',n);g.click('#mmed');g.wait_for_selector('#mstart')
        g.click('#mstart');tv.wait_for_function("__prov.H.fas==='gissa'");E("window.__lag=JSON.stringify(__prov.H.sp[0]);0");E('document.fonts.ready.then(()=>0)');assert E("[...document.fonts].some(f=>f.status==='loaded')")==typsnitt,'typsnittet ska vara det riktiga i första varvet'
        for w,h in((1280,720),(1920,1080),(960,540),(1366,650)):
            tv.set_viewport_size({'width':w,'height':h})
            for lag in(1,2,3,5,10):
                for filmer in(5,9,13,18,24):
                    for fas in('gissa','svar','duell','facit'):
                        r=E("""([lag,filmer,fas])=>{const H=__prov.H,F=__prov.F,kort=F.map((_,i)=>i).filter(i=>i!==H.nu).sort((a,b)=>F[b].t.length-F[a].t.length).slice(0,filmer).sort((a,b)=>F[a].y-F[b].y);
                          H.sp=Array.from({length:lag},(_,i)=>Object.assign(JSON.parse(__lag),{id:'x'+i+'aaaaaa',n:'Lag nummer '+(i+1),f:i,m:[],sen:Date.now()+1e6,kort:kort.slice(),tagna:kort.slice(5),fore:{kort:kort.slice(),n:filmer-5},svar:{g:2,t:'Sagan om ringen',rg:'Peter Jackson',ar:fas==='duell'?1994:null,klar:false},res:fas==='gissa'?null:{ok:true,ti:true,re:false,svar:true,tog:i===0,duell:fas==='duell',ar:fas==='duell'?1994:null,fel:fas==='duell'?3:null,t:''}}));
                          H.till=Date.now()+60000;H.handelser=fas==='facit'?['Ada tar ledningen, 1 mot 0','Bo vinner duellen, ett år fel']:[];H.fas=fas==='gissa'?'gissa':'facit';H.facitNar=Date.now()-(fas==='facit'?5000:0);H.vanta=true;__prov.rita();
                          const i=[...document.querySelectorAll('.ruta i')],klippt=i.filter(e=>{const t=document.createRange();t.selectNodeContents(e.firstChild);const a=t.getBoundingClientRect(),b=e.getBoundingClientRect();return a.left<b.left-1||a.right>b.right+1}).length,rad=[...document.querySelectorAll('.tvsp>div')];
                          return{klippt,antal:i.length,utanfor:rad.filter(e=>e.getBoundingClientRect().bottom>innerHeight*.985).length,bredd:[...document.querySelectorAll('.ruta')].filter(e=>e.scrollWidth>e.clientWidth+1).length,minst:Math.min(...i.map(e=>parseFloat(getComputedStyle(e).fontSize)*(parseFloat(getComputedStyle(document.querySelector('.tvsp')).getPropertyValue('--z'))||1)))}}""",[lag,filmer,fas]);antal+=1
                        assert r['antal']>=lag*filmer and not r['klippt'] and not r['bredd'] and not r['utanfor'],(w,h,lag,filmer,fas,r)
                        if (w,filmer,fas)==(1280,18,'svar'):tv.screenshot(path=f'rad{lag}{"" if typsnitt else "r"}.png')
    assert not err,err
    print('RADERNA OK,',antal,'lägen, sidfel:',err);b.close()
