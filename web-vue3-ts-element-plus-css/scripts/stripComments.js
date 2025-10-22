const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const exts = ['.ts', '.js', '.vue', '.scss', '.css', '.html', '.json', '.tsx', '.jsx', '.md', '.sass', '.less', '.svg'];

function isBinary(filename) {
  const txtExt = ['.png', '.jpg', '.jpeg', '.gif', '.ico', '.woff', '.woff2', '.ttf'];
  return txtExt.includes(path.extname(filename).toLowerCase());
}

function stripContent(src) {
  // remove /* ... */ block comments
  src = src.replace(/\/\*[\s\S]*?\*\//g, '');
  // remove HTML comments <!-- ... -->
  src = src.replace(/<!--([\s\S]*?)-->/g, '');
  return src;
}

function walk(dir) {
  const items = fs.readdirSync(dir);
  for (const it of items) {
    const full = path.join(dir, it);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (['node_modules', 'dist', 'target', '.git'].includes(it)) continue;
      walk(full);
    } else if (stat.isFile()) {
      const ext = path.extname(it).toLowerCase();
      if (exts.includes(ext) && !isBinary(full)) {
        try {
          let content = fs.readFileSync(full, 'utf8');
          const stripped = stripContent(content);
          if (stripped !== content) {
            fs.writeFileSync(full, stripped, 'utf8');
            console.log('Stripped:', full);
          }
        } catch (e) {
          console.error('Failed to process', full, e.message);
        }
      }
    }
  }
}

console.log('Starting strip comments in', root);
walk(path.join(root, 'src'));
walk(path.join(root, 'public'));
// also strip vite.config.ts and files at root
const extra = ['vite.config.ts', 'index.html', 'README.md'];
for (const f of extra) {
  const full = path.join(root, f);
  if (fs.existsSync(full)) {
    try {
      let content = fs.readFileSync(full, 'utf8');
      const stripped = stripContent(content);
      if (stripped !== content) {
        fs.writeFileSync(full, stripped, 'utf8');
        console.log('Stripped:', full);
      }
    } catch (e) {
      console.error('Failed to process', full, e.message);
    }
  }
}
console.log('Done.');
