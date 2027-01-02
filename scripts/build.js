const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

// Only these files are published. Tests, scripts, and configuration stay in the repository.
const files = [
  'index.html',
  '404.html',
  'style.css',
  'script.js',
  'icons.svg',
  'favicon.svg',
  'apple-touch-icon.png',
  'social-preview.png',
  'robots.txt',
  'sitemap.xml'
];
const projectFileTypes = new Set(['.html', '.js', '.svg', '.webp', '.jpg', '.png', '.pdf', '.mp4']);

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const file of files) {
  const source = path.join(root, file);

  if (!fs.existsSync(source)) {
    throw new Error(`Missing required source file: ${file}`);
  }

  fs.copyFileSync(source, path.join(dist, file));
}

fs.cpSync(path.join(root, 'projects'), path.join(dist, 'projects'), {
  recursive: true,
  filter: source => fs.statSync(source).isDirectory() || projectFileTypes.has(path.extname(source).toLowerCase())
});

console.log('Build complete. Public site files copied to dist/.');
