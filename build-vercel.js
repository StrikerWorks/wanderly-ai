import fs from 'fs';
const outDir = '.vercel/output';
if (fs.existsSync(outDir)) { fs.rmSync(outDir, { recursive: true, force: true }); }
fs.mkdirSync(outDir + '/static', { recursive: true });
fs.cpSync('dist/client', outDir + '/static', { recursive: true });
const funcDir = outDir + '/functions/index.func';
fs.mkdirSync(funcDir, { recursive: true });
fs.cpSync('dist/server', funcDir, { recursive: true });
fs.writeFileSync(funcDir + '/index.js', `
import server from './server.js';

export default async function (req, res) {
  try {
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
    const url = new URL(req.url || '/', \`\${protocol}://\${host}\`);
    
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (Array.isArray(value)) {
        value.forEach(v => headers.append(key, v));
      } else if (value) {
        headers.set(key, value);
      }
    }

    const init = {
      method: req.method,
      headers,
    };

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      init.body = req;
      init.duplex = 'half';
    }

    const webRequest = new Request(url, init);
    const webResponse = await server.fetch(webRequest, process.env, {});
    
    res.statusCode = webResponse.status;
    webResponse.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });

    if (webResponse.body) {
      const reader = webResponse.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(value);
      }
    }
    res.end();
  } catch (err) {
    console.error(err);
    res.statusCode = 500;
    res.end('Internal Server Error');
  }
}
`.trim());
fs.writeFileSync(funcDir + '/.vc-config.json', JSON.stringify({
  runtime: 'nodejs20.x',
  handler: 'index.js',
  launcherType: 'Nodejs'
}, null, 2));
fs.writeFileSync(funcDir + '/package.json', JSON.stringify({
  type: 'module'
}, null, 2));
fs.writeFileSync(outDir + '/config.json', JSON.stringify({
  version: 3,
  routes: [
    { handle: 'filesystem' },
    { src: '/(.*)', dest: '/index' }
  ]
}, null, 2));
