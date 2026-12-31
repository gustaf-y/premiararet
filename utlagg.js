// Gör den version som läggs ut: samma spel, men tolkat för gamla tv-webbläsare (Chrome 68 och uppåt)
const fs=require('fs'),es=require('./node_modules/esbuild'),t='chrome68';
let h=fs.readFileSync('index.html','utf8');
const js=(s,m)=>es.transformSync(s,{loader:'js',target:t,minifyWhitespace:!!m,charset:'utf8'}).code,css=s=>es.transformSync(s,{loader:'css',target:t,charset:'utf8'}).code;
h=h.replace(/<script>([\s\S]*?)<\/script>/g,(_,s)=>'<script>\n'+js(s)+'</script>').replace(/<style>([\s\S]*?)<\/style>/g,(_,s)=>'<style>\n'+css(s)+'</style>');
// ingen egen flexlucka i gamla webbläsare: lägg marginaler i stället
h=h.replace('</head>',`<script>(function(){try{var d=document.createElement('div');d.style.cssText='display:flex;flex-direction:column;row-gap:1px;position:absolute';d.appendChild(document.createElement('i'));d.appendChild(document.createElement('i'));document.documentElement.appendChild(d);if(d.scrollHeight!==1)document.documentElement.className='nogap';d.parentNode.removeChild(d)}catch(e){}})()</script><style>.nogap main.tv>*{margin-bottom:2vh}.nogap .rad>*,.nogap .tvnamn>*,.nogap .st>*,.nogap .nam>*{margin:0 8px 8px 0}.nogap .mtopp>*,.nogap .kort>*{margin-right:12px}.nogap .ruta>*{margin-right:.3vw}</style></head>`);
fs.rmSync('docs',{recursive:true,force:true});fs.mkdirSync('docs');
fs.writeFileSync('docs/index.html',h);
fs.writeFileSync('docs/mqtt.min.js','self.globalThis=self.globalThis||self;'+js(fs.readFileSync('node_modules/mqtt/dist/mqtt.min.js','utf8'),1));
fs.writeFileSync('docs/vimeo.min.js',js(fs.readFileSync('node_modules/@vimeo/player/dist/player.min.js','utf8'),1));
fs.writeFileSync('docs/qrcode.js',js(fs.readFileSync('node_modules/qrcode-generator/qrcode.js','utf8'),1));
const kvar=fs.readdirSync('docs').map(f=>[f,(fs.readFileSync('docs/'+f,'utf8').match(/\?\.[a-zA-Z_$([]|[^?]\?\?[^?]/g)||[]).slice(0,3)]);console.log(JSON.stringify(kvar));
fs.writeFileSync('docs/.nojekyll','');fs.copyFileSync('om.html','docs/om.html');
const lic=p=>{const d='node_modules/'+p,f=fs.readdirSync(d).find(x=>/^licen[sc]e/i.test(x));return p+' '+require('./'+d+'/package.json').version+'\n\n'+(f?fs.readFileSync(d+'/'+f,'utf8'):'MIT, '+JSON.stringify(require('./'+d+'/package.json').author))};
// de fria trailrarna, med länk till sidan där det står varför de är fria
const fria=fs.readFileSync('filmer.txt','utf8').split('\n').filter(l=>l&&l[0]!=='#').map(l=>l.split('|')).reduce((ut,r)=>ut.concat((r[6].match(/fri:[^@]+/g)||[]).map(k=>r[0]+', '+r[1]+'\nhttps://commons.wikimedia.org/wiki/File:'+encodeURIComponent(k.split('/').pop()))),[]);
fs.writeFileSync('docs/licenser.txt',['mqtt','qrcode-generator','@vimeo/player'].map(lic).concat('Libre Franklin\n\n'+fs.readFileSync('typsnitt/LICENS.txt','utf8'),'Trailrar från Wikimedia Commons, märkta public domain\n\n'+fria.join('\n')).join('\n\n----\n\n'));
