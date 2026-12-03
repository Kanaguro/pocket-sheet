// Glues src/ back into one self-contained index.html (what the artifact and the APK use).
// Usage: node build.js   ->  writes www/index.html
const fs = require('fs'), path = require('path');
const S = p => fs.readFileSync(path.join(__dirname, 'src', p), 'utf8');
const jsDir = path.join(__dirname, 'src', 'js');
const js = fs.readdirSync(jsDir).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(jsDir, f), 'utf8')).join('');
new Function(js); // syntax check: throws on a broken edit
let out = S('shell.html')
  .replace('<!--@css-->', () => S('styles.css').replace(/url\(fonts\/([\w.-]+\.woff2)\)/g, (_, f) => 'url(data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, 'src', 'fonts', f)).toString('base64') + ')'))
  .replace(/<!--@data:([a-z0-9]+)-->/g, (_, id) => { const t = S('data/' + id + '.json'); JSON.parse(t); return t; })
  .replace('<!--@js-->', () => js);
fs.mkdirSync(path.join(__dirname, 'www'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'www', 'index.html'), out);
console.log('wrote www/index.html (' + out.length + ' bytes)');
