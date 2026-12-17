const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,s)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});s.end(d)})}).listen(8765,async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader']});const p=await b.newPage({viewport:{width:900,height:600}});
await p.goto('http://localhost:8765/viewer.html');await p.waitForFunction(()=>window.__done,null,{timeout:20000});
console.log(JSON.stringify(await p.evaluate(()=>window.__done)));await p.screenshot({path:'/mnt/project-files/blender/test_bureau_threejs.png'});await b.close();srv.close();});
