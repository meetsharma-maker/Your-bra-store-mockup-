// Builds the mockup into one standalone page: dist/index.html
// shell.html (store theme) + app.css + data.js, nr.js, colmeta.js, core.js, ui.js
const fs = require('fs'), path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');

let shell = src('shell.html');
const css = src('app.css');
const js = ['data.js', 'nr.js', 'colmeta.js', 'core.js', 'ui.js'].map(src).join('\n');

if (!shell.includes('<!--APP-->')) throw new Error('APP marker missing in src/shell.html');
// search + collection pages are built by the app itself: drop the unused page templates
shell = shell.replace(/<template id="tpl-(search|coll)"[\s\S]*?<\/template>/g, '');
shell = shell.replace('</head>', () => `<style id="ais-app-css">\n${css}\n</style>\n</head>`);
shell = shell.replace('<!--APP-->', () => `<script>\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`);

fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), shell);
console.log('built dist/index.html', (shell.length / 1024).toFixed(0) + ' KB');
