// Cuenta del Bar - servidor independiente
// No requiere ninguna cuenta ni inicio de sesión para nadie.
// Guarda los datos en memoria (se pierden si el servidor se reinicia,
// lo cual está pensado así: cada noche se crea una cuenta nueva).

const express = require('express');
const path = require('path');
const crypto = require('crypto');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// code -> { createdAt, prices: {key: number}, items: { id: {...} } }
const sessions = {};

function genCode() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function validCode(c) {
  return /^[a-z0-9]{3,10}$/.test(c || '');
}

function cleanOldSessions() {
  const cutoff = Date.now() - 1000 * 60 * 60 * 36; // 36 horas
  Object.keys(sessions).forEach((code) => {
    if (sessions[code].createdAt < cutoff) delete sessions[code];
  });
}
setInterval(cleanOldSessions, 1000 * 60 * 60);

// Crear una cuenta nueva
app.post('/api/sessions', (req, res) => {
  let code;
  do { code = genCode(); } while (sessions[code]);
  sessions[code] = { createdAt: Date.now(), prices: {}, items: {} };
  res.json({ code });
});

// Leer el estado completo de una cuenta (sondeado cada pocos segundos por el cliente)
app.get('/api/sessions/:code', (req, res) => {
  const code = (req.params.code || '').toLowerCase();
  const s = sessions[code];
  if (!validCode(code) || !s) return res.status(404).json({ error: 'not_found' });
  res.json({ code, createdAt: s.createdAt, prices: s.prices, items: s.items });
});

// Añadir un pedido (una "carga" con uno o varios productos)
app.post('/api/sessions/:code/items', (req, res) => {
  const code = (req.params.code || '').toLowerCase();
  const s = sessions[code];
  if (!validCode(code) || !s) return res.status(404).json({ error: 'not_found' });

  const { person, products } = req.body || {};
  if (!person || typeof person !== 'string' || !Array.isArray(products) || !products.length) {
    return res.status(400).json({ error: 'invalid_body' });
  }

  const cleanProducts = products
    .filter((p) => p && p.key)
    .slice(0, 30)
    .map((p) => ({
      key: String(p.key).slice(0, 40),
      qty: Math.max(1, Math.min(99, parseInt(p.qty, 10) || 1)),
      label: p.label ? String(p.label).slice(0, 40) : undefined
    }));
  if (!cleanProducts.length) return res.status(400).json({ error: 'invalid_body' });

  const id = crypto.randomUUID();
  s.items[id] = {
    person: String(person).trim().slice(0, 60) || 'Sin nombre',
    products: cleanProducts,
    paidIndividually: false,
    createdAt: Date.now()
  };
  res.json({ id });
});

// Marcar un pedido como pagado aparte (o no)
app.patch('/api/sessions/:code/items/:id', (req, res) => {
  const code = (req.params.code || '').toLowerCase();
  const s = sessions[code];
  if (!validCode(code) || !s || !s.items[req.params.id]) {
    return res.status(404).json({ error: 'not_found' });
  }
  const { paidIndividually } = req.body || {};
  if (typeof paidIndividually === 'boolean') {
    s.items[req.params.id].paidIndividually = paidIndividually;
  }
  res.json({ ok: true });
});

// Eliminar un pedido
app.delete('/api/sessions/:code/items/:id', (req, res) => {
  const code = (req.params.code || '').toLowerCase();
  const s = sessions[code];
  if (!validCode(code) || !s) return res.status(404).json({ error: 'not_found' });
  delete s.items[req.params.id];
  res.json({ ok: true });
});

// Poner/actualizar el precio de un producto
app.patch('/api/sessions/:code/prices', (req, res) => {
  const code = (req.params.code || '').toLowerCase();
  const s = sessions[code];
  if (!validCode(code) || !s) return res.status(404).json({ error: 'not_found' });

  const { key, price } = req.body || {};
  if (!key || typeof key !== 'string') return res.status(400).json({ error: 'invalid_body' });

  if (price === null || price === undefined || price === '') {
    delete s.prices[key];
  } else {
    const n = parseFloat(price);
    if (isNaN(n) || n < 0) return res.status(400).json({ error: 'invalid_price' });
    s.prices[key] = Math.round(n * 100) / 100;
  }
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Cuenta del Bar escuchando en el puerto ' + PORT);
});
