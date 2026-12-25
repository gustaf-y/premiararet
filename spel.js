{
// Lägg bara till filmer sist i listan: sparade spel pekar på platsen. S = svensk film.
const F=/*FILMER*/[]/*SLUT*/.map(r=>({t:r[0],y:+r[1],d:r[2],c:r[3],s:r[4].includes('S'),n:r[4].includes('N'),m:r[4].includes('M'),a:r[5],e:r[6],alt:r.slice(7)}));

const app=document.getElementById('app'),K='premiaret-v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const las=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},spara=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const FAM=new Set(['Bambi','Trollkarlen från Oz','Snövit och de sju dvärgarna','Lady och Lufsen','Pongo och de 101 dalmatinerna','Mary Poppins','Sound of Music','Djungelboken','Aristocats','Robin Hood','Stjärnornas krig','E.T.','Ghostbusters','Karate Kid','Ronja Rövardotter','Tillbaka till framtiden','Den lilla sjöjungfrun','Ensam hemma','Aladdin','Lejonkungen','Toy Story','Shrek','Harry Potter och de vises sten','Hitta Nemo','Pirates of the Caribbean','Råttatouille','Mamma Mia!','Upp','Frost','Insidan ut','Zootropolis','Barbie','Insidan ut 2','Pinocchio','Askungen','Peter Pan','Törnrosa','Emil i Lönneberga','Tjorven och Skrållan','Rasmus på luffen','Sunes sommar','Sune i Grekland','Tsatsiki, morsan och polisen','Pippi Långstrump på de sju haven','Bröderna Lejonhjärta','Goonies','Älskling, jag krympte barnen','Skönheten och odjuret','Välkommen Mrs. Doubtfire','Babe - den modiga lilla grisen','Mulan','Monsters, Inc.','Superhjältarna','WALL-E','Coco','Wicked','Sällskapsresan','Star Wars: The Force Awakens']);
const PACK={alla:['Allt blandat',()=>1],kanda:['Kända filmer',f=>!f.n],nord:['Filmnörd',f=>f.n||f.m],sv:['Svenska',f=>f.s],fam:['Familj',f=>FAM.has(f.t)],atti:['80- och 90-tal',f=>f.y>=1980&&f.y<2000],gamla:['Före 1980',f=>f.y<1980]};
const FARG_AR=['#c9b28a','#c9b28a','#b9b3a6','#7fc0b0','#e6ad45','#dd8250','#f075b4','#62a8f0','#7fd083','#a896f5','#f0736b'],farg=y=>FARG_AR[Math.min(10,Math.max(0,Math.floor(y/10)-192))];
let S,sluta=0;
const start=()=>({fas:'start',namn:['Lag 1','Lag 2'],mal:7,pack:'alla'});
const blanda=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ratt=(kort,g,y)=>(g===0||F[kort[g-1]].y<=y)&&(g===kort.length||F[kort[g]].y>=y);
const stoppaIn=(kort,i)=>{let g=0;while(g<kort.length&&F[kort[g]].y<=F[i].y)g++;kort.splice(g,0,i)};
const P=()=>S.sp[S.tur],solo=()=>S.sp.length===1;

function dra(){
  if(!S.hog.length){S.hog=blanda(S.kast);S.kast=[]}
  if(!S.hog.length)return null;
  const i=S.hog.pop(),sett=las(K+'-sett',[]).filter(x=>x!==i);sett.push(i);spara(K+'-sett',sett);return i}
function nyttKort(){const i=dra();if(i==null){S.fas='slut';return}Object.assign(S,{nu:i,g:null,visad:false,mer:false,ut:null,utg:null,stj:false,kopt:false,fas:solo()?'gissa':'skicka'})}
function borja(){
  const namn=S.namn.map((n,i)=>n.trim()||'Lag '+(i+1)),sett=las(K+'-sett',[]);
  let alla=blanda(F.map((f,i)=>i).filter(i=>PACK[S.pack][1](F[i])));
  // osedda filmer ligger överst (sist), de man såg nyligen underst
  alla.sort((a,b)=>sett.indexOf(b)-sett.indexOf(a));
  Object.assign(S,{namn,hog:alla,kast:[],tur:0,liv:3,sp:namn.map(n=>({n,kort:[],stj:2}))});
  S.sp.forEach(p=>p.kort.push(dra()));nyttKort()}
function avgor(){
  const y=F[S.nu].y,p=P();S.ok=S.kopt||ratt(p.kort,S.g,y);S.stal=!S.ok&&S.ut!=null&&ratt(p.kort,S.utg,y);
  if(S.ut!=null)S.sp[S.ut].stj--;
  if(S.ok)stoppaIn(p.kort,S.nu);else if(S.stal)stoppaIn(S.sp[S.ut].kort,S.nu);else{S.kast.push(S.nu)}
  if(solo()&&!S.ok)S.liv--;
  S.fas='facit'}
function nasta(){
  if(S.stj)P().stj=Math.min(5,P().stj+1);
  if(solo()){if(S.liv<=0){const b=las(K+'-bast',0),n=P().kort.length;S.rekord=n>b;if(n>b)spara(K+'-bast',n);S.fas='slut';return}}
  else if(S.sp.some(p=>p.kort.length>=S.mal)){S.fas='slut';return}
  S.tur=(S.tur+1)%S.sp.length;nyttKort()}

const A={
  bort:i=>S.namn.splice(i,1),till:()=>S.namn.push('Lag '+(S.namn.length+1)),
  mal:i=>S.mal=+i,pack:i=>S.pack=i,borja,redo:()=>S.fas='gissa',
  lucka:i=>{if(S.fas==='utmana')S.utg=+i;else S.g=+i},
  titel:()=>S.visad=true,mer:()=>S.mer=true,
  byt:()=>{P().stj--;const n=S.nu;nyttKort();S.kast.push(n);if(S.fas==='skicka')S.fas='gissa'},
  kop:()=>{P().stj-=3;S.kopt=true;avgor()},
  las:()=>{if(S.sp.some((p,i)=>i!==S.tur&&p.stj>0))S.fas='utmana';else avgor()},
  ut:i=>{S.ut=S.ut===+i?null:+i;S.utg=null},avgor,stj:()=>S.stj=!S.stj,nasta,
  sluta:()=>{if(!sluta){sluta=1;return}sluta=0;S={...start(),en:S.en,namn:S.namn,mal:S.mal,pack:S.pack}},
  igen:()=>{S={...start(),en:S.en,namn:S.namn,mal:S.mal,pack:S.pack}}};

const b=(a,t,o='')=>{const[f,v]=a.split(':');return`<button id="${a.replace(':','-')}" data-a="${f}" data-v="${v??''}" ${o}>${t}</button>`};
const tryckt=x=>`aria-pressed="${!!x}"`;
const stj=n=>n===1?'1 stjärna':n+' stjärnor';
const plats=(k,g)=>g===0?'Före '+F[k[0]].y:g===k.length?'Efter '+F[k[g-1]].y:F[k[g-1]].y===F[k[g]].y?'Samma år, '+F[k[g]].y:`Mellan ${F[k[g-1]].y} och ${F[k[g]].y}`;
function remsa(kort,lage){
  let h='';const val=S.fas==='utmana'?S.utg:S.g;
  const l=g=>lage?`<li>${b('lucka:'+g,S.fas==='utmana'&&g===S.g?plats(kort,g)+' (redan vald)':plats(kort,g),tryckt(val===g)+(S.fas==='utmana'&&g===S.g?' disabled':''))}</li>`:'';
  kort.forEach((i,g)=>h+=l(g)+`<li class="kort${S.fas==='facit'&&i===S.nu?' ny':''}"><span class="ar" style="background:${farg(F[i].y)}">${F[i].y}</span><span>${esc(F[i].t)}</span></li>`);
  return`<ol class="remsa">${h}${l(kort.length)}</ol>`}
const stallning=()=>`<div class="st">${S.sp.map((p,i)=>`<div class="${i===S.tur?'nu':''}"><b>${esc(p.n)}</b>${p.kort.length}${solo()?' filmer':' av '+S.mal}, ${stj(p.stj)}${solo()?', '+S.liv+' liv':''}</div>`).join('')}</div>`;
const duk=h=>`<div class="scen"><div class="duk">${h}</div></div>`;
const fot=h=>`<div class="fot">${h}</div>`;
const avsl=()=>`<p>${b('sluta',sluta?'Tryck igen för att avsluta spelet':'Avsluta spelet','class="liten"')}</p>`;

const enHtml=()=>(NAT?b('ater','Tillbaka','class="liten"'):'')+`<label>Vilka spelar?</label>${S.namn.map((n,i)=>`<div class="nam"><input id="n${i}" data-n="${i}" maxlength="16" aria-label="Namn ${i+1}" value="${esc(n)}">${S.namn.length>1?b('bort:'+i,'Ta bort'):''}</div>`).join('')}
 ${S.namn.length<6?b('till','Lägg till lag'):''}
 ${S.namn.length>1?`<label>Först till</label><div class="rad">${[5,7,10].map(m=>b('mal:'+m,m+' filmer',tryckt(S.mal===m))).join('')}</div>`:`<p>Ensam spelar du på tre liv. Bäst hittills: ${las(K+'-bast',0)} filmer.</p>`}
 <label>Filmer</label><div class="rad">${Object.entries(PACK).map(([k,[t,f]])=>b('pack:'+k,`${t} (${F.filter(f).length})`,tryckt(S.pack===k))).join('')}</div>
 <h2 style="margin-top:30px">Så går det till</h2>
 <p>Läs ledtråden högt och lägg filmen på rätt plats i din tidslinje. Ligger den rätt får du behålla den.</p>
 <p>Säg titeln innan facit visas så får du en stjärna. En stjärna byter film eller utmanar någon annans svar. Tre stjärnor köper kortet direkt.</p>
 <p class="liten">Åren är när filmen först hade premiär, inte när den kom till Sverige.</p>`+fot(b('borja','Börja spela','class="go"'));
const V={
start:()=>duk(`<h1>Premiäråret</h1><p>Vilken film är det, och när kom den?</p>`)+(NAT&&!S.en?natHtml():enHtml()),
skicka:()=>stallning()+duk(`<p>Skicka mobilen till</p><h2>${esc(P().n)}</h2>`)+remsa(P().kort)+avsl()+fot(b('redo','Visa ledtråden','class="go"')),
gissa:()=>{const f=F[S.nu],p=P();return stallning()+duk((S.visad?`<h2>${esc(f.t)}</h2>`:'')+`<p class="em">${f.e}</p><p>${esc(f.c)}</p>`+(S.mer?`<p class="mer">Regi: ${esc(f.d)}${f.a?'. Med '+esc(f.a):''}</p>`:''))+
 `<div class="rad liten">${S.mer?'':b('mer','Regissör och skådespelare')}${b('titel',S.visad?'Titeln visas':'Visa titeln, ingen stjärna',S.visad?'disabled':'')}${b('byt','Byt film, 1 stjärna',p.stj<1?'disabled':'')}${b('kop','Köp kortet, 3 stjärnor',p.stj<3?'disabled':'')}</div>
 ${remsa(p.kort,1)}${avsl()}`+fot(b('las',S.g==null?'Välj var filmen ska ligga':'Lås svaret: '+plats(p.kort,S.g).toLowerCase(),'class="go"'+(S.g==null?' disabled':'')))},
utmana:()=>{const p=P();return stallning()+duk(`<p>${esc(p.n)} svarar</p><h2>${plats(p.kort,S.g)}</h2><p>${esc(F[S.nu].c)}</p>`)+
 `<p>Tror någon annat? Det kostar en stjärna, men är svaret fel och du har rätt tar du filmen.</p><div class="rad">${S.sp.map((q,i)=>i===S.tur||q.stj<1?'':b('ut:'+i,esc(q.n)+' utmanar',tryckt(S.ut===i))).join('')}</div>${S.ut!=null?remsa(p.kort,1):''}`+
 fot(b('avgor',S.ut==null?'Ingen utmanar, visa facit':S.utg==null?'Välj en annan plats':'Visa facit','class="go"'+(S.ut!=null&&S.utg==null?' disabled':'')))},
facit:()=>{const f=F[S.nu],p=P();return stallning()+duk(`<div class="ar">${f.y}</div><h2>${esc(f.t)}</h2><p style="font-size:16px">Regi: ${esc(f.d)}</p>`)+
 `<h2>${S.kopt?'Köpt!':S.ok?'Rätt!':S.stal?esc(S.sp[S.ut].n)+' tar filmen!':'Fel plats'}</h2><p>${S.ok?esc(p.n)+' behåller filmen.':S.stal?'Utmaningen satt.':'Filmen läggs undan.'}</p>
 ${S.visad||S.kopt?'':b('stj',S.stj?'Titeln var rätt, en stjärna till':'Sa '+esc(p.n)+' rätt titel? Ge en stjärna',tryckt(S.stj))}${remsa(S.stal?S.sp[S.ut].kort:p.kort)}`+fot(b('nasta','Nästa','class="go"'))},
slut:()=>{const m=Math.max(...S.sp.map(p=>p.kort.length)),v=S.sp.filter(p=>p.kort.length===m);return duk(solo()?`<div class="ar">${m}</div><h2>filmer i rätt ordning</h2><p>${S.rekord?'Nytt rekord!':'Bäst hittills: '+las(K+'-bast',0)}</p>`:`<p>${v.length>1?'Delad seger':'Vinnare'}</p><h2>${v.map(p=>esc(p.n)).join(' och ')}</h2>`)+
 S.sp.slice().sort((a,b)=>b.kort.length-a.kort.length).map(p=>`<h2>${esc(p.n)}</h2>${remsa(p.kort)}`).join('')+fot(b('igen','Spela igen','class="go"'))}};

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
const egna=new Set(F.map(f=>norm(f.t))),titlar=F.map(f=>[f.t,...(f.t.includes(':')&&!egna.has(norm(f.t.split(':')[0]))?[f.t.split(':')[0]]:[]),...f.alt].map(norm).filter(Boolean));
const regler=F.map(f=>f.d.replace(/ m\.fl\./,'').split(/ och |, /).map(norm));
function rattRegi(i,g){g=norm(String(g??''));if(g.length<3||(!regler[i].includes(g)&&regler.some(l=>l.includes(g))))return false;return regler[i].some(d=>{const e=d.split(' ').pop();return d===g||d.endsWith(' '+g)||(/^(park|wong|bong) /.test(d)&&(d.split(' ')[0]===g||d.endsWith(' '+g)))||(g.length>4&&(avst(d,g)<=Math.floor(d.length/6)||avst(e,g)<=Math.floor(e.length/5)))})}
const REGI=[...new Set([].concat(...F.map(f=>f.d.replace(/ m\.fl\./,'').split(/ och |, /))))];
/* Förslag medan man skriver: titlar och regissörer */
function forslag(q){q=norm(q);if(q.length<2)return[];const tr=t=>(' '+t).includes(' '+q);return[...F.map((f,i)=>[f,i]).filter(([,i])=>titlar[i].some(tr)).slice(0,3).map(([f])=>['t',f.t]),...REGI.filter(d=>tr(norm(d))).slice(0,2).map(d=>['r',d])].slice(0,4)}
const siffror=s=>(s.match(/\d+/g)??[]).join();
function rattTitel(i,g){g=norm(String(g??''));if(!g)return false;if(titlar[i].includes(g))return true;
  if(titlar.some((t,j)=>j!==i&&t.includes(g)))return false;
  return titlar[i].some(t=>siffror(t)===siffror(g)&&t.length>3&&avst(t,g)<=Math.floor(t.length/5))}

/* --- Tv:n är spelledare --- */
const TV='premiaret-tv';
const hKlar=p=>p.svar?.klar,borta=p=>Date.now()-p.sen>20000;
function hDra(){if(!H.hog.length){H.hog=blanda(H.kast.filter(i=>!H.sp.some(p=>p.kort.includes(i))));H.kast=[]}return H.hog.pop()}
const tomt=()=>({g:null,t:'',rg:'',klar:false,tio:false,kop:false,dub:false,sno:''});
const akt=()=>H.sp.find(p=>p.id===H.akt);
function hRunda(){const i=hDra();if(i==null){hSlut();return}
  H.r++;H.nu=i;H.fas='gissa';H.paus=null;H.uppl=false;H.vanta=false;H.handelser=[];H.till=Date.now()+H.tid*1000;
  if(H.lage==='tur'){for(let v=0;v<H.sp.length;v++){H.tur=((H.tur??-1)+1)%H.sp.length;if(!borta(H.sp[H.tur]))break}H.akt=H.sp[H.tur].id}else H.akt='';
  /* maskinisten har varit i YouTube och hunnit tystna: börja räkna om */
  const forra=H.sp.find(p=>p.id===H.mask);if(forra)forra.sen=Date.now();
  H.mask='';if(H.lage==='maskin'&&H.sp.filter(p=>!borta(p)).length>1){for(let v=0;v<H.sp.length;v++){H.tur=((H.tur??-1)+1)%H.sp.length;if(!borta(H.sp[H.tur]))break}H.mask=H.sp[H.tur].id;H.fas='ladda'}
  H.sp.forEach(p=>{p.svar=tomt();p.res=null});
  const sett=las(K+'-sett',[]).filter(x=>x!==i);sett.push(i);spara(K+'-sett',sett);ton([392,523])}
const NASTA_MS=20000,nastaMs=()=>H.vanta?null:Math.max(0,NASTA_MS-(Date.now()-H.facitNar));
/* Oavgjort i toppen ger en film till, men högst tre */
function hAvgjort(){const l=H.sp.slice().sort((a,b)=>b.kort.length-a.kort.length||b.stj-a.stj),[a,b]=l;if(!a||a.kort.length<H.mal)return false;
  return!b||(H.extra||0)>=3||a.kort.length!==b.kort.length||a.stj!==b.stj}
function hNasta(){if(hAvgjort())return hSlut();if(H.sp.some(p=>p.kort.length>=H.mal))H.extra=(H.extra||0)+1;hRunda()}
/* Filmer flera vill se, till nästa filmkväll */
function villLista(){const m={};H.sp.forEach(p=>(p.vill||[]).forEach(i=>m[i]=(m[i]||0)+1));return Object.keys(m).map(i=>[+i,m[i]]).sort((a,b)=>b[1]-a[1]).slice(0,8)}
function hSlut(){H.fas='slut';ton([523,659,784,1047])}
/* Turordning: när svaret är låst får de andra utmana innan facit */
function hLas(){const a=akt();if(H.fas==='gissa'&&a&&a.svar.g!=null&&!a.svar.kop&&H.sp.some(p=>p!==a&&p.stj>0&&!borta(p))){
    a.svar.klar=true;H.fas='utmana';H.till=Date.now()+20000;H.sp.forEach(p=>{if(p!==a)p.svar=Object.assign(tomt(),{klar:p.stj<1})});ton([587,440])}else hFacit()}
function hFacit(){const f=F[H.nu],a=akt();let tagen=false;
  const med=H.lage==='tur'?(a?[a]:[]):H.sp.filter(p=>p.id!==H.mask),mk=H.mask&&H.sp.find(p=>p.id===H.mask);if(mk)mk.stj=Math.min(6,mk.stj+1);
  for(const p of med){const s=p.svar??{},ok=!!s.kop||(s.g!=null&&ratt(p.kort,s.g,f.y)),ti=!s.kop&&rattTitel(H.nu,s.t),re=!s.kop&&rattRegi(H.nu,s.rg),sagt=norm(String(s.t??''));
    p.res={ok,ti,re,svar:s.g!=null||!!s.kop,t:!ti&&sagt&&s.t!==s.rg?String(s.t).trim():''};
    const q=p.st??(p.st={r:0,ti:0,rad:0,max:0});if(ok){q.r++;q.max=Math.max(q.max,++q.rad)}else q.rad=0;if(ti)q.ti++;if(re)q.re=(q.re||0)+1;
    if(ok){stoppaIn(p.kort,H.nu);tagen=true}p.stj=Math.min(6,p.stj+(ti?1:0)+(re?1:0))}
  if(H.lage==='tur'&&a){const u=H.sp.filter(p=>p!==a&&p.svar?.g!=null&&p.svar.klar).sort((x,y)=>(x.svar.nar||0)-(y.svar.nar||0)),kort=a.res.ok?a.kort.filter(i=>i!==H.nu):a.kort;
    for(const p of u){p.stj--;const ok=!tagen&&ratt(kort,p.svar.g,f.y);p.res={ok,ti:false,svar:true,t:''};if(ok){stoppaIn(p.kort,H.nu);tagen=true;H.handelser.push(p.n+' utmanade rätt och tar filmen')}}}
  /* dubbla och sno räknas när alla lagt sina kort */
  for(const p of med)if(p.svar.dub&&p.res.ok){const k=hDra();if(k!=null){stoppaIn(p.kort,k);H.kast.push(k);H.handelser.push(p.n+' dubblade och får även '+F[k].t+' ('+F[k].y+')')}else{p.stj=Math.min(6,p.stj+2);H.handelser.push('Leken är slut, '+p.n+' får tillbaka stjärnorna för dubblingen')}}
  for(const p of med){const o=p.svar.sno&&H.sp.find(q=>q.id===p.svar.sno);if(o){const kan=o.kort.filter(i=>i!==H.nu&&!p.kort.includes(i));
    if(kan.length&&o.kort.length>1){const k=slump(kan);o.kort=o.kort.filter(i=>i!==k);stoppaIn(p.kort,k);H.handelser.push(p.n+' snor '+F[k].t+' av '+o.n)}else{p.stj=Math.min(6,p.stj+4);H.handelser.push(o.n+' hade inget att sno, '+p.n+' får tillbaka sina stjärnor')}}}
  H.kast.push(H.nu);H.fas='facit';H.facitNar=Date.now();if(!hAvgjort()&&H.sp.some(p=>p.kort.length>=H.mal))H.handelser.push('Oavgjort i toppen, en film till');setTimeout(()=>ton(tagen?[523,659,784]:[330,247]),1700)}
function hStart(){const sett=las(K+'-sett',[]),alla=blanda(F.map((f,i)=>i).filter(i=>PACK[H.pack][1](F[i])));
  alla.sort((a,b)=>sett.indexOf(b)-sett.indexOf(a));H.hog=alla;H.kast=[];H.tur=-1;H.extra=0;H.handelser=[];H.sp.forEach(p=>{p.kort=[H.hog.pop()];p.stj=2;p.vill=[];p.st={r:0,ti:0,rad:0,max:0}});hRunda()}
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
    if(d.a==='val'||d.a==='klar'){const g=d.v?.g;s.g=Number.isInteger(g)&&g>=0&&g<=p.kort.length?g:null;const[t,rg,q]=['t','rg','q'].map(k=>String(d.v?.[k]??'').slice(0,60)),ratt1=(f,l)=>l.find(x=>f(H.nu,x));
      s.t=ratt1(rattTitel,[t,q])||t||q;
      /* regissören räknas bara innan ledtråden visar den */
      if(kvarMs()>H.tid*250)s.rg=ratt1(rattRegi,[rg,q,t])||rg}
    if(d.a==='klar'&&s.g!=null){s.klar=true;ton([880])}
    if(d.a==='tio'&&!s.tio&&p.stj>=1){p.stj--;s.tio=true}
    if(d.a==='dub'&&!s.dub&&p.stj>=2){p.stj-=2;s.dub=true}
    if(d.a==='kop'&&p.stj>=3){p.stj-=3;s.kop=s.klar=true;ton([880])}
    if(d.a==='sno'&&!s.sno&&p.stj>=4&&d.v!==id&&H.sp.some(q=>q.id===d.v&&q.kort.length>1)){p.stj-=4;s.sno=d.v}}
  else if(H.fas==='utmana'){const s=p.svar,a=akt();if(!a||p===a||s.klar||p.stj<1)return;
    if(d.a==='avsta'){s.g=null;s.klar=true}
    if(d.a==='klar'){const g=d.v?.g;if(Number.isInteger(g)&&g>=0&&g<=a.kort.length&&g!==a.svar.g){s.g=g;s.klar=true;s.nar=Date.now();ton([740])}}}
  else if(H.fas==='facit'&&d.a==='nasta'){if(Date.now()-(H.facitNar||0)<1600)return;hNasta()}
  else if(H.fas==='facit'&&d.a==='vanta')H.vanta=true;
  else if(H.fas==='facit'&&d.a==='vill'&&typeof d.v==='boolean'){p.vill=(p.vill||[]).filter(i=>i!==H.nu);if(d.v)p.vill.push(H.nu)}
  else if(H.fas==='slut'&&d.a==='igen'){H.fas='lobby';H.sp.forEach(q=>{q.kort=[];q.res=null;q.stj=2})}
  hKolla();hUt()}
function hKolla(){if(H.fas==='facit'&&nastaMs()===0&&H.sp.some(p=>!borta(p))){hNasta();return true}if(H.fas==='ladda'&&!H.sp.some(p=>p.id===H.mask)){H.kast.push(H.nu);hRunda();return true}if(!['gissa','utmana'].includes(H.fas)||H.paus!=null)return false;
  if(H.akt&&!akt()){hRunda();return true}
  const slut=Date.now()>=H.till;
  if(H.fas==='gissa'&&H.akt){if(slut||hKlar(akt())||borta(akt())){hLas();return true}return false}
  const kvar=H.sp.filter(p=>!borta(p)&&p.id!==H.akt&&p.id!==H.mask);
  if(slut||(kvar.length&&kvar.every(hKlar))){hFacit();return true}return false}
const kvarMs=()=>H.paus??Math.max(0,H.till-Date.now());
function las_upp(t){if(!H.rost||!self.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(t),r=speechSynthesis.getVoices().find(v=>/^sv/i.test(v.lang));if(!r)return;u.lang='sv-SE';u.voice=r;u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}
function hUt(){
  spara(TV,Object.assign({},H,{nar:Date.now()}));
  kopp?.publish(amne(H.kod,'tv'),JSON.stringify({fas:H.fas,lage:H.lage,akt:H.akt||'',mask:H.mask||'',hand:(H.handelser||[]).slice(0,4),nasta:H.fas==='facit'?nastaMs():null,lista:H.fas==='slut'?villLista():[],r:H.r,nu:H.nu,mal:H.mal,pack:H.pack,tid:H.tid,kvar:kvarMs(),paus:H.paus!=null,rost:!!H.rost,
    sp:H.sp.map(p=>({id:p.id,n:p.n,f:p.f,kort:p.kort,stj:p.stj,klar:!!hKlar(p),tio:!!p.svar?.tio,kop:!!p.svar?.kop,dub:!!p.svar?.dub,vill:(p.vill||[]).includes(H.nu),sno:p.svar?.sno||'',g:p.svar?.g??null,res:p.res}))}),{retain:true,qos:1});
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
  if(gammal&&H.fas==='facit')H.facitNar=Date.now();if(!PACK[H.pack])H.pack='alla';
  H.sp.forEach(p=>p.sen=Date.now());
  const pa=()=>{kopp.subscribe(amne(H.kod,'m'),{qos:1});hUt()};kopp.on('connect',pa);pa();
  let n=0,sist=-1;setInterval(()=>{const k=Math.ceil((H.till-Date.now())/1000);
    if(H.fas==='gissa'&&H.paus==null&&!H.uppl&&visaText(kvarMs())){H.uppl=true;if(!H.mask)las_upp(F[H.nu].c)}
    if(['gissa','utmana'].includes(H.fas)&&H.paus==null&&k<=5&&k>0&&k!==sist){sist=k;ton([440])}
    if(hKolla()||++n%16===0)hUt();tvTid()},250)}
/* Rebusen först, sedan handlingen, skådespelaren och sist regissören */
const TEXT_EFTER=8000,visaText=(kvar,tid=H.tid)=>kvar<tid*1000-TEXT_EFTER;
/* Med trailer kommer ljudet först och rebusen senare */
function trappa(d,kvar,maskin){const f=F[d.nu],del=kvar/(d.tid*1000),u=d.fas==='utmana';
  return maskin?{e:del<.6?f.e:'🔊',c:del<.4?f.c:'',m:[del<.25?'Regi: '+f.d:'',del<.12&&f.a?'Med '+f.a:'']}:{e:f.e,c:u||visaText(kvar,d.tid)?f.c:'',m:[(u||del<.5)&&f.a?'Med '+f.a:'',u||del<.25?'Regi: '+f.d:'']}}
function satt(id,t){const e=document.getElementById(id);if(e&&e.textContent!==t)e.textContent=t;return e}
function tvTid(){if(H&&H.fas==='facit'){const k=nastaMs();satt('tvnasta',k==null?'Väntar på er':'Nästa film om '+Math.ceil(k/1000)+' s')}if(!H||!['gissa','utmana'].includes(H.fas))return;const k=kvarMs(),hel=H.fas==='utmana'?20000:H.tid*1000,del=k/hel,e=document.getElementById('tvtid'),f=F[H.nu];
  if(e){e.style.width=Math.max(0,del*100)+'%';e.className=del<.2?'brast':''}
  const l=trappa(H,k,H.mask);if(H.mask)satt('tvem',l.e);satt('tvtext',l.c);satt('tvmer',l.m.filter(Boolean).join('. '));
  satt('tvsek',H.paus!=null?'Paus':Math.ceil(k/1000)+' s')}
/* Årtalet rullar fram, sedan syns resten */
function rulla(y){const e=document.getElementById('tvar');if(!e||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const t0=Date.now(),fran=y>1980?1930:2026;
  const steg=()=>{if(!e.isConnected)return;const d=Math.min(1,(Date.now()-t0)/1500),k=1-(1-d)**3;e.textContent=Math.round(fran+(y-fran)*k);if(d<1)setTimeout(steg,40);else{e.textContent=y;e.style.color=farg(y)}};steg()}
function konfetti(){const k=document.createElement('div');k.className='konf';k.setAttribute('aria-hidden','true');k.innerHTML=Array.from({length:40},(_,i)=>`<i style="left:${Math.random()*100}%;background:${FARG[i%10]};animation-delay:${(Math.random()*2.5).toFixed(2)}s"></i>`).join('');app.append(k)}
function qr(t){try{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:12,scalable:true})}catch{return''}}
const adress=()=>location.host+location.pathname.replace(/index\.html$/,'');
const lank=()=>location.origin+location.pathname+location.search+'#'+H.kod;
function priser(){const t=(k,min)=>{const m=Math.max(0,...H.sp.map(p=>p.st?.[k]??0));return m<min?null:[H.sp.filter(p=>(p.st?.[k]??0)===m).map(p=>esc(p.n)).join(' och '),m]};
  const a=t('ti',1),s=t('max',2),g=t('re',1),v=villLista();return a||s||g||v.length?`<div class="tvregler">${a?`<p><b>Flest titlar</b>${a[0]}, ${a[1]} st</p>`:''}${g?`<p><b>Flest regissörer</b>${g[0]}, ${g[1]} st</p>`:''}${s?`<p><b>Längsta svit</b>${s[0]}, ${s[1]} rätt i rad</p>`:''}</div>${v.length?`<p class="tvvill"><b>Till nästa filmkväll</b> ${v.slice(0,5).map(([i,m])=>esc(F[i].t)+(m>1?' ('+m+')':'')).join(', ')}</p>`:''}`:''}
const EMO=e=>{let l=[e];try{l=[...new Intl.Segmenter('sv').segment(e)].map(x=>x.segment)}catch{}return l.map((x,i)=>`<span style="animation-delay:${i*.35}s">${x}</span>`).join('')};
/* Raderna ska alltid få plats: räkna ut hur stora de kan vara */
function storlek(){const rader=Math.ceil(H.sp.length/2)||1,hand=H.fas==='facit'?Math.ceil((H.handelser?.length||0)/2)*5:H.fas==='slut'?15:0;
  const plats=(H.fas==='facit'||H.fas==='slut'?44:40)-hand;return Math.max(.5,Math.min(1.35,(plats/rader-1.4)/9.7)).toFixed(2)}
function tvRita(){
  const f=F[H.nu],led=H.sp.slice().sort((a,b)=>b.kort.length-a.kort.length||b.stj-a.stj);
  const rader=`<div class="tvsp" style="--z:${storlek()}">${(H.fas==='slut'?led:H.sp).map(p=>{const tur=H.akt===p.id,s=H.mask===p.id&&H.fas!=='slut'?'Maskinist':H.fas==='ladda'?'':H.fas==='gissa'?(H.akt?(tur?'Har turen':''):hKlar(p)?'Har svarat':borta(p)?'Borta':'Tänker'):H.fas==='utmana'?(tur?'Har svarat':!hKlar(p)?'Utmanar du?':p.svar.g!=null?'Utmanar':''):H.fas==='facit'?(!p.res?'':p.res.ok?'Rätt':p.res.svar?'Fel':'Inget svar')+(p.res?.ti||p.res?.re?', '+[p.res.ti?'titel':'',p.res.re?'regi':''].filter(Boolean).join(' och '):p.res?.t?'. Gissade '+esc(p.res.t.slice(0,28)):''):p.kort.length+' filmer';
    return`<div class="${H.fas==='gissa'||H.fas==='utmana'?(tur||(hKlar(p)&&!H.akt)||(H.fas==='utmana'&&p.svar.g!=null)?'j':''):p.res?.ok&&H.fas==='facit'?'j':''}"><b>${bricka(p)}${esc(p.n)}</b><span class="ruta">${p.kort.map(i=>`<i class="${H.fas==='facit'&&i===H.nu?'ny':''}" style="background:${farg(F[i].y)}">${F[i].y}</i>`).join('')}${H.fas==='slut'?'':'<i class="tom"></i>'.repeat(Math.max(0,H.mal-p.kort.length))}</span><em>${s}</em><small>${p.stj} ★</small></div>`}).join('')}</div>`;
  const hem=`<div class="tvkod">Gå till ${esc(adress())}, kod <b>${H.kod}</b></div>`;
  const h0={
  lobby:()=>`<div class="tvlobby"><div class="duk"><h1>Premiäråret</h1><p>Skanna med mobilen, eller gå till<br><b>${esc(adress())}</b></p><div class="kod">${H.kod}</div></div><div class="qr">${qr(lank())}</div></div>
   <div class="tvnamn">${H.sp.length?H.sp.map(p=>`<span style="background:${FARG[p.f]??FARG[0]}">${esc(p.n)}</span>`).join(''):'<p>Väntar på spelare</p>'}</div>
   <div class="tvregler"><p><b>1. Vilken film?</b>Tv:n visar en rebus och sedan fler ledtrådar.</p><p><b>2. Före eller efter?</b>Svep på mobilen. Hamnar filmen rätt är den din.</p><p><b>3. Först till ${H.mal}</b>Kan du titeln eller regissören får du stjärnor att köpa hjälp för.</p></div>
   <p class="tvinfo">${{tur:'En i taget, de andra får utmana.',maskin:'En är maskinist och spelar trailern, resten lyssnar.'}[H.lage]||'Alla svarar samtidigt.'} ${PACK[H.pack][0]}. ${H.tid} sekunder per film. Ni startar från mobilen.</p>`,
  gissa:()=>`<div class="scen"><div class="duk">${H.fas==='utmana'?`<h2>${esc(akt()?.n)} säger ${akt()?plats(akt().kort,akt().svar.g).toLowerCase():''}</h2>`:H.mask?`<p class="em" id="tvem"></p>`:`<p class="em">${EMO(f.e)}</p>`}<p id="tvtext"></p><p id="tvmer"></p></div></div><div class="tvklocka"><div class="tvbar"><div id="tvtid"></div></div><b id="tvsek"></b></div>${rader}${hem}`,
  facit:()=>`<div class="scen"><div class="duk"><div class="ar" id="tvar">${f.y}</div><h2 class="sen">${esc(f.t)}</h2><p class="sen">Regi: ${esc(f.d)}${f.a?'. Med '+esc(f.a):''}</p></div></div><div class="tvkod hoger" id="tvnasta"></div>${H.handelser?.length?`<div class="tvhand">${H.handelser.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`:''}${rader}${hem}`,
  slut:()=>{const v=led.filter(p=>p.kort.length===led[0]?.kort.length&&p.stj===led[0].stj);return`<div class="scen"><div class="duk"><p>${v.length>1?'Delad seger':'Vinnare'}</p><h1>${v.map(p=>esc(p.n)).join(' och ')}</h1></div></div>${priser()}${rader}${hem}`}};h0.utmana=h0.gissa;h0.ladda=()=>{const m=H.sp.find(p=>p.id===H.mask);return`<div class="scen"><div class="duk"><p>Kvällens maskinist</p><h1>${esc(m?.n)}</h1><p>letar upp trailern. Ingen kikar, alla lyssnar.</p></div></div><p class="tvinfo2">Starta klockan från en annan mobil när ljudet börjar.</p>${rader}${hem}`};const h=h0[H.fas]();
  if(h!==tvHtml){const samma=['gissa','utmana','facit'].includes(H.fas)&&app.dataset.rond===H.fas+H.r,sp=app.querySelector('.tvsp');tvHtml=h;
    if(samma&&sp)sp.outerHTML=rader;else{app.innerHTML=h;app.className='tv '+H.fas;app.dataset.rond=H.fas+H.r;if(H.fas==='facit'){rulla(F[H.nu].y)};if(H.fas==='slut')konfetti()}}tvTid()}

/* --- Mobilen --- */
const NAMN='premiaret-namn';
let mHtml='',valT;
function mSkicka(a,v){kopp?.publish(amne(M.kod,'m'),JSON.stringify({id:M.id,a,v,r:M.d?.r}),{qos:1})}
/* Allt från nätet rensas till väntad form */
function mTvatta(d){const i=x=>Number.isInteger(x)&&F[x]?x:0,t=x=>Math.max(0,Math.floor(Number(x))||0);
  if(!['lobby','ladda','gissa','utmana','facit','slut'].includes(d.fas)||!Array.isArray(d.sp))return null;
  return{fas:d.fas,lage:['tur','maskin'].includes(d.lage)?d.lage:'alla',mask:String(d.mask||''),akt:String(d.akt||''),hand:(Array.isArray(d.hand)?d.hand:[]).slice(0,4).map(x=>String(x).slice(0,120)),r:t(d.r),nasta:d.nasta==null?null:t(d.nasta),lista:(Array.isArray(d.lista)?d.lista:[]).slice(0,8).filter(Array.isArray).map(x=>[i(x[0]),t(x[1])]),nu:i(d.nu),mal:t(d.mal),pack:Object.prototype.hasOwnProperty.call(PACK,d.pack)?d.pack:'alla',tid:t(d.tid),kvar:t(d.kvar),paus:!!d.paus,rost:!!d.rost,
    sp:d.sp.slice(0,10).map(p=>({id:String(p.id),n:String(p.n).slice(0,14),f:t(p.f)%10,kort:(Array.isArray(p.kort)?p.kort:[]).map(i),stj:t(p.stj),klar:!!p.klar,tio:!!p.tio,kop:!!p.kop,dub:!!p.dub,sno:String(p.sno||''),g:p.g==null?null:t(p.g),vill:!!p.vill,res:p.res?{ok:!!p.res.ok,ti:!!p.res.ti,re:!!p.res.re,svar:!!p.res.svar}:null}))}}
async function mStart(kod){
  mHtml='';
  let id=las('premiaret-id',null);if(!id){id=Math.random().toString(36).slice(2,12).padEnd(10,'0');spara('premiaret-id',id)}
  M={kod,id,namn:las(NAMN,''),med:!!las('premiaret-rum',null)&&las('premiaret-rum','')===kod,d:null,sen:0,g:null,t:'',q:'',rg:'',allt:!!las('premiaret-allt',false)};natfel='';mRita();
  try{if(servern(kod)<0)throw 0;kopp=await anslut(servern(kod),d=>{const n=mTvatta(d);if(!n)return;
      const ny=!M.d||n.r!==M.d.r||n.fas!==M.d.fas;M.d=n;M.sen=Date.now();M.till=Date.now()+n.kvar;
      const jag=mJag();if(ny){M.fnar=Date.now();M.g=n.fas==='gissa'?jag?.g??null:null;const t=las('premiaret-titel',null);const kvar=n.fas==='gissa'&&t&&t.k===kod&&t.r===n.r;['t','q','rg'].forEach(x=>M[x]=kvar?String(t[x]||''):'');M.last=false;M.sno=false;M.hj=false;M.hi=null;drag=null;scrollTo(0,0)}
      if(!jag&&M.med){if(!M.fanns)mSkicka('med',M.namn);else M.med=false}else if(jag)M.fanns=true;
      mRita()})}
  catch{natfel='Det gick inte att koppla upp. Kontrollera nätet och koden.';M=null;history.replaceState(null,'',location.pathname+location.search);rita();return}
  const pa=()=>{kopp.subscribe(amne(kod,'tv'),{qos:1});if(M.med)mSkicka('med',M.namn)};kopp.on('connect',pa);pa();
  setInterval(()=>{if(!M.med||document.hidden)return;const p=mJag();if(M.last&&p&&!p.klar&&['gissa','utmana'].includes(M.d.fas)&&!M.d.paus)mSkicka(M.g==null?'avsta':'klar',mSvar());else mSkicka('ping')},5000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&M?.med){mSkicka('ping');vaken()}});
  setInterval(()=>{mRita();mTid()},1000)}
const mTid=()=>{const d=M.d;if(!d)return;const k=M.till-Date.now(),kl=['gissa','utmana'].includes(d.fas);
  satt('mtid',!kl?'':d.paus?'Paus':Math.max(0,Math.ceil(k/1000))+' s');const l=trappa(d,k,d.mask);satt('mled',l.c);mVisaForslag();if(d.mask)satt('mem',l.e);
  if(d.fas==='facit'&&d.nasta!=null)satt('mnasta','Nästa film, '+Math.max(0,Math.ceil((M.sen+d.nasta-Date.now())/1000))+' s')};
const mJag=()=>M.d?.sp.find(p=>p.id===M.id);
/* Ett kort i taget: varje svep halverar platserna som är kvar */
const mKvar=p=>{const m=p.kort.length;if(M.hi==null||M.hi>m){M.lo=0;M.hi=m;M.steg=[];if(M.g!=null&&M.g<=m)M.lo=M.hi=M.g}return M.lo<M.hi?Math.floor((M.lo+M.hi)/2):-1};
const mini=(p,k)=>`<div class="mini" aria-hidden="true">${p.kort.map((i,g)=>`<i class="${g===k?'nu':g>=M.lo&&g<M.hi?'':'ute'}" style="background:${farg(F[i].y)}">${F[i].y}</i>`).join('')}</div>`;
function mSvep(p){const k=mKvar(p);
  return mini(p,k)+(k<0?`<div class="kortet klart"><p>Du lägger filmen</p><h2>${plats(p.kort,M.lo)}</h2></div>`:
    `<div class="kortet" id="svep" style="--f:${farg(F[p.kort[k]].y)}"><p>Kom filmen före eller efter</p><h2>${esc(F[p.kort[k]].t)}</h2><div class="ar">${F[p.kort[k]].y}</div></div>`)+
    `<div class="rad liten tyst">${M.steg.length||k<0?b('mangra','Ångra'):''}${b('mlista','Visa hela tidslinjen')}</div>`}
function mGissat(){return`<div class="nam"><input id="mtitel" maxlength="60" aria-label="Titel eller regissör" placeholder="${M.t||M.rg?'Något mer?':'Vet du titeln eller regissören?'}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></div><div id="mforslag" class="rad"></div>${M.t||M.rg?`<div class="rad">${M.t?b('mbort:t',esc(M.t)+' ×','class="valt"'):''}${M.rg?b('mbort:rg','Regi: '+esc(M.rg)+' ×','class="valt"'):''}</div>`:''}`}
const mSent=()=>M.d&&!M.d.paus&&M.till-Date.now()<M.d.tid*250,mForslag=()=>forslag(M.q||'').filter(([s])=>s==='t'||!mSent());
function mVisaForslag(){const e=document.getElementById('mforslag');if(!e)return;const h=mForslag().map(([s,t],i)=>b('mtag:'+i,(s==='r'?'Regi: ':'')+esc(t))).join('')+(mSent()&&!M.rg?'<p class="sent">För sent för regissören, titeln går bra.</p>':'');if(e.innerHTML!==h&&e.dataset.h!==h){e.innerHTML=h;e.dataset.h=h}}
const mSvar=()=>({g:M.g,t:M.t||'',rg:M.rg||'',q:M.q||''});
const PRIS=[['mtio','tio',1,'Visa årtiondet'],['mdub','dub',2,'Dubbla: rätt ger två filmer'],['mkop','kop',3,'Köp filmen, svaret blir rätt'],['msno','sno',4,'Sno en film av någon']];
function mHjalp(d,p,f){const oppen=M.hj||M.allt;
  const redan={tio:p.tio&&`${Math.floor(f.y/10)*10}-talet`,dub:p.dub&&'Dubblar',sno:p.sno&&'Snor av '+esc(d.sp.find(q=>q.id===p.sno)?.n)};
  return`${Object.keys(redan).filter(k=>redan[k]).map(k=>`<p class="fakta">${redan[k]}</p>`).join('')}${M.allt?'':`<div class="rad liten tyst">${b('mhj',oppen?'Dölj hjälpen':'Köp hjälp, du har '+stj(p.stj),`aria-expanded="${!!oppen}"`)}</div>`}
  ${oppen?`<div class="hjalp">${PRIS.filter(x=>!redan[x[1]]).map(([a,,k,t])=>b(a,`<span>${t}</span><b>${stj(k)}</b>`,p.stj<k?'disabled':'')).join('')}</div>${M.sno&&!p.sno&&p.stj>3?`<p>Av vem?</p><div class="rad">${d.sp.filter(q=>q!==p&&q.kort.length>1).map(q=>b('mfran:'+d.sp.indexOf(q),`${bricka(q)}${esc(q.n)}`)).join('')||'<p>Ingen har något att sno än.</p>'}</div>`:''}${b('mpaus','<span>Pausa för alla</span>','class="liten"')}`:''}`}
function mRemsa(p,lage){let h='';const l=g=>lage?`<li>${M.d.fas==='utmana'&&g===p.g?`<button disabled>${plats(p.kort,g)}</button>`:b('mlucka:'+g,plats(p.kort,g),tryckt(M.g===g))}</li>`:'';
  p.kort.forEach((i,g)=>h+=l(g)+`<li class="kort${M.d.fas==='facit'&&i===M.d.nu&&p.res?.ok?' ny':''}"><span class="ar" style="background:${farg(F[i].y)}">${F[i].y}</span><span>${esc(F[i].t)}</span></li>`);return`<ol class="remsa">${h}${p.kort.length?l(p.kort.length):''}</ol>`}
function mRita(){
  if(!M)return;const d=M.d,p=mJag();let h;
  const tyst=d&&Date.now()-M.sen>15000,topp=p?`<div class="mtopp">${bricka(p)}<b>${esc(p.n)}</b><span>${p.kort.length} av ${d.mal}, ${stj(p.stj)}</span><span id="mtid"></span></div>`:'';
  if(!d)h=duk(`<h2>${esc(M.kod)}</h2><p>Letar efter tv:n</p>`)+`<p>Står det så här länge är koden fel eller spelet inte igång på tv:n.</p>${b('mbyt','Skriv en annan kod')}`;
  else if(tyst)h=topp+duk('<h2>Tv:n svarar inte</h2><p>Kolla att spelet är öppet på tv:n. Det fortsätter av sig självt.</p>')+b('mbyt','Lämna spelet');
  else if(!p)h=duk('<h2>Vad heter du?</h2>')+(d.sp.length>=10?'<p>Rummet är fullt, tio kan vara med.</p>':`<div class="nam"><input id="mnamn" maxlength="14" aria-label="Ditt namn" autocomplete="off" placeholder="Namn"></div>`)+fot(b('mmed','Gå med','class="go"'));
  else if(d.fas==='lobby'){const oppen=M.mer||M.allt;h=topp+`<div class="vilka">${d.sp.map(q=>`<span>${bricka(q)}${esc(q.n)}</span>`).join('')}</div>
    <label>Så spelar ni</label><div class="val">${[['alla','Alla samtidigt','Enklast. Alla svarar på samma film'],['tur','En i taget','De andra får utmana och ta filmen'],['maskin','Med trailer','En spelar trailern, resten lyssnar']].map(([k,t,u])=>b('mlage:'+k,`<b>${t}</b><span>${u}</span>`,tryckt(d.lage===k))).join('')}</div>
    <label>Filmer</label><div class="rad">${['alla','kanda','nord'].concat(oppen||!['alla','kanda','nord'].includes(d.pack)?['sv','fam','atti','gamla']:[]).map(k=>b('mpack:'+k,PACK[k][0],tryckt(d.pack===k))).join('')}</div>
    ${M.allt?'':`<div class="rad liten tyst">${b('mmer',oppen?'Färre val':'Fler val',`aria-expanded="${!!oppen}"`)}</div>`}
    ${oppen?`<label>Först till</label><div class="rad">${[5,7,10].map(m=>b('mmal:'+m,m+' filmer',tryckt(d.mal===m))).join('')}</div><label>Tid per film</label><div class="rad">${TIDER.map(m=>b('mtidv:'+m,m+' s',tryckt(d.tid===m))).join('')}</div><label>Uppläsning</label><div class="rad">${b('mrost','Tv:n läser upp ledtråden',tryckt(d.rost))}</div>`:''}
    <div class="rad liten tyst">${b('mga','Lämna spelet')}</div>`+fot(b('mstart','Alla är med, starta','class="go"'))}
  else if((d.fas==='gissa'||d.fas==='utmana')&&d.paus)h=topp+duk('<h2>Paus</h2><p>Klockan står still för alla.</p>')+fot(b('mpaus','Fortsätt','class="go"'));
  else if((d.fas==='ladda'||d.fas==='gissa')&&d.mask===p.id){const f=F[d.nu];h=topp+duk(`<p>Du är maskinist. Vänd bort skärmen!</p><h2>${esc(f.t)}</h2><p>${f.y}</p>`)+(d.fas==='ladda'?`<p><a class="knapp" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(f.t+' '+f.y+' trailer')}">Öppna trailern på YouTube</a></p><p>Höj ljudet och låt bara de andra höra. Pausa innan någon säger titeln. Någon av de andra startar klockan.</p><div class="rad">${b('mny','Hittar ingen trailer, ny film')}</div>`+fot(b('mkor','Ljudet är igång, starta klockan','class="go"')):`<p>Klockan går. Du får en stjärna för jobbet och svarar igen nästa film.</p>`+mRemsa(p))}
  else if(d.fas==='ladda'){const m=d.sp.find(q=>q.id===d.mask);h=topp+duk(`<p>Maskinist</p><h2>${esc(m?.n)}</h2><p>letar upp trailern</p>`)+`<p>Tryck när du hör ljudet.</p>`+mRemsa(p)+`<p>${b('mhoppa','Hoppa över maskinisten','class="liten"')}</p>`+fot(b('mkor','Ljudet är igång, starta klockan','class="go"'))}
  else if(d.fas==='gissa'&&d.akt&&d.akt!==p.id){const a=d.sp.find(q=>q.id===d.akt);h=topp+duk(`<p>${esc(a?.n)} funderar</p><p class="em">${F[d.nu].e}</p>`)+`<p>Säg inget! Sen får du chansen att utmana.</p>`+(a?mRemsa(a):'')}
  else if(d.fas==='utmana'){const a=d.sp.find(q=>q.id===d.akt);h=topp+(!a?'':p===a||p.klar||M.last?duk(`<p>${p===a?'Du sa':esc(a.n)+' sa'}</p><h2>${plats(a.kort,Math.min(a.g??0,a.kort.length))}</h2>`)+`<p>${p===a?'Nu får de andra utmana.':p.stj<1&&!M.last?'Du har inga stjärnor att utmana med.':'Vänta på facit.'}</p>`+mRemsa(a):
    `<p class="mled" id="mled"></p><h2 style="font-size:24px">${esc(a.n)} säger ${plats(a.kort,Math.min(a.g??0,a.kort.length)).toLowerCase()}</h2><p>Fel? Välj rätt plats och ta filmen. Det kostar en stjärna.</p>${mRemsa(a,1)}`+fot(M.g==null?b('mavsta','Nej, jag utmanar inte','class="go"'):b('mklar','Utmana: '+plats(a.kort,M.g).toLowerCase(),'class="go"')))}
  else if(d.fas==='gissa'){const f=F[d.nu];h=p.klar||M.last?topp+duk(`<p>${p.kop?'Du köpte filmen':'Ditt svar är inne'}</p><h2>${p.kop?'Titta på tv:n':plats(p.kort,p.klar&&p.g!=null&&p.g<=p.kort.length?p.g:M.g??0)}</h2>`)+mRemsa(p):
    topp+`<div class="mled"><p class="em"${d.mask?' id="mem"':''}>${d.mask?'':f.e}</p><p id="mled"></p></div>`+
    (M.allt?mGissat()+mHjalp(d,p,f)+mRemsa(p,1)+`<div class="rad liten tyst">${b('mlista','Visa ett kort i taget')}</div>`:mSvep(p)+(M.lo===M.hi?mGissat():'')+mHjalp(d,p,f))+
    fot(!M.allt&&M.lo<M.hi?`<div class="tva">${b('mfore','Före','class="go"')}${b('mefter','Efter','class="go"')}</div>`:b('mklar',M.g==null?'Välj var filmen ska ligga':'Lås: '+plats(p.kort,Math.min(M.g,p.kort.length)).toLowerCase(),'class="go"'+(M.g==null?' disabled':'')))}
  else if(d.fas==='facit'){const f=F[d.nu],r=p.res;const nyss=Date.now()-(M.fnar||0)<2000;h=`<div class="${nyss?'drojd':''}">`+topp+duk(`<div class="ar" style="color:${farg(f.y)}">${f.y}</div><h2>${esc(f.t)}</h2><p>${esc(f.d)}${f.a?', med '+esc(f.a):''}</p>`)+`<h2>${!r?(d.mask===p.id?'Tack för visningen, en stjärna':d.akt?esc(d.sp.find(q=>q.id===d.akt)?.n??'')+(d.sp.find(q=>q.id===d.akt)?.res?.ok?' hade rätt':' hade fel'):'Nu är du med'):r.ok?'Rätt!':r.svar?'Fel plats':'Tiden gick ut'}</h2>${r?.ti||r?.re?`<p>${r.ti&&r.re?'Både titeln och regissören, två stjärnor till':r.ti?'Titeln var rätt, en stjärna till':'Regissören var rätt, en stjärna till'}.</p>`:''}${d.hand.map(x=>`<p>${esc(x)}.</p>`).join('')}<div class="rad">${b('mvill',p.vill?'På listan':'Vill se den',tryckt(p.vill))}<a class="knapp" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(f.t+' '+f.y+' trailer')}">Trailern</a></div>${mRemsa(p)}<div class="rad liten tyst">${d.nasta==null?'':b('mvanta','Vänta, vi pratar')}${b('mga','Lämna spelet')}</div>`+'</div>'+fot(b('mnasta','Nästa film',`class="go${nyss?' sen':''}"`))}
  else{const l=d.sp.slice().sort((a,b)=>b.kort.length-a.kort.length||b.stj-a.stj);h=topp+duk(`<p>Du kom på plats</p><div class="ar">${1+l.filter(q=>q.kort.length>p.kort.length||(q.kort.length===p.kort.length&&q.stj>p.stj)).length}</div>`)+(d.lista.length?`<h2>Till nästa filmkväll</h2><ul class="vlista">${d.lista.map(([i,m])=>`<li><b>${esc(F[i].t)}</b> ${F[i].y}${m>1?`<span>${m} vill se</span>`:''}</li>`).join('')}</ul>`:'')+`<h2>Din tidslinje</h2>`+mRemsa(p)+fot(b('migen','Spela igen','class="go"'))}
  if(h===mHtml)return;mHtml=h;app.innerHTML=h;
  const kort=document.querySelector('.kortet'),nyckel=kort?d.r+kort.textContent:'';if(kort&&nyckel!==M.kortet)kort.classList.add('in');M.kortet=nyckel;
  const n=document.getElementById('mnamn'),t=document.getElementById('mtitel');if(n)n.value=M.namn;if(t)t.value=M.q||'';mVisaForslag();mTid()}
const mVal=()=>{spara('premiaret-titel',{k:M.kod,r:M.d?.r,t:M.t,q:M.q,rg:M.rg});clearTimeout(valT);valT=setTimeout(()=>{if(!M.last&&M.d?.fas==='gissa')mSkicka('val',mSvar())},300)};
const hemIgen=()=>{location.hash='';location.reload()};
function mSteg(fore){const p=mJag();if(!p||M.d.fas!=='gissa'||M.last)return;const k=mKvar(p);if(k<0)return;M.steg.push([M.lo,M.hi]);if(fore)M.hi=k;else M.lo=k+1;if(M.lo===M.hi){M.g=M.lo;M.lasFran=Date.now()+500}mVal()}
/* Dra kortet åt vänster för före, åt höger för efter */
let drag=null;
app.addEventListener('pointerdown',e=>{const k=M&&e.target.closest('#svep');if(k&&!drag){drag={id:e.pointerId,k,x:e.clientX,d:0};try{k.setPointerCapture(e.pointerId)}catch{}}});
app.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;drag.d=e.clientX-drag.x;drag.k.style.transform=`translateX(${drag.d}px) rotate(${drag.d/24}deg)`;const v=Math.abs(drag.d)<60?'':drag.d<0?'mfore':'mefter';['mfore','mefter'].forEach(i=>document.getElementById(i)?.classList.toggle('mot',i===v))});
const slapp=e=>{if(!drag||e.pointerId!==drag.id)return;const{d,k}=drag;drag=null;if(e.type==='pointerup'&&Math.abs(d)>=60){mSteg(d<0);mRita();navigator.vibrate?.(8)}else{k.style.transform='';['mfore','mefter'].forEach(i=>document.getElementById(i)?.classList.remove('mot'))}};
addEventListener('pointerup',slapp);addEventListener('pointercancel',slapp);
const MA={
  mmed:()=>{M.namn=(document.getElementById('mnamn')?.value.trim()||'Spelare').slice(0,14);spara(NAMN,M.namn);spara('premiaret-rum',M.kod);M.med=true;M.fanns=false;vaken();mSkicka('med',M.namn)},
  mkor:()=>mSkicka('kor'),mny:()=>mSkicka('nyfilm'),mhoppa:()=>mSkicka('hoppa'),mlage:v=>mSkicka('lage',v),mdub:()=>mSkicka('dub'),msno:()=>{M.sno=!M.sno},mfran:v=>{M.sno=false;mSkicka('sno',M.d.sp[+v]?.id)},mavsta:()=>{M.last=true;mSkicka('avsta')},mmal:v=>mSkicka('mal',+v),mtidv:v=>mSkicka('tid',+v),mpack:v=>mSkicka('pack',v),mstart:()=>{vaken();mSkicka('start')},
  mlucka:v=>{M.g=M.d.fas==='utmana'&&M.g===+v?null:+v;if(M.d.fas==='gissa'){M.lo=M.hi=M.g;M.steg=[]}mVal()},
  mfore:()=>mSteg(1),mefter:()=>mSteg(0),mangra:()=>{const s=M.steg.pop();if(s){M.lo=s[0];M.hi=s[1]}else{M.lo=0;M.hi=mJag().kort.length}M.g=null;mVal()},
  mlista:()=>{M.allt=!M.allt;spara('premiaret-allt',M.allt)},mhj:()=>{M.hj=!M.hj;M.sno=false},mmer:()=>{M.mer=!M.mer},
  mtag:v=>{const x=mForslag()[+v];if(x)M[x[0]==='r'?'rg':'t']=x[1];M.q='';mVal()},mbort:v=>{M[v==='rg'?'rg':'t']='';mVal()},
  mvill:()=>mSkicka('vill',!mJag().vill),mvanta:()=>mSkicka('vanta'),mtio:()=>mSkicka('tio'),mkop:()=>mSkicka('kop'),
  mklar:()=>{if(Date.now()<(M.lasFran||0))return;clearTimeout(valT);M.last=true;mSkicka('klar',mSvar())},
  mpaus:()=>mSkicka('paus',!M.d.paus),mrost:()=>mSkicka('rost',!M.d.rost),mnasta:()=>mSkicka('nasta'),migen:()=>mSkicka('igen'),
  mga:()=>{mSkicka('ga');spara('premiaret-rum','');setTimeout(hemIgen,400)},mbyt:()=>{spara('premiaret-rum','');hemIgen()}};
/* Claude-sidor får inte nå nätet, så där finns bara spelet på en mobil */
const NAT=!window.claude&&!/claude/.test(location.hostname);
A.tv=()=>{tvStart(null)};A.tvigen=()=>{const g=las(TV,null);g&&tvStart(g)};
A.gamed=()=>{const k=(document.getElementById('kod')?.value||'').toUpperCase().replace(/[^A-Z]/g,'');if(k.length===4){history.replaceState(null,'','#'+k);mStart(k)}else{natfel='Koden är fyra bokstäver och står på tv:n.';rita()}};
const natHtml=()=>{const g=las(TV,null),stor=innerWidth>1000;return`${natfel?`<p role="alert"><b>${esc(natfel)}</b></p>`:''}
 <div class="val">${b('tv','<b>Den här skärmen är tv:n</b><span>Tv eller dator som alla ser</span>',stor?'class="stor" autofocus':'')}
 ${g&&g.sp?.length&&Date.now()-g.nar<216e5?b('tvigen','<b>Fortsätt spelet '+esc(g.kod)+'</b><span>Det som var igång på den här skärmen</span>'):''}
 <div class="gm"><label for="kod">Koden på tv:n</label><div class="nam"><input id="kod" maxlength="4" placeholder="ABCD" autocapitalize="characters" autocomplete="off">${b('gamed','Gå med')}</div></div>
 ${b('en','<b>Spela på en mobil</b><span>Mobilen går runt i soffan, ingen tv behövs</span>')}</div>`};
A.en=()=>{S.en=true};A.ater=()=>{S.en=false};

function rita(){app.className='';app.innerHTML=V[S.fas]();spara(K,S)}
app.addEventListener('click',e=>{const k=e.target.closest('[data-a]');if(!k||k.disabled)return;const f=S.fas,id=k.id;if(k.dataset.a!=='sluta')sluta=0;if(M){MA[k.dataset.a]?.(k.dataset.v);mRita();document.getElementById(id)?.focus({preventScroll:true});return}A[k.dataset.a](k.dataset.v);if(k.dataset.a.startsWith('tv')||M)return;rita();if(S.fas!==f)scrollTo(0,0);else document.getElementById(id)?.focus({preventScroll:true})});
app.addEventListener('input',e=>{if(e.target.id==='mtitel'){M.q=e.target.value;mVisaForslag();mVal();return}if(e.target.id==='mnamn'){M.namn=e.target.value;return}if(e.target.dataset.n){S.namn[e.target.dataset.n]=e.target.value;spara(K,S)}});
const kor=d=>{S=d?.S??las(K,null)??start();if(!V[S.fas])S=start();if(!PACK[S.pack])S.pack='alla';const k=location.hash.slice(1).toUpperCase();if(NAT&&/^[A-Z]{4}$/.test(k))mStart(k);else rita()};
window.claude?.hot?.snapshot(()=>({S}));
window.claude?.hot?.ready?window.claude.hot.ready(kor):kor(window.claude?.hot?.data);
window.__prov={F,get S(){return S},get H(){return H},get M(){return M},ratt,rattTitel,rattRegi,forslag};
}
