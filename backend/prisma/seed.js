require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🗑️ Menghapus data lama...');
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  console.log('🌱 Membuat kategori baru...');
  const categories = await Promise.all([
    prisma.category.create({ data: { slug: 'sembako', name: 'Sembako', icon: '🍚' } }),
    prisma.category.create({ data: { slug: 'sayur', name: 'Sayur Segar', icon: '🥦' } }),
    prisma.category.create({ data: { slug: 'buah', name: 'Buah Segar', icon: '🍎' } }),
    prisma.category.create({ data: { slug: 'bumbu', name: 'Bumbu Dapur', icon: '🧄' } }),
    prisma.category.create({ data: { slug: 'minuman', name: 'Minuman', icon: '🥤' } }),
    prisma.category.create({ data: { slug: 'kebutuhan-rumah', name: 'Kebutuhan Rumah', icon: '🧼' } }),
    prisma.category.create({ data: { slug: 'rokok-korek', name: 'Rokok & Korek', icon: '🚬' } })
  ]);

  const [sembako, sayur, buah, bumbu, minuman, rumah, rokok] = categories;

  console.log('📦 Menggabungkan semua produk (Lama & Baru)...');
  const products = [
    // Sembako
    { name: 'Beras Pandan Wangi 5kg', price: 75000, unit: 'karung', categoryId: sembako.id, image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400', rating: 5, stock: 20 },
    { name: 'Minyak Goreng 2L', price: 34000, unit: 'pouch', categoryId: sembako.id, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400', rating: 5, stock: 15 },
    { name: 'Mie Instan Goreng', price: 3100, unit: 'bungkus', categoryId: sembako.id, image: 'https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400', rating: 5, stock: 100 },
    
    // Sayur (Lama dikembalikan)
    { name: 'Kangkung Segar', price: 3000, unit: 'ikat', categoryId: sayur.id, image: 'https://images.unsplash.com/photo-1592419044706-39796d40f98c?w=400', rating: 5, stock: 50 },
    { name: 'Tomat Merah', price: 12000, unit: 'kg', categoryId: sayur.id, image: 'https://images.unsplash.com/photo-1518977676601-b53f02bad67b?w=400', rating: 4, stock: 30 },
    { name: 'Kentang Pilihan', price: 15000, unit: 'kg', categoryId: sayur.id, image: 'https://images.unsplash.com/photo-1518977676601-b53f02bad67b?w=400', rating: 4, stock: 25 },
    
    // Buah (Lama dikembalikan)
    { name: 'Jeruk Sani', price: 18000, unit: 'kg', categoryId: buah.id, image: 'https://images.unsplash.com/photo-1557800636-894a64c1696f?w=400', rating: 4, stock: 20 },
    { name: 'Apel Fuji', price: 35000, unit: 'kg', categoryId: buah.id, image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6bcd6?w=400', rating: 5, stock: 15 },
    
    // Bumbu (Lama dikembalikan)
    { name: 'Cabe Rawit Merah', price: 5000, unit: '100g', categoryId: bumbu.id, image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=400', rating: 5, stock: 100 },
    { name: 'Bawang Merah', price: 12000, unit: '250g', categoryId: bumbu.id, image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=400', rating: 5, stock: 40 },
    
    // Minuman & Rumah (Tetap Ada)
    { name: 'Air Mineral 600ml', price: 3500, unit: 'botol', categoryId: minuman.id, image: 'https://images.unsplash.com/photo-1523362628744-0c10a394ec54?w=400', rating: 5, stock: 48 },
    { name: 'Sabun Mandi Cair', price: 22000, unit: 'pouch', categoryId: rumah.id, image: 'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?w=400', rating: 5, stock: 12 },
    { name: 'Tabung Gas Elpiji 3kg', price: 22000, unit: 'tabung', categoryId: rumah.id, image: 'https://images.unsplash.com/photo-1647221379533-333d02a92611?w=400', rating: 5, stock: 5 },
    { name: 'Bensin Pertalit (1L)', price: 12000, unit: 'botol', categoryId: rumah.id, image: 'https://images.unsplash.com/photo-1599700403969-f77b3df64917?w=400', rating: 5, stock: 10 },
    { name: 'Djarum Super 12', price: 25000, unit: 'bungkus', categoryId: rokok.id, image: 'https://placehold.co/400x300?text=Produk+Rokok', rating: 5, stock: 10 },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }

  console.log('🎉 Seeding Selesai! Warung Madura siap melayani 24 jam.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
