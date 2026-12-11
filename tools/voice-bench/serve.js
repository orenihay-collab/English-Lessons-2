// Static server for the voice bench (with Range support so audio durations/seek work): node serve.js [port]
const h=require('http'),f=require('fs'),p=require('path');const root=__dirname;
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.mp3':'audio/mpeg','.css':'text/css'};
h.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const fp=p.join(root,u);
 if(!fp.startsWith(root)||!f.existsSync(fp)||f.statSync(fp).isDirectory()){r.writeHead(404);return r.end('not found');}
 const size=f.statSync(fp).size,hd={'content-type':T[p.extname(fp)]||'application/octet-stream','cache-control':'no-store','accept-ranges':'bytes'};
 const m=/bytes=(\d*)-(\d*)/.exec(q.headers.range||'');
 if(m){const s=m[1]?+m[1]:0,e=m[2]?+m[2]:size-1;r.writeHead(206,{...hd,'content-range':`bytes ${s}-${e}/${size}`,'content-length':e-s+1});return f.createReadStream(fp,{start:s,end:e}).pipe(r);}
 r.writeHead(200,{...hd,'content-length':size});f.createReadStream(fp).pipe(r);
}).listen(+process.argv[2]||8792);
