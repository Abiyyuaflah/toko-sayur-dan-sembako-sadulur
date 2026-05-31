const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// POST /api/checkout - simpan order ke DB + generate link WhatsApp
router.post('/', async (req, res) => {
  try {
    const { items, customerName, customerPhone } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Keranjang belanja kosong' });
    }

    // Hitung total
    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

    // Format pesan WhatsApp
    let message = `🛒 *PESANAN BARU - Sodara's Fresh Market*\n\n`;
    if (customerName)  message += `👤 Nama    : ${customerName}\n`;
    if (customerPhone) message += `📞 Telepon : ${customerPhone}\n`;
    message += `\n📦 *Detail Pesanan:*\n`;

    items.forEach((item, i) => {
      const sub = item.price * item.qty;
      message += `${i + 1}. ${item.name}\n`;
      message += `   ${item.qty} ${item.unit || 'pcs'} × Rp${item.price.toLocaleString('id-ID')} = Rp${sub.toLocaleString('id-ID')}\n`;
    });

    message += `\n💰 *Total: Rp${total.toLocaleString('id-ID')}*\n\n`;
    message += `_Dikirim via Sodara's Fresh Market_`;

    const waNumber = process.env.WA_NUMBER || '628123456789';
    const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

    // Simpan order ke database
    const order = await prisma.order.create({
      data: {
        customerName:  customerName  || null,
        customerPhone: customerPhone || null,
        totalAmount:   total,
        waLink,
        items: {
          create: items.map(item => ({
            productId: item.id,
            qty:       item.qty,
            price:     item.price,
          })),
        },
      },
      include: { items: true },
    });

    res.json({
      success: true,
      orderId: order.id,
      whatsappLink: waLink,
      total,
      message: 'Pesanan berhasil dibuat',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Gagal membuat pesanan' });
  }
});

// GET /api/checkout - daftar semua order (untuk admin)
router.get('/', async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: { product: { select: { name: true, unit: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, total: orders.length, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil data order' });
  }
});

module.exports = router;
