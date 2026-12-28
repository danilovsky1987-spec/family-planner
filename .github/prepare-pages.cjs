const fs = require('node:fs');
const { createHash } = require('node:crypto');

const apiKey = process.env.FIREBASE_WEB_API_KEY;
if (!/^AIza[A-Za-z0-9_-]{30,}$/.test(apiKey || '')) {
  throw Error('Missing Firebase web configuration');
}
const config = {
  owner: 'DkF6d0fmnfaWOUzI7X7q85IqwYU2',
  databaseURL: 'https://family-planner-8bdba-default-rtdb.europe-west1.firebasedatabase.app',
  apiKey
};

const source = fs.readFileSync('index.html', 'utf8');
const placeholder = 'const cloudConfig={"owner":"","apiKey":"","databaseURL":""};';
if (!source.includes(placeholder) || !source.includes('let rows=[];') || source.includes('importDecemberTasks')) {
  throw Error('Expected a clean offline app');
}
const html = source.replace(placeholder, () => 'const cloudConfig=' + JSON.stringify(config) + ';');
const assets = ['icon-180.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'jsQR.js', 'jsQR-LICENSE.txt'];
const worker = fs.readFileSync('sw.js', 'utf8');
const cacheMarker = /cacheName=prefix\+'[a-f0-9]{16}'/;
if (!cacheMarker.test(worker)) throw Error('Missing service worker cache version');
const hash = createHash('sha256').update(worker).update(html);
for (const asset of assets) hash.update(fs.readFileSync(asset));
const version = hash.digest('hex').slice(0, 16);

fs.mkdirSync('_site', { recursive: true });
fs.writeFileSync('_site/index.html', html);
fs.writeFileSync('_site/sw.js', worker.replace(cacheMarker, "cacheName=prefix+'" + version + "'"));
for (const asset of assets) fs.copyFileSync(asset, '_site/' + asset);
