// GST Invoice Checker server: serves index.html, stores shared data, reads bills.
// No dependencies. Needs Node 18+.  Run: node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'state.json');
const API_KEY = process.env.ANTHROPIC_API_KEY || '';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';
const MAX_BODY = 15 * 1024 * 1024;

// ---------- storage ----------
let store = { version: 0, state: null };
try { store = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (e) { /* first run */ }
function persist() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(store));
  fs.renameSync(tmp, DATA_FILE);
}

// ---------- helpers ----------
function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

// ---------- bill reading (Claude vision) ----------
const PROMPT = `This is a photo or scan of an Indian GST tax invoice (printed or handwritten).
Read it and reply with ONLY a JSON object, no other text, with these string fields:
{"no":"invoice number","date":"DD-MM-YYYY","sup":"supplier/seller GSTIN","buy":"buyer/recipient GSTIN","hsn":"HSN code of the main item","taxable":"taxable value, digits only","cgst":"CGST amount, digits only","sgst":"SGST or UTGST amount, digits only","igst":"IGST amount, digits only"}
Copy characters exactly as printed; do not correct them. Use "0" for a tax that is shown as nil or not charged, and "" for anything you cannot read.`;

async function extract(media_type, data) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODEL, max_tokens: 1024,
      messages: [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type, data } },
        { type: 'text', text: PROMPT }
      ] }]
    })
  });
  if (!r.ok) throw new Error(`Claude API ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('No JSON in reply');
  const o = JSON.parse(m[0]), out = {};
  for (const k of ['no', 'date', 'sup', 'buy', 'hsn', 'taxable', 'cgst', 'sgst', 'igst']) out[k] = String(o[k] ?? '').trim();
  return out;
}

// ---------- routes ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      return send(res, 200, fs.readFileSync(path.join(__dirname, 'index.html')), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/demo-layer.js') {
      return send(res, 200, fs.readFileSync(path.join(__dirname, 'demo-layer.js')), 'text/javascript; charset=utf-8');
    }
    if (url.pathname === '/api/reset' && req.method === 'POST') {
      // Clears the shared data; the next page load puts the demo bills back.
      store = { version: store.version + 1, state: null };
      persist();
      return send(res, 200, { version: store.version });
    }
    if (url.pathname === '/api/state' && req.method === 'GET') {
      const since = Number(url.searchParams.get('since'));
      if (url.searchParams.has('since') && since === store.version) { res.writeHead(204); return res.end(); }
      return send(res, 200, store);
    }
    if (url.pathname === '/api/state' && req.method === 'PUT') {
      const { base, state } = await readBody(req);
      if (!state || typeof state !== 'object') return send(res, 400, { error: 'state missing' });
      if (base !== store.version) return send(res, 409, store); // someone else saved first
      store = { version: store.version + 1, state };
      persist();
      return send(res, 200, { version: store.version });
    }
    if (url.pathname === '/api/extract' && req.method === 'POST') {
      if (!API_KEY) return send(res, 501, { error: 'Bill reading is not set up (no ANTHROPIC_API_KEY).' });
      const { media_type, data } = await readBody(req);
      if (!/^image\/(jpeg|png|gif|webp)$/.test(media_type || '') || !data) return send(res, 400, { error: 'Send a JPEG, PNG, GIF or WebP image.' });
      return send(res, 200, await extract(media_type, data));
    }
    if (url.pathname === '/healthz') return send(res, 200, { ok: true });
    send(res, 404, { error: 'Not found' });
  } catch (e) {
    console.error(e);
    send(res, 500, { error: String(e.message || e) });
  }
});

server.listen(PORT, () => console.log(`GST Invoice Checker on http://localhost:${PORT}${API_KEY ? '' : '  (bill reading off: set ANTHROPIC_API_KEY)'}`));
