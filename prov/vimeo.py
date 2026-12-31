# En låtsad player.vimeo.com som svarar på samma meddelanden som den riktiga, så att Vimeos eget bibliotek kan provas utan internet.
# window.__v styrs från proven. LJUD spelar ett riktigt ljud, så att webbläsarens regler för ljud gäller
SIDA="""<!DOCTYPE html><body style="margin:0;background:#246;color:#fff;font:40px sans-serif">Vimeo<script>
let id=+location.pathname.split('/').pop(),s='stopp',bas=0,nar=0,L=null;const V=window.__v={logg:[],sparr:[],tyst:false,seg:120,hopp:0,tappa:false,sena:0,frag:location.search};
const t=()=>s==='spela'?bas+(Date.now()-nar)/1000:bas,ut=x=>parent.postMessage(JSON.stringify(x),'*'),H=(e,d)=>ut({event:e,data:d||{seconds:t(),percent:t()/130,duration:130}}),fel=(m,n)=>ut({event:'error',data:{method:m,name:n,message:n}});
addEventListener('message',e=>{let d=e.data;if(typeof d==='string')d=JSON.parse(d);const m=d.method,v=d.value,ja=x=>ut({method:m,value:x});V.logg.push(m+(v===undefined?'':':'+JSON.stringify(v)));
 if(m==='loadVideo'){const g=t();if(V.sena)[0,.25,.5].forEach((x,i)=>setTimeout(()=>H('timeupdate',{seconds:g+x,percent:.1,duration:130}),20+i*30));s='stopp';bas=0;const n=typeof v==='object'?v.id:v;return setTimeout(()=>{if(V.sparr.includes(n))return fel(m,'PrivacyError');id=n;ja(n);H('loaded',{id:n})},V.seg)}
 if(m==='setCurrentTime'){if(V.tappa)return;const gor=()=>{bas=v;nar=Date.now();ja(v);H('timeupdate')};return V.hopp<0?V.slapp=gor:setTimeout(gor,V.hopp)}
 if(m==='play'){const igang=()=>{s='spela';nar=Date.now();ja();H('play')};if(V.tyst)return fel(m,'NotAllowedError');return L?L.play().then(igang).catch(x=>fel(m,x.name)):igang()}
 if(m==='pause'){bas=t();s='stopp';if(L)L.pause();ja();return H('pause')}
 if(m==='setVolume'){V.vol=v;if(L)L.volume=v*.04;return ja(v)}
 ja(v)});
setInterval(()=>{V.id=id;V.t=t();V.s=s;if(s==='spela'){if(t()>=130){bas=130;s='stopp';return H('ended')}H('timeupdate')}},200);setTimeout(()=>ut({event:'ready'}),window.__sen||60)</script>"""
LJUD="""<script>const n=8000*60,b=new Uint8Array(44+n),w=new DataView(b.buffer),x=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));x(0,'RIFF');w.setUint32(4,36+n,true);x(8,'WAVEfmt ');w.setUint32(16,16,true);w.setUint16(20,1,true);w.setUint16(22,1,true);w.setUint32(24,8000,true);w.setUint32(28,8000,true);w.setUint16(32,1,true);w.setUint16(34,8,true);x(36,'data');w.setUint32(40,n,true);for(let i=0;i<n;i++)b[44+i]=128+20*Math.sin(i/3);L=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));L.volume=.04</script>"""
