{
// Lägg bara till filmer sist i listan: sparade spel pekar på platsen. S = svensk film.
const F=/*FILMER*/[]/*SLUT*/.map(r=>({t:r[0],y:+r[1],d:r[2],c:r[3],s:r[4].includes('S'),n:r[4].includes('N'),m:r[4].includes('M'),a:r[5],k:r[6]?r[6].split(' '):[],alt:r.slice(7)}));

const app=document.getElementById('app'),K='premiaret-v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const las=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},spara=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
/* filmerna som visats på den här skärmen, den senaste sist */
const settLista=()=>{const l=las(K+'-sett',[]);return Array.isArray(l)?l:[]};
const FAM=new Set(['Bambi','Trollkarlen från Oz','Snövit och de sju dvärgarna','Lady och Lufsen','Pongo och de 101 dalmatinerna','Mary Poppins','Sound of Music','Djungelboken','Aristocats','Robin Hood','Stjärnornas krig','E.T.','Ghostbusters','Karate Kid','Ronja Rövardotter','Tillbaka till framtiden','Den lilla sjöjungfrun','Ensam hemma','Aladdin','Lejonkungen','Toy Story','Shrek','Harry Potter och de vises sten','Hitta Nemo','Pirates of the Caribbean','Råttatouille','Mamma Mia!','Upp','Frost','Insidan ut','Zootropolis','Barbie','Insidan ut 2','Pinocchio','Askungen','Peter Pan','Törnrosa','Emil i Lönneberga','Tjorven och Skrållan','Rasmus på luffen','Sunes sommar','Sune i Grekland','Tsatsiki, morsan och polisen','Pippi Långstrump på de sju haven','Bröderna Lejonhjärta','Goonies','Älskling, jag krympte barnen','Skönheten och odjuret','Välkommen Mrs. Doubtfire','Babe - den modiga lilla grisen','Mulan','Monsters, Inc.','Superhjältarna','WALL-E','Coco','Wicked','Sällskapsresan','Star Wars: The Force Awakens','Tjorven, Båtsman och Moses','På rymmen med Pippi Långstrump','Nya hyss av Emil i Lönneberga','Emil och griseknoen','Dunderklumpen!','Världens bästa Karlsson','Fimpen','Du är inte klok, Madicken','Madicken på Junibacken','Pelle Svanslös','Jönssonligan dyker upp igen','Alla vi barn i Bullerbyn','Mio min Mio','Nils Karlsson Pyssling','Agnes Cecilia - en sällsam historia','Lotta på Bråkmakargatan','Dumbo','Alice i Underlandet','Svärdet i stenen','Willy Wonka och chokladfabriken','Bernard och Bianca','Micke och Molle','Den oändliga historien','Vem satte dit Roger Rabbit','Hook','Beethoven','Ensam hemma 2 - Vilse i New York','Rädda Willy','Pocahontas','Jumanji','Ringaren i Notre Dame','Matilda','Space Jam','Herkules','Ett småkryps liv','Tarzan','Toy Story 2','Flykten från hönsgården','Grinchen','Ice Age','Lilo & Stitch','Shrek 2','Kalle och chokladfabriken','Berättelsen om Narnia: Häxan och lejonet','Bilar','Kung Fu Panda','Draktränaren','Trassel','Zootropolis 2','Flåklypa Grand Prix','Min granne Totoro','Big','The Mask','Paddington','KPop Demon Hunters']);
const PACK={alla:['Allt blandat',()=>1],kanda:['Kända filmer',f=>!f.n],nya:['Från 2000 och framåt',f=>f.y>=2000&&!f.n],nord:['Filmnörd',f=>f.n||f.m],sv:['Svenska',f=>f.s],fam:['Familj',f=>FAM.has(f.t)],atti:['80- och 90-tal',f=>f.y>=1980&&f.y<2000],gamla:['Före 1980',f=>f.y<1980]};
const FARG_AR=['#c9b28a','#c9b28a','#b9b3a6','#7fc0b0','#e6ad45','#dd8250','#f075b4','#62a8f0','#7fd083','#a896f5','#f0736b'],farg=y=>FARG_AR[Math.min(10,Math.max(0,Math.floor(y/10)-192))];
let S,sluta=0,sparr=0,sparrMs=400,vaknat=false;
const start=()=>({v:3,fas:'start',namn:['Lag 1','Lag 2'],mal:10,pack:'kanda',niva:'latt'});
const blanda=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ratt=(kort,g,y)=>(g===0||F[kort[g-1]].y<=y)&&(g===kort.length||F[kort[g]].y>=y);
const stoppaIn=(kort,i)=>{let g=0;while(g<kort.length&&F[kort[g]].y<=F[i].y)g++;kort.splice(g,0,i)};
const P=()=>S.sp[S.tur],solo=()=>S.sp.length===1;

function dra(){
  if(!S.hog.length){S.hog=blanda(S.kast);S.kast=[]}
  if(!S.hog.length)return null;
  const i=S.hog.pop(),sett=settLista().filter(x=>x!==i);sett.push(i);spara(K+'-sett',sett);return i}
/* Spelet på en mobil har samma regler som på tv:n, men ledtråden läses högt och mobilen skickas runt */
function nyttKort(){const i=dra();if(i==null){S.fas='slut';return}S.film++;Object.assign(S,{nu:i,g:null,t:'',rg:'',lo:0,hi:null,steg:[],mer:false,ut:null,utg:null,res:null,utm:null,fas:solo()?'gissa':'skicka'})}
function borja(){
  const namn=S.namn.map((n,i)=>n.trim()||'Lag '+(i+1)),alla=varva(F.map((f,i)=>i).filter(i=>PACK[S.pack][1](F[i])),settLista()),flera=namn.length>1,forsta=flera?egnaStart(alla,alla,namn.length):startfilmer(alla,alla,START[S.niva]);
  Object.assign(S,{namn,hog:alla.filter(i=>!forsta.includes(i)).reverse(),kast:[],tur:flera?lagst(forsta.map(i=>F[i].y)):0,liv:3,film:0,sp:namn.map((n,k)=>({n,kort:flera?forsta.slice(k,k+1):forsta.slice(),tagna:[]}))});nyttKort()}
/* Den som utmanar rätt tar filmen, den som utmanar fel lämnar tillbaka sin senaste, men aldrig en startfilm */
function avgor(){
  const f=F[S.nu],p=P(),kort=p.kort.slice(),ti=rattTitel(S.nu,S.t),r=S.res={ok:ratt(kort,S.g,f.y),ti,re:rattRegi(S.nu,S.rg),svar:true,t:S.niva!=='latt'&&!ti&&norm(S.t)?S.t.trim():''};
  r.tog=tagit(S.niva,r);if(r.tog){stoppaIn(p.kort,S.nu);p.tagna.push(S.nu)}
  if(S.ut!=null&&S.utg!=null){const q=S.sp[S.ut],u=S.utm={ok:ratt(kort,S.utg,f.y),tog:false,miste:null};
    if(u.ok&&!r.ok){u.tog=true;stoppaIn(q.kort,S.nu);q.tagna.push(S.nu)}
    else if(!u.ok&&q.tagna.length){u.miste=q.tagna.pop();q.kort=q.kort.filter(i=>i!==u.miste);S.kast.push(u.miste)}}
  if(!r.tog&&!S.utm?.tog)S.kast.push(S.nu);
  if(solo()&&!r.tog)S.liv--;
  S.fas='facit'}
/* Med flera lag vinner den som först har så många filmer i sin tidslinje, startfilmen medräknad */
const antalF=p=>solo()?p.tagna.length:p.kort.length;
const sista=()=>solo()?S.liv<=0:S.sp.some(p=>antalF(p)>=S.mal),bast=()=>las(K+'-bast-'+S.niva,0);
function nasta(){
  if(sista()){if(solo()){const n=P().tagna.length;S.rekord=n>bast();if(S.rekord)spara(K+'-bast-'+S.niva,n)}S.fas='slut';return}
  S.tur=(S.tur+1)%S.sp.length;nyttKort()}
const omstart=()=>{S={...start(),en:S.en,namn:S.namn,mal:S.mal,pack:S.pack,niva:S.niva,fler:S.fler,allt:S.allt}};

const A={
  bort:i=>S.namn.splice(i,1),till:()=>{let n=1;while(S.namn.includes('Lag '+n))n++;S.namn.push('Lag '+n)},
  mal:i=>S.mal=+i,pack:i=>S.pack=i,niva:i=>S.niva=i,fler:()=>S.fler=!S.fler,borja,redo:()=>S.fas='gissa',
  lucka:i=>{if(S.fas==='utmana')S.utg=+i;else{S.g=S.lo=S.hi=+i;S.steg=[]}},
  mfore:()=>mTryck(1),mefter:()=>mTryck(0),mangra:()=>mAngra(),mlista:()=>S.allt=!S.allt,mtag:v=>mTag(v),mer:()=>S.mer=true,
  las:()=>{if(S.g==null||Date.now()<(S.lasFran||0))return;if(solo())avgor();else S.fas='utmana'},
  ut:i=>{S.ut=S.ut===+i?null:+i;S.utg=null},avgor,nasta,
  sluta:()=>{if(!sluta){sluta=1;return}sluta=0;omstart()},igen:omstart};

const b=(a,t,o='')=>{const[f,v]=a.split(':');return`<button id="${a.replace(':','-')}" data-a="${f}" data-v="${v??''}" ${o}>${t}</button>`};
const tryckt=x=>`aria-pressed="${!!x}"`;
const plats=(k,g)=>g===0?'Före '+F[k[0]].y:g===k.length?'Efter '+F[k[g-1]].y:F[k[g-1]].y===F[k[g]].y?'Samma år, '+F[k[g]].y:`Mellan ${F[k[g-1]].y} och ${F[k[g]].y}`;
function remsa(kort,lage){
  let h='';const val=S.fas==='utmana'?S.utg:S.g;
  const l=g=>lage?`<li>${b('lucka:'+g,S.fas==='utmana'&&g===S.g?plats(kort,g)+' (redan vald)':plats(kort,g),tryckt(val===g)+(S.fas==='utmana'&&g===S.g?' disabled':''))}</li>`:'';
  kort.forEach((i,g)=>h+=l(g)+`<li class="kort${S.fas==='facit'&&i===S.nu?' ny':''}"><span class="ar" style="background:${farg(F[i].y)}">${F[i].y}</span><span>${esc(F[i].t)}</span></li>`);
  return`<ol class="remsa">${h}${l(kort.length)}</ol>`}
const stallning=()=>`<div class="st">${S.sp.map((p,i)=>`<div class="${i===S.tur?'nu':''}"><b>${esc(p.n)}</b>${filmer(antalF(p))}${solo()?', '+S.liv+' liv':''}</div>`).join('')}</div>`;
const filmnr=()=>solo()?'':`<p class="mer">${antalF(P())===S.mal-1?'Matchboll! En film till och '+esc(P().n)+' vinner':'Först till '+filmer(S.mal)}</p>`;
const duk=h=>`<div class="scen"><div class="duk">${h}</div></div>`;
const fot=h=>`<div class="fot">${h}</div>`;
const avsl=()=>`<div class="rad liten tyst">${b('sluta',sluta?'Tryck igen för att avsluta spelet':'Avsluta spelet')}</div>`;

/* Nivåerna och urvalen ser likadana ut i båda lägena */
/* Knappar på en rad med en förklaring av den valda under, så att alla val syns på en gång */
/* fler startfilmer på Svår ger tätare årtal, men bara när alla får samma */
const nivaval=(a,v,en,samma)=>`<div class="rad jamn">${Object.keys(NIVA).filter(k=>!en||k!=='proffs').map(k=>b(a+':'+k,NIVA[k][0],tryckt(v===k))).join('')}</div><p class="om">${NIVA[v][1]}${v==='svar'&&samma?'. Tätare årtal':''}.</p>`;
const packval=(a,v,oppen)=>['kanda','nya','alla','nord'].concat(oppen||!['alla','kanda','nya','nord'].includes(v)?['sv','fam','atti','gamla']:[]).map(k=>b(a+':'+k,PACK[k][0],tryckt(v===k))).join('');
const steglista=l=>`<ol class="stegen">${l.map(([t,u])=>`<li><b>${t}</b><span>${u}</span></li>`).join('')}</ol>`;

const enHtml=()=>(NAT?b('ater','Tillbaka','class="liten"'):'')+`<label>Vilka spelar?</label>${S.namn.map((n,i)=>`<div class="nam"><input id="n${i}" data-n="${i}" maxlength="16" aria-label="Namn ${i+1}" value="${esc(n)}">${S.namn.length>1?b('bort:'+i,'Ta bort'):''}</div>`).join('')}
 ${S.namn.length<6?b('till','Lägg till lag'):''}
 <label>Hur svårt?</label>${nivaval('niva',S.niva,1,S.namn.length<2)}
 <label>Filmer</label><div class="rad">${packval('pack',S.pack,S.fler)}</div><div class="rad liten tyst">${b('fler',S.fler?'Färre val':'Fler val',`aria-expanded="${!!S.fler}"`)}</div>
 ${S.namn.length>1?`<label>Först till</label><div class="rad">${malen('tur').map(m=>b('mal:'+m,m+' filmer',tryckt(S.mal===m))).join('')}</div>`:`<p>Ensam spelar du på tre liv. Bäst hittills på ${NIVA[S.niva][0]}: ${filmer(bast())}.</p>`}
 <h2 style="margin-top:30px">Så går det till</h2>${steglista(stegen(S.niva,S.namn.length>1?'tur':'alla',S.namn.length>1?1:2))}
 <p class="liten">Åren är när filmen först hade premiär, inte när den kom till Sverige.</p>`+fot(b('borja','Börja spela','class="go"'));
const V={
start:()=>duk(`<h1>Premiäråret</h1><p>Vilken film är det, och när kom den?</p>`)+(NAT&&!S.en?(fraga?fragaHtml():natHtml()):enHtml()),
skicka:()=>stallning()+duk(`${filmnr()}<p>Skicka mobilen till</p><h2>${esc(P().n)}</h2>`)+remsa(P().kort)+avsl()+fot(b('redo','Visa ledtråden','class="go"')),
gissa:()=>{const f=F[S.nu],mer=[f.a?'Med '+f.a:'',S.niva==='latt'?'Regi: '+f.d:''].filter(Boolean).join('. ');return stallning()+duk(`${filmnr()}<h2>${esc(f.c)}</h2>`+(S.mer?`<p class="mer">${esc(mer)}</p>`:mer?`<p>${b('mer','En ledtråd till','class="liten"')}</p>`:''))+svarsdel(P(),S.niva,'las')+avsl()},
utmana:()=>{const p=P();return stallning()+duk(`<p>${esc(p.n)} säger</p><h2>${plats(p.kort,S.g)}</h2><p>${esc(F[S.nu].c)}</p>`)+
 `<p>Tror någon att det är fel? Har du rätt tar du filmen, har du fel lämnar du tillbaka din senaste.</p><div class="rad">${S.sp.map((q,i)=>i===S.tur?'':b('ut:'+i,esc(q.n)+' utmanar',tryckt(S.ut===i))).join('')}</div>${S.ut!=null?remsa(p.kort,1):''}`+
 fot(b('avgor',S.ut==null?'Ingen utmanar, visa facit':S.utg==null?'Välj en annan plats':'Visa facit','class="go"'+(S.ut!=null&&S.utg==null?' disabled':'')))},
facit:()=>{const f=F[S.nu],p=P(),r=S.res,u=S.utm,q=S.sp[S.ut],vf=varfor(S.niva,r);return stallning()+duk(`<div class="ar" style="color:${farg(f.y)}">${f.y}</div><h2>${esc(f.t)}</h2><p>${esc(f.d)}${f.a?', med '+esc(f.a):''}</p>`)+
 `<h2 class="plus${r.tog||u?.tog?' ja':''}">${u?.tog?esc(q.n)+' tar filmen':esc(p.n)+(r.tog?' tog filmen':' fick den inte')}</h2><p class="delar">${u?esc(p.n)+' ':''}${delar(S.niva,r)}</p>${r.t?`<p class="vet">Gissade ${esc(r.t)}</p>`:''}${vf?`<p class="vet">${vf}</p>`:''}${u?`<p class="vet">${esc(q.n)} utmanade ${u.ok?'rätt':'fel'}${u.miste!=null?' och lämnar tillbaka '+esc(F[u.miste].t):u.ok&&!u.tog?', men platsen var redan rätt':''}.</p>`:''}${solo()&&!r.tog?`<p class="vet">${S.liv?'Du har '+S.liv+' liv kvar.':'Det var sista livet.'}</p>`:''}${remsa(u?.tog?q.kort:p.kort)}`+avsl()+fot(b('nasta',sista()?'Visa resultatet':'Nästa film','class="go"'))},
slut:()=>{const l=S.sp.slice().sort((a,b)=>antalF(b)-antalF(a)),m=antalF(l[0]),v=l.filter(p=>antalF(p)===m);return duk(solo()?`<div class="ar">${m}</div><h2>${m===1?'film':'filmer'} på ${NIVA[S.niva][0]}</h2><p>${S.rekord?'Nytt rekord!':'Bäst hittills: '+filmer(bast())}</p>`:`<p>${v.length>1?'Delad seger':'Vinnare'}</p><h1>${v.map(p=>esc(p.n)).join(' och ')}</h1><p>${filmer(m)}</p>`)+
 (solo()?'':`<ol class="tabell">${l.map(p=>`<li><span>${esc(p.n)}</span><b>${filmer(antalF(p))}</b></li>`).join('')}</ol>`)+l.map(p=>`<h2>${solo()?'Din tidslinje':esc(p.n)}</h2>${remsa(p.kort)}`).join('')+fot(b('igen','Spela igen','class="go"'))}};

/* ---------- Tv och varsin mobil ---------- */
const HAMTA=u=>new Promise((o,n)=>{const s=document.createElement('script');s.src=u;s.onload=o;s.onerror=()=>n(Error('nät'));document.head.append(s)});
const LOKAL=location.hostname==='127.0.0.1'&&new URLSearchParams(location.search).get('b');
const SERVRAR=LOKAL?[LOKAL,LOKAL,LOKAL]:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
const BORJAN=['ABCDEFGH','KLMNPRST','UVXY'],TECKEN='ABCDEFGHKLMNPRSTUVXYZ';
const slump=s=>s[Math.floor(Math.random()*s.length)],nyKod=nr=>slump(BORJAN[nr])+Array.from(crypto.getRandomValues(new Uint32Array(11)),x=>TECKEN[x%TECKEN.length]).join('');
/* Koden är tolv bokstäver. De fyra första pekar ut rummet på den öppna servern. Hela koden låser meddelandena, så att andra på servern varken kan läsa namn och svar eller skicka in något */
const amne=(kod,d)=>`premiaret-yv8/${kod.slice(0,4)}/${d}`,HELKOD=/^[A-Z]{12}$/,visaKod=k=>k.replace(/(.{4})(?=.)/g,'$1 '),text8=t=>new TextEncoder().encode(t);
async function lasnyckel(kod){const c=crypto.subtle,r=await c.importKey('raw',text8(kod),'PBKDF2',false,['deriveKey']);return c.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:text8('premiararet '+kod.slice(0,4)),iterations:100000},r,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const LANG=12;
async function las_in(nyckel,a,m){const b=Uint8Array.from(atob(m),c=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,LANG),additionalData:text8(a)},nyckel,b.slice(LANG))))}
async function las_ut(nyckel,a,d){const iv=crypto.getRandomValues(new Uint8Array(LANG)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:text8(a)},nyckel,text8(JSON.stringify(d))));let t='';[iv,c].forEach(l=>l.forEach(x=>t+=String.fromCharCode(x)));return btoa(t)}
const servern=kod=>BORJAN.findIndex(b=>b.includes(kod[0]));
const TIDER=[30,60,90];
let H,M,kopp,tvHtml='',natfel='';
/* Bygget skriver in versionen. Har mobilen en annan version än tv:n hämtar den sidan på nytt, en gång per version */
const VER='%VER%';
function fornya(v){if(!v||v===VER)return;try{if(sessionStorage.getItem('premiaret-ver')===v)return;sessionStorage.setItem('premiaret-ver',v);const q=new URLSearchParams(location.search);q.set('v',v);location.replace(location.pathname+'?'+q+location.hash)}catch{}}

async function anslut(nr,kod,pa){
  if(!self.mqtt)await HAMTA('mqtt.min.js');const nyckel=await lasnyckel(kod);
  return new Promise((o,n)=>{const k=mqtt.connect(SERVRAR[nr],{clientId:'pr'+Math.random().toString(36).slice(2,14),connectTimeout:7000,reconnectPeriod:2000,keepalive:10});
    const t=setTimeout(()=>{k.end(true);n(Error('nät'))},8000);
    /* Kryptering tar en stund, så båda hållen går i kö och ordningen blir alltid densamma */
    let ut=Promise.resolve(),in_=ut;k.skicka=(d,x,o)=>{const a=amne(kod,d);return ut=ut.then(async()=>{k.publish(a,await las_ut(nyckel,a,x),o)}).catch(()=>{})};
    k.on('message',(a,m)=>{const t=m.toString();in_=in_.then(async()=>{let d;try{d=await las_in(nyckel,a,t)}catch{return}if(d&&typeof d==='object')try{pa(d)}catch(e){console.warn('hoppade över ett trasigt meddelande')}})});
    k.on('connect',()=>{clearTimeout(t);o(k)});k.on('error',()=>{})})}

/* Titel: tål stavfel, men inte en annan film i listan */
const norm=s=>s.toLowerCase().replace(/&/g,'och').normalize('NFD').replace(/[^a-z0-9 ]/g,' ').replace(/\b(the|och|and)\b/g,' ').replace(/\s+/g,' ').trim();
const avst=(a,b)=>{let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let f=r[0];r[0]=i;for(let j=1;j<=b.length;j++){const x=r[j];r[j]=Math.min(r[j]+1,r[j-1]+1,f+(a[i-1]!==b[j-1]));f=x}}return r[b.length]};
const egna=new Set(F.map(f=>norm(f.t))),titlar=F.map(f=>[f.t,...(f.t.includes(':')&&!egna.has(norm(f.t.split(':')[0]))?[f.t.split(':')[0]]:[]),...f.alt].map(norm).filter(Boolean));
const regler=F.map(f=>f.d.replace(/ m\.fl\./,'').split(/ och |, /).map(norm));
function rattRegi(i,g){g=norm(String(g??''));if(g.length<3||(!regler[i].includes(g)&&regler.some(l=>l.includes(g))))return false;return regler[i].some(d=>{const e=d.split(' ').pop();return d===g||d.endsWith(' '+g)||(/^(park|wong|bong) /.test(d)&&(d.split(' ')[0]===g||d.endsWith(' '+g)))||(g.length>4&&(avst(d,g)<=Math.floor(d.length/6)||avst(e,g)<=Math.floor(e.length/5)))})}
const REGI=[...new Set([].concat(...F.map(f=>f.d.replace(/ m\.fl\./,'').split(/ och |, /))))];
/* Förslag medan man skriver: filmnamn i det ena fältet, regissörer i det andra */
const borjar=(t,q)=>(' '+t).includes(' '+q);
function forslag(f,q){q=norm(String(q??''));if(q.length<2)return[];const l=f==='rg'?REGI.filter(d=>borjar(norm(d),q)):F.map((_,i)=>i).filter(i=>titlar[i].some(t=>borjar(t,q))).sort((x,y)=>titlar[y].some(t=>t.startsWith(q))-titlar[x].some(t=>t.startsWith(q))).map(i=>F[i].t);
  return l.some(t=>norm(t)===q)?[]:l.slice(0,4)}
const siffror=s=>(s.match(/\d+/g)??[]).join();
function rattTitel(i,g){g=norm(String(g??''));if(!g)return false;if(titlar[i].includes(g))return true;
  if(titlar.some((t,j)=>j!==i&&t.includes(g)))return false;
  return titlar[i].some(t=>siffror(t)===siffror(g)&&t.length>3&&avst(t,g)<=Math.floor(t.length/5))}

/* --- Tv:n är spelledare --- */
const TV='premiaret-tv';
const hKlar=p=>p.svar?.klar,borta=p=>Date.now()-p.sen>20000;
function hDra(){if(!H.hog.length){H.hog=blanda(H.kast.filter(i=>!H.sp.some(p=>p.kort.includes(i))));H.kast=[]}return H.hog.pop()}
const tomt=()=>({g:null,t:'',rg:'',klar:false});
/* Filmen är poängen. Nivån säger vad som krävs för att ta en film */
const NIVA={latt:['Lätt','Lägg filmen rätt i tidslinjen'],medel:['Medel','Lägg rätt och skriv filmens namn eller regissören'],svar:['Svår','Lägg rätt och skriv både namn och regissör'],proffs:['Proffs','Skriv exakt årtal, namn och regissör. Bara den som är närmast tar filmen']},START={latt:1,medel:5,svar:7,proffs:0};
/* Alla samtidigt: så många filmer visas. En i taget: så många filmer ska man ha i sin tidslinje för att vinna */
const malen=l=>l==='tur'?[5,7,10]:[5,10,15],malet=()=>M?M.d.mal:H?H.mal:S.mal;
const tagit=(n,r)=>!!r&&r.ok&&(n==='latt'||(n==='medel'?r.ti||r.re:r.ti&&r.re));
const skrivit=(n,s)=>n==='latt'||!!(n==='medel'?s.t||s.rg:s.t&&s.rg);
/* I En i taget räknas hela tidslinjen, också startfilmen */
const filmer=n=>n===1?'1 film':n+' filmer',tal=p=>H&&H.lage==='tur'?p.kort.length:Array.isArray(p.tagna)?p.tagna.length:p.tagna||0;
/* Vad som blev rätt och fel, samma märken på tv:n och mobilen */
const arfel=n=>n===0?'exakt':n===1?'ett år fel':n+' år fel',arOk=a=>/^(18|19|20)\d\d$/.test(a);
const delar=(n,r,kort)=>[...(n==='proffs'?[[r.ar==null?'Årtal':kort?r.ar:r.ar+', '+arfel(r.fel),r.ok,'matt']]:[['Plats',r.ok]]),...(n==='latt'?[]:[['Namn',r.ti,n==='medel'&&r.re&&'matt'],['Regissör',r.re,n==='medel'&&r.ti&&'matt']])].map(([t,j,m])=>`<i class="del ${j?'ja':m||'nej'}">${t}</i>`).join('');
/* Vad som krävs, med samma märken som i facit */
const krav=n=>{const d=t=>`<i class="del">${t}</i>`;return d(n==='proffs'?'Årtal':'Plats')+(n==='latt'?'':n==='medel'?' och '+d('Namn')+' eller '+d('Regissör'):', '+d('Namn')+' och '+d('Regissör'))};
/* Reglerna i korta steg, samma på tv:n och mobilen */
const KLIPP_STEG=['Titta på tv:n','Där kommer ett klipp ur filmen, eller en ledtråd om vad den handlar om.'];
const LYSSNA_STEG=['Lyssna först','Titta i mobilen och lyssna. Den säger till när ni får titta på klippet.'];
const stegen=(n,l,en,bio=en?'':M?M.d.bio:bioLage())=>n==='proffs'?[bio==='alla'?LYSSNA_STEG:bio?KLIPP_STEG:['Läs ledtråden','Den står på tv:n och berättar vad filmen handlar om.'],['Vilket år?','Skriv året då filmen först hade premiär i världen.'],['Vad heter den?','Skriv både filmens namn och regissören.'+(bio?' Inga ledtrådar.':'')],['Närmast vinner','Den som är närmast tar filmen, men bara med rätt namn och regissör.']]:[!en&&bio==='alla'&&n==='svar'?LYSSNA_STEG:!en&&bio==='fria'?KLIPP_STEG:en===2?['Läs ledtråden','Den berättar vad filmen handlar om.']:en?['Läs ledtråden högt','Den som har mobilen svarar. De andra säger inget än.']:!bio?['Läs ledtråden','Den står på tv:n och berättar vad filmen handlar om.']:['Titta i mobilen först','Filmens namn syns på tv:n i början. När det plingar tittar ni upp.'],['När kom filmen?','Lägg den före eller efter filmerna du redan har.'],
  ...(n==='latt'?[]:[n==='medel'?['Vad heter den?','Skriv filmens namn eller regissören. En av dem räcker.']:['Vad heter den?','Skriv både filmens namn och regissören.'+(bio?' Inga ledtrådar.':'')]]),
  ['Då är filmen din',(n==='latt'?'Ligger den rätt i tiden får du behålla den.':n==='medel'?'Om platsen är rätt, och namnet eller regissören.':'Om platsen, namnet och regissören är rätt.')+(en===2?' Du har tre liv.':l==='tur'?' Först till '+filmer(malet())+' vinner.':' Flest filmer vinner.')],
  ...(l==='alla'&&!en&&(M?M.d.due:H.due)!==false?[['Har flera rätt?','Då blir det duell. Skriv exakt årtal, närmast tar filmen.']]:[]),
  ...(l==='tur'?[['Har någon fel?','Utmana och ta filmen. Har du själv fel lämnar du tillbaka en.']]:[])];
/* Tv:n minns vad ni valde sist */
const nivatid=n=>n==='latt'||n==='proffs'?60:90;
const VAL='premiaret-val2',valda=()=>{const v=las(VAL,null)||{},ur=(l,x,d)=>l.includes(x)?x:d,niva=ur(Object.keys(NIVA),v.niva,'latt'),lage=niva==='proffs'?'alla':ur(['alla','tur'],v.lage,'tur');return{lage,niva,pack:ur(Object.keys(PACK),v.pack,'kanda'),mal:ur(malen(lage),v.mal,10),tid:ur(TIDER,v.tid,nivatid(niva)),rost:v.rost===true,due:v.due!==false}};
const antal=()=>H.mal,filmtext=()=>H.lage==='tur'?'Först till '+filmer(H.mal):H.extra?'Utslagsfilm':'Film '+H.film+' av '+Math.max(antal(),H.film||0);
const akt=()=>H.sp.find(p=>p.id===H.akt);
/* Vems tur det är, vem som börjar och när någon bara behöver en film till */
const turtext=()=>{const a=akt();return!a?'':H.film===1&&H.borjar?a.n+' har den äldsta filmen och börjar':tal(a)===H.mal-1?'Matchboll för '+a.n:a.n+' har turen'};
const hSett=i=>{const sett=settLista().filter(x=>x!==i);sett.push(i);spara(K+'-sett',sett)};
function hRunda(){const i=hDra();if(i==null){hSlut();return}
  H.r++;H.nu=i;H.fas='gissa';H.paus=null;H.duell=null;H.press='';H.uppl=false;H.vanta=false;H.handelser=[];H.till=Date.now()+H.tid*1000;H.frys=null;H.forl=0;H.film=H.spelade+1;
  if(H.lage==='tur'){
    /* det lag som är kvar och har den äldsta startfilmen börjar, sedan går turen runt */
    if(H.film===1){const ar=H.sp.map(p=>p.kort.length?F[p.kort[0]].y:9999),kvar=ar.map((y,k)=>borta(H.sp[k])?9999:y);H.tur=lagst(Math.min(...kvar)<9999?kvar:ar);H.borjar=H.sp.length>1&&ar[H.tur]===Math.min(...ar)}
    else for(let v=0;v<H.sp.length;v++){H.tur=((H.tur??-1)+1)%H.sp.length;if(!borta(H.sp[H.tur]))break}
    H.akt=H.sp[H.tur].id}else H.akt='';
  taKlipp(i);H.laddar=H.ror=Date.now();H.reklam=false;H.rull=0;H.byten=0;H.tryck=0;if(H.klipp)H.fas='ladda';
  H.sp.forEach(p=>{p.svar=tomt();p.res=null});
  hSett(i);ton(H.klipp&&H.tit?[523,349]:[392,523])}
function hKor(){H.fas='gissa';H.till=Date.now()+H.tid*1000}
/* Facit i steg: först hur lagen svarade, sedan årtalet från vänster till höger, sist vem som tog filmen */
const FACIT_STEG=[2000,2650,3300,3800],FACIT_MS=FACIT_STEG[3],facitSteg=()=>FACIT_STEG.filter(ms=>Date.now()-H.facitNar>=ms).length;let facitVisat='';
function facitTick(){if(H.fas!=='facit')return;const n=facitSteg(),k=H.r+':'+n;if(k===facitVisat)return;facitVisat=k;tvRita();
  if(n)ton(n<4?[[330],[392],[494]][n-1]:H.sp.some(p=>p.res?.tog)?[523,659,784]:[330,247])}
const NASTA_MS=14000,SNART_MS=8000,PRESS_MS=25000,nastaMs=()=>H.vanta?null:Math.max(0,NASTA_MS-(Date.now()-H.facitNar));
/* Har flera lag rätt gör de upp om filmen: exakt årtal på 20 sekunder, närmast tar den */
const DUELL_MS=20000,iDuell=p=>(H.duell||[]).includes(p.id);
/* Oavgjort i toppen ger en film till, men högst tre */
function hAvgjort(){if(H.lage==='tur')return H.sp.some(p=>tal(p)>=H.mal);if(H.spelade<antal())return false;const[a,b]=H.sp.map(tal).sort((x,y)=>y-x);return b==null||(H.extra||0)>=3||a!==b}
function hNasta(){if(hAvgjort())return hSlut();if(H.lage!=='tur'&&H.spelade>=antal())H.extra=(H.extra||0)+1;hRunda()}
/* Filmer flera vill se, till nästa filmkväll */
function villLista(){const m={};H.sp.forEach(p=>(p.vill||[]).forEach(i=>m[i]=(m[i]||0)+1));return Object.keys(m).map(i=>[+i,m[i]]).sort((a,b)=>b[1]-a[1]).slice(0,8)}
/* Kvällens ställning: segrar per mobil, minns i tolv timmar även när sidan laddas om */
const KVALL='premiaret-kvall',kvall=()=>{const k=las(KVALL,null);return k&&typeof k==='object'&&k.v&&typeof k.v==='object'&&Date.now()-k.nar<432e5?k.v:{}},segrar=p=>{const n=kvall()[p.id];return Number.isInteger(n)?n:0};
function hSlut(){H.fas='slut';const m=Math.max(...H.sp.map(tal));if(H.sp.length>1){const v=kvall();H.sp.filter(p=>tal(p)===m).forEach(p=>v[p.id]=segrar(p)+1);spara(KVALL,{nar:Date.now(),v})}ton([523,659,784,1047])}
/* Turordning: när svaret är låst får de andra utmana innan facit */
function hLas(){const a=akt();if(H.fas==='gissa'&&a&&a.svar.g!=null&&H.sp.some(p=>p!==a&&!borta(p))){
    a.svar.klar=true;H.frys=H.frys??kvarMs();H.utan=!H.klipp;H.fas='utmana';H.till=Date.now()+20000;H.sp.forEach(p=>{if(p!==a)p.svar=tomt()});ton([587,440])}else hFacit()}
/* Hur matchen står när två lag spelar */
function hStallning(fore){if(H.sp.length!==2)return;const[a,b]=H.sp,x=tal(a),y=tal(b),m=fore[0]-fore[1],n=x-y,st=Math.max(x,y)+' mot '+Math.min(x,y);if(x===fore[0]&&y===fore[1])return;
  const l=n>0?a:b;H.handelser.push(n===0?(m===0?'Fortfarande lika, ':(m>0?b:a).n+' kvitterar, ')+st:m===0||m>0!==n>0?l.n+' tar ledningen, '+st:Math.abs(n)===Math.abs(m)?l.n+' leder fortfarande, '+st:Math.abs(n)>Math.abs(m)?l.n+' drar ifrån, '+st:(l===a?b:a).n+' knappar in, '+st)}
function hFacit(){const f=F[H.nu],a=akt();let tagen=false;H.sp.forEach(p=>p.fore={kort:p.kort.slice(),n:tal(p)});
  let med=H.lage==='tur'?(a?[a]:[]):H.sp;const fore=H.sp.map(tal);
  if(H.fas!=='duell'){for(const p of med){const s=p.svar??{},ok=s.g!=null&&ratt(p.kort,s.g,f.y),ti=rattTitel(H.nu,s.t),re=rattRegi(H.nu,s.rg),sagt=norm(String(s.t??''));
    const r=p.res={ok,ti,re,svar:s.g!=null,t:H.niva!=='latt'&&!ti&&sagt?String(s.t).trim():''};
    if(H.niva==='proffs'){r.ok=false;r.ar=s.ar??null;r.fel=r.ar==null?null:Math.abs(r.ar-f.y)}}
  /* Proffs: av dem som har namnet och regissören rätt tar den som är närmast i år filmen. Lika nära ger filmen till båda */
  if(H.niva==='proffs'){const l=med.map(p=>p.res).filter(r=>r.fel!=null&&r.ti&&r.re),minst=Math.min(...l.map(r=>r.fel));l.forEach(r=>r.ok=r.fel===minst);
    H.handelser.push(l.length?med.filter(p=>p.res.ok).map(p=>p.n).join(' och ')+(minst===0?' satte året exakt':' var närmast, '+arfel(minst)):'Ingen hade både namnet och regissören rätt')}
  med.forEach(p=>p.res.tog=tagit(H.niva,p.res));
  const l=H.lage==='alla'&&H.niva!=='proffs'&&H.due!==false?med.filter(p=>p.res.tog):[];
  /* den som har somnat är också med i duellen, men ingen väntar på den */
  if(l.filter(p=>!borta(p)).length>1){H.fas='duell';H.duell=l.map(p=>p.id);H.till=Date.now()+DUELL_MS;H.frys=null;H.press='';H.sp.forEach(p=>{p.svar=p.svar||tomt();p.svar.klar=!iDuell(p);p.svar.ar=null});ton([587,784,988]);return}}
  /* den som kom med under duellen har inget svar på den här filmen */
  med=med.filter(p=>p.res);
  if(H.fas==='duell'){const l=med.filter(iDuell),sv=l.filter(p=>p.svar.ar!=null),minst=Math.min(...sv.map(p=>Math.abs(p.svar.ar-f.y)));
    l.forEach(p=>{const r=p.res;r.duell=true;r.ar=p.svar.ar??null;r.fel=r.ar==null?null:Math.abs(r.ar-f.y);r.tog=!sv.length||r.fel===minst});
    const v=l.filter(p=>p.res.tog).map(p=>p.n);H.handelser.push(!sv.length?'Ingen hann skriva ett år, så '+v.join(' och ')+' får filmen':v.length>1?v.join(' och ')+' var lika nära, '+arfel(minst)+', och får filmen':v[0]+(minst===0?' satte året exakt och vinner duellen':' vinner duellen, '+arfel(minst)))}
  for(const p of med){const r=p.res,ti=r.ti,re=r.re;
    const q=p.st??(p.st={r:0,ti:0,rad:0,max:0});if(r.tog){q.r++;q.max=Math.max(q.max,++q.rad)}else q.rad=0;if(ti)q.ti++;if(re)q.re=(q.re||0)+1;if(r.fel!=null){q.f=(q.f||0)+r.fel;q.a=(q.a||0)+1}
    if(r.tog){stoppaIn(p.kort,H.nu);tagen=true}}
  /* En i taget: den första som utmanar rätt tar filmen, den som utmanar fel lämnar tillbaka sin senaste, men aldrig startfilmen */
  if(H.lage==='tur'&&a){const u=H.sp.filter(p=>p!==a&&p.svar?.g!=null&&p.svar.klar).sort((x,y)=>(x.svar.nar||0)-(y.svar.nar||0)),kort=a.kort.filter(i=>i!==H.nu);
    for(const p of u){const r=ratt(kort,p.svar.g,f.y),ok=!tagen&&!a.res.ok&&r;p.res={ok:r,ti:false,re:false,svar:true,utm:true,tog:ok,miste:false,bada:r&&a.res.ok,t:''};
      if(ok){stoppaIn(p.kort,H.nu);tagen=true;H.handelser.push(p.n+' utmanade rätt och tar filmen')}
      else if(!r&&p.tagna?.length){const i=p.tagna.pop();p.kort=p.kort.filter(x=>x!==i);if(!H.kast.includes(i))H.kast.push(i);p.res.miste=true}}
    if(!tagen)H.handelser.push('Ingen tog filmen')}
  H.sp.forEach(p=>{if(p.res?.tog)(p.tagna=p.tagna||[]).push(H.nu)});hStallning(fore);
  H.kast.push(H.nu);H.spelade=H.film;H.fas='facit';H.facitNar=Date.now();if(H.lage!=='tur'&&!hAvgjort()&&H.spelade>=antal())H.handelser.push('Oavgjort i toppen, en film till');FACIT_STEG.forEach(ms=>setTimeout(facitTick,ms+5))}
/* Alla årtionden ska komma med, men sex av tio filmer är från 2000 eller senare. Osedda filmer först i varje grupp */
/* Den andra siffran gäller när bara klipp utan titel används. De finns mest till filmer från före 1980 och efter 2010, så de årtiondena får lite större plats */
const EROR=[[1960,.05,.1],[1980,.09,.14],[1990,.08,.07],[2000,.13,.09],[2010,.22,.12],[2020,.24,.28],[9999,.19,.2]],era=i=>EROR.findIndex(([y])=>F[i].y<y);
function varva(l,sett,klipp){const g=EROR.map(()=>[]),vikt=klipp?2:1,
  /* nya filmer först, och bland dem de som har klipp. Ett klipp får komma tillbaka när det har gått fyrtio filmer, alltså tidigast i det fjärde partiet */
  tur=i=>{const n=sett.indexOf(i);return!klipp?n:klipp(i)?(n<0?-3:sett.length-n>40?-2:n):n<0?-1:n};blanda(l).sort((a,b)=>tur(a)-tur(b)).forEach(i=>g[era(i)].push(i));
  const ut=[],s=EROR.map(()=>Math.random()-1);while(ut.length<l.length){let v=-1;EROR.forEach((e,k)=>{if(g[k].length&&(v<0||(s[k]+1)/e[vikt]<(s[v]+1)/EROR[v][vikt]))v=k});ut.push(g[v].shift());s[v]++}
  /* blanda i små grupper så att ordningen mellan årtiondena inte går att räkna ut */
  const r=[];while(ut.length)r.push(...blanda(ut.splice(0,10)));return r}
/* Alla samtidigt: alla får samma startfilmer, utspridda över urvalets år men olika från gång till gång. Fler startfilmer ger kortare tid mellan luckorna */
function startfilmer(alla,fri,antalS){const ar=alla.map(i=>F[i].y).sort((a,b)=>a-b),l=[];
  for(let n=1;n<=antalS;n++){const mal=ar[Math.min(ar.length-1,Math.floor(ar.length*(antalS===1?.25+Math.random()*.5:(n-.4+Math.random()*.8)/(antalS+1))))],kvar=fri.filter(i=>!l.includes(i)&&!l.some(j=>F[j].y===F[i].y));if(!kvar.length)break;
    const avst=i=>Math.abs(F[i].y-mal),minst=Math.min(...kvar.map(avst));l.push(slump(kvar.filter(i=>avst(i)<=minst+1)))}
  return l.sort((a,b)=>F[a].y-F[b].y)}
/* En i taget: varje lag får en egen startfilm, och det lag som har den äldsta börjar */
function egnaStart(alla,fri,n){const l=[],utom=x=>x.filter(i=>!l.includes(i));while(l.length<n){const kvar=utom(fri),i=startfilmer(alla,kvar.length?kvar:utom(alla),1)[0];if(i==null)break;l.push(i)}return l}
const lagst=l=>l.indexOf(Math.min(...l));
function hStart(){const sett=settLista(),klipp=i=>F[i].k.some(gar),pack=F.map((f,i)=>i).filter(i=>PACK[H.pack][1](F[i])),bio=pack.filter(klipp),utan=blanda(pack.filter(i=>!klipp(i)));
  /* räcker filmerna med klipp till flera partier används bara de, annars kommer de först */
  /* klippen utan titel är färre och ojämnt fördelade över tiden, så då blandas de med filmer som har ledtråd */
  const mix=bioLage()==='fria'&&bio.length>0,alla=mix?varva(pack,sett,klipp):bio.length>=60?varva(bio,sett):[...varva(bio,sett),...varva(utan,sett)];
  /* startkorten tas bland filmerna utan klipp, så att inga klipp går åt */
  const tur=H.lage==='tur',fri=(mix||bio.length>=60)&&utan.length?utan:alla,egna=tur?egnaStart(alla,fri,H.sp.length):[],forsta=H.start=tur?[]:startfilmer(alla,fri,START[H.niva]);
  H.sp.forEach((p,k)=>{p.kort=tur?egna.slice(k,k+1):forsta.slice();p.vill=[];p.tagna=[];p.res=null;p.svar=tomt();p.st={r:0,ti:0,rad:0,max:0}});
  spara(VAL,{lage:H.lage,niva:H.niva,pack:H.pack,mal:H.mal,tid:H.tid,rost:!!H.rost,due:H.due!==false});
  H.gick={};H.hog=alla.filter(i=>!H.sp.some(p=>p.kort.includes(i))).reverse();H.kast=[];H.tur=-1;H.borjar=false;H.extra=0;H.spelade=0;H.film=0;H.handelser=[];
  /* genomgång av reglerna före första partiet och när ni bytt spelsätt eller nivå */
  if(H.visat!==H.lage+H.niva){H.fas='regler';H.till=Date.now()+45000;H.paus=null;H.r++;H.klipp='';ton([523])}else hRunda()}
const FARG=['#ffd166','#7fe0d2','#ff9e80','#a7c7ff','#d3f07a','#f6a6d7','#c9b6ff','#ffffff','#ffb400','#6fd3ff'];
const ledigFarg=()=>FARG.findIndex((_,i)=>!H.sp.some(p=>p.f===i));
const bricka=p=>`<i class="bricka" style="background:${FARG[p.f]??FARG[0]}"></i>`;
/* Ett lag kan ha flera mobiler som delar på svaret: id är den första mobilen, m de andra */
const lagAv=id=>H.sp.find(x=>x.id===id||(x.m||[]).includes(id));
/* Den första mobilen går men laget är kvar: nästa mobil tar över */
function taOver(p){const g=p.id,ny=p.id=p.m.shift();if(H.akt===g)H.akt=ny;if(H.duell)H.duell=H.duell.map(x=>x===g?ny:x);const v=kvall();if(v[g]){v[ny]=v[g];delete v[g];spara(KVALL,{nar:Date.now(),v})}}
/* Tv:n minns numret på det senaste svaret från varje mobil och skickar tillbaka det. Ett svar som kommer en gång till räknas inte */
const gammalt=(p,id,v)=>v.n<=(p.kv||{})[id],kvitto=(p,id,v)=>{if(Number.isFinite(v.n))(p.kv=p.kv||{})[id]=v.n};
function hTa(d){
  const id=String(d.id??'').slice(0,20);if(!/^[a-z0-9]{6,20}$/.test(id))return;let p=lagAv(id);
  if(d.a==='med'){const lag=!p&&d.lag&&H.sp.find(x=>x.id===d.lag);if(lag){lag.m=lag.m||[];/* fullt lag: inget svar, annars frågar mobilen igen utan slut */if(lag.m.length>=7)return;lag.m.push(id);lag.sen=Date.now();ton([659]);return hUt()}
    const n=String(d.v??'').trim().slice(0,14)||'Spelare';
    if(p){if(p.id===id&&!H.sp.some(q=>q!==p&&q.n===n))p.n=n;p.sen=Date.now()}
    else{if(H.sp.length>=10)return;const forr=H.gick&&Object.prototype.hasOwnProperty.call(H.gick,id)?H.gick[id]:null;p={id,n:H.sp.some(q=>q.n===n)?(n.slice(0,11)+' '+(H.sp.length+1)):n,m:[],kort:[],sen:Date.now(),svar:tomt(),res:null,f:ledigFarg()};
      if(forr&&H.fas!=='lobby'&&H.fas!=='slut'){p.kort=forr.kort;p.tagna=forr.tagna;p.vill=forr.vill;p.st=forr.st;delete H.gick[id]}
      else if(H.fas!=='lobby'&&H.fas!=='slut'){/* den som kommer sent börjar där den sista ligger */p.kort=(H.start||[]).slice();p.tagna=[];const tur=H.lage==='tur',egen=tur?hDra():null;if(egen!=null)p.kort=[egen];const fler=tur?Math.min(...H.sp.map(tal))-1:Math.max(p.kort.length||H.niva==='proffs'?0:1,Math.min(...H.sp.map(tal)));for(let i=0;i<fler;i++){const k=hDra();if(k!=null){stoppaIn(p.kort,k);p.tagna.push(k)}}}
      H.sp.push(p);ton([659])}return hUt()}
  if(!p)return;p.sen=Date.now();
  if(d.a==='ping')return;
  if(d.a==='ga'&&p.id!==id)p.m=p.m.filter(x=>x!==id);
  else if(d.a==='ga'&&p.m?.length)taOver(p);
  else if(d.a==='ga'){(H.gick=H.gick||{})[p.id]=p;if(H.sp.indexOf(p)<=H.tur)H.tur--;H.sp=H.sp.filter(x=>x!==p);if(!H.sp.length)H.fas='lobby'}
  else if(H.fas==='lobby'){
    if(d.a==='lage'&&['alla','tur'].includes(d.v)){H.lage=d.v;if(d.v==='tur'&&H.niva==='proffs')H.niva='svar',H.tid=nivatid('svar')}if(d.a==='mal'&&malen(H.lage).includes(d.v))H.mal=d.v;if(d.a==='pack'&&Object.prototype.hasOwnProperty.call(PACK,d.v))H.pack=d.v;if(d.a==='tid'&&TIDER.includes(d.v))H.tid=d.v;
    if(d.a==='niva'&&Object.prototype.hasOwnProperty.call(NIVA,d.v)){H.niva=d.v;H.tid=nivatid(d.v);if(d.v==='proffs')H.lage='alla'}
    if(!malen(H.lage).includes(H.mal))H.mal=10;
    if(d.a==='rost'&&typeof d.v==='boolean')H.rost=d.v;if(d.a==='due'&&typeof d.v==='boolean')H.due=d.v;if(d.a==='start')hStart()}
  else if(d.r!==H.r)return;
  else if(H.fas==='regler'){if(d.a==='klar')p.svar.klar=true}
  else if(H.fas==='ladda'){
    /* bara när spelaren står stilla, aldrig för att slippa reklam */if(d.a==='utan'&&fast())utanKlipp()}
  else if(['gissa','utmana','duell'].includes(H.fas)&&d.a==='paus'){if(typeof d.v!=='boolean'||d.v===(H.paus!=null))return;if(d.v)H.paus=Math.max(0,H.till-Date.now());else{H.till=Date.now()+H.paus;H.paus=null}}
  else if(H.paus!=null)return;
  else if(H.fas==='gissa'){const s=p.svar;if(s.klar||(H.akt&&H.akt!==p.id))return;const v=d.v&&typeof d.v==='object'?d.v:{},har=k=>!v.d||Object.prototype.hasOwnProperty.call(v,k);if(gammalt(p,id,v))return;
    const innan=JSON.stringify([s.g,s.t,s.rg,s.ar]);if(d.a==='val'||d.a==='klar'){const g=v.g;
      /* v.d betyder att bara det som ändrats är med, så att två mobiler i laget inte skriver över varandra */
      if(H.niva==='proffs'){if(har('ar')){s.ar=arOk(v.ar)?+v.ar:null;s.g=s.ar==null?null:0}}else if(har('g'))s.g=Number.isInteger(g)&&g>=0&&g<=p.kort.length?g:null;
      if(H.niva!=='latt'){if(har('t'))s.t=String(v.t??'').trim().slice(0,60);if(har('rg'))s.rg=String(v.rg??'').trim().slice(0,60)}
      kvitto(p,id,v);
      /* den som fortfarande skriver när alla har svarat får sex sekunder till, högst fem gånger */
      if(d.a==='val'&&innan!==JSON.stringify([s.g,s.t,s.rg,s.ar])&&H.frys!=null&&H.forl<5&&H.till-Date.now()<6000){H.till=Date.now()+6000;H.forl++}}
    if(d.a==='klar'&&s.g!=null){s.klar=true;ton([880])}}
  else if(H.fas==='duell'){const s=p.svar;if(s.klar||!iDuell(p))return;if(d.a==='val'||d.a==='klar'){const v=d.v&&typeof d.v==='object'?d.v:{};if(gammalt(p,id,v))return;if(!v.d||'ar' in v)s.ar=arOk(v.ar)?+v.ar:null;kvitto(p,id,v)}if(d.a==='klar'&&s.ar!=null){s.klar=true;ton([880])}}
  else if(H.fas==='utmana'){const s=p.svar,a=akt();if(!a||p===a||s.klar)return;
    if(d.a==='avsta'){s.g=null;s.klar=true}
    if(d.a==='klar'){const g=d.v?.g;if(Number.isInteger(g)&&g>=0&&g<=a.kort.length&&g!==a.svar.g){s.g=g;s.klar=true;s.nar=Date.now();ton([740])}}}
  else if(H.fas==='facit'&&d.a==='nasta'){if(Date.now()-(H.facitNar||0)<FACIT_MS-100)return;hNasta()}
  else if(H.fas==='facit'&&d.a==='vanta')H.vanta=true;
  else if(H.fas==='facit'&&d.a==='vill'&&typeof d.v==='boolean'){p.vill=(p.vill||[]).filter(i=>i!==H.nu);if(d.v)p.vill.push(H.nu)}
  else if(H.fas==='slut'&&(d.a==='igen'||d.a==='revansch')){H.fas='lobby';H.sp.forEach(q=>{q.kort=[];q.res=null});if(d.a==='revansch')hStart()}
  hKolla();hUt()}
function hKolla(){if(H.fas==='facit'&&nastaMs()===0&&H.sp.some(p=>!borta(p))){hNasta();return true}if(H.fas==='regler'){const v=H.sp.filter(p=>!borta(p));if(Date.now()<H.till&&!(v.length&&v.every(hKlar)))return false;H.visat=H.lage+H.niva;hRunda();return true}
  if(H.akt&&!akt()&&['ladda','gissa','utmana'].includes(H.fas)){hRunda();return true}
  if(H.fas==='ladda'&&!H.rull&&stilla()>(H.tryck===2||ytTryckt>0?45000:H.tit?20000:12000)){utanKlipp();return true}if(!['gissa','utmana','duell'].includes(H.fas)||H.paus!=null)return false;
  const slut=Date.now()>=H.till;
  if(H.fas==='gissa'&&H.akt){if(slut||hKlar(akt())||borta(akt())){hLas();return true}return false}
  const kvar=H.sp.filter(p=>!borta(p)&&p.id!==H.akt&&(H.fas!=='duell'||iDuell(p)));
  if(slut||(kvar.length&&kvar.every(hKlar))||(H.fas==='duell'&&!kvar.length)){hFacit();return true}
  /* alla har svarat men inte tryckt på Klar: åtta sekunder till, sedan facit. Ledtrådarna stannar där de är */
  if(H.fas==='gissa'&&(H.frys==null||H.press)&&kvar.length&&kvar.every(p=>hKlar(p)||(p.svar.g!=null&&skrivit(H.niva,p.svar)))&&kvarMs()>SNART_MS){H.frys=H.frys??kvarMs();H.press='';H.till=Date.now()+SNART_MS;return true}
  /* minst hälften är klara: de andra får 25 sekunder till. Ledtrådarna stannar här också */
  const kl=kvar.filter(hKlar);if(H.fas==='gissa'&&H.frys==null&&kl.length&&kl.length*2>=kvar.length&&kvarMs()>PRESS_MS){H.frys=kvarMs();H.press=kl.length>3?kl.length+' lag är klara':duellnamn(kl)+(kl.length>1?' är klara':' är klar');H.till=Date.now()+PRESS_MS;ton([660,660]);return true}
  return false}
const kvarMs=()=>H.paus??Math.max(0,H.till-Date.now());
function las_upp(t){if(!H.rost||!self.speechSynthesis)return;try{const u=new SpeechSynthesisUtterance(t),r=speechSynthesis.getVoices().find(v=>/^sv/i.test(v.lang));if(!r)return;u.lang='sv-SE';u.voice=r;u.rate=.95;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}
function hUt(){
  if(H.sp.length||!las(TV,null)?.sp?.length)spara(TV,Object.assign({},H,{nar:Date.now()}));
  kopp?.skicka('tv',{ver:VER,delat:1,ts:H.ts=Math.max(Date.now(),(H.ts||0)+1),fas:H.fas,lage:H.lage,akt:H.akt||'',klipp:!!H.klipp,utan:!!H.utan,tryck:!!H.tryck,tit:!!H.tit,bio:bioLage(),reklam:!!H.reklam,fast:fast(),upp:H.fas==='ladda'&&H.rull?Math.max(0,TITEL_MS-(Date.now()-H.rull)):null,hand:(H.handelser||[]).slice(0,4),nasta:H.fas==='facit'?nastaMs():null,lista:H.fas==='slut'?villLista():[],r:H.r,nu:H.nu,mal:H.mal,niva:H.niva,antal:Math.max(antal(),H.film||0),film:H.film||0,extra:H.extra||0,frys:H.fas==='gissa'||H.fas==='utmana'?H.frys??null:null,press:H.fas==='gissa'?H.press||'':'',duell:H.fas==='duell'?H.duell:[],due:H.due!==false,slutar:H.fas==='facit'&&hAvgjort(),pack:H.pack,tid:H.tid,kvar:kvarMs(),paus:H.paus!=null,rost:!!H.rost,
    sp:H.sp.map(p=>({id:p.id,m:p.m||[],sv:H.fas==='gissa'||H.fas==='duell'?{t:p.svar?.t||'',rg:p.svar?.rg||'',ar:p.svar?.ar??'',n:p.kv||{}}:null,n:p.n,f:p.f,kort:p.kort,tagna:tal(p),klar:!!hKlar(p),borta:borta(p),vill:(p.vill||[]).includes(H.nu),vann:H.fas==='slut'?segrar(p):0,g:p.svar?.g??null,res:p.res}))},{retain:true,qos:1});
  tvRita()}
let ljud;
function ton(l){if(!ljud)return;l.forEach((f,i)=>{const o=ljud.createOscillator(),g=ljud.createGain(),t=ljud.currentTime+i*.13;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ljud.destination);o.start(t);o.stop(t+.32)})}
const vaken=()=>navigator.wakeLock?.request('screen').catch(()=>{});
async function tvStart(gammal){
  try{ljud=new AudioContext()}catch{}
  /* Helskärm förbrukar trycket. Finns YouTubes eller Vimeos spelare inte då får den aldrig spela med ljud, så den ska vara på plats först */
  bioStart();(async()=>{for(let i=0;i<40&&!bioRedo();i++)await new Promise(r=>setTimeout(r,100));document.documentElement.requestFullscreen?.().catch(()=>{})})();vaken();
  app.className='tv';app.innerHTML='<div class="tvmitt"><h1>Kopplar upp spelet</h1></div>';
  const ordning=gammal?[servern(gammal.kod)]:[0,1,2];
  try{await HAMTA('qrcode.js')}catch{}
  for(const nr of ordning){try{
    H=gammal??{kod:nyKod(nr),fas:'lobby',r:0,...valda(),spelade:0,till:0,sp:[],hog:[],kast:[],nu:null};
    kopp=await anslut(nr,H.kod,d=>hTa(d));break}catch{kopp=null}}
  if(!kopp){H=null;app.className='';natfel='Det gick inte att koppla upp. Kontrollera nätet och försök igen.';rita();return}
  /* ett sparat En i taget från tiden då alla hade samma startfilmer går inte att räkna om. Lagen är kvar och startar ett nytt parti */
  if(gammal&&H.lage==='tur'&&H.start?.length){H.fas='lobby';H.visat='';H.start=[];H.akt='';H.paus=null;H.klipp='';H.sp.forEach(p=>{p.kort=[];p.tagna=[];p.res=null;p.svar=tomt()})}
  if(gammal&&['gissa','utmana','duell'].includes(H.fas)&&H.paus==null)H.till=Date.now()+Math.max(5000,H.till-(gammal.nar||0));
  if(gammal&&H.fas==='facit')H.facitNar=Date.now()-FACIT_MS;if(!PACK[H.pack])H.pack='alla';
  H.sp.forEach(p=>{p.sen=Date.now();p.m=p.m||[]});if(!NIVA[H.niva])H.niva='latt';H.sp.forEach(p=>{if(!Array.isArray(p.tagna))p.tagna=p.kort.slice(1)});if(!malen(H.lage).includes(H.mal))H.mal=10;H.spelade=H.spelade||0;H.film=H.film||1;ytVila=ytMiss=0;bioStart();
  if(H.lage!=='tur')H.lage='alla';H.laddar=H.ror=Date.now();H.reklam=false;H.rull=0;H.tryck=0;H.byten=H.byten||0;H.tit=slag(H.klipp)==='yt';if(!klippPa()||(H.tit&&!ytPa())||['gissa','utmana','duell'].includes(H.fas))H.klipp='';if(H.fas==='ladda'&&!H.klipp)hKor();
  /* når tv:n inte klippen efter en omladdning går spelet vidare med ledtrådar */
  if(H.klipp)setTimeout(()=>{if(!H.klipp||klar(H.klipp))return;H.klipp='';if(H.fas==='ladda')hKor();hUt()},10000);
  let n=0,sist=-1;setInterval(()=>{const k=Math.ceil((H.till-Date.now())/1000);
    if(H.fas==='gissa'&&H.paus==null&&!H.uppl){H.uppl=true;if(!H.klipp)las_upp(F[H.nu].c)}
    if(['gissa','utmana','duell'].includes(H.fas)&&H.paus==null&&k<=5&&k>0&&k!==sist){sist=k;ton([440])}
    bioSynk();if(hKolla()||++n%16===0)hUt();facitTick();tvTid()},250);
  /* klockan ovan går redan, så ett fel i en ritning kan aldrig stoppa spelet */
  const pa=()=>{kopp.subscribe(amne(H.kod,'m'),{qos:1});hUt()};kopp.on('connect',pa);pa();}
/* Klippet först. Handlingen, skådespelaren och sist regissören kommer som hjälp, utan klipp finns handlingen från början */
const LYSSNA_MS=15000,lyssnarNiva=n=>n==='svar'||n==='proffs';let uppNar=-1;
function trappa(d,kvar){const svar=lyssnarNiva(d.niva);if(d.fas==='duell')return{c:d.klipp?'':F[d.nu].c,om:'',m:[]};
  /* de första sekunderna av ett klipp från YouTube: när får man titta upp? På Svår och Proffs lyssnar man en stund till */
  if(d.fas==='gissa'&&d.klipp&&d.tit&&d.frys==null&&!d.paus&&d.paus!==0){const g=d.tid*1000-kvar,s=svar?LYSSNA_MS:0;if(g<s)return{c:'',ly:1,om:'Bara lyssna. Titta upp om '+Math.ceil((s-g)/1000)+' s',m:[]};if(g<s+3000)return{c:'',ly:2,om:'Titta på tv:n nu!',m:[]}}
  /* den som utmanar får samma ledtrådar som laget som svarade hann få, också om klippet tar slut under tiden */
  const klipp=d.fas==='utmana'?!d.utan:d.klipp;if(svar&&klipp)return{c:'',om:'',m:[]};
  if(d.frys!=null)kvar=d.frys;const f=F[d.nu],del=kvar/(d.tid*1000),c=!klipp||del<.7;
  return{c:c?f.c:'',om:c||d.frys!=null?'':'Ledtråd om '+Math.max(1,Math.ceil((kvar-d.tid*700)/1000))+' s',m:[del<.5&&f.a?'Med '+f.a:'',d.niva==='latt'&&del<.25?'Regi: '+f.d:'']}}
/* Klippen är av tre slag. fri: är gamla trailrar utan upphovsrätt på Wikimedia Commons. vimeo: är trailrar på Vimeo som den som har lagt ut dem låter andra visa, och där går titeln att stänga av. Båda startar direkt, utan titel och utan reklam. Resten är YouTubes id, och de spelas bara om någon har valt det */
const slag=k=>!k?'':k.startsWith('fri:')?'fri':k.startsWith('vimeo:')?'vimeo':'yt';
/* YouTubes klipp spelas i YouTubes egen spelare, i vanlig storlek och alltid synlig. Vi rör den aldrig: inget ligger ovanpå, reklamen får gå klart och går att klicka på, och ljudet är detsamma för reklamen som för filmen.
   YouTube skriver videons titel överst när ett klipp börjar. Därför tittar alla i mobilen tills titeln är borta. Då plingar tv:n och klockan startar */
const NER_MS=3000,TITEL_MS=4500,SPARRAT='premiaret-sparrat';let yt,ytKlar=false,ytNu='',ytTid=0,ytSist=0,ytGar=0,ytNar=0,ytBytt=false,ytMiss=0,ytStilla=0,ytVila=0,ytFri=-1,ytTryckt=0,bioPa=false,ytForbi=false;
/* Valet för den här skärmen: fria (bara klipp utan titel), alla (också YouTube) eller nej. Inget hämtas före svaret. Svaren från före 31 december 2026 gällde bara YouTube, så då frågar tv:n igen */
const KLIPPVAL='premiaret-klipp2',klippVal=()=>{const v=las(KLIPPVAL,null);return['fria','alla','nej'].includes(v)?v:null},klippPa=()=>['fria','alla'].includes(klippVal()),ytPa=()=>klippVal()==='alla';
let fri=null,friKlar=false,vm=null,vmPa=false,vmKlar=false,vmTid=0,vmSpelar=false,vmSlut=false;
/* Vilka spelare som är framme, och om något klipp alls går att visa */
const klar=k=>!!{yt:ytKlar,vimeo:vmKlar,fri:friKlar}[slag(k)],bioRedo=()=>!klippPa()||((!ytPa()||ytKlar)&&(!vmPa||vmKlar)),bioLage=()=>!klippPa()?'':ytPa()&&ytKlar?'alla':friKlar||vmKlar?'fria':'';
/* Klipp som inte går att spela här hoppas över i tolv timmar. Reklam är aldrig ett skäl att byta */
const ytFel=Object.assign({},las(SPARRAT,{}));Object.keys(ytFel).forEach(k=>{if(!(Date.now()-ytFel[k]<432e5))delete ytFel[k]});
/* Ett klipp kan ha start och slut i sekunder: id@26-62. Slutet ligger före filmens titel i trailern. Klippen utan titel har det alltid */
const klTid=k=>{const m=/@(\d+)-(\d+)$/.exec(k);return m?[+m[1],+m[2]]:[8,0]};
const gar=v=>klippPa()&&(slag(v)!=='yt'||ytPa())&&klar(v)&&!ytFel[v];
const klippTill=i=>{if(!(H.r>ytVila))return'';const l=F[i].k.filter(gar),utan=l.filter(v=>slag(v)!=='yt');return slump(utan.length?utan:l)||''};
/* Hela scener börjar på olika ställen, mitt i, så att det blir klurigare och inte likadant nästa gång. Trailrar och korta klipp har sin egen start i listan */
/* H.tit: klippet visar filmens namn i början, som bara YouTubes gör */
function taKlipp(i){H.klipp=klippTill(i);H.tit=slag(H.klipp)==='yt';H.fran=H.klipp&&!H.klipp.includes('@')?8+Math.floor(Math.random()*19):0}
/* Klipprutan har en plats för varje spelare. Den som inte används är osynlig */
const finns=t=>{for(const f of F)for(const k of f.k)if(slag(k)===t)return k;return''};
function bioStart(){if(!klippPa())return;let e=document.getElementById('bio');if(!e){e=document.createElement('div');e.id='bio';document.body.append(e)}ytStart(e);friStart(e);vmStart(e)}
function ytStart(ruta){if(yt||bioPa||!ytPa())return;bioPa=true;setTimeout(()=>{if(!yt)bioPa=false},10000);self.onYouTubeIframeAPIReady=()=>{if(yt||!ytPa())return;const e=document.createElement('div');e.className='yt';e.innerHTML='<div id="yt"></div>';ruta.prepend(e);
    yt=new YT.Player('yt',{width:'100%',height:'100%',playerVars:{controls:0,rel:0,playsinline:1,disablekb:1,fs:0,iv_load_policy:3,origin:location.origin},events:{onReady:()=>{ytKlar=true;if(H&&kopp)tvRita()},
      onError:()=>{if(!H||!H.klipp||!ytNu)return;if(H.fas==='ladda')bytKlipp();else H.klipp='';hUt()}}})};
  HAMTA('https://www.youtube.com/iframe_api').catch(()=>{bioPa=false})}
/* De fria trailrarna spelas i webbläsarens egen spelare, direkt från Wikimedia Commons. En webbläsare som inte kan formatet hoppar över dem */
const COMMONS='https://upload.wikimedia.org/wikipedia/commons/',friUrl=k=>{const m=/^fri:(?:(\d+):)?(.+)@/.exec(k),l=m[2].split('/').map(encodeURIComponent),p=l.join('/');return m[1]?COMMONS+'transcoded/'+p+'/'+l[l.length-1]+'.'+m[1]+'p.vp9.webm':COMMONS+p};
function friStart(ruta){if(fri||!finns('fri'))return;const v=document.createElement('video');if(!v.canPlayType||!v.canPlayType('video/webm; codecs="vp9, opus"'))return;v.id='fri';v.playsInline=true;v.preload='auto';['playing','timeupdate'].forEach(h=>v.addEventListener(h,()=>{if(H&&H.fas==='ladda')bioSynk()}));v.addEventListener('error',()=>{if(v.getAttribute('src'))spStrul(spNr)});ruta.append(v);fri=v;friKlar=true}
/* Vimeo spelas i Vimeos egen spelare med titeln avstängd, som Vimeo tillåter (title=0). Samma ruta byter film, för en ny ruta efter helskärm får inte spela med ljud */
function vmStart(ruta){const k=finns('vimeo');if(vmPa||!k)return;vmPa=true;
  HAMTA('vimeo.min.js').then(()=>{const d=document.createElement('div'),r=document.createElement('iframe');d.className='vm';r.allow='autoplay; encrypted-media';r.title='Filmklipp';r.src='https://player.vimeo.com/video/'+vmId(k)+'?title=0&byline=0&portrait=0&badge=0&dnt=1&chromecast=0&pip=0&keyboard=0&playsinline=1';d.append(r);ruta.append(d);const s=new Vimeo.Player(r);
    s.on('timeupdate',x=>{if(vmHopp&&Math.abs(x.seconds-vmHopp.t)<.7)vmFramme(vmHopp);if(vmNr!==spNr)return;const d=x.seconds-vmTid;vmTid=x.seconds;if(d>0&&d<2){vmSpelar=true;vmSlut=false}if(H&&H.fas==='ladda')bioSynk()});s.on('loaded',x=>vmBorja(x.id));s.on('pause',()=>{vmSpelar=false});s.on('ended',()=>{vmSlut=true});
    return s.ready().then(()=>{vm=s;vmKlar=true;if(H&&kopp)hUt()})}).catch(()=>{vmPa=false})}
const vmId=k=>+/^vimeo:(\d+)/.exec(k)[1];
/* Vimeos bibliotek delar ut svaren i kö. Fastnar en film får nästa dess svar, så filmen startas av den som först säger att just den är laddad */
/* Sena tider från förra filmen räknas inte: vmNr är den film som står på rätt ställe. Svaret på hoppet kan också hamna fel i kön, så det räcker att tiden visar att filmen är framme */
let vmVill=null,vmHopp=null,vmNr=-1;const vmFramme=v=>{if(vmHopp!==v)return;vmHopp=null;if(v.nr===spNr){vmNr=v.nr;SP.vimeo.spela()}};const vmBorja=id=>{const v=vmVill;if(!v||v.id!==+id||v.nr!==spNr)return;vmVill=null;vmHopp=v;vm.setCurrentTime(v.t).then(()=>vmFramme(v)).catch(x=>spStrul(v.nr,x))};
/* Samma handtag för båda. Går klippet inte att spela säger spFel vad som hände: tryck om webbläsaren vill ha ett tryck först, annars fel */
let spNu='',spNr=0,spSlag='',spTid=-1,spRor=0,spFel='',spSyns=false,spPaus=false,spVol=100,spHopp=0;
const spStrul=(nr,x)=>{if(nr===spNr&&!(x&&x.name==='AbortError'))spFel=x&&x.name==='NotAllowedError'?'tryck':'fel'};
const SP={
  fri:{ladda:(k,t)=>{fri.src=friUrl(k)+'#t='+t;SP.fri.spela()},spela:()=>{const nr=spNr,p=fri.play();if(p)p.catch(x=>spStrul(nr,x))},paus:()=>fri.pause(),hoppa:t=>{fri.currentTime=t;SP.fri.spela()},volym:v=>{fri.volume=v/100},tid:()=>fri.currentTime,rullar:()=>!fri.paused&&fri.readyState>2,slut:()=>fri.ended,stopp:()=>{fri.pause();fri.removeAttribute('src');fri.load()}},
  vimeo:{ladda:(k,t)=>{const nr=spNr,id=vmId(k);vmTid=0;vmSpelar=vmSlut=false;vmHopp=null;vmVill={id,t,nr};vm.loadVideo(id).then(()=>vmBorja(id)).catch(x=>spStrul(nr,x))},spela:()=>{const nr=spNr;vm.play().catch(x=>spStrul(nr,x))},paus:()=>{vm.pause().catch(()=>{})},hoppa:t=>{const nr=spNr;vmSlut=false;vm.setCurrentTime(t).then(()=>{if(nr===spNr&&!spPaus)SP.vimeo.spela()}).catch(()=>{})},volym:v=>{vm.setVolume(v/100).catch(()=>{})},tid:()=>vmTid,rullar:()=>vmSpelar,slut:()=>vmSlut,stopp:()=>{vmSpelar=false;vm.pause().catch(()=>{})}}};
function spStopp(){if(!spNu)return;spNu='';spNr++;spSyns=false;SP[spSlag].stopp()}
/* Klippen utan titel: rutan syns först när filmen rullar, och då startar klockan. Tar klippet slut börjar det om. På Svår och Proffs kommer ledtråden i stället. Paus är bara en paus */
function spSynk(e){const nu=Date.now(),sl=slag(H.klipp),s=SP[sl],[fran,till]=klTid(H.klipp),bort=()=>{H.klipp='';hUt()},vis=()=>{const k=spSyns?'pa '+sl:'';if(e.className!==k)e.className=k};
  if(!klar(H.klipp)||!['ladda','gissa','utmana','duell','facit'].includes(H.fas)){spStopp();e.className='';return}
  if(spNu!==H.r+H.klipp){spStopp();spNu=H.r+H.klipp;spNr++;spSlag=sl;spTid=-1;spFel='';spPaus=false;spVol=100;spHopp=0;spRor=H.ror=nu;ytTryckt=0;vis();s.volym(100);s.ladda(H.klipp,fran);return}
  const t=s.tid();if(t!==spTid){spTid=t;spRor=nu;if(H.fas==='ladda')H.ror=nu}
  if(spFel){const f=spFel;spFel='';if(f==='tryck'){if(H.fas==='ladda'){H.tryck=2;hUt()}else bort()}else if(H.fas==='ladda'){bytKlipp();hUt()}else bort();return}
  /* Vimeos omslagsbild kan visa filmens namn, så den ska hinna försvinna innan rutan syns */
  if(!spSyns&&s.rullar()&&t>fran+(sl==='vimeo'?.6:.05)&&t<fran+20){spSyns=true;H.tryck=0;if(H.fas==='ladda'){ytMiss=0;H.rull=nu;hKor();hUt()}}
  vis();if(H.fas==='ladda')return;
  const v=H.fas==='facit'?35:100;if(v!==spVol){spVol=v;s.volym(v)}
  if(H.fas!=='facit'&&H.paus!=null){if(!spPaus){spPaus=true;s.paus()}return}
  if(spPaus){spPaus=false;spRor=nu;s.spela();return}
  if(nu-spHopp<1500)return;
  /* i facit får klippet gå vidare förbi slutet först när titeln är framme */
  if(s.slut()||(t>=till-.3&&(H.fas!=='facit'||facitSteg()<4))){if(H.fas==='gissa'&&lyssnarNiva(H.niva))return bort();spHopp=spRor=nu;s.hoppa(fran);return}
  if(nu-spRor>8000)bort()}
/* Klippet går inte att spela: ta filmens andra klipp, annars en annan film. Efter tre byten blir det ledtrådar */
function bytKlipp(){const tit=H.tit;ytFel[H.klipp]=Date.now();spara(SPARRAT,ytFel);taKlipp(H.nu);H.rull=H.tryck=0;
  if(!H.klipp&&H.byten++<3){const i=hDra();if(i!=null){H.kast.push(H.nu);H.nu=i;hSett(i);taKlipp(i)}}
  /* från ett klipp utan titel till ett från YouTube: alla tittar på tv:n, så de får hela tiden på sig att titta ner */
  if(H.klipp){const ner=H.tit&&!tit;H.laddar=Date.now()-(ner?0:NER_MS);H.ror=Date.now();if(ner)ton([523,349])}else hKor()}
/* Hur länge spelaren har stått helt stilla. Så länge något går, också reklam, väntar tv:n */
const stilla=()=>Date.now()-Math.max(H.ror||0,H.laddar||0),fast=()=>H.fas==='ladda'&&!H.rull&&stilla()>(H.tit?9000:5000);
/* Startar inget två filmer i rad når tv:n inte klippen: vila fyra filmer och prova igen */
function utanKlipp(){if(++ytMiss>1){ytMiss=1;ytVila=H.r+4}H.klipp='';hKor()}
/* Ett eller två lag får var sin rad i hela bredden, med filmernas namn under årtalen */
const fa=()=>H.sp.length<3;
const bioHojd=()=>Math.max(H.sp.length>8?40:H.sp.length>6?46:fa()?52:56,27200/innerHeight);
const bioMatt=e=>{const hv=bioHojd()+'vh',bv=(bioHojd()*16/9).toFixed(2)+'vh';if(e.style.height!==hv){e.style.height=hv;e.style.width=bv}const c=app.querySelector('.scen.bio');if(c){c.style.height=hv;c.style.paddingLeft=(bioHojd()*16/9+3).toFixed(1)+'vh'}};
function bioSynk(){const e=document.getElementById('bio');if(!e)return;const sl=slag(H.klipp);if(sl==='fri'||sl==='vimeo'){if(ytNu){ytNu='';yt.stopVideo()}bioMatt(e);spSynk(e);return}
  spStopp();const nu=Date.now(),[borjan,till]=klTid(H.klipp||''),fran=H.fran||borjan,pa=ytKlar&&!!H.klipp&&(['gissa','utmana','duell','facit'].includes(H.fas)||(H.fas==='ladda'&&nu-H.laddar>=NER_MS));
  if(H.fas!=='facit'||facitSteg()>3)ytForbi=false;const kl=pa?'pa yt'+(ytForbi?' slut':''):'';if(e.className!==kl)e.className=kl;if(!pa){if(ytNu){ytNu='';yt.stopVideo()}return}
  bioMatt(e);
  if(ytNu!==H.r+H.klipp){ytNu=H.r+H.klipp;ytTid=ytSist=ytGar=0;ytNar=H.ror=nu;ytBytt=false;ytTryckt=0;yt.setVolume(100);yt.loadVideoById({videoId:H.klipp.slice(0,11),startSeconds:fran});return}
  const s=yt.getPlayerState(),t=yt.getCurrentTime()||0,hel=yt.getDuration()||0,ute=s===0||(s===1&&hel>20&&t>hel-(hel>95?25:hel>60?12:5)),slut=ute||(s===1&&till>0&&t>till);
  if(H.fas==='ladda'){
    if(t!==ytSist){ytSist=t;H.ror=nu;ytGar++}else if(stilla()>2000)ytGar=0;
    if(H.rull&&s===2){H.rull=0;ytBytt=true;ytTid=0;yt.playVideo();hUt();return}
    if(H.rull){if(nu-H.rull>=TITEL_MS){ytMiss=0;ton([784,1175]);hKor();hUt()}return}
    if(s!==1)ytBytt=true;
    /* tiden går fast klippet inte har börjat: det är reklam, hur lång den än är. Den får gå klart, vi säger bara till och ber aldrig om ett tryck. Ett enda hopp i tiden är inte reklam, då väntar webbläsaren */
    const rek=s===-1&&ytGar>2;if(rek!==!!H.reklam){H.reklam=rek;hUt()}
    if(s===2)yt.playVideo();
    /* framme på rätt ställe men orörlig: webbläsaren vill ha ett tryck innan den spelar ljud. Säger spelaren inte var klippet står kan det också vara segt nät. Då kommer knappen senare, och tiden är den vanliga tills någon trycker. Efter trycket får klippet ny tid, en gång per film */
    const tr=s===1||s===3||rek?0:t>=fran-1&&nu-ytNar>3500&&stilla()>1500?2:nu-ytNar>6000&&stilla()>6000?1:0;if(tr!==(H.tryck||0)){H.tryck=tr;if(!tr&&ytFri!==H.r){ytFri=H.r;H.laddar=nu-NER_MS;H.ror=nu}hUt()}
    if(s===1&&(ytBytt||nu-ytNar>3000)&&nu-ytNar>700&&ytTid>=fran-3&&t>ytTid&&t<fran+20){H.rull=nu;H.reklam=false;hUt()}
    ytTid=s===1?t:0;return}
  yt.setVolume(H.fas==='facit'?35:100);
  /* slutet på klippet är satt för att titeln eller året syns efter det. Når klippet dit innan titeln visas i facit stannar det och tas bort så länge */
  if(H.fas==='facit'){if(facitSteg()<4){if(!ytForbi&&(ute||(till>0&&t>till-.4))){ytForbi=true;e.className='pa yt slut';yt.pauseVideo()}return}
    if(ute)yt.seekTo(fran,true);if(ute||s===2)yt.playVideo();return}
  /* ett stoppat klipp visar titeln, så då tas det bort */
  ytStilla=s===2?ytStilla+1:0;
  if(slut||ytStilla>1||H.paus!=null){ytStilla=0;H.klipp='';hUt()}}
function satt(id,t){const e=document.getElementById(id);if(e&&e.textContent!==t)e.textContent=t;return e}
function tvTid(){if(H&&H.fas==='regler')satt('tvsek','Annars startar det om '+Math.max(0,Math.ceil((H.till-Date.now())/1000))+' s.');if(H&&H.fas==='facit'){const k=nastaMs(),n=facitSteg(),y=String(F[H.nu].y),e=satt('tvar',(y.slice(0,[0,2,3,4,4][n])+'????').slice(0,4));if(e)e.style.color=n>2?farg(+y):'';satt('tvtitel',n<4?'Så svarade ni':F[H.nu].t);satt('tvregi',n<4?'':'Regi: '+F[H.nu].d+(F[H.nu].a?'. Med '+F[H.nu].a:''));app.classList.toggle('visa',n>3);satt('tvnasta',n<4?'':k==null?'Väntar på er':(hAvgjort()?'Resultatet om ':'Nästa film om ')+Math.ceil(k/1000)+' s')}if(H&&H.fas==='ladda'){satt('tvhjalp',H.tryck&&!H.rull?(H.tit&&ytTryckt&&Date.now()-ytTryckt>2500?'Hjälpte det inte? Tryck i YouTubes ruta till vänster.':'Klippet väntar på ett tryck.'):H.reklam?'Först lite reklam. Den får gå klart.':!H.rull&&stilla()>8500?'Klippet laddar långsamt.':'');const k=document.getElementById('tvspela'),dold=!H.tryck||!!H.rull;if(k&&k.hidden!==dold){k.hidden=dold;if(!dold)k.focus()}}if(!H||!['gissa','utmana','duell'].includes(H.fas))return;const k=kvarMs(),hel=H.fas==='utmana'?20000:H.fas==='duell'?DUELL_MS:H.tid*1000,del=k/hel,e=document.getElementById('tvtid'),f=F[H.nu];
  if(e){e.style.width=Math.max(0,del*100)+'%';e.className=del<.2?'brast':''}
  const l=trappa(H,k);if(l.ly===2&&uppNar!==H.r){uppNar=H.r;if(lyssnarNiva(H.niva))ton([784,1175])}satt('tvtext',l.c);satt('tvmer',l.ly?l.om:H.press&&H.fas==='gissa'?H.press+', nu är det bråttom':l.om||l.m.filter(Boolean).join('. ')||(H.frys!=null&&H.fas==='gissa'?'Alla har svarat, strax facit':''));
  satt('tvsek',H.paus!=null?'Paus':Math.ceil(k/1000)+' s')}
function konfetti(){const k=document.createElement('div');k.className='konf';k.setAttribute('aria-hidden','true');k.innerHTML=Array.from({length:40},(_,i)=>`<i style="left:${Math.random()*100}%;background:${FARG[i%10]};animation-delay:${(Math.random()*2.5).toFixed(2)}s"></i>`).join('');app.append(k)}
function qr(t){try{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:12,scalable:true})}catch{return''}}
const adress=()=>location.host+location.pathname.replace(/index\.html$/,'');
const lank=()=>{const q=new URLSearchParams(location.search);q.set('v',VER);return location.origin+location.pathname+'?'+q+'#'+H.kod};
function priser(){const at=H.sp.filter(p=>p.st?.a).map(p=>[p.st.f/p.st.a,p.n]).sort((a,b)=>a[0]-b[0])[0];const t=(k,min)=>{const m=Math.max(0,...H.sp.map(p=>p.st?.[k]??0));return m<min?null:[esc(fler(H.sp.filter(p=>(p.st?.[k]??0)===m),2)),m]};
  const a=t('ti',1),s=t('max',2),g=t('re',1),v=villLista();return a||s||g||at||v.length?`<div class="tvregler${a&&s&&g&&at?' fyra':''}">${at?`<p><b>Bäst på årtal</b>${esc(at[1])}, i snitt ${at[0].toFixed(1).replace('.',',')} år fel</p>`:''}${a?`<p><b>Flest filmnamn</b>${a[0]}, ${a[1]} st</p>`:''}${g?`<p><b>Flest regissörer</b>${g[0]}, ${g[1]} st</p>`:''}${s?`<p><b>Längsta svit</b>${s[0]}, ${s[1]} filmer i rad</p>`:''}</div>${v.length?`<p class="tvvill"><b>Till nästa filmkväll</b> ${v.map(([i,m])=>esc(F[i].t)+(m>1?' ('+m+')':'')).join(', ')}</p>`:''}`:''}
/* Raderna ska alltid få plats: räkna ut hur stora de kan vara */
/* Vad som hände har alltid minst en rad i facit, och precis en tills årtalet är framme. Annars syns det på höjden om någon tog filmen */
const handRader=()=>{const l=facitSteg()<4?[]:H.handelser||[];return l.length?l:['']};let tvHand='';
function storlek(){const rader=(fa()?H.sp.length:Math.ceil(H.sp.length/2))||1,hand=H.fas==='facit'?Math.ceil(handRader().length/2)*5:H.fas==='slut'?10:0;
  const plats=(H.fas==='slut'?44:H.klipp?(H.fas==='facit'?88:H.fas==='ladda'?90:83)-bioHojd():H.fas==='facit'?44:40)-hand;return Math.max(.4,Math.min(1.35,(plats/rader-1.4)/(fa()?15.5:9.7))).toFixed(2)}
/* Raderna får aldrig gå utanför skärmen: krymp tills de ryms */
function krymp(){const e=app.querySelector('.tvsp');if(!e)return;let z=parseFloat(e.style.getPropertyValue('--z'))||1;for(let n=0;n<14&&z>.3&&e.scrollHeight>e.clientHeight+1;n++){z*=.93;e.style.setProperty('--z',z.toFixed(3))}}
const fler=(l,n)=>l.length>n?l.slice(0,n-1).map(p=>p.n).join(', ')+' och '+(l.length-n+1)+' till':duellnamn(l);
function tvRita(){
  /* innan årtalet är framme visar raderna vad lagen svarade, med en ruta där de la filmen. Medan de andra får utmana ligger den i tidslinjen med baksidan upp */
  const dolt=H.fas==='facit'&&facitSteg()<4,korten=p=>!dolt?p.kort:p.fore?.kort||p.kort.filter(i=>i!==H.nu),rutan=p=>H.fas==='utmana'?(p.id===H.akt?p.svar?.g??null:null):dolt&&p.res&&!p.res.utm&&H.niva!=='proffs'?p.svar?.g??null:null;
  const f=F[H.nu],led=H.sp.slice().sort((a,b)=>tal(b)-tal(a)),lage=p=>{const r=p.res,tur=H.akt===p.id;
    if((H.fas==='ladda'||H.fas==='gissa')&&H.akt)return tur?'Har turen':'';if(H.fas==='gissa')return hKlar(p)?'Klar':borta(p)?'Borta':p.svar.g==null?'Tänker':skrivit(H.niva,p.svar)?'Har svarat':'Skriver';
    if(H.fas==='duell')return!iDuell(p)?'Inte med i duellen':hKlar(p)?'Klar':'Skriver ett år';
    if(H.fas==='utmana')return tur?'Har svarat':!hKlar(p)?'Utmanar du?':p.svar.g!=null?'Utmanar':'';
    if(dolt)return!r?'':r.utm?'Utmanar'+((k=>k?': '+plats(k,Math.min(p.svar.g,k.length)).toLowerCase():'')(akt()?.fore?.kort)):!r.svar?'Hann inte':r.duell?(r.ar==null?'Hann inte skriva':'Skrev '+r.ar):H.niva==='latt'?'':(H.niva==='proffs'?`<i class="del">${r.ar}</i> `:'')+esc([p.svar.t,p.svar.rg].filter(Boolean).join(', ').slice(0,44))||'Skrev inget';
    if(H.fas==='facit')return!r?'':r.utm?(r.tog?'<strong>+1</strong> ':r.miste?'<strong>−1</strong> ':'')+'Utmanade '+(r.tog?'rätt':r.bada?'med en plats som också var rätt':r.ok?'rätt, men någon hann före':'fel'):!r.svar?'Hann inte':r.duell?`<i class="del ${r.tog?'ja':'matt'}">${r.ar??'Inget år'}</i>${r.fel==null?'':' '+(r.fel===0?'exakt rätt':arfel(r.fel))}`:delar(H.niva,r,1)+(r.t?' Gissade '+esc(r.t.slice(0,28)):'');
    return H.fas==='slut'?'Plats '+(1+led.filter(q=>tal(q)>tal(p)).length):''};
  /* Årtalen ska gå att läsa hur många filmer raden än har: hela året om det får plats, sedan ’94 och sist 94, i mindre stil när det blir trångt */
  const z=storlek(),stil=innerHeight*(fa()?.028:.024),ruta=n=>innerWidth*(fa()?.892:.418)/z/n-innerWidth*(fa()?.011:.003),
    hur=n=>{const w=ruta(n);return w>=2.4*stil?[4,Math.min(stil,w/2.8)]:w>=1.3*stil?[3,Math.min(stil,w/1.75)]:[2,Math.min(stil,w/1.4)]};
  const rader=`<div class="tvsp${fa()?' en':''}" style="--z:${z}">${(H.fas==='slut'?led:H.sp).map(p=>{const tur=H.akt===p.id,s=lage(p);
    const ko=korten(p),ru=rutan(p),[siffror,st]=hur(ko.length+(ru==null?0:1)||1),kort=siffror<4,an=dolt&&p.fore?p.fore.n:tal(p),chip=ko.map(i=>`<i class="${H.fas==='facit'&&i===H.nu?'ny':H.lage==='tur'||(p.tagna||[]).includes(i)?'':'sk'}" style="background:${farg(F[i].y)}">${kort?(siffror<3?'':'’')+String(F[i].y).slice(2):F[i].y}${fa()?`<span class="ti">${esc(F[i].t)}</span>`:''}</i>`);if(ru!=null)chip.splice(ru,0,p.res?.duell&&p.res.ar!=null?`<i class="fraga">${kort?(siffror<3?'':'’')+String(p.res.ar).slice(2):p.res.ar}</i>`:'<i class="fraga tom">?</i>');
    return`<div class="${H.fas==='duell'?(iDuell(p)&&hKlar(p)?'j':''):H.fas==='ladda'?(tur?'j':''):H.fas==='gissa'||H.fas==='utmana'?(tur||(hKlar(p)&&!H.akt)||(H.fas==='utmana'&&p.svar.g!=null)?'j':''):(p.res?.tog&&H.fas==='facit'&&!dolt)?'j':''}"><b>${bricka(p)}${esc(p.n)}</b><span class="ruta${ruta(ko.length+1)<44?' tat':''}" style="--s:${st.toFixed(1)}px">${chip.join('')}</span><em>${s}</em><small>${an}<u>${an===1?'film':'filmer'}</u></small></div>`}).join('')}</div>`;
  const hand=H.fas==='facit'?`<div class="tvhand">${handRader().map(x=>`<p>${esc(x)||'&nbsp;'}</p>`).join('')}</div>`:'';
  const hem=`<div class="tvkod">Gå till ${esc(adress())}, kod <b>${visaKod(H.kod)}</b></div>`;
  const film=(H.akt?esc(turtext())+'. ':'')+filmtext(),stegl=stegen(H.niva,H.lage),stegar=`<div class="tvregler${stegl.length===4?' fyra':''}">${stegl.map(([t,u],i)=>`<p><b>${i+1}. ${t}</b>${u}</p>`).join('')}</div>`,hojd=H.klipp?bioHojd():0,scen=H.klipp?`<div class="scen bio" style="height:${hojd}vh;padding-left:${(hojd*16/9+3).toFixed(1)}vh">`:'<div class="scen">';
  const h0={
  lobby:()=>`<div class="tvlobby"><div class="duk"><h1>Premiäråret</h1><p>Skanna med mobilen, eller gå till<br><b>${esc(adress())}</b></p><div class="kod">${visaKod(H.kod)}</div></div><div class="qr">${qr(lank())}</div></div>
   <div class="tvnamn">${H.sp.length?H.sp.map(p=>`<span style="background:${FARG[p.f]??FARG[0]}">${esc(p.n)}${p.m?.length?` <small>${p.m.length+1} mobiler</small>`:''}</span>`).join('')+(H.sp.length<6?'<p class="tips">Är ni flera i laget? Skanna och tryck på lagets namn.</p>':''):'<p>Väntar på spelare</p>'}</div>
   ${stegar}
   <p class="tvinfo"><b>${NIVA[H.niva][0]}</b>, ${H.lage==='tur'?'en i taget, först till':'alla svarar samtidigt,'} ${filmer(antal())}, ${PACK[H.pack][0].toLowerCase()}. ${bioLage()?'Slå på ljudet på tv:n.':klippPa()?'Utan filmklipp, tv:n når inte '+(ytPa()?'YouTube':'dem')+'.':'Med ledtrådar i stället för filmklipp.'} Ni startar från mobilen.</p>`,
  regler:()=>`<h1 class="tvrub">Så tar du en film</h1>${stegar}
   <div class="tvex"><span>Exempel${H.niva==='proffs'?', filmen kom 2003':''}:</span>${H.niva==='proffs'?`<i style="background:${farg(2001)}">2001</i><i style="background:${farg(2006)}">2006</i><span>Den som skrev 2001 är närmast och tar filmen.</span>`:`<i style="background:${farg(1994)}">1994</i><i class="nyss">2003</i><i style="background:${farg(2010)}">2010</i><span>En film från 2003 ska ligga mellan 1994 och 2010.</span>`}</div><p class="tvinfo2">Tryck på Jag fattar i mobilen, så kör vi. <span id="tvsek"></span></p>
   <div class="tvnamn mitt">${H.sp.map(p=>`<span class="${hKlar(p)?'':'an'}" style="${hKlar(p)?'background:':'color:'}${FARG[p.f]??FARG[0]}">${esc(p.n)}</span>`).join('')}</div>${hem}`,
  gissa:()=>`${scen}<div class="duk">${H.fas==='utmana'?`<h2>${esc(akt()?.n)} säger ${akt()?plats(akt().kort,akt().svar.g).toLowerCase():''}</h2><p class="krav">Fel? Utmana på mobilen och ta filmen.</p>`:H.fas==='duell'?`<h1 class="duell">Duell!</h1><p class="krav">${esc(duellnamn(H.sp.filter(iDuell)))} har rätt. Exakt vilket år? Närmast tar filmen.</p>`:`<p class="tvfraga">${film}</p><p class="krav">${H.niva==='latt'?'När kom filmen?':'Ta filmen med '+krav(H.niva)}</p>${H.niva==='proffs'?'<p class="tvfraga">Närmast årtal tar filmen</p>':''}`}<p id="tvtext"></p><p id="tvmer"></p></div></div><div class="tvklocka"><div class="tvbar"><div id="tvtid"></div></div><b id="tvsek"></b></div>${rader}${hem}`,
  ladda:()=>!H.tit?`${scen}<div class="rulle" style="height:${hojd}vh;width:${(hojd*16/9).toFixed(2)}vh"><i></i></div><div class="duk"><p class="tvfraga">${film}</p><h1>Klippet kommer</h1><p class="mer" id="tvhjalp"></p><button class="go" id="tvspela" data-a="tvspela" hidden>Starta klippet</button></div></div>${rader}${hem}`:`${scen}<div class="duk"><p class="tvfraga">${film}</p><h1>Titta i mobilen</h1><p class="mer">Filmens namn syns här i början. ${lyssnarNiva(H.niva)?'Lyssna, mobilen säger till när ni får titta.':'När det plingar tittar ni upp.'}</p><p class="mer" id="tvhjalp"></p><button class="go" id="tvspela" data-a="tvspela" hidden>Starta klippet</button></div></div>${rader}${hem}`,
  facit:()=>`${scen}<div class="duk"><div class="ar" id="tvar"></div><h2 id="tvtitel"></h2><p id="tvregi"></p></div></div><div class="tvkod hoger" id="tvnasta"></div>${hand}${rader}${hem}`,
  slut:()=>{const v=led.filter(p=>tal(p)===tal(led[0]));return`<div class="scen"><div class="duk"><p>${v.length>1?'Delad seger':'Vinnare'}</p><h1${v.length>1?' class="manga"':''}>${esc(fler(v,4))}</h1><p>${filmer(led[0]?tal(led[0]):0)}</p></div></div>${H.sp.length>1?`<p class="tvvill"><b>Kvällens ställning</b> ${H.sp.slice().sort((a,b)=>segrar(b)-segrar(a)).map(p=>esc(p.n)+' '+segrar(p)).join(', ')}</p>`:''}${priser()}${rader}${hem}`}};h0.utmana=h0.duell=h0.gissa;const h=h0[H.fas]();
  if(h!==tvHtml){const samma=['ladda','gissa','utmana','duell','facit'].includes(H.fas)&&app.dataset.rond===H.fas+H.r+!!H.klipp+!!H.tit,sp=app.querySelector('.tvsp');tvHtml=h;
    if(samma&&sp){sp.outerHTML=rader;const e=app.querySelector('.tvhand');if(e&&hand!==tvHand)e.outerHTML=hand}else{app.innerHTML=h;app.className='tv '+H.fas;app.dataset.rond=H.fas+H.r+!!H.klipp+!!H.tit;if(H.fas==='slut')konfetti()}tvHand=hand;krymp()}bioSynk();tvTid()}

/* Ada och Bo, eller Ada, Bo och Cim */
const duellnamn=l=>l.map(p=>p.n).join(', ').replace(/, ([^,]*)$/,' och $1');

/* --- Mobilen --- */
const NAMN='premiaret-namn';
let mHtml='',valT;
function mSkicka(a,v,lag){if(M.annan)return;kopp?.skicka('m',{id:M.id,a,v,r:M.d?.r,lag},{qos:1})}
/* Allt från nätet rensas till väntad form */
const mId=x=>String(x??'').replace(/[^a-z0-9]/g,'').slice(0,20);
function mTvatta(d){const i=x=>Number.isInteger(x)&&F[x]?x:0,t=x=>Math.max(0,Math.floor(Number(x))||0);
  if(!['lobby','regler','ladda','gissa','utmana','duell','facit','slut'].includes(d.fas)||!Array.isArray(d.sp))return null;
  return{ts:t(d.ts),delat:!!d.delat,fas:d.fas,lage:d.lage==='tur'?'tur':'alla',klipp:!!d.klipp,utan:!!d.utan,tryck:!!d.tryck,tit:!!d.tit,bio:['fria','alla'].includes(d.bio)?d.bio:'',reklam:!!d.reklam,fast:!!d.fast,upp:d.upp==null?null:t(d.upp),akt:mId(d.akt||''),hand:(Array.isArray(d.hand)?d.hand:[]).slice(0,4).map(x=>String(x).slice(0,120)),r:t(d.r),nasta:d.nasta==null?null:t(d.nasta),lista:(Array.isArray(d.lista)?d.lista:[]).slice(0,8).filter(Array.isArray).map(x=>[i(x[0]),t(x[1])]),nu:i(d.nu),mal:t(d.mal),niva:Object.prototype.hasOwnProperty.call(NIVA,d.niva)?d.niva:'latt',antal:t(d.antal),film:t(d.film),extra:t(d.extra),frys:d.frys==null?null:t(d.frys),press:String(d.press||'').slice(0,60),duell:(Array.isArray(d.duell)?d.duell:[]).slice(0,10).map(mId),due:d.due!==false,slutar:!!d.slutar,pack:Object.prototype.hasOwnProperty.call(PACK,d.pack)?d.pack:'alla',tid:t(d.tid),kvar:t(d.kvar),paus:!!d.paus,rost:!!d.rost,
    sp:d.sp.slice(0,10).map(p=>({id:mId(p.id),m:(Array.isArray(p.m)?p.m:[]).slice(0,7).map(mId),sv:p.sv&&typeof p.sv==='object'?{t:String(p.sv.t??'').slice(0,60),rg:String(p.sv.rg??'').slice(0,60),ar:String(p.sv.ar??'').slice(0,4),n:Number(Object(p.sv.n)[M.id])||0}:null,n:String(p.n).slice(0,14),f:t(p.f)%10,kort:(Array.isArray(p.kort)?p.kort:[]).map(i),tagna:t(p.tagna),klar:!!p.klar,borta:!!p.borta,g:p.g==null?null:t(p.g),vill:!!p.vill,vann:t(p.vann),res:p.res?{ok:!!p.res.ok,ti:!!p.res.ti,re:!!p.res.re,svar:!!p.res.svar,tog:!!p.res.tog,utm:!!p.res.utm,miste:!!p.res.miste,bada:!!p.res.bada,duell:!!p.res.duell,ar:p.res.ar==null?null:t(p.res.ar),fel:p.res.fel==null?null:t(p.res.fel)}:null}))}}
async function mStart(kod){
  mHtml='';
  let id=las('premiaret-id',null);if(!id){id=Math.random().toString(36).slice(2,12).padEnd(10,'0');spara('premiaret-id',id)}
  const flik=Math.random().toString(36).slice(2);spara('premiaret-flik',flik);addEventListener('storage',e=>{if(e.key==='premiaret-flik'&&M&&e.newValue&&e.newValue!==JSON.stringify(flik)){M.annan=true;mRita()}});
  M={ar:'',smuts:{},kod,id,namn:las(NAMN,''),med:!!las('premiaret-rum',null)&&las('premiaret-rum','')===kod,d:null,sen:0,g:null,t:'',rg:'',allt:!!las('premiaret-allt',false)};natfel='';mRita();
  const mottag=d=>{fornya(/^[0-9a-f]{8}$/.test(d.ver)?d.ver:'');const n=mTvatta(d);if(!n||(n.ts&&M.d&&n.ts===M.d.ts))return; // servern minns tv:ns senaste läge, samma läge igen är inget livstecken
      const ny=!M.d||n.r!==M.d.r||n.fas!==M.d.fas;M.d=n;M.sen=Date.now();M.till=Date.now()+n.kvar;
      const jag=mJag();if(ny){if(n.fas==='gissa'&&n.klipp&&M.med)navigator.vibrate?.([90,60,90]);M.fnar=Date.now();M.g=n.fas==='gissa'?jag?.g??null:null;const t=las('premiaret-titel',null);const kvar=(n.fas==='gissa'||n.fas==='duell')&&t&&t.k===kod&&t.r===n.r;['t','rg','ar'].forEach(x=>M[x]=kvar?String(t[x]||''):'');if(n.fas==='duell'){if(M.ar&&!arOk(M.ar))M.ar='';M.g=M.ar?0:null;if(n.duell.includes(jag?.id))navigator.vibrate?.([60,60,60,60,120])}M.last=false;M.ga=false;M.sakra=false;M.andras=0;M.smuts={};M.synkad=false;M.skrev=0;M.hi=null;drag=null;app.className='';scrollTo(0,0);if(n.fas==='facit')setTimeout(()=>{mRita();if(M.d?.fas==='facit'&&mJag()?.res?.tog)navigator.vibrate?.([40,60,160])},FACIT_MS+20)}
      mSynka(jag);
      if(!jag&&M.med){if(!M.fanns)mSkicka('med',M.namn,M.lag);else M.med=false}else if(jag)M.fanns=true;
      mRita()};
  try{if(servern(kod)<0)throw 0;kopp=await anslut(servern(kod),kod,mottag)}
  catch{natfel='Det gick inte att koppla upp. Kontrollera nätet och koden.';M=null;history.replaceState(null,'',location.pathname+location.search);rita();return}
  const pa=()=>{kopp.subscribe(amne(kod,'tv'),{qos:1});if(M.med)mSkicka('med',M.namn,M.lag);if(M.med&&mOskickat())mSkicka('val',mSvar())};kopp.on('connect',pa);pa();
  /* En mobil som har sovit kan ha en död uppkoppling utan att märka det. Är det tyst för länge öppnas en ny */
  let nyar=0;const omigen=async()=>{if(nyar||document.hidden)return;nyar=1;const g=kopp;try{const k=await anslut(servern(kod),kod,mottag);kopp=k;k.on('connect',pa);pa();g.end(true)}catch{}setTimeout(()=>nyar=0,10000)};
  const tyst=()=>Date.now()-M.sen;setInterval(()=>{if(M.d&&tyst()>10000)omigen()},1000);
  setInterval(()=>{if(!M.med||document.hidden)return;const p=mJag();if(M.last&&p&&!p.klar&&['regler','gissa','utmana','duell'].includes(M.d.fas)&&!M.d.paus)mSkicka(M.d.fas==='utmana'&&M.g==null?'avsta':'klar',mSvar(1));else if(p&&mOskickat())mSkicka('val',mSvar());else mSkicka('ping')},5000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&M?.med){mSkicka('ping');vaken()}});
  setInterval(()=>{const p=M.d&&mJag();if(p)mSynka(p);mRita();mTid()},1000)}
/* Laget delar på svaret. M.smuts är det man själv har ändrat och numret på meddelandet det skickades i (OSKICKAT tills det har skickats). Det är framme först när tv:n har kvitterat numret, för samma text kan också vara ett gammalt svar som ekar.
   Det som är framme följer tv:n, alltså det någon annan i laget ändrar. Fältet man skriver i lämnas i fred tills man har varit stilla i tre sekunder */
const OSKICKAT=1e15,mSkriver=f=>document.activeElement?.id==='mf-'+f&&Date.now()-(M.skrev||0)<3000;
function mSynka(jag){const d=M.d,duell=d?.fas==='duell';if(!jag?.sv||!d.delat||!(d.fas==='gissa'||duell))return;
  M.nr=Math.max(M.nr||0,jag.sv.n);const ny={ar:jag.sv.ar},tom=x=>x===''||x==null;if(!duell){ny.t=jag.sv.t;ny.rg=jag.sv.rg;if(d.niva!=='proffs')ny.g=jag.g}
  for(const f in ny){const min=f==='g'?M.g:f==='ar'&&!arOk(M.ar)?'':String(M[f]||'').trim();
    if(M.smuts[f]<=jag.sv.n)delete M.smuts[f];
    if(ny[f]===min)continue;
    /* sidan laddades om innan det sista kom fram: det man själv skrev gäller */
    if(!jag.klar&&!M.synkad&&!tom(min)&&(tom(ny[f])||!jag.m.length))M.smuts[f]=M.smuts[f]||OSKICKAT;
    else if(jag.klar||(!M.smuts[f]&&!mSkriver(f))){M[f]=ny[f];M.andras=Date.now();M.sakra=false;if(f==='g'){M.steg=[];if(ny.g==null){M.lo=0;M.hi=jag.kort.length}else M.lo=M.hi=ny.g}if(f==='ar'&&(duell||d.niva==='proffs'))M.g=arOk(M.ar)?0:null}}
  /* någon tog bort platsen precis när man tryckte Klar */
  if(M.last&&!jag.klar&&ny.g===null&&!M.smuts.g)M.last=false;
  M.synkad=true}
const mTid=()=>{const d=M.d;if(!d)return;const k=M.till-Date.now(),kl=['gissa','utmana','duell'].includes(d.fas);
  satt('mtid',!kl?'':d.paus?'Paus':Math.max(0,Math.ceil(k/1000))+' s');const l=trappa(d,k);const ml=satt('mled',l.c||l.om);if(ml)ml.className=l.ly===2?'titta':'';const jg=mJag();satt('msnart',d.fas==='duell'?(M.g==null?'Skriv ett årtal med fyra siffror.':M.sakra?NYSS:''):d.fas==='gissa'&&d.frys!=null&&jg&&!jg.klar&&!M.last&&!d.paus?(d.press?d.press+'. '+ni(jg,'Du')+' har ':'Alla har svarat. Facit om ')+Math.max(0,Math.ceil(k/1000))+' s':d.fas==='gissa'?saknas(d.niva,M)||(M.sakra?NYSS:''):'');if(d.fas==='ladda')satt('mupp',d.upp==null?'…':String(Math.max(1,Math.ceil((M.sen+d.upp-Date.now())/1000))));mVisaForslag();
  if(d.fas==='facit'&&d.nasta!=null)satt('mnasta',(d.slutar?'Visa resultatet, ':'Nästa film, ')+Math.max(0,Math.ceil((M.sen+d.nasta-Date.now())/1000))+' s')};
const mJag=()=>M.d?.sp.find(p=>p.id===M.id||p.m.includes(M.id));
/* Något är ifyllt men inte låst: det skickas om var femte sekund, ifall nätet tappade det */
const mOskickat=()=>{const d=M.d,p=mJag();return!!(d&&p&&!p.klar&&!M.last&&!d.paus&&(d.fas==='gissa'?!d.akt||d.akt===p.id:d.fas==='duell'&&d.duell.includes(p.id))&&Object.keys(M.smuts).length)};
/* Ett kort i taget: varje svep halverar platserna som är kvar */
const Q=()=>M||S,spelare=()=>M?mJag():P();
const mKvar=p=>{const q=Q(),m=p.kort.length;if(q.hi==null||q.hi>m){q.lo=0;q.hi=m;q.steg=[];if(q.g!=null&&q.g<=m)q.lo=q.hi=q.g}return q.lo<q.hi?Math.floor((q.lo+q.hi)/2):-1};
const kortar=(y,n)=>n>(innerWidth<360?8:10)?'’'+String(y).slice(2):y;
const mini=(p,k)=>`<div class="mini${p.kort.length>11?' tat':''}" aria-hidden="true">${p.kort.map((i,g)=>`<i class="${g===k?'nu':g>=Q().lo&&g<Q().hi?'':'ute'}" style="background:${farg(F[i].y)}">${kortar(F[i].y,p.kort.length)}</i>`).join('')}</div>`;
function mSvep(p){const k=mKvar(p);
  return k<0?`<div class="lagd"><p>${ni(p,'Du')} lägger filmen<b>${plats(p.kort,Q().lo)}</b></p>${b('mangra','Ändra')}</div>`:
    mini(p,k)+`<div class="kortet" id="svep" style="--f:${farg(F[p.kort[k]].y)}"><p>Kom den före eller efter</p><h2>${esc(F[p.kort[k]].t)}</h2><div class="ar">${F[p.kort[k]].y}</div></div>`}
/* Två tydliga fält med förslag under */
const FALT={t:'Filmens namn',rg:'Regissör'};
const mFalt=n=>`<h2 class="steg">2. Vad heter den?</h2><p class="vet">${n==='medel'?'En av dem räcker.':'Båda måste vara rätt.'}</p>`+['t','rg'].map(f=>`<div class="falt"><label for="mf-${f}">${FALT[f]}</label><input id="mf-${f}" data-f="${f}" maxlength="60" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Skriv de första bokstäverna"><div id="mfor-${f}" class="rad"></div></div>`).join('');
function mVisaForslag(){for(const f in FALT){const e=document.getElementById('mfor-'+f);if(!e)continue;const h=forslag(f,Q()[f]).map((t,i)=>b('mtag:'+f+i,esc(t))).join('');if(e.dataset.h!==h){e.innerHTML=h;e.dataset.h=h}}}
const saknas=(n,s)=>n==='proffs'?(s.g==null?'Skriv ett årtal med fyra siffror.':skrivit(n,s)?'':'Skriv båda för att ta filmen.'):s.g!=null&&!skrivit(n,s)?(n==='medel'?'Skriv namnet eller regissören.':'Skriv båda för att ta filmen.'):'';
/* Först platsen, sedan namnet. knapp är det som händer när man trycker på Klar */
/* Proffs: årtalet skrivs. Knappen är alltid tänd, för en ny ritning medan man skriver skulle stänga tangentbordet */
const arfalt=()=>`<div class="falt"><input id="mf-ar" class="artal" data-f="ar" aria-label="Årtal" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="Årtal"></div>`;
/* Är laget flera mobiler säger mobilen ni i stället för du. Körs bara på spelets egna texter, aldrig på en filmtitel */
const ni=(p,t)=>p?.m?.length?t.replace(/\bDu\b/g,'Ni').replace(/\bdu\b/g,'ni').replace(/\bDitt\b/g,'Ert').replace(/\bDin\b/g,'Er').replace(/\bdin\b/g,'er'):t;
const NYSS='Någon i laget ändrade precis. Är ni klara?',klart=()=>M&&M.sakra?'Svara ändå':'Klar';
const faltdel=(n,h)=>`<div id="mfalt" data-n="${n}">${h}</div>`;
const proffsdel=()=>faltdel('proffs',`<h2 class="steg">1. Vilket år kom den?</h2>${arfalt()}${mFalt('proffs')}`)+`<div class="rad liten tyst">${b('mpaus','Paus')}</div>`+fot('<p id="msnart"></p>'+b('mklar',klart(),'class="go"'));
function svarsdel(p,n,knapp){if(n==='proffs')return proffsdel();const q=Q(),k=mKvar(p),kvar=!q.allt&&k>=0,fraga=q.allt||kvar?`<h2 class="steg">${n==='latt'?'':'1. '}När kom filmen?</h2>`:'',lag=!!(M&&p.m.length);
  return`<div>${fraga}${q.allt?(M?mRemsa(p,1):remsa(p.kort,1)):mSvep(p)}</div>${n!=='latt'&&(q.g!=null||lag)?faltdel(n,mFalt(n)):''}<div class="rad liten tyst">${kvar&&q.steg.length?b('mangra','Ångra'):''}${b('mlista',q.allt?'Ett kort i taget':'Hela tidslinjen')}${M?b('mpaus','Paus'):''}</div>`+
    fot(kvar?`<p id="msnart"></p><div class="tva">${b('mfore','Före','class="go"')}${b('mefter','Efter','class="go"')}</div>`:'<p id="msnart"></p>'+b(knapp,q.g==null?'Välj var filmen ska ligga':klart(),'class="go"'+(q.g==null?' disabled':'')))}
/* Byter ut sidan. Står man och skriver byts bara det som ligger runt fälten */
function mByt(h){const nu=document.activeElement,f=nu?.dataset?.f?nu.closest('#mfalt'):null;
  if(f&&f.parentNode===app){const t=document.createElement('div');t.innerHTML=h;const n=t.querySelector('#mfalt');
    if(n&&n.dataset.n===f.dataset.n){let fore=true;const y=f.getBoundingClientRect().top;[...app.childNodes].forEach(c=>c!==f&&c.remove());[...t.childNodes].forEach(c=>{if(c===n)fore=false;else if(fore)app.insertBefore(c,f);else app.append(c)});scrollBy(0,f.getBoundingClientRect().top-y);return}}
  app.innerHTML=h}
/* Efter varje ny ritning: nya kort glider in, och det man har skrivit står kvar */
let kortNu='';
function mFyll(rond){const q=Q(),kort=document.querySelector('.kortet'),nyckel=kort?rond+kort.textContent:'';if(kort&&nyckel!==kortNu)kort.classList.add('in');kortNu=nyckel;for(const f in FALT){const e=document.getElementById('mf-'+f);if(e&&e.value.trim()!==String(q[f]||'').trim())e.value=q[f]||''}const ar=document.getElementById('mf-ar');if(ar&&ar.value!==(q.ar||''))ar.value=q.ar||'';mVisaForslag()}
/* Bara det som ändrats, så att två i laget inte skriver över varandra. Med Klar följer allt som står på skärmen med: det man ser är det som låses, men en tom ruta suddar inte det någon annan precis skrev */
const mSvar=klar=>{const alla={g:M.g,t:M.t||'',rg:M.rg||'',ar:M.ar||''};if(!M.d?.delat||M.d.fas==='utmana')return alla;
  const n=M.nr=Math.max(Date.now(),(M.nr||0)+1),v={d:1,n};for(const f in alla)if(M.smuts[f]||(klar&&alla[f]!==''&&alla[f]!=null)){v[f]=alla[f];M.smuts[f]=n}return v};
/* Varför man fick eller inte fick filmen, i klartext */
const varfor=(n,r)=>r.duell?(r.tog?'':r.ar==null?'Rätt svar, men du hann inte skriva något år i duellen.':'Rätt svar, men i duellen skrev du '+r.ar+', '+arfel(r.fel)+'.'):n==='proffs'?(!r.svar?'Du hann inte skriva något årtal.':!r.ti&&!r.re?'Namnet och regissören blev fel.':!r.ti?'Namnet blev fel.':!r.re?'Regissören blev fel.':''):r.utm?(r.tog?'Din utmaning var rätt.':r.bada?'Båda platserna var rätt, så du förlorar ingen film.':r.ok?'Din utmaning var rätt, men någon hann före.':'Din utmaning var fel.'+(r.miste?' Du lämnar tillbaka din senaste film.':'')):!r.svar?'Du hann inte lägga filmen.':r.tog?'':!r.ok?'Den låg på fel plats i tiden.':'Rätt plats, men '+(n==='medel'?'du behövde namnet eller regissören också.':!r.ti&&!r.re?'du behövde namnet och regissören också.':!r.ti?'namnet blev fel.':'regissören blev fel.');
/* Vilka väntar vi på */
const mVantar=(d,klart='Strax kommer facit')=>{const v=d.sp.filter(q=>!q.klar&&!q.borta&&q!==mJag()&&(d.fas!=='utmana'||q.id!==d.akt)).map(q=>esc(q.n));return!v.length?klart:'Väntar på '+(v.length>3?v.length+' till':v.length>1?v.slice(0,-1).join(', ')+' och '+v[v.length-1]:v[0])};
function mRemsa(p,lage){let h='';const l=g=>lage?`<li>${M.d.fas==='utmana'&&g===p.g?`<button disabled>${plats(p.kort,g)}</button>`:b('mlucka:'+g,plats(p.kort,g),tryckt(M.g===g))}</li>`:'';
  p.kort.forEach((i,g)=>h+=l(g)+`<li class="kort${M.d.fas==='facit'&&i===M.d.nu&&p.res?.ok?' ny':''}"><span class="ar" style="background:${farg(F[i].y)}">${F[i].y}</span><span>${esc(F[i].t)}</span></li>`);return`<ol class="remsa">${h}${p.kort.length?l(p.kort.length):''}</ol>`}
function mRita(){
  if(!M)return;const d=M.d,p=mJag();let h;
  const tyst=d&&Date.now()-M.sen>15000,topp=p?`<div class="mtopp">${bricka(p)}<b>${esc(p.n)}</b><span class="po">${d.fas==='lobby'?'':filmer(p.tagna)}</span><span id="mtid"></span></div>`:'';
  if(M.annan)h=duk('<h2>Spelet är öppet i en annan flik</h2><p>Bara en flik i taget kan svara.</p>')+fot(b('mhar','Fortsätt här','class="go"'));
  else if(!d)h=duk(`<h2>${esc(visaKod(M.kod))}</h2><p>Letar efter tv:n</p>`)+`<p>Står det så här länge är koden fel eller spelet inte igång på tv:n.</p>${b('mbyt','Skriv en annan kod')}`;
  else if(tyst)h=topp+duk('<h2>Tv:n svarar inte</h2><p>Kolla att spelet är öppet på tv:n. Det fortsätter av sig självt.</p>')+b('mbyt','Lämna spelet');
  else if(!p){const lagen=d.delat?d.sp.filter(q=>q.m.length<7):[];h=duk('<h2>Vad heter du?</h2>')+(d.sp.length>=10?`<p>${lagen.length?'Tio lag är med redan. Var med i ett av dem:':'Rummet är fullt, tio kan vara med.'}</p><div class="val">${lagen.map(q=>b('mlag:'+q.id,`<b>${bricka(q)}${esc(q.n)}</b>`)).join('')}</div>`:`<div class="nam"><input id="mnamn" maxlength="14" aria-label="Ditt namn" autocomplete="off" placeholder="Namn"></div>${lagen.length?`<label>Eller var med i ett lag som redan finns</label><div class="val">${lagen.map(q=>b('mlag:'+q.id,`<b>${bricka(q)}${esc(q.n)}</b><span>${q.m.length?q.m.length+1+' mobiler':'En mobil'}. Ni delar på svaret.</span>`)).join('')}</div>`:''}`)+(d.sp.length>=10?'':fot(b('mmed','Gå med','class="go"')))}
  else if(d.fas==='lobby'){const oppen=M.mer||M.allt;h=topp+`${d.sp.length>1?`<div class="vilka">${d.sp.filter(q=>q!==p).map(q=>`<span>${bricka(q)}${esc(q.n)}</span>`).join('')}</div>`:''}<div class="valen">
    <label>Så spelar ni</label><div class="rad jamn">${b('mlage:tur','En i taget',tryckt(d.lage==='tur'))}${b('mlage:alla','Alla samtidigt',tryckt(d.lage==='alla'))}</div><p class="om">${d.lage==='tur'?'Har du rätt på din tur är filmen din. De andra får utmana.':'Alla svarar på samma film.'+(d.niva==='proffs'?'':d.due?' Har flera rätt blir det duell.':' Alla som har rätt får den.')}</p>
    <label>Hur svårt?</label>${nivaval('mniva',d.niva,0,d.lage==='alla')}
    <label>Filmer</label><div class="rad">${packval('mpack',d.pack,oppen)}</div>
    <div class="rad jamn">${malen(d.lage).map(m=>b('mmal:'+m,d.lage==='tur'?'Först till '+m:m+' filmer',tryckt(d.mal===m))).join('')}</div></div>
    ${M.allt?'':`<div class="rad liten tyst">${b('mmer',oppen?'Färre val':'Fler val',`aria-expanded="${!!oppen}"`)}</div>`}
    ${oppen&&d.lage==='alla'&&d.niva!=='proffs'?`<label>När flera har rätt</label><div class="rad">${b('mdue:1','Duell om filmen',tryckt(d.due))}${b('mdue:0','Alla får den',tryckt(!d.due))}</div>`:''}
    ${oppen?`<label>Tid per film</label><div class="rad">${TIDER.map(m=>b('mtidv:'+m,m+' s',tryckt(d.tid===m))).join('')}</div><label>Uppläsning</label><div class="rad">${b('mrost','Tv:n läser upp ledtråden',tryckt(d.rost))}</div>`:''}
    <p class="vet">${!d.delat?'':p.m.length?'Ni är '+(p.m.length+1)+' mobiler i laget och delar på svaret.':'Spelar ni i lag? Skanna med fler mobiler och tryck på ert lag.'}</p><div class="rad liten tyst">${d.delat&&(d.sp.length>1||p.m.length)?b('mbytlag','Byt lag'):''}${b('mga',M.ga?'Tryck igen för att lämna':'Lämna spelet')}</div>`+fot(b('mstart','Alla är med, starta','class="go"'))}
  else if(['gissa','utmana','duell'].includes(d.fas)&&d.paus)h=topp+duk('<h2>Paus</h2><p>Klockan står still för alla.</p>')+fot(b('mpaus','Fortsätt','class="go"'));
  else if(d.fas==='regler')h=topp+`<h1 class="steg">Så tar du en film</h1>${steglista(stegen(d.niva,d.lage))}`+fot(p.klar||M.last?`<p class="vet">${mVantar(d,'Nu kör vi')}</p>`:b('mklar','Jag fattar','class="go"'))
  else if(d.fas==='ladda')h=topp+(d.tryck&&d.upp==null?duk('<h1>Tryck på Starta klippet på tv:n</h1><p>Tv:n vill ha ett tryck innan den spelar ljud. Sedan startar klippen av sig själva.</p>'):!d.tit?duk('<h1>Titta på tv:n</h1><p>Klippet kommer strax.</p>')+(p.kort.length?`<h2>${ni(p,'Din')} tidslinje så länge</h2>`+mRemsa(p):''):duk(`<h1>Titta inte på tv:n än</h1><p>${d.reklam?'Först lite reklam på tv:n. Den får gå klart.':'Filmens namn syns där i början. '+(lyssnarNiva(d.niva)?'Lyssna så länge.':'När det plingar tittar du upp.')}</p><div class="ar" id="mupp"></div>`)+(p.kort.length?`<h2>${ni(p,'Din')} tidslinje så länge</h2>`+mRemsa(p):''))+(d.fast&&d.upp==null?`<p>Händer inget?</p>${b('mutan','Kör den här filmen utan klipp','class="liten"')}`:'')
  else if(d.fas==='gissa'&&d.akt&&d.akt!==p.id){const a=d.sp.find(q=>q.id===d.akt);h=topp+duk(`<p>${esc(a?.n)} funderar</p><h2 id="mled"></h2>`)+`<p>Säg inget! Sen får du chansen att utmana.</p>`+(a?mRemsa(a):'')}
  else if(d.fas==='duell'){const med=d.sp.filter(q=>d.duell.includes(q.id)),jagmed=d.duell.includes(p.id);h=topp+(!jagmed?duk(`<h1>Duell!</h1><p>${esc(duellnamn(med))} har rätt och gör upp om filmen.</p>`)+mRemsa(p):p.klar||M.last?duk(`<p>${ni(p,'Du')} skrev</p><h2>${esc(M.ar||'')}</h2><p class="vet">${mVantar(d)}</p>`):
    `<h1 class="steg duell">Duell!</h1><p class="vet">${med.length===2?'Båda har rätt.':med.length+' lag har rätt.'} Exakt vilket år kom den?</p>${faltdel('duell',arfalt())}<p class="vet">${ni(p,'Du')} la den ${plats(p.kort,Math.min(p.g??0,p.kort.length)).toLowerCase()}. Närmast tar filmen.</p>`+fot('<p id="msnart"></p>'+b('mklar',klart(),'class="go"')))}
  else if(d.fas==='utmana'){const a=d.sp.find(q=>q.id===d.akt);h=topp+(!a?'':p===a||p.klar||M.last?duk(`<p>${p===a?ni(p,'Du')+' sa':esc(a.n)+' sa'}</p><h2>${plats(a.kort,Math.min(a.g??0,a.kort.length))}</h2>`)+`<p class="vet">${p===a?'Nu får de andra utmana.':mVantar(d)}</p>`+mRemsa(a):
    `<p class="mled" id="mled"></p><h2 style="font-size:24px">${esc(a.n)} säger ${plats(a.kort,Math.min(a.g??0,a.kort.length)).toLowerCase()}</h2><p>${ni(p,'Tror du att det är fel? Välj rätt plats. Har du rätt tar du filmen, har du fel lämnar du tillbaka din senaste.')}</p>${mRemsa(a,1)}`+fot(M.g==null?b('mavsta',p.m.length?'Nej, vi utmanar inte':'Nej, jag utmanar inte','class="go"'):b('mklar','Utmana: '+plats(a.kort,M.g).toLowerCase(),'class="go"')))}
  else if(d.fas==='gissa'){h=p.klar||M.last?topp+duk(`<p>${p.m.length?'Lagets svar är inne':'Ditt svar är inne'}</p><h2>${d.niva==='proffs'?esc(M.ar||''):plats(p.kort,p.klar&&p.g!=null&&p.g<=p.kort.length?p.g:M.g??0)}</h2><p class="vet">${d.akt?'Nu får de andra utmana':mVantar(d)}</p>`)+mRemsa(p):
    topp+`<div class="mled"><p id="mled"></p></div>`+
    svarsdel(p,d.niva,'mklar')}
  else if(d.fas==='facit'){const f=F[d.nu],r=p.res;if(Date.now()-(M.fnar||0)<FACIT_MS)h=duk('<h2>Titta på tv:n!</h2>');else h=topp+duk(`<div class="ar" style="color:${farg(f.y)}">${f.y}</div><h2>${esc(f.t)}</h2><p>${esc(f.d)}${f.a?', med '+esc(f.a):''}</p>`)+`<h2 class="plus${r&&r.tog?' ja':''}">${!r?(d.akt?(a=>a?esc(a.n)+(a.res?.tog?' tog filmen':' fick den inte'):'')(d.sp.find(q=>q.id===d.akt)):'Nu är du med'):ni(p,r.tog?'Du tog filmen':'Du fick den inte')}</h2>${r?(r.utm||!r.svar?'':`<p class="delar">${delar(d.niva,r)}</p>`)+(varfor(d.niva,r)?`<p class="vet">${ni(p,varfor(d.niva,r))}</p>`:''):''}${d.sp.length===2&&d.hand.some(x=>x.includes(' mot '))?'':`<p class="vet">${ni(p,'Du')} har ${filmer(p.tagna)}${d.sp.length>1?', plats '+(1+d.sp.filter(q=>q.tagna>p.tagna).length)+' av '+d.sp.length:''}.</p>`}${d.hand.map(x=>`<p class="vet">${esc(x)}.</p>`).join('')}<div class="rad">${b('mvill',p.vill?'På listan':'Vill se den',tryckt(p.vill))}<a class="knapp" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(f.t+' '+f.y+' trailer')}">Trailern</a></div>${mRemsa(p)}<div class="rad liten tyst">${d.nasta==null?'':b('mvanta','Vänta, vi pratar')}${b('mga',M.ga?'Tryck igen för att lämna':'Lämna spelet')}</div>`+fot(b('mnasta',d.slutar?'Visa resultatet':'Nästa film','class="go"'))}
  else{const l=d.sp.slice().sort((a,b)=>b.tagna-a.tagna);h=topp+duk(`<p>${ni(p,'Du')} kom på plats</p><div class="ar">${1+l.filter(q=>q.tagna>p.tagna).length}</div>`)+(l.length>1?`<ol class="tabell">${l.map(q=>`<li${q===p?' class="valt"':''}><span>${bricka(q)}${esc(q.n)}</span><b>${filmer(q.tagna)}</b></li>`).join('')}</ol>`:'')+(d.lista.length?`<h2>Till nästa filmkväll</h2><ul class="vlista">${d.lista.map(([i,m])=>`<li><b>${esc(F[i].t)}</b> ${F[i].y}${m>1?`<span>${m} vill se</span>`:''}</li>`).join('')}</ul>`:'')+(l.length>1?`<p class="vet">Kvällens ställning: ${d.sp.slice().sort((a,b)=>b.vann-a.vann).map(q=>esc(q.n)+' '+q.vann).join(', ')}</p>`:'')+`<h2>${ni(p,'Din')} tidslinje</h2>`+mRemsa(p)+`<div class="rad liten tyst">${b('migen','Ändra spelet')}</div>`+fot(b('mrevansch',l.length>1?'Revansch':'Spela igen','class="go"'))}
  if(h===mHtml){mFyll(d?.r);return}mHtml=h;mByt(h);
  const n=document.getElementById('mnamn');if(n)n.value=M.namn;mFyll(d?.r);mTid()}
const mVal=f=>{M.smuts[f]=OSKICKAT;M.skrev=Date.now();M.sakra=false;spara('premiaret-titel',{k:M.kod,r:M.d?.r,t:M.t,rg:M.rg,ar:M.ar});clearTimeout(valT);valT=setTimeout(()=>{if(!M.last&&['gissa','duell'].includes(M.d?.fas))mSkicka('val',mSvar())},300)};
const hemIgen=()=>{location.hash='';location.reload()};
function mSteg(fore){const p=spelare(),q=Q();if(!p||(M?M.d.fas:S.fas)!=='gissa'||q.last)return;const k=mKvar(p);if(k<0)return;q.steg.push([q.lo,q.hi]);if(fore)q.hi=k;else q.lo=k+1;if(q.lo===q.hi){q.g=q.lo;q.lasFran=Date.now()+500;if(M)mVal('g')}}
let tryckNar=0;function mTryck(fore){const nu=Date.now();if(nu-tryckNar<Math.min(sparrMs,280))return;tryckNar=nu;mSteg(fore)}
function mAngra(){const q=Q(),s=q.steg.pop();if(s){q.lo=s[0];q.hi=s[1]}else{q.lo=0;q.hi=spelare().kort.length}const hade=q.g!=null;q.g=null;if(M&&hade)mVal('g')}
/* Från filmens namn vidare till regissören, så att man slipper leta efter nästa fält */
function vidare(f){const e=f==='t'&&!Q().rg&&(M?M.d.niva:S.niva)!=='medel'&&document.getElementById('mf-rg');if(e)e.focus();return!!e}
function mTag(v){const q=Q(),f=v.startsWith('rg')?'rg':'t',x=forslag(f,q[f])[+v.slice(f.length)];if(x){q[f]=x;const e=document.getElementById('mf-'+f);if(e)e.value=x}mVisaForslag();if(M){mVal(f);mTid()}if(!vidare(f))scrollTo(0,0)}
/* Dra kortet åt vänster för före, åt höger för efter */
let drag=null;
app.addEventListener('pointerdown',e=>{const k=e.target.closest('#svep');if(k&&!drag){drag={id:e.pointerId,k,x:e.clientX,d:0};try{k.setPointerCapture(e.pointerId)}catch{}}});
app.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;drag.d=e.clientX-drag.x;drag.k.style.transform=`translateX(${drag.d}px) rotate(${drag.d/24}deg)`;const v=Math.abs(drag.d)<60?'':drag.d<0?'mfore':'mefter';['mfore','mefter'].forEach(i=>document.getElementById(i)?.classList.toggle('mot',i===v))});
const slapp=e=>{if(!drag||e.pointerId!==drag.id)return;const{d,k}=drag;drag=null;if(e.type==='pointerup'&&Math.abs(d)>=60){mSteg(d<0);if(M)mRita();else rita();navigator.vibrate?.(8)}else{k.style.transform='';['mfore','mefter'].forEach(i=>document.getElementById(i)?.classList.remove('mot'))}};
addEventListener('pointerup',slapp);addEventListener('pointercancel',slapp);
const MA={
  mmed:()=>{M.namn=(document.getElementById('mnamn')?.value.trim()||'Spelare').slice(0,14);spara(NAMN,M.namn);spara('premiaret-rum',M.kod);M.med=true;M.fanns=false;M.lag=undefined;vaken();mSkicka('med',M.namn)},
  mutan:()=>mSkicka('utan'),mlage:v=>mSkicka('lage',v),mniva:v=>mSkicka('niva',v),mavsta:()=>{M.last=true;mSkicka('avsta')},mmal:v=>mSkicka('mal',+v),mtidv:v=>mSkicka('tid',+v),mpack:v=>mSkicka('pack',v),mstart:()=>{vaken();mSkicka('start')},
  mlucka:v=>{M.g=M.d.fas==='utmana'&&M.g===+v?null:+v;if(M.d.fas==='gissa'){M.lo=M.hi=M.g;M.steg=[];mVal('g')}},
  mfore:()=>mTryck(1),mefter:()=>mTryck(0),mangra:()=>mAngra(),
  mlista:()=>{M.allt=!M.allt;spara('premiaret-allt',M.allt)},mmer:()=>{M.mer=!M.mer},
  mtag:v=>mTag(v),
  mvill:()=>mSkicka('vill',!mJag().vill),mvanta:()=>mSkicka('vanta'),
  mklar:()=>{if(Date.now()<(M.lasFran||0))return;if((M.d.fas==='duell'||(M.d.fas==='gissa'&&M.d.niva==='proffs'))&&M.g==null){document.getElementById('mf-ar')?.focus();return}const p=mJag();if(['gissa','duell'].includes(M.d.fas)&&p?.m.length&&!M.sakra&&((M.d.fas==='gissa'&&saknas(M.d.niva,M))||Date.now()-(M.andras||0)<2500)){M.sakra=true;return}clearTimeout(valT);app.classList.remove('skriver');scrollTo(0,0);M.last=true;mSkicka('klar',mSvar(1))},
  mpaus:()=>mSkicka('paus',!M.d.paus),mrost:()=>mSkicka('rost',!M.d.rost),mdue:v=>mSkicka('due',v==='1'),mrevansch:()=>mSkicka('revansch'),mnasta:()=>mSkicka('nasta'),migen:()=>mSkicka('igen'),
  mga:()=>{if(!M.ga){M.ga=true;return}mSkicka('ga');spara('premiaret-rum','');setTimeout(hemIgen,400)},mbyt:()=>{spara('premiaret-rum','');hemIgen()},mhar:()=>location.reload(),
  mlag:v=>{spara('premiaret-rum',M.kod);M.lag=v;M.med=true;M.fanns=false;vaken();mSkicka('med',M.namn,v)},mbytlag:()=>{mSkicka('ga');spara('premiaret-rum','');M.med=false;M.fanns=false;M.lag=undefined}};
/* Claude-sidor får inte nå nätet, så där finns bara spelet på en mobil */
const NAT=!window.claude&&!/claude/.test(location.hostname);
/* Innan något klipp hämtas ska den som startar veta vad det innebär och kunna säga nej. fraga: '' ingen, 'tv' eller 'igen' startar spelet efter svaret, 'val' går tillbaka */
let fraga='';const starta=v=>{const g=las(TV,null);tvStart(v==='igen'&&g?g:null)};
const ut=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const fragaHtml=()=>`<h2>Vill ni ha filmklipp?</h2><div class="val">${b('tvfria','<b>Ja, utan titel</b><span>Trailrar från Vimeo och Wikimedia Commons. Klippet startar direkt, filmens namn visas inte och det är ingen reklam. De andra filmerna får en ledtråd</span>',innerWidth>1000?'class="stor" autofocus':'')}${b('tvja','<b>Ja, också från YouTube</b><span>Då får fler filmer klipp. Där syns filmens namn i några sekunder, så ni tittar i mobilen först, och ibland kommer det reklam. Med YouTube Premium slipper ni den, om ni är inloggade i den här webbläsaren</span>')}${b('tvnej','<b>Nej, med ledtrådar</b><span>Tv:n berättar vad filmen handlar om. Inga klipp hämtas</span>')}</div><p>Den som visar klippet får veta skärmens ip-adress: Vimeo och Wikimedia, och Google om ni väljer YouTube. De kan också spara kakor.</p><p>Säger ni ja godkänner ni ${ut('https://vimeo.com/terms','Vimeos villkor')} och ${ut('om.html','spelets egna villkor')}. Väljer ni YouTube godkänner ni också ${ut('https://www.youtube.com/t/terms','YouTubes villkor')} och har läst ${ut('https://policies.google.com/privacy','Googles integritetspolicy')}.</p><div class="rad liten tyst">${b('tvavbryt','Tillbaka')}</div>`;
const svara=v=>{const f=fraga;fraga='';spara(KLIPPVAL,v);if(f==='val'){/* en spelare som inte längre är vald ska försvinna: ladda om */if((v!=='alla'&&(yt||bioPa))||(v==='nej'&&(vmPa||fri)))return location.reload();bioStart();rita()}else starta(f)};
A.tvfria=()=>svara('fria');A.tvja=()=>svara('alla');A.tvnej=()=>svara('nej');A.tvavbryt=()=>{fraga='';rita()};A.tvval=()=>{fraga='val';rita()};
A.tv=()=>{if(klippVal())starta('tv');else{fraga='tv';rita();scrollTo(0,0)}};A.tvspela=()=>{ytTryckt=Date.now();const k=H?slag(H.klipp):'';if(k==='yt')yt&&yt.playVideo();else if(k&&klar(H.klipp))SP[k].spela()};A.tvigen=()=>{if(klippVal())starta('igen');else{fraga='igen';rita()}};
A.gamed=()=>{const k=(document.getElementById('kod')?.value||'').toUpperCase().replace(/[^A-Z]/g,'');if(k.length===12){history.replaceState(null,'','#'+k);mStart(k)}else{natfel='Koden är tolv bokstäver och står på tv:n.';rita()}};
const natHtml=()=>{const g=las(TV,null),igang=g&&HELKOD.test(g.kod)&&Array.isArray(g.hog)&&Array.isArray(g.sp)&&g.sp.length&&Date.now()-g.nar<216e5,stor=innerWidth>1000?'class="stor" autofocus':'';return`${natfel?`<p role="alert"><b>${esc(natfel)}</b></p>`:''}
 <div class="val">${igang?b('tvigen','<b>Fortsätt spelet '+esc(visaKod(g.kod))+'</b><span>Samma spelare, ingen behöver skanna igen</span>',stor):''}
 ${b('tv',igang?'<b>Starta ett nytt spel</b><span>Ny kod, alla skannar igen</span>':'<b>Den här skärmen är tv:n</b><span>Tv eller dator som alla ser</span>',igang?'':stor)}
 <div class="gm"><label for="kod">Koden på tv:n</label><div class="nam"><input id="kod" maxlength="14" placeholder="ABCD EFGH IJKL" autocapitalize="characters" autocomplete="off">${b('gamed','Gå med')}</div></div>
 ${b('en','<b>Spela på en mobil</b><span>Mobilen går runt i soffan, ingen tv behövs</span>')}</div>
 <div class="rad liten tyst">${klippVal()?b('tvval',{fria:'Filmklipp är på, utan titel',alla:'Filmklipp är på, också från YouTube',nej:'Filmklipp är av'}[klippVal()]):''}<a class="lank" href="om.html">Villkor och integritet</a></div>`};
A.en=()=>{S.en=true};A.ater=()=>{S.en=false};

function rita(){app.className='';app.innerHTML=V[S.fas]();mFyll(S.film);if(S.fas==='gissa')satt('msnart',saknas(S.niva,S));spara(K,S)}
app.addEventListener('click',e=>{const k=e.target.closest('[data-a]');if(!k||k.disabled)return;const f=S.fas,id=k.id;if(k.dataset.a!=='sluta')sluta=0;if(M){if(!vaknat){vaknat=true;vaken()}if(k.dataset.a!=='mga')M.ga=false;MA[k.dataset.a]?.(k.dataset.v);mRita();document.getElementById(id)?.focus({preventScroll:true});return}
  /* den stora knappen ligger på samma ställe i varje steg, så ett dubbeltryck får inte hoppa över nästa */
  if(k.classList.contains('go')&&Date.now()<sparr)return;A[k.dataset.a](k.dataset.v);if(k.dataset.a.startsWith('tv')||M)return;if(k.dataset.a==='mtag'){satt('msnart',saknas(S.niva,S));spara(K,S);return}rita();if(S.fas!==f){sparr=Date.now()+sparrMs;scrollTo(0,0)}else document.getElementById(id)?.focus({preventScroll:true})});
/* Enter gör det knappen bredvid gör */
app.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const k={kod:'gamed',mnamn:'mmed'}[e.target.id];if(k)document.getElementById(k)?.click();else if(e.target.dataset.f&&!vidare(e.target.dataset.f)){e.target.blur();scrollTo(0,0)}});
/* Fältet flyttas högst upp när man skriver, så att förslagen syns ovanför tangentbordet */
app.addEventListener('focusin',e=>{const id=e.target.id;if(!e.target.dataset.f)return;app.classList.add('skriver');setTimeout(()=>{const f=document.getElementById(id);if(f&&f===document.activeElement)scrollTo(0,f.parentNode.getBoundingClientRect().top+pageYOffset-12)},300)});
app.addEventListener('input',e=>{if(e.target.dataset.f){if(e.target.dataset.f==='ar'){const v=M.ar=e.target.value=e.target.value.replace(/\D/g,'').slice(0,4);M.g=arOk(v)?0:null;if(M.g===0&&!M.t)document.getElementById('mf-t')?.focus()}else Q()[e.target.dataset.f]=e.target.value;mVisaForslag();if(M){mVal(e.target.dataset.f);mTid()}else{satt('msnart',saknas(S.niva,S));spara(K,S)}return}if(e.target.id==='mnamn'){M.namn=e.target.value;return}if(e.target.dataset.n){S.namn[e.target.dataset.n]=e.target.value;spara(K,S)}});
const kor=d=>{S=d?.S??las(K,null)??start();/* ett spel med äldre regler går inte att fortsätta, men namnen följer med */if(S.v!==3||!V[S.fas])S={...start(),namn:Array.isArray(S.namn)&&S.namn.length?S.namn.slice(0,6).map(String):start().namn};if(!PACK[S.pack])S.pack='kanda';if(!NIVA[S.niva]||S.niva==='proffs')S.niva='latt';if(!malen('tur').includes(S.mal))S.mal=10;const k=location.hash.slice(1).toUpperCase();if(NAT&&HELKOD.test(k))mStart(k);else{try{rita()}catch{S=start();rita()}if(NAT&&Math.min(innerWidth,innerHeight)>500)bioStart()}};
window.claude?.hot?.snapshot(()=>({S}));
window.claude?.hot?.ready?window.claude.hot.ready(kor):kor(window.claude?.hot?.data);
window.__prov={anslut:(kod,pa)=>anslut(servern(kod),kod,pa||(()=>{})),sparr:ms=>{sparrMs=ms;sparr=0},rita:()=>tvRita(),yt:()=>yt,fel:()=>{Object.keys(ytFel).forEach(k=>delete ytFel[k]);spara(SPARRAT,{})},F,get S(){return S},get H(){return H},get M(){return M},ratt,rattTitel,rattRegi,forslag};
}
