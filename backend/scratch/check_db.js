const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const cats = await prisma.category.findMany();
  console.log('--- CATEGORIES ---');
  console.table(cats.map(c => ({ id: c.id, slug: c.slug, name: c.name })));
  
  const products = await prisma.product.findMany({ 
    take: 5,
    include: { category: true }
  });
  console.log('--- SAMPLE PRODUCTS ---');
  console.table(products.map(p => ({ 
    name: p.name, 
    cat_slug: p.category ? p.category.slug : 'NULL' 
  })));
}

main().finally(() => prisma.$disconnect());
