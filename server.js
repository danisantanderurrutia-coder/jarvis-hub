// Jarvis Hub: gateway + shell. Cada módulo conserva su propio proceso/repo.
const express = require('express');
const path = require('path');
const cfg = require('./modules.config.json');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));

// Estado de todos los módulos
app.get('/hub/status', async (_req, res) => {
  const out = {};
  await Promise.all(Object.entries(cfg.modules).map(async ([id, m]) => {
    try {
      const r = await fetch(`http://127.0.0.1:${m.port}${m.health}`, { signal: AbortSignal.timeout(1500) });
      out[id] = { name: m.name, port: m.port, online: r.ok };
    } catch { out[id] = { name: m.name, port: m.port, online: false }; }
  }));
  res.json(out);
});

// Proxy de APIs (mismo origen para el shell)
const proxies = { jarvis: 'operator', finance: 'finance', sentinel: 'security' };
for (const [prefix, id] of Object.entries(proxies)) {
  app.use(`/api/${prefix}`, async (req, res) => {
    try {
      const target = `http://127.0.0.1:${cfg.modules[id].port}${req.url === '/' ? '' : req.url}`;
      const r = await fetch(target, { method: req.method, signal: AbortSignal.timeout(5000) });
      res.status(r.status).type(r.headers.get('content-type') || 'application/json').send(await r.text());
    } catch { res.status(502).json({ error: `${id} offline` }); }
  });
}

app.listen(cfg.hubPort, () => console.log(`Jarvis Hub → http://localhost:${cfg.hubPort}`));
