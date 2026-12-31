// The family vote. Answers are kept in DATA_DIR/votes.json. Only the results page, opened with Zaven's private link, can read them.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { all, GUESTS } = require('./questions.js');
const DIR = process.env.DATA_DIR || path.join(__dirname, 'data'), FILE = path.join(DIR, 'votes.json');
// Fingerprint of Zaven's private results link. The link itself is not in this repo and cannot be worked out from this.
// Setting SURVEY_KEY replaces it.
const OWNER = 'e674105723e42db0da5df81672d796a23b280e8309b439b933b5746e468ad8fa';
const MAX = 150, clean = s => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
const bank = all().map(q => ({ id: q.id, q: q.q, h: q.h || 0, o: q.h ? q.a.map(a => ({ en: a.en, ar: a.ar })) : GUESTS }));
const allowed = new Map(bank.map(q => [q.id, new Set(q.o.map(o => o.en))]));

let broken = false;
const voters = new Map(); // lower-case name -> { name, token, at, a: { questionId: answer in English } }
try { JSON.parse(fs.readFileSync(FILE, 'utf8')).forEach(v => voters.set(v.name.toLowerCase(), v)); }
catch (e) { if (e.code !== 'ENOENT') { broken = true; console.error('votes.json could not be read, votes are not being saved:', e.message); } }
const save = () => {
  if (broken) throw new Error('votes.json is unreadable');
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(FILE + '.tmp', JSON.stringify([...voters.values()])); fs.renameSync(FILE + '.tmp', FILE);
};
// In Docker, /data must be a mounted volume or the votes disappear with the next deploy.
const lasting = () => { if (!process.env.DATA_DIR) return true; try { return fs.statSync(DIR).dev !== fs.statSync('/').dev; } catch { return false; } };
const sha = s => crypto.createHash('sha256').update(String(s)).digest();
const owner = process.env.SURVEY_KEY ? sha(process.env.SURVEY_KEY) : Buffer.from(OWNER, 'hex');
const isAdmin = req => crypto.timingSafeEqual(sha(req.headers['x-key'] || ''), owner);
const body = (req, done) => { let b = ''; req.setEncoding('utf8'); req.on('data', d => { b += d; if (b.length > 20000) req.destroy(); }); req.on('end', () => { try { done(JSON.parse(b) || {}); } catch { done(null); } }); };

exports.handle = (req, res, u, end) => {
  const json = (code, o) => end(res, code, JSON.stringify(o), 'application/json'), at = req.method + ' ' + u.pathname;
  if (at === 'GET /api/survey') return json(200, { q: bank, names: GUESTS });
  if (at === 'POST /api/vote') return body(req, m => {
    const name = clean(m && m.name), token = String((m && m.token) || '');
    if (!name || !/^[\w-]{16,64}$/.test(token) || typeof m.a !== 'object' || !m.a) return json(400, { error: 'bad' });
    const k = name.toLowerCase(), old = voters.get(k);
    if (old && old.token !== token) return json(409, { error: 'taken' });
    if (!old && voters.size >= MAX) return json(429, { error: 'full' });
    const a = {}; for (const [id, v] of Object.entries(m.a)) if (allowed.has(id) && allowed.get(id).has(v)) a[id] = v;
    voters.set(k, { name, token, at: Date.now(), a });
    try { save(); } catch (e) { if (old) voters.set(k, old); else voters.delete(k); console.error('Vote not saved:', e.message); return json(500, { error: 'save' }); }
    json(200, { saved: Object.keys(a).length, of: bank.length });
  });
  if (at === 'GET /api/results' || at === 'POST /api/remove') {
    if (!isAdmin(req)) return json(403, { error: 'key' });
    if (req.method === 'GET') return json(200, { lasting: lasting(), q: bank, voters: [...voters.values()].map(({ name, at, a }) => ({ name, at, a })) });
    return body(req, m => {
      const k = clean(m && m.name).toLowerCase(), old = voters.get(k); if (!old) return json(404, { error: 'none' });
      voters.delete(k); try { save(); } catch { voters.set(k, old); return json(500, { error: 'save' }); } json(200, {});
    });
  }
  json(404, { error: 'none' });
};
