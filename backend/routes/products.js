const express = require('express');
const router = express.Router();
const prisma = require('../lib/prisma');

// GET /api/products - semua produk dengan filter
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;

    const where = { isActive: true };

    if (category) {
      if (category.includes(',')) {
        where.category = { slug: { in: category.split(',') } };
      } else {
        where.category = { slug: category };
      }
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: { select: { slug: true, name: true, icon: true } }
      },
      orderBy: { createdAt: 'desc' },
    });

    // Format respons agar kompatibel dengan frontend
    const data = products.map(p => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      unit: p.unit,
      stock: p.stock,
      rating: Math.round(p.rating),
      image: p.image,
      category: p.category.slug,
      categoryName: p.category.name,
      categoryIcon: p.category.icon,
    }));

    res.json({ success: true, total: data.length, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Gagal mengambil data produk' });
  }
});

// GET /api/products/:id - detail produk
router.get('/:id', async (req, res) => {
  try {
    const product = await prisma.product.findFirst({
      where: { id: parseInt(req.params.id), isActive: true },
      include: { category: true },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }

    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Gagal mengambil detail produk' });
  }
});

module.exports = router;
