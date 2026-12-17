const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const jobs=JSON.parse(process.argv[2]);
const srv=http.createServer((q,s)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});s.end(d)})}).listen(8767,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader']});
for(const j of jobs){const p=await b.newPage({viewport:{width:1600,height:900}});
await p.goto('http://localhost:8767/interieur.html?'+j.q);await p.waitForFunction(()=>window.__done,null,{timeout:30000});
const r=await p.evaluate(()=>window.__done);console.log(j.out,JSON.stringify({tris:r.tris,calls:r.calls,err:r.err,named:(r.named||[]).filter(n=>/^[A-Z]/.test(n)).slice(0,40)}));await p.screenshot({path:j.out});await p.close();}
await b.close();srv.close();});
