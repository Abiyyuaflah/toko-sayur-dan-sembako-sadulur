require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

const path = require('path');

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST']
}));
app.use(express.json());

// ─── Serve Static Files ───────────────────────────────────────
// Layani folder user sebagai halaman utama (/)
app.use(express.static(path.join(__dirname, '../frontend/user')));

// Layani folder admin sebagai path (/admin)
app.use('/admin', express.static(path.join(__dirname, '../frontend/admin')));

// ─── Routes ──────────────────────────────────────────────────
app.use('/api/products', require('./routes/products'));
app.use('/api/checkout', require('./routes/checkout'));

// Health check (pindah ke /api/health)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: "Sodara's Fresh Market API berjalan",
    version: '1.0.0'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan' });
});

// ─── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🌿 Sodara's Fresh Market API`);
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
  console.log(`📦 GET  http://localhost:${PORT}/api/products`);
  console.log(`🛒 POST http://localhost:${PORT}/api/checkout\n`);
});
