// Build: inline CSS + JS into a single dist/Index.html (Google Apps Script HtmlService friendly)
// Usage:  node build.js "מה השתנה"   -> bumps the version (3.0.N), stamps every file, refreshes dist/deploy + zip
//         node build.js --same         -> rebuild without a new version number
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = __dirname, src = path.join(root, 'src'), dist = path.join(root, 'dist'), dep = path.join(dist, 'deploy');
const args = process.argv.slice(2), same = args.includes('--same'), note = args.filter(a => a !== '--same').join(' ').trim();

const vf = path.join(root, 'version.json'), V = JSON.parse(fs.readFileSync(vf, 'utf8'));
if (!same) {
  const p = V.current.split('.').map(Number); p[2]++;
  V.current = p.join('.');
  V.history.unshift({ version: V.current, date: new Date().toISOString().slice(0, 10), notes: note || 'עדכון' });
}
const now = new Date(), stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 13), ver = V.current;
V.build = stamp; V.builtAt = now.toISOString();
fs.writeFileSync(vf, JSON.stringify(V, null, 1));

const order = ['data', 'art', 'content', 'audio', 'store', 'engine', 'ui', 'activities', 'stories', 'games', 'placement', 'parent', 'main'];
const css = fs.readFileSync(path.join(src, 'css', 'app.css'), 'utf8');
const js = order.map(n => '/* ==== ' + n + '.js ==== */\n' + fs.readFileSync(path.join(src, 'js', n + '.js'), 'utf8')).join('\n;\n');
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
html = html.replace('/*@@CSS@@*/', () => css).replace('/*@@JS@@*/', () => 'window.EA_BUILD="' + ver + '";\n' + js.replace(/<\/script/gi, '<\\/script'));
html = html.replace(/^<!DOCTYPE html>/i, '<!DOCTYPE html>\n<!-- English Adventure v' + ver + ' · build ' + stamp + ' -->');
fs.mkdirSync(dep, { recursive: true });
fs.writeFileSync(path.join(dist, 'Index.html'), html);

for (const f of ['Code.gs', 'Media.gs']) {
  let s = fs.readFileSync(path.join(root, 'gas', f), 'utf8');
  s = '// English Adventure v' + ver + ' · build ' + stamp + '\n' + s.replace(/var API_VERSION = '[^']*';/, "var API_VERSION = '" + ver + "';");
  fs.writeFileSync(path.join(dist, f), s);
}

for (const f of ['Index.html', 'Code.gs', 'Media.gs']) fs.copyFileSync(path.join(dist, f), path.join(dep, f));
if (fs.existsSync(path.join(dep, 'INSTALL.md'))) fs.copyFileSync(path.join(dep, 'INSTALL.md'), path.join(dist, 'INSTALL.md'));
fs.writeFileSync(path.join(dep, 'CHANGELOG.md'), '# היסטוריית גרסאות — English Adventure\n\n' + V.history.map(h => '## ' + h.version + ' — ' + h.date + '\n- ' + h.notes + '\n').join('\n'));
fs.writeFileSync(path.join(dist, 'version.json'), JSON.stringify(V, null, 1));
const zip = path.join(dist, 'English-Adventure-deploy.zip');
if (fs.existsSync(zip)) fs.unlinkSync(zip);
cp.spawnSync('powershell', ['-NoProfile', '-Command', `Compress-Archive -Path '${dep}\\*' -DestinationPath '${zip}'`], { stdio: 'ignore' });
console.log('Built v' + ver + ' · build ' + stamp + ' · Index.html ' + html.length + ' chars' + (fs.existsSync(zip) ? ' · zip ok' : ' · zip FAILED'));
