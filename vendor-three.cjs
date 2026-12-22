// Copies the Three.js build into the app's assets so the game runs fully offline.
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'node_modules', 'three', 'build');
const dst = path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'www', 'vendor');
fs.mkdirSync(dst, { recursive: true });
for (const f of fs.readdirSync(src)) if (/^three\.(module|core)(\.min)?\.js$/.test(f)) fs.copyFileSync(path.join(src, f), path.join(dst, f));
if (!fs.existsSync(path.join(dst, 'three.module.js'))) { console.error('three.module.js not found'); process.exit(1); }
console.log('Three.js vendored to', dst);
