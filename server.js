'use strict';
const express = require('express');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const EDIT_PASSWORD = process.env.EDIT_PASSWORD || '';      // ריק = עריכה פתוחה (לפיתוח בלבד)
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data', 'kv.json');
const INDEX = path.join(__dirname, 'public', 'index.html');

// ---------- KV store (JSON file, atomic write, in-memory cache) ----------
let kv = {};
try { kv = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); } catch (e) { kv = {}; }
let saveTimer = null;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      const tmp = DATA_FILE + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(kv));
      fs.renameSync(tmp, DATA_FILE);            // atomic
    } catch (e) { console.error('persist error', e); }
  }, 200);
}

// ---------- auth (writes only) ----------
function requireEditor(req, res, next) {
  if (!EDIT_PASSWORD) return next();           // no password set -> open (dev)
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (token === EDIT_PASSWORD) return next();
  return res.status(401).json({ error: 'unauthorized' });
}

const app = express();
app.use(express.text({ type: '*/*', limit: '10mb' }));

// ---------- API ----------
app.get('/api/kv', (req, res) => res.json(kv));
app.get('/api/kv/:key', (req, res) => {
  const v = kv[req.params.key];
  if (v === undefined) return res.status(404).end();
  res.type('text/plain').send(v);
});
app.put('/api/kv/:key', requireEditor, (req, res) => {
  kv[req.params.key] = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
  persist();
  res.json({ ok: true });
});
app.delete('/api/kv/:key', requireEditor, (req, res) => {
  delete kv[req.params.key];
  persist();
  res.json({ ok: true });
});

// ---------- serve app with injected initial state ----------
app.get('/', (req, res) => {
  let html;
  try { html = fs.readFileSync(INDEX, 'utf-8'); }
  catch (e) { return res.status(500).send('index.html missing'); }
  const inject = '<script>window.__INITIAL_KV__=' + JSON.stringify(kv) + ';</script>';
  html = html.replace('<!--INITIAL_STATE-->', inject);
  res.type('html').send(html);
});
app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => {
  console.log('Lighting map server on :' + PORT + (EDIT_PASSWORD ? ' (edit protected)' : ' (edit OPEN - set EDIT_PASSWORD!)'));
});
