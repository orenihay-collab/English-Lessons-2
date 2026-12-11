// Local deploy console server:  node serve.js [port]
//   /            deploy console (version, copy buttons, live preview)
//   /app         the built app (dist/Index.html)
//   /dist/...    built files (Code.gs, Media.gs, Index.html, deploy/MEDIA/..., zip, version.json)
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname, dist = path.join(root, 'dist');
const T = { '.html': 'text/html; charset=utf-8', '.gs': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.zip': 'application/zip', '.js': 'text/javascript; charset=utf-8' };
function send(res, fp, extra) {
  if (!fp || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, Object.assign({ 'content-type': T[path.extname(fp)] || 'application/octet-stream', 'cache-control': 'no-store', 'content-length': fs.statSync(fp).size }, extra || {}));
  fs.createReadStream(fp).pipe(res);
}
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/' || u === '/console') return send(r, path.join(root, 'console', 'index.html'));
  if (u === '/app') return send(r, path.join(dist, 'Index.html'));
  if (u.startsWith('/dist/')) {
    const fp = path.join(dist, u.slice(6));
    if (!fp.startsWith(dist)) { r.writeHead(403); return r.end(); }
    return send(r, fp, u.endsWith('.zip') ? { 'content-disposition': 'attachment; filename="' + path.basename(fp) + '"' } : null);
  }
  if (u === '/media-list') {
    const base = path.join(dist, 'deploy', 'MEDIA'), out = [];
    (function walk(d, pre) { if (!fs.existsSync(d)) return; for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (fs.statSync(p).isDirectory()) walk(p, pre + n + '/'); else out.push({ path: pre + n, kb: Math.round(fs.statSync(p).size / 1024) }); } })(base, '');
    r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return r.end(JSON.stringify(out));
  }
  r.writeHead(404); r.end('not found');
}).listen(+process.argv[2] || 8791, () => console.log('Deploy console on http://localhost:' + (+process.argv[2] || 8791)));
