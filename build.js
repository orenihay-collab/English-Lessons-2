// Build: inline CSS + JS into a single dist/Index.html (Google Apps Script HtmlService friendly)
const fs = require('fs'), path = require('path');
const root = __dirname, src = path.join(root, 'src');
const order = ['data', 'art', 'audio', 'store', 'engine', 'ui', 'activities', 'stories', 'games', 'parent', 'main'];
const css = fs.readFileSync(path.join(src, 'css', 'app.css'), 'utf8');
const js = order.map(n => '/* ==== ' + n + '.js ==== */\n' + fs.readFileSync(path.join(src, 'js', n + '.js'), 'utf8')).join('\n;\n');
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 13);
html = html.replace('/*@@CSS@@*/', () => css).replace('/*@@JS@@*/', () => 'window.EA_BUILD="3.0.0-' + stamp + '";\n' + js.replace(/<\/script/gi, '<\\/script'));
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'Index.html'), html);
for (const f of ['Code.gs', 'Media.gs']) fs.copyFileSync(path.join(root, 'gas', f), path.join(root, 'dist', f));
console.log('Built dist/Index.html', html.length, 'chars · build 3.0.0-' + stamp);
