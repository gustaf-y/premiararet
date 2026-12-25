/* ---------- Tv och varsin mobil ---------- */
const HAMTA=u=>new Promise((o,n)=>{const s=document.createElement('script');s.src=u;s.onload=o;s.onerror=()=>n(Error('nät'));document.head.append(s)});
const LOKAL=location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('b');
const SERVRAR=LOKAL?[LOKAL,LOKAL,LOKAL]:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
const BORJAN=['ABCDEFGH','KLMNPRST','UVXY'],TECKEN='ABCDEFGHKLMNPRSTUVXYZ';
const slump=s=>s[Math.floor(Math.random()*s.length)];
const amne=(kod,d)=>`premiaret-yv7/${kod}/${d}`;
const servern=kod=>BORJAN.findIndex(b=>b.includes(kod[0]));
const TIDER=[30,60,90];
let H,M,kopp,tvHtml='',natfel='';

async function anslut(nr,pa){
  if(!self.mqtt)await HAMTA('mqtt.min.js');
  return new Promise((o,n)=>{const k=mqtt.connect(SERVRAR[nr],{clientId:'pr'+Math.random().toString(36).slice(2,14),connectTimeout:7000,reconnectPeriod:2000,keepalive:20});
    const t=setTimeout(()=>{k.end(true);n(Error('nät'))},8000);
    k.on('message',(a,m)=>{let d;try{d=JSON.parse(m.toString())}catch{return}if(d&&typeof d==='object')try{pa(d)}catch(e){console.warn('hoppade över ett trasigt meddelande')}});
    k.on('connect',()=>{clearTimeout(t);o(k)});k.on('error',()=>{})})}

/* Titel: tål stavfel, men inte en annan film i listan */
const norm=s=>s.toLowerCase().replace(/&/g,'och').normalize('NFD').replace(/[^a-z0-9 ]/g,' ').replace(/\b(the|och|and)\b/g,' ').replace(/\s+/g,' ').trim();
const avst=(a,b)=>{let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let f=r[0];r[0]=i;for(let j=1;j<=b.length;j++){const x=r[j];r[j]=Math.min(r[j]+1,r[j-1]+1,f+(a[i-1]!==b[j-1]));f=x}}return r[b.length]};
const ALT={'Stjärnornas krig':'star wars|a new hope','Rymdimperiet slår tillbaka':'empire strikes back','Härskarringen':'sagan om ringen|sagan om ringen härskarringen|lord of the rings|lord of the rings fellowship of the ring|fellowship of the ring','Hajen':'jaws','Baksmällan':'hangover','Gladiator II':'gladiator 2','Zootropolis':'zootopia','Borg':'borg mcenroe|borg vs mcenroe','Dum och dummare':'dumb and dumber|dum och dummare','Låt den rätte komma in':'let the right one in','Törnrosa':'sleeping beauty','Goonies':'dödskallegänget|the goonies','Pirates of the Caribbean':'pirates of the caribbean svarta pärlans förbannelse|svarta pärlan','Lady och Lufsen':'lady and the tramp','Fanny och Alexander':'fanny and alexander','Det sjunde inseglet':'sjunde inseglet','Hunger Games':'hungerspelen','Gudfadern':'godfather','Ensam hemma':'home alone','Lejonkungen':'lion king','Fönstret åt gården':'rear window','I hetaste laget':'some like it hot','Fåglarna':'birds','Mandomsprovet':'graduate','Apornas planet':'planet of the apes','Exorcisten':'exorcist','Blåsningen':'sting','Gökboet':'one flew over the cuckoos nest','Stålmannen':'superman','Tillbaka till framtiden':'back to the future','När lammen tystnar':'silence of the lambs','Måndag hela veckan':'groundhog day','Nyckeln till frihet':'shawshank redemption','Rädda menige Ryan':'saving private ryan','Sjätte sinnet':'sixth sense','Hitta Nemo':'finding nemo','Råttatouille':'ratatouille','Upp':'up','En oväntad vänskap':'intouchables','Frost':'frozen','Insidan ut':'inside out','Insidan ut 2':'inside out 2','Parasit':'parasite','Maffiabröder':'goodfellas','Djungelboken':'jungle book','Trollkarlen från Oz':'wizard of oz','Borta med vinden':'gone with the wind','Livet är underbart':'its a wonderful life','Den gode, den onde, den fule':'good bad ugly','Ett päron till farsa':'vacation','Life of Brian':'ett herrans liv','Jakten på den försvunna skatten':'raiders of the lost ark|indiana jones','E.T.':'et','Djävulen bär Prada':'devil wears prada','Män som hatar kvinnor':'girl with the dragon tattoo','Agent 007 med rätt att döda':'dr no','2001: Ett rymdäventyr':'space odyssey|2001','Seven':'se7en|7','Pongo och de 101 dalmatinerna':'101 dalmatiner|101 dalmatians','Harry Potter och de vises sten':'harry potter','Snövit och de sju dvärgarna':'snövit|snow white','En man som heter Ove':'ove','Hundraåringen som klev ut genom fönstret och försvann':'hundraåringen','Den siste mohikanen':'last of the mohicans','Den lilla sjöjungfrun':'little mermaid','Skönheten och odjuret':'beauty and the beast','Monty Pythons galna värld':'monty python|holy grail|den heliga graal','Snuten i Hollywood':'beverly hills cop','Ferris Bueller':'fira med ferris|ferris buellers day off','Döda poeters sällskap':'dead poets society','De hänsynslösa':'reservoir dogs','Välkommen Mrs. Doubtfire':'mrs doubtfire','Babe - den modiga lilla grisen':'babe','Will Hunting':'good will hunting','La vita è bella':'livet är underbart|life is beautiful','Det femte elementet':'fifth element|femte elementet','Den gröna milen':'green mile','Superhjältarna':'incredibles','Dagboken':'notebook','Guds stad':'city of god','Berättelsen om Pi':'life of pi','Monsters, Inc.':'monster ab|monsters inc','Star Wars: The Force Awakens':'force awakens|star wars 7','Dune: Part Two':'dune 2','Kill Bill':'kill bill 1|kill bill vol 1|kill bill volume 1','Pippi Långstrump på de sju haven':'pippi','Amelie från Montmartre':'amelie','Askungen':'cinderella','Prinsessa på vift':'roman holiday','Den stora flykten':'great escape','Top Gun: Maverick':'maverick|top gun 2','Avengers: Endgame':'endgame|avengers','Mad Max: Fury Road':'fury road|mad max 4','The Shining':'shining','Närkontakt av tredje graden':'close encounters','Jönssonligan och Dynamit-Harry':'jönssonligan','Sällskapsresan 2: Snowroller':'snowroller|sällskapsresan 2','S.O.S. En segelsällskapsresa':'sos|segelsällskapsresan','Indiana Jones och de fördömdas tempel':'temple of doom|indiana jones|indiana jones 2','Terminator 2':'judgment day','Sunes sommar':'sune','Sune i Grekland':'all inclusive','Varning för Jönssonligan':'jönssonligan','Jönssonligan får guldfeber':'jönssonligan','Jönssonligan på Mallorca':'jönssonligan','Hälsoresan':'en smal film av stor vikt','Tsatsiki, morsan och polisen':'tsatsiki','Arn: Tempelriddaren':'arn'};
const titlar=F.map(f=>[f.t,...(f.t.includes(':')?[f.t.split(':')[0]]:[]),...(ALT[f.t]?.split('|')??[])].map(norm).filter(Boolean));
const siffror=s=>(s.match(/\d+/g)??[]).join();
function rattTitel(i,g){g=norm(String(g??''));if(!g)return false;if(titlar[i].includes(g))return true;
  if(titlar.some((t,j)=>j!==i&&t.includes(g)))return false;
  return titlar[i].some(t=>siffror(t)===siffror(g)&&t.length>3&&avst(t,g)<=Math.floor(t.length/5))}

/* --- Tv:n är spelledare --- */
const TV='premiaret-tv';
const hKlar=p=>p.svar?.klar,borta=p=>Date.now()-p.sen>20000;
function hDra(){if(!H.hog.length){H.hog=blanda(H.kast.filter(i=>!H.sp.some(p=>p.kort.includes(i))));H.kast=[]}return H.hog.pop()}
const tomt=()=>({g:null,t:'',klar:false,tio:false,kop:false,dub:false,sno:''});
const akt=()=>H.sp.find(p=>p.id===H.akt);
function hRunda(){const i=hDra();if(i==null){hSlut();return}
  H.r++;H.nu=i;H.fas='gissa';H.paus=null;H.uppl=false;H.handelser=[];H.till=Date.now()+H.tid*1000;
  if(H.lage==='tur'){for(let v=0;v<H.sp.length;v++){H.tur=((H.tur??-1)+1)%H.sp.length;if(!borta(H.sp[H.tur]))break}H.akt=H.sp[H.tur].id}else H.akt='';
  /* maskinisten har varit i YouTube och hunnit tystna: börja räkna om */
  const forra=H.sp.find(p=>p.id===H.mask);if(forra)forra.sen=Date.now();
  H.mask='';if(H.lage==='maskin'&&H.sp.filter(p=>!borta(p)).length>1){for(let v=0;v<H.sp.length;v++){H.tur=((H.tur??-1)+1)%H.sp.length;if(!borta(H.sp[H.tur]))break}H.mask=H.sp[H.tur].id;H.fas='ladda'}
  H.sp.forEach(p=>{p.svar=tomt();p.res=null});
  const sett=las(K+'-sett',[]).filter(x=>x!==i);sett.push(i);spara(K+'-sett',sett);ton([392,523])}
function hSlut(){H.fas='slut';ton([523,659,784,1047])}
/* Turordning: när svaret är låst får de andra utmana innan facit */
function hLas(){const a=akt();if(H.fas==='gissa'&&a&&a.svar.g!=null&&!a.svar.kop&&H.sp.some(p=>p!==a&&p.stj>0&&!borta(p))){
    a.svar.klar=true;H.fas='utmana';H.till=Date.now()+20000;H.sp.forEach(p=>{if(p!==a)p.svar=Object.assign(tomt(),{klar:p.stj<1})});ton([587,440])}else hFacit()}
function hFacit(){const f=F[H.nu],a=akt();let tagen=false;
  const med=H.lage==='tur'?(a?[a]:[]):H.sp.filter(p=>p.id!==H.mask),mk=H.mask&&H.sp.find(p=>p.id===H.mask);if(mk)mk.stj=Math.min(6,mk.stj+1);
  for(const p of med){const s=p.svar??{},ok=!!s.kop||(s.g!=null&&ratt(p.kort,s.g,f.y)),ti=!s.kop&&rattTitel(H.nu,s.t),sagt=norm(String(s.t??''));
    p.res={ok,ti,svar:s.g!=null||!!s.kop,t:!ti&&sagt?String(s.t).trim():''};
    const q=p.st??(p.st={r:0,ti:0,rad:0,max:0});if(ok){q.r++;q.max=Math.max(q.max,++q.rad)}else q.rad=0;if(ti)q.ti++;
    if(ok){stoppaIn(p.kort,H.nu);tagen=true}if(ti)p.stj=Math.min(6,p.stj+1)}
  if(H.lage==='tur'&&a){const u=H.sp.filter(p=>p!==a&&p.svar?.g!=null&&p.svar.klar).sort((x,y)=>(x.svar.nar||0)-(y.svar.nar||0)),kort=a.res.ok?a.kort.filter(i=>i!==H.nu):a.kort;
    for(const p of u){p.stj--;const ok=!tagen&&ratt(kort,p.svar.g,f.y);p.res={ok,ti:false,svar:true,t:''};if(ok){stoppaIn(p.kort,H.nu);tagen=true;H.handelser.push(p.n+' utmanade rätt och tar filmen')}}}
  /* dubbla och sno räknas när alla lagt sina kort */
  for(const p of med)if(p.svar.dub&&p.res.ok){const k=hDra();if(k!=null){stoppaIn(p.kort,k);H.kast.push(k);H.handelser.push(p.n+' dubblade och får även '+F[k].t+' ('+F[k].y+')')}else{p.stj=Math.min(6,p.stj+2);H.handelser.push('Leken är slut, '+p.n+' får tillbaka stjärnorna för dubblingen')}}
  for(const p of med){const o=p.svar.sno&&H.sp.find(q=>q.id===p.svar.sno);if(o){const kan=o.kort.filter(i=>i!==H.nu&&!p.kort.includes(i));
    if(kan.length&&o.kort.length>1){const k=slump(kan);o.kort=o.kort.filter(i=>i!==k);stoppaIn(p.kort,k);H.handelser.push(p.n+' snor '+F[k].t+' av '+o.n)}else{p.stj=Math.min(6,p.stj+4);H.handelser.push(o.n+' hade inget att sno, '+p.n+' får tillbaka sina stjärnor')}}}
  H.kast.push(H.nu);H.fas='facit';H.facitNar=Date.now();setTimeout(()=>ton(tagen?[523,659,784]:[330,247]),1700)}
function hStart(){const sett=las(K+'-sett',[]),alla=blanda(F.map((f,i)=>i).filter(i=>PACK[H.pack][1](F[i])));
  alla.sort((a,b)=>sett.indexOf(b)-sett.indexOf(a));H.hog=alla;H.kast=[];H.tur=-1;H.handelser=[];H.sp.forEach(p=>{p.kort=[H.hog.pop()];p.stj=2;p.st={r:0,ti:0,rad:0,max:0}});hRunda()}
const FARG=['#ffd166','#7fe0d2','#ff9e80','#a7c7ff','#d3f07a','#f6a6d7','#c9b6ff','#ffffff','#ffb400','#6fd3ff'];
const ledigFarg=()=>FARG.findIndex((_,i)=>!H.sp.some(p=>p.f===i));
const bricka=p=>`<i class="bricka" style="background:${FARG[p.f]??FARG[0]}"></i>`;
function hTa(d){
  const id=String(d.id??'').slice(0,20);if(!/^[a-z0-9]{6,20}$/.test(id))return;let p=H.sp.find(x=>x.id===id);
  if(d.a==='med'){const n=String(d.v??'').trim().slice(0,14)||'Spelare';
    if(p){p.n=n;p.sen=Date.now()}
    else{if(H.sp.length>=10)return;p={id,n,kort:[],stj:2,sen:Date.now(),svar:tomt(),res:null,f:ledigFarg()};
      if(H.fas!=='lobby'&&H.fas!=='slut'){const antal=Math.max(1,Math.min(...H.sp.map(q=>q.kort.length)));for(let i=0;i<antal;i++){const k=hDra();if(k!=null)stoppaIn(p.kort,k)}}
      H.sp.push(p);ton([659])}return hUt()}
  if(!p)return;p.sen=Date.now();
  if(d.a==='ping')return;
  if(d.a==='ga'){if(H.sp.indexOf(p)<=H.tur)H.tur--;H.sp=H.sp.filter(x=>x!==p);if(!H.sp.length)H.fas='lobby'}
  else if(H.fas==='lobby'){
    if(d.a==='lage'&&['alla','tur','maskin'].includes(d.v))H.lage=d.v;if(d.a==='mal'&&[5,7,10].includes(d.v))H.mal=d.v;if(d.a==='pack'&&Object.prototype.hasOwnProperty.call(PACK,d.v))H.pack=d.v;if(d.a==='tid'&&TIDER.includes(d.v))H.tid=d.v;
    if(d.a==='rost'&&typeof d.v==='boolean')H.rost=d.v;if(d.a==='start')hStart()}
  else if(d.r!==H.r)return;
  else if(H.fas==='ladda'){
    if(d.a==='kor'){H.fas='gissa';H.till=Date.now()+H.tid*1000}
    if(d.a==='nyfilm'&&id===H.mask){const i=hDra();if(i!=null){H.kast.push(H.nu);H.nu=i;H.r++}}
    if(d.a==='hoppa'&&id!==H.mask){H.kast.push(H.nu);hRunda()}}
  else if((H.fas==='gissa'||H.fas==='utmana')&&d.a==='paus'){if(typeof d.v!=='boolean'||d.v===(H.paus!=null))return;if(d.v)H.paus=Math.max(0,H.till-Date.now());else{H.till=Date.now()+H.paus;H.paus=null}}
  else if(H.paus!=null)return;
  else if(H.fas==='gissa'){const s=p.svar;if(s.klar||(H.akt&&H.akt!==id)||H.mask===id)return;
    if(d.a==='val'||d.a==='klar'){const g=d.v?.g;s.g=Number.isInteger(g)&&g>=0&&g<=p.kort.length?g:null;s.t=String(d.v?.t??'').slice(0,60)}
    if(d.a==='klar'&&s.g!=null){s.klar=true;ton([880])}
    if(d.a==='tio'&&!s.tio&&p.stj>=1){p.stj--;s.tio=true}
    if(d.a==='dub'&&!s.dub&&p.stj>=2){p.stj-=2;s.dub=true}
    if(d.a==='kop'&&p.stj>=3){p.stj-=3;s.kop=s.klar=true;ton([880])}
    if(d.a==='sno'&&!s.sno&&p.stj>=4&&d.v!==id&&H.sp.some(q=>q.id===d.v&&q.kort.length>1)){p.stj-=4;s.sno=d.v}}
  else if(H.fas==='utmana'){const s=p.svar,a=akt();if(!a||p===a||s.klar||p.stj<1)return;
    if(d.a==='avsta'){s.g=null;s.klar=true}
    if(d.a==='klar'){const g=d.v?.g;if(Number.isInteger(g)&&g>=0&&g<=a.kort.length&&g!==a.svar.g){s.g=g;s.klar=true;s.nar=Date.now();ton([740])}}}
  else if(H.fas==='facit'&&d.a==='nasta'){if(Date.now()-(H.facitNar||0)<1600)return;if(H.sp.some(q=>q.kort.length>=H.mal))hSlut();else hRunda()}
  else if(H.fas==='slut'&&d.a==='igen'){H.fas='lobby';H.sp.forEach(q=>{q.kort=[];q.res=null;q.stj=2})}
  hKolla();hUt()}
function hKolla(){if(H.fas==='ladda'&&!H.sp.some(p=>p.id===H.mask)){H.kast.push(H.nu);hRunda();return true}if(!['gissa','utmana'].includes(H.fas)||H.paus!=null)return false;
  if(H.akt&&!akt()){hRunda();return true}
  const slut=Date.now()>=H.till;
  if(H.fas==='gissa'&&H.akt){if(slut||hKlar(akt())||borta(akt())){hLas();return true}return false}
  const kvar=H.sp.filter(p=>!borta(p)&&p.id!==H.akt&&p.id!==H.mask);
  if(slut||(kvar.length&&kvar.every(hKlar))){hFacit();return true}return false}
const kvarMs=()=>H.paus??Math.max(0,H.till-Date.now());
function las_upp(t){if(!H.rost||!self.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(t),r=speechSynthesis.getVoices().find(v=>/^sv/i.test(v.lang));if(!r)return;u.lang='sv-SE';u.voice=r;u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}
function hUt(){
  spara(TV,Object.assign({},H,{nar:Date.now()}));
  kopp?.publish(amne(H.kod,'tv'),JSON.stringify({fas:H.fas,lage:H.lage,akt:H.akt||'',mask:H.mask||'',hand:(H.handelser||[]).slice(0,4),r:H.r,nu:H.nu,mal:H.mal,pack:H.pack,tid:H.tid,kvar:kvarMs(),paus:H.paus!=null,rost:!!H.rost,
    sp:H.sp.map(p=>({id:p.id,n:p.n,f:p.f,kort:p.kort,stj:p.stj,klar:!!hKlar(p),tio:!!p.svar?.tio,kop:!!p.svar?.kop,dub:!!p.svar?.dub,sno:p.svar?.sno||'',g:p.svar?.g??null,res:p.res}))}),{retain:true,qos:1});
  tvRita()}
let ljud;
function ton(l){if(!ljud)return;l.forEach((f,i)=>{const o=ljud.createOscillator(),g=ljud.createGain(),t=ljud.currentTime+i*.13;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ljud.destination);o.start(t);o.stop(t+.32)})}
const vaken=()=>navigator.wakeLock?.request('screen').catch(()=>{});
async function tvStart(gammal){
  try{ljud=new AudioContext()}catch{}
  document.documentElement.requestFullscreen?.().catch(()=>{});vaken();
  app.className='tv';app.innerHTML='<div class="tvmitt"><h1>Kopplar upp spelet</h1></div>';
  const ordning=gammal?[servern(gammal.kod)]:[0,1,2];
  try{await HAMTA('qrcode.js')}catch{}
  for(const nr of ordning){try{
    H=gammal??{kod:slump(BORJAN[nr])+slump(TECKEN)+slump(TECKEN)+slump(TECKEN),fas:'lobby',r:0,mal:7,lage:'alla',pack:'alla',tid:60,till:0,sp:[],hog:[],kast:[],nu:null};
    kopp=await anslut(nr,d=>hTa(d));break}catch{kopp=null}}
  if(!kopp){H=null;app.className='';natfel='Det gick inte att koppla upp. Kontrollera nätet och försök igen.';rita();return}
  if(gammal&&['gissa','utmana'].includes(H.fas)&&H.paus==null)H.till=Date.now()+Math.max(5000,H.till-(gammal.nar||0));
  H.sp.forEach(p=>p.sen=Date.now());
  const pa=()=>{kopp.subscribe(amne(H.kod,'m'),{qos:1});hUt()};kopp.on('connect',pa);pa();
  let n=0,sist=-1;setInterval(()=>{const k=Math.ceil((H.till-Date.now())/1000);
    if(H.fas==='gissa'&&H.paus==null&&!H.uppl&&visaText(kvarMs())){H.uppl=true;if(!H.mask)las_upp(F[H.nu].c)}
    if(['gissa','utmana'].includes(H.fas)&&H.paus==null&&k<=5&&k>0&&k!==sist){sist=k;ton([440])}
    if(hKolla()||++n%16===0)hUt();tvTid()},250)}
/* Rebusen först, sedan handlingen, regissören och skådespelaren */
const TEXT_EFTER=8000,visaText=(kvar,tid=H.tid)=>kvar<tid*1000-TEXT_EFTER;
/* Med trailer kommer ljudet först och rebusen senare */
function trappa(d,kvar,maskin){const f=F[d.nu],del=kvar/(d.tid*1000),u=d.fas==='utmana';
  return maskin?{e:del<.6?f.e:'🔊',c:del<.4?f.c:'',m:[del<.25?'Regi: '+f.d:'',del<.12&&f.a?'Med '+f.a:'']}:{e:f.e,c:u||visaText(kvar,d.tid)?f.c:'',m:[u||del<.6?'Regi: '+f.d:'',(u||del<.3)&&f.a?'Med '+f.a:'']}}
function satt(id,t){const e=document.getElementById(id);if(e&&e.textContent!==t)e.textContent=t;return e}
function tvTid(){if(!H||!['gissa','utmana'].includes(H.fas))return;const k=kvarMs(),hel=H.fas==='utmana'?20000:H.tid*1000,del=k/hel,e=document.getElementById('tvtid'),f=F[H.nu];
  if(e){e.style.width=Math.max(0,del*100)+'%';e.className=del<.2?'brast':''}
  const l=trappa(H,k,H.mask);if(H.mask)satt('tvem',l.e);satt('tvtext',l.c);satt('tvmer',l.m.filter(Boolean).join('. '));
  satt('tvsek',H.paus!=null?'Paus':Math.ceil(k/1000)+' s')}
/* Årtalet rullar fram, sedan syns resten */
function rulla(y){const e=document.getElementById('tvar');if(!e||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const t0=Date.now(),fran=y>1980?1930:2026;
  const steg=()=>{if(!e.isConnected)return;const d=Math.min(1,(Date.now()-t0)/1500),k=1-(1-d)**3;e.textContent=Math.round(fran+(y-fran)*k);if(d<1)setTimeout(steg,40);else e.textContent=y};steg()}
function konfetti(){const k=document.createElement('div');k.className='konf';k.setAttribute('aria-hidden','true');k.innerHTML=Array.from({length:40},(_,i)=>`<i style="left:${Math.random()*100}%;background:${FARG[i%10]};animation-delay:${(Math.random()*2.5).toFixed(2)}s"></i>`).join('');app.append(k)}
function qr(t){try{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:12,scalable:true})}catch{return''}}
const adress=()=>location.host+location.pathname.replace(/index\.html$/,'');
const lank=()=>location.origin+location.pathname+location.search+'#'+H.kod;
function priser(){const t=(k,min)=>{const m=Math.max(0,...H.sp.map(p=>p.st?.[k]??0));return m<min?null:[H.sp.filter(p=>(p.st?.[k]??0)===m).map(p=>esc(p.n)).join(' och '),m]};
  const a=t('ti',1),s=t('max',2);return a||s?`<div class="tvregler">${a?`<p><b>Flest titlar</b>${a[0]}, ${a[1]} st</p>`:''}${s?`<p><b>Längsta svit</b>${s[0]}, ${s[1]} rätt i rad</p>`:''}</div>`:''}
const EMO=e=>{let l=[e];try{l=[...new Intl.Segmenter('sv').segment(e)].map(x=>x.segment)}catch{}return l.map((x,i)=>`<span style="animation-delay:${i*.35}s">${x}</span>`).join('')};
/* Raderna ska alltid få plats: räkna ut hur stora de kan vara */
function storlek(){const rader=Math.ceil(H.sp.length/2)||1,hand=H.fas==='facit'?Math.ceil((H.handelser?.length||0)/2)*5:H.fas==='slut'?9:0;
  const plats=(H.fas==='facit'||H.fas==='slut'?44:40)-hand;return Math.max(.5,Math.min(1.35,(plats/rader-1.4)/9.7)).toFixed(2)}
function tvRita(){
  const f=F[H.nu],led=H.sp.slice().sort((a,b)=>b.kort.length-a.kort.length||b.stj-a.stj);
  const rader=`<div class="tvsp" style="--z:${storlek()}">${(H.fas==='slut'?led:H.sp).map(p=>{const tur=H.akt===p.id,s=H.mask===p.id&&H.fas!=='slut'?'Maskinist':H.fas==='ladda'?'':H.fas==='gissa'?(H.akt?(tur?'Har turen':''):hKlar(p)?'Har svarat':borta(p)?'Borta':'Tänker'):H.fas==='utmana'?(tur?'Har svarat':!hKlar(p)?'Utmanar du?':p.svar.g!=null?'Utmanar':''):H.fas==='facit'?(!p.res?'':p.res.ok?'Rätt':p.res.svar?'Fel':'Inget svar')+(p.res?.ti?', titeln satt':p.res?.t?'. Gissade '+esc(p.res.t.slice(0,28)):''):p.kort.length+' filmer';
    return`<div class="${H.fas==='gissa'||H.fas==='utmana'?(tur||(hKlar(p)&&!H.akt)||(H.fas==='utmana'&&p.svar.g!=null)?'j':''):p.res?.ok&&H.fas==='facit'?'j':''}"><b>${bricka(p)}${esc(p.n)}</b><span class="ruta">${p.kort.map(i=>`<i class="${H.fas==='facit'&&i===H.nu?'ny':''}">${F[i].y}</i>`).join('')}${H.fas==='slut'?'':'<i class="tom"></i>'.repeat(Math.max(0,H.mal-p.kort.length))}</span><em>${s}</em><small>${stj(p.stj)}</small></div>`}).join('')}</div>`;
  const hem=`<div class="tvkod">Gå till ${esc(adress())}, kod <b>${H.kod}</b></div>`;
  const h0={
  lobby:()=>`<div class="tvlobby"><div class="duk"><h1>Premiäråret</h1><p>Skanna med mobilen, eller gå till<br><b>${esc(adress())}</b></p><div class="kod">${H.kod}</div></div><div class="qr">${qr(lank())}</div></div>
   <div class="tvnamn">${H.sp.length?H.sp.map(p=>`<span style="background:${FARG[p.f]??FARG[0]}">${esc(p.n)}</span>`).join(''):'<p>Väntar på spelare</p>'}</div>
   <div class="tvregler"><p><b>Lös rebusen</b>Först emojis, sedan handlingen, regissören och en skådespelare.</p><p><b>Lägg filmen rätt</b>Välj på mobilen var den hör hemma bland dina år. Rätt plats och den är din.</p><p><b>Skriv titeln</b>Rätt titel ger en stjärna. Stjärnor köper hjälp, dubblar eller snor en film av någon.</p></div>
   <p class="tvinfo">${{tur:'En i taget, de andra får utmana.',maskin:'En är maskinist och spelar trailern, resten lyssnar.'}[H.lage]||'Alla svarar samtidigt.'} Först till ${H.mal} filmer. ${PACK[H.pack][0]}. ${H.tid} sekunder per film. Ni startar från mobilen.</p>`,
  gissa:()=>`<div class="scen"><div class="duk">${H.fas==='utmana'?`<h2>${esc(akt()?.n)} säger ${akt()?plats(akt().kort,akt().svar.g).toLowerCase():''}</h2>`:H.mask?`<p class="em" id="tvem"></p>`:`<p class="em">${EMO(f.e)}</p>`}<p id="tvtext"></p><p id="tvmer"></p></div></div><div class="tvklocka"><div class="tvbar"><div id="tvtid"></div></div><b id="tvsek"></b></div>${rader}${hem}`,
  facit:()=>`<div class="scen"><div class="duk"><div class="ar" id="tvar">${f.y}</div><h2 class="sen">${esc(f.t)}</h2><p class="sen">Regi: ${esc(f.d)}${f.a?'. Med '+esc(f.a):''}</p></div></div>${H.handelser?.length?`<div class="tvhand">${H.handelser.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`:''}${rader}${hem}`,
  slut:()=>{const v=led.filter(p=>p.kort.length===led[0]?.kort.length&&p.stj===led[0].stj);return`<div class="scen"><div class="duk"><p>${v.length>1?'Delad seger':'Vinnare'}</p><h1>${v.map(p=>esc(p.n)).join(' och ')}</h1></div></div>${priser()}${rader}${hem}`}};h0.utmana=h0.gissa;h0.ladda=()=>{const m=H.sp.find(p=>p.id===H.mask);return`<div class="scen"><div class="duk"><p>Kvällens maskinist</p><h1>${esc(m?.n)}</h1><p>letar upp trailern. Ingen kikar, alla lyssnar.</p></div></div><p class="tvinfo2">Starta klockan från en annan mobil när ljudet börjar.</p>${rader}${hem}`};const h=h0[H.fas]();
  if(h!==tvHtml){const samma=['gissa','utmana','facit'].includes(H.fas)&&app.dataset.rond===H.fas+H.r,sp=app.querySelector('.tvsp');tvHtml=h;
    if(samma&&sp)sp.outerHTML=rader;else{app.innerHTML=h;app.className='tv '+H.fas;app.dataset.rond=H.fas+H.r;if(H.fas==='facit')rulla(F[H.nu].y);if(H.fas==='slut')konfetti()}}tvTid()}

/* --- Mobilen --- */
const NAMN='premiaret-namn';
let mHtml='',valT;
function mSkicka(a,v){kopp?.publish(amne(M.kod,'m'),JSON.stringify({id:M.id,a,v,r:M.d?.r}),{qos:1})}
/* Allt från nätet rensas till väntad form */
function mTvatta(d){const i=x=>Number.isInteger(x)&&F[x]?x:0,t=x=>Math.max(0,Math.floor(Number(x))||0);
  if(!['lobby','ladda','gissa','utmana','facit','slut'].includes(d.fas)||!Array.isArray(d.sp))return null;
  return{fas:d.fas,lage:['tur','maskin'].includes(d.lage)?d.lage:'alla',mask:String(d.mask||''),akt:String(d.akt||''),hand:(Array.isArray(d.hand)?d.hand:[]).slice(0,4).map(x=>String(x).slice(0,120)),r:t(d.r),nu:i(d.nu),mal:t(d.mal),pack:Object.prototype.hasOwnProperty.call(PACK,d.pack)?d.pack:'alla',tid:t(d.tid),kvar:t(d.kvar),paus:!!d.paus,rost:!!d.rost,
    sp:d.sp.slice(0,10).map(p=>({id:String(p.id),n:String(p.n).slice(0,14),f:t(p.f)%10,kort:(Array.isArray(p.kort)?p.kort:[]).map(i),stj:t(p.stj),klar:!!p.klar,tio:!!p.tio,kop:!!p.kop,dub:!!p.dub,sno:String(p.sno||''),g:p.g==null?null:t(p.g),res:p.res?{ok:!!p.res.ok,ti:!!p.res.ti,svar:!!p.res.svar}:null}))}}
async function mStart(kod){
  mHtml='';
  let id=las('premiaret-id',null);if(!id){id=Math.random().toString(36).slice(2,12).padEnd(10,'0');spara('premiaret-id',id)}
  M={kod,id,namn:las(NAMN,''),med:!!las('premiaret-rum',null)&&las('premiaret-rum','')===kod,d:null,sen:0,g:null,t:''};natfel='';mRita();
  try{if(servern(kod)<0)throw 0;kopp=await anslut(servern(kod),d=>{const n=mTvatta(d);if(!n)return;
      const ny=!M.d||n.r!==M.d.r||n.fas!==M.d.fas;M.d=n;M.sen=Date.now();M.till=Date.now()+n.kvar;
      const jag=mJag();if(ny){M.g=n.fas==='gissa'?jag?.g??null:null;const t=las('premiaret-titel',null);M.t=n.fas==='gissa'&&t&&t.k===kod&&t.r===n.r?String(t.t):'';M.last=false;M.sno=false;scrollTo(0,0)}
      if(!jag&&M.med){if(!M.fanns)mSkicka('med',M.namn);else M.med=false}else if(jag)M.fanns=true;
      mRita()})}
  catch{natfel='Det gick inte att koppla upp. Kontrollera nätet och koden.';M=null;history.replaceState(null,'',location.pathname+location.search);rita();return}
  const pa=()=>{kopp.subscribe(amne(kod,'tv'),{qos:1});if(M.med)mSkicka('med',M.namn)};kopp.on('connect',pa);pa();
  setInterval(()=>{if(!M.med||document.hidden)return;const p=mJag();if(M.last&&p&&!p.klar&&['gissa','utmana'].includes(M.d.fas)&&!M.d.paus)mSkicka(M.g==null?'avsta':'klar',{g:M.g,t:M.t});else mSkicka('ping')},5000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&M?.med){mSkicka('ping');vaken()}});
  setInterval(()=>{mRita();mTid()},1000)}
const mTid=()=>{const d=M.d;if(!d)return;const k=M.till-Date.now(),kl=['gissa','utmana'].includes(d.fas);
  satt('mtid',!kl?'':d.paus?'Paus':Math.max(0,Math.ceil(k/1000))+' s');const l=trappa(d,k,d.mask);satt('mled',l.c);if(d.mask)satt('mem',l.e)};
const mJag=()=>M.d?.sp.find(p=>p.id===M.id);
function mRemsa(p,lage){let h='';const l=g=>lage?`<li>${M.d.fas==='utmana'&&g===p.g?`<button disabled>${plats(p.kort,g)}</button>`:b('mlucka:'+g,plats(p.kort,g),tryckt(M.g===g))}</li>`:'';
  p.kort.forEach((i,g)=>h+=l(g)+`<li class="kort${M.d.fas==='facit'&&i===M.d.nu&&p.res?.ok?' ny':''}"><span class="ar">${F[i].y}</span><span>${esc(F[i].t)}</span></li>`);return`<ol class="remsa">${h}${p.kort.length?l(p.kort.length):''}</ol>`}
function mRita(){
  if(!M)return;const d=M.d,p=mJag();let h;
  const tyst=d&&Date.now()-M.sen>15000,topp=p?`<div class="mtopp">${bricka(p)}<b>${esc(p.n)}</b><span>${p.kort.length} av ${d.mal}, ${stj(p.stj)}</span><span id="mtid"></span></div>`:'';
  if(!d)h=duk(`<h2>${esc(M.kod)}</h2><p>Letar efter tv:n</p>`)+`<p>Står det så här länge är koden fel eller spelet inte igång på tv:n.</p>${b('mbyt','Skriv en annan kod')}`;
  else if(tyst)h=topp+duk('<h2>Tv:n svarar inte</h2><p>Kolla att spelet är öppet på tv:n. Det fortsätter av sig självt.</p>')+b('mbyt','Lämna spelet');
  else if(!p)h=duk('<h2>Vad heter du?</h2>')+(d.sp.length>=10?'<p>Rummet är fullt, tio kan vara med.</p>':`<div class="nam"><input id="mnamn" maxlength="14" aria-label="Ditt namn" autocomplete="off" placeholder="Namn"></div>`)+fot(b('mmed','Gå med','class="go"'));
  else if(d.fas==='lobby')h=topp+duk(`<p>Med i spelet</p><h2>${d.sp.map(q=>esc(q.n)).join(', ')}</h2>`)+
    `<label>Hur spelar ni?</label><div class="rad">${b('mlage:alla','Alla samtidigt',tryckt(d.lage==='alla'))}${b('mlage:tur','En i taget, med utmaningar',tryckt(d.lage==='tur'))}${b('mlage:maskin','Trailer, en är maskinist',tryckt(d.lage==='maskin'))}</div><label>Först till</label><div class="rad">${[5,7,10].map(m=>b('mmal:'+m,m+' filmer',tryckt(d.mal===m))).join('')}</div><label>Tid per film</label><div class="rad">${TIDER.map(m=>b('mtidv:'+m,m+' s',tryckt(d.tid===m))).join('')}</div>
     <label>Filmer</label><div class="rad">${Object.entries(PACK).map(([k,[t]])=>b('mpack:'+k,t,tryckt(d.pack===k))).join('')}</div><label>Uppläsning</label><div class="rad">${b('mrost','Tv:n läser upp ledtråden',tryckt(d.rost))}</div><p>${b('mga','Lämna spelet','class="liten"')}</p>`+fot(b('mstart','Alla är med, starta','class="go"'));
  else if((d.fas==='gissa'||d.fas==='utmana')&&d.paus)h=topp+duk('<h2>Paus</h2><p>Klockan står still för alla.</p>')+fot(b('mpaus','Fortsätt','class="go"'));
  else if((d.fas==='ladda'||d.fas==='gissa')&&d.mask===p.id){const f=F[d.nu];h=topp+duk(`<p>Du är maskinist. Vänd bort skärmen!</p><h2>${esc(f.t)}</h2><p>${f.y}</p>`)+(d.fas==='ladda'?`<p><a class="knapp" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(f.t+' '+f.y+' trailer')}">Öppna trailern på YouTube</a></p><p>Höj ljudet och låt bara de andra höra. Pausa innan någon säger titeln. Någon av de andra startar klockan.</p><div class="rad">${b('mny','Hittar ingen trailer, ny film')}</div>`+fot(b('mkor','Ljudet är igång, starta klockan','class="go"')):`<p>Klockan går. Du får en stjärna för jobbet och svarar igen nästa film.</p>`+mRemsa(p))}
  else if(d.fas==='ladda'){const m=d.sp.find(q=>q.id===d.mask);h=topp+duk(`<p>Maskinist</p><h2>${esc(m?.n)}</h2><p>letar upp trailern</p>`)+`<p>Tryck när du hör ljudet.</p>`+mRemsa(p)+`<p>${b('mhoppa','Hoppa över maskinisten','class="liten"')}</p>`+fot(b('mkor','Ljudet är igång, starta klockan','class="go"'))}
  else if(d.fas==='gissa'&&d.akt&&d.akt!==p.id){const a=d.sp.find(q=>q.id===d.akt);h=topp+duk(`<p>${esc(a?.n)} funderar</p><p class="em">${F[d.nu].e}</p>`)+`<p>Säg inget! Sen får du chansen att utmana.</p>`+(a?mRemsa(a):'')}
  else if(d.fas==='utmana'){const a=d.sp.find(q=>q.id===d.akt);h=topp+(!a?'':p===a||p.klar||M.last?duk(`<p>${p===a?'Du sa':esc(a.n)+' sa'}</p><h2>${plats(a.kort,Math.min(a.g??0,a.kort.length))}</h2>`)+`<p>${p===a?'Nu får de andra utmana.':p.stj<1&&!M.last?'Du har inga stjärnor att utmana med.':'Vänta på facit.'}</p>`+mRemsa(a):
    `<p class="mled" id="mled"></p><h2 style="font-size:24px">${esc(a.n)} säger ${plats(a.kort,Math.min(a.g??0,a.kort.length)).toLowerCase()}</h2><p>Fel? Välj rätt plats och ta filmen. Det kostar en stjärna.</p>${mRemsa(a,1)}`+fot(M.g==null?b('mavsta','Nej, jag utmanar inte','class="go"'):b('mklar','Utmana: '+plats(a.kort,M.g).toLowerCase(),'class="go"')))}
  else if(d.fas==='gissa'){const f=F[d.nu];h=p.klar||M.last?topp+duk(`<p>${p.kop?'Du köpte filmen':'Ditt svar är inne'}</p><h2>${p.kop?'Titta på tv:n':plats(p.kort,p.klar&&p.g!=null&&p.g<=p.kort.length?p.g:M.g??0)}</h2>`)+mRemsa(p):
    topp+`<div class="mled"><p class="em"${d.mask?' id="mem"':''}>${d.mask?'':f.e}</p><p id="mled"></p></div><div class="nam"><input id="mtitel" maxlength="60" aria-label="Filmens titel" placeholder="Titeln, om du vet, ger en stjärna" autocomplete="off" autocorrect="off" enterkeyhint="done"></div>
    <div class="rad liten">${p.tio?`<button disabled>${Math.floor(f.y/10)*10}-talet</button>`:b('mtio','Årtiondet, 1',p.stj<1?'disabled':'')}${p.dub?'<button disabled>Dubblar</button>':b('mdub','Dubbla, 2',p.stj<2?'disabled':'')}${b('mkop','Köp filmen, 3',p.stj<3?'disabled':'')}${p.sno?`<button disabled>Snor av ${esc(d.sp.find(q=>q.id===p.sno)?.n)}</button>`:b('msno','Sno en film, 4',p.stj<4?'disabled':'')}</div>${M.sno&&!p.sno&&p.stj>3?`<p>Av vem?</p><div class="rad">${d.sp.filter(q=>q!==p&&q.kort.length>1).map((q,i)=>b('mfran:'+d.sp.indexOf(q),`${bricka(q)}${esc(q.n)}`)).join('')}</div>`:''}${mRemsa(p,1)}<p>${b('mpaus','Pausa för alla','class="liten"')}</p>`+
    fot(b('mklar',M.g==null?'Välj var filmen ska ligga':'Lås: '+plats(p.kort,Math.min(M.g,p.kort.length)).toLowerCase(),'class="go"'+(M.g==null?' disabled':'')))}
  else if(d.fas==='facit'){const f=F[d.nu],r=p.res;h='<div class="drojd">'+topp+duk(`<div class="ar">${f.y}</div><h2>${esc(f.t)}</h2>`)+`<h2>${!r?(d.mask===p.id?'Tack för visningen, en stjärna':d.akt?esc(d.sp.find(q=>q.id===d.akt)?.n??'')+(d.sp.find(q=>q.id===d.akt)?.res?.ok?' hade rätt':' hade fel'):'Nu är du med'):r.ok?'Rätt!':r.svar?'Fel plats':'Tiden gick ut'}</h2>${r?.ti?'<p>Titeln var rätt, en stjärna till.</p>':''}${d.hand.map(x=>`<p>${esc(x)}.</p>`).join('')}<p><a class="trailer" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(f.t+' '+f.y+' trailer')}">Se trailern på YouTube</a></p>${mRemsa(p)}<p>${b('mga','Lämna spelet','class="liten"')}</p>`+'</div>'+fot(b('mnasta','Nästa','class="go sen"'))}
  else{const l=d.sp.slice().sort((a,b)=>b.kort.length-a.kort.length||b.stj-a.stj);h=topp+duk(`<p>Du kom på plats</p><div class="ar">${1+l.filter(q=>q.kort.length>p.kort.length||(q.kort.length===p.kort.length&&q.stj>p.stj)).length}</div>`)+mRemsa(p)+fot(b('migen','Spela igen','class="go"'))}
  if(h===mHtml)return;mHtml=h;app.innerHTML=h;
  const n=document.getElementById('mnamn'),t=document.getElementById('mtitel');if(n)n.value=M.namn;if(t)t.value=M.t;mTid()}
const mVal=()=>{spara('premiaret-titel',{k:M.kod,r:M.d?.r,t:M.t});clearTimeout(valT);valT=setTimeout(()=>{if(!M.last&&M.d?.fas==='gissa')mSkicka('val',{g:M.g,t:M.t})},300)};
const hemIgen=()=>{location.hash='';location.reload()};
const MA={
  mmed:()=>{M.namn=(document.getElementById('mnamn')?.value.trim()||'Spelare').slice(0,14);spara(NAMN,M.namn);spara('premiaret-rum',M.kod);M.med=true;M.fanns=false;vaken();mSkicka('med',M.namn)},
  mkor:()=>mSkicka('kor'),mny:()=>mSkicka('nyfilm'),mhoppa:()=>mSkicka('hoppa'),mlage:v=>mSkicka('lage',v),mdub:()=>mSkicka('dub'),msno:()=>{M.sno=!M.sno},mfran:v=>{M.sno=false;mSkicka('sno',M.d.sp[+v]?.id)},mavsta:()=>{M.last=true;mSkicka('avsta')},mmal:v=>mSkicka('mal',+v),mtidv:v=>mSkicka('tid',+v),mpack:v=>mSkicka('pack',v),mstart:()=>{vaken();mSkicka('start')},
  mlucka:v=>{M.g=M.d.fas==='utmana'&&M.g===+v?null:+v;mVal()},mtio:()=>mSkicka('tio'),mkop:()=>mSkicka('kop'),
  mklar:()=>{clearTimeout(valT);M.last=true;mSkicka('klar',{g:M.g,t:M.t})},
  mpaus:()=>mSkicka('paus',!M.d.paus),mrost:()=>mSkicka('rost',!M.d.rost),mnasta:()=>mSkicka('nasta'),migen:()=>mSkicka('igen'),
  mga:()=>{mSkicka('ga');spara('premiaret-rum','');setTimeout(hemIgen,400)},mbyt:()=>{spara('premiaret-rum','');hemIgen()}};
/* Claude-sidor får inte nå nätet, så där finns bara spelet på en mobil */
const NAT=!window.claude&&!/claude/.test(location.hostname);
A.tv=()=>{tvStart(null)};A.tvigen=()=>{const g=las(TV,null);g&&tvStart(g)};
A.gamed=()=>{const k=(document.getElementById('kod')?.value||'').toUpperCase().replace(/[^A-Z]/g,'');if(k.length===4){history.replaceState(null,'','#'+k);mStart(k)}else{natfel='Koden är fyra bokstäver och står på tv:n.';rita()}};
const natHtml=()=>{if(!NAT)return'';const g=las(TV,null);return`${natfel?`<p role="alert"><b>${esc(natfel)}</b></p>`:''}<label for="kod">Med tv:n: varsin mobil</label><div class="nam"><input id="kod" maxlength="4" placeholder="Kod" autocapitalize="characters" autocomplete="off">${b('gamed','Gå med')}</div>
 <div class="rad">${b('tv','Den här skärmen är tv:n',innerWidth>1000?'class="go" autofocus':'')}${g&&g.sp?.length&&Date.now()-g.nar<216e5?b('tvigen','Fortsätt spelet '+esc(g.kod)):''}</div><h2 style="margin-top:30px">En mobil som går runt</h2>`};
