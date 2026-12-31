// The Christmas Feud: tiny server with no dependencies. It passes messages between the big screen and the two phones.
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const PORT = process.env.PORT || 3000;
const page = f => fs.readFileSync(path.join(__dirname, f));
const vote = require('./vote.js');
const files = { '/': page('index.html'), '/p': page('phone.html'), '/host': page('host.html'), '/vote': page('vote.html'), '/results': page('results.html') };
const assets = { '/questions.js': [page('questions.js'), 'text/javascript'], '/fonts.css': [page('fonts.css'), 'text/css'], '/results.js': [page('results.js'), 'text/javascript'] };
// The recorded voice of the opening
const VO = path.join(__dirname, 'vo');
fs.readdirSync(VO).forEach(f => { const type = { '.mp3': 'audio/mpeg', '.js': 'text/javascript' }[path.extname(f)]; if (type) assets['/vo/' + f] = [fs.readFileSync(path.join(VO, f)), type]; });
// Guest photos: photos/garen.jpg, photos/ani.png ... The file name is the guest's English name.
const PICS = path.join(__dirname, 'photos'), MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const photos = () => { const m = {}; try { fs.readdirSync(PICS).forEach(f => { const e = path.extname(f).toLowerCase(); if (MIME[e]) m[path.basename(f, path.extname(f)).trim().toLowerCase()] = { file: path.join(PICS, f), type: MIME[e] }; }); } catch {} return m; };
const rooms = new Map(); // code -> { key, state, full, seq, seen, clients:Set<{res,who}> }. 'full' has the answers: only the host page ('ctl') gets it.

const room = code => {
  if (!rooms.has(code)) { if (rooms.size > 500) return null; rooms.set(code, { key: null, state: null, full: null, seq: 0, seen: Date.now(), clients: new Set() }); }
  const r = rooms.get(code); r.seen = Date.now(); return r;
};
const send = (c, type, data) => c.res.write(`data: ${JSON.stringify({ type, data })}\n\n`);
const presence = r => { const n = [0, 1, 'ctl'].map(t => [...r.clients].filter(c => c.who === String(t)).length); r.clients.forEach(c => c.who === 'host' && send(c, 'phones', n)); };
const lanIps = () => Object.values(os.networkInterfaces()).flat().filter(i => i.family === 'IPv4' && !i.internal).map(i => i.address)
  .sort((a, b) => rank(a) - rank(b));
const rank = ip => ip.startsWith('192.168.56.') ? 5 : ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : ip.startsWith('172.') ? 3 : 4;
const end = (res, code, body = '', type = 'text/plain') => { res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(body); };

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), code = u.searchParams.get('r') || '';
  if (req.method === 'GET' && files[u.pathname]) return end(res, 200, files[u.pathname], 'text/html');
  if (req.method === 'GET' && assets[u.pathname]) return end(res, 200, ...assets[u.pathname]);
  if (u.pathname.startsWith('/api/')) return vote.handle(req, res, u, end);
  if (u.pathname === '/health') return end(res, 200, 'ok');
  if (u.pathname === '/info') return end(res, 200, JSON.stringify({ ips: lanIps(), port: PORT, photos: Object.keys(photos()) }), 'application/json');
  if (req.method === 'GET' && u.pathname === '/photo') {
    const all = photos(), n = u.searchParams.get('n') || '';
    if (!Object.hasOwn(all, n)) return end(res, 404, 'Not found');
    return fs.readFile(all[n].file, (e, b) => { if (e) return end(res, 404, 'Not found'); res.writeHead(200, { 'Content-Type': all[n].type, 'X-Robots-Tag': 'noindex', 'Cache-Control': 'private, max-age=600' }); res.end(b); });
  }
  if (!/^[A-Z0-9]{4,8}$/.test(code)) return end(res, 404, 'Not found');

  if (req.method === 'GET' && u.pathname === '/events') {
    const who = u.searchParams.get('c'), key = u.searchParams.get('k'), r = room(code);
    if (!r || !['host', 'ctl', '0', '1'].includes(who) || r.clients.size > 20) return end(res, 400, 'Bad request');
    if (who === 'host') { if (r.key && r.key !== key) return end(res, 403, 'Room is taken'); r.key = key; }
    if (who === 'ctl' && (!r.key || r.key !== key)) return end(res, 403, 'No');
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no', Connection: 'keep-alive' });
    const c = { res, who }; r.clients.add(c);
    res.write('retry: 1500\n\n');
    if (who === 'ctl') { if (r.full) send(c, 'full', r.full); }
    else if (who !== 'host' && r.state) send(c, 'state', r.state);
    presence(r);
    req.on('close', () => { r.clients.delete(c); presence(r); });
    return;
  }
  if (req.method === 'POST' && u.pathname === '/send') {
    let b = '';
    req.on('data', d => { b += d; if (b.length > 20000) req.destroy(); });
    req.on('end', () => {
      let m; try { m = JSON.parse(b); } catch { return end(res, 400, 'Bad request'); }
      const r = room(code); if (!r || !m) return end(res, 400, 'Bad request');
      if (m.c === 'host') {
        if (!r.key || r.key !== m.k) return end(res, 403, 'No');
        if (m.n > r.seq) { r.seq = m.n; r.state = m.state; r.full = m.full; r.clients.forEach(c => c.who === 'ctl' ? send(c, 'full', m.full || null) : c.who !== 'host' && send(c, 'state', m.state)); }
      } else if (m.c === 'ctl') {
        if (!r.key || r.key !== m.k) return end(res, 403, 'No');
        r.clients.forEach(c => c.who === 'host' && send(c, 'ctl', { do: String(m.do), v: String(m.v ?? '').slice(0, 90) }));
      } else if (m.c === 0 || m.c === 1) {
        r.clients.forEach(c => c.who === 'host' && send(c, 'phone', { t: m.c, do: String(m.do), v: String(m.v ?? '').slice(0, 60) }));
      }
      end(res, 204);
    });
    return;
  }
  end(res, 404, 'Not found');
}).listen(PORT, '0.0.0.0', () => {
  console.log(`\n  The Christmas Feud is running.\n  Big screen:  http://localhost:${PORT}\n  Phones join with the QR codes on the big screen (same Wi-Fi).\n`);
});
setInterval(() => rooms.forEach((r, k) => { r.clients.forEach(c => c.res.write(': ping\n\n')); if (!r.clients.size && Date.now() - r.seen > 12 * 3600e3) rooms.delete(k); }), 15000);
