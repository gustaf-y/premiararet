const A=require('aedes'),a=(A.Aedes?new A.Aedes():A()),h=require('http').createServer(),w=require('ws'),fs=require('fs');
new w.WebSocketServer({server:h}).on('connection',c=>a.handle(w.createWebSocketStream(c)));h.listen(8899);
require('http').createServer((q,r)=>{let f=q.url.split('?')[0];if(f==='/')f='/index.html';const p=__dirname+'/../docs'+f;if(!fs.existsSync(p)){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('.js')?'text/javascript':'text/html; charset=utf-8');r.end(fs.readFileSync(p))}).listen(8898);
