// lib/prisma.js - Singleton Prisma Client (Prisma v7)
// Di Prisma 7, PrismaClient HARUS diinisialisasi dengan adapter,
// bukan lagi dari url di schema.prisma

require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL tidak ditemukan di environment variables (.env)");
  }

  const adapter = new PrismaPg({ connectionString });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development"
      ? ["query", "warn", "error"]
      : ["error"],
  });
}

// Singleton: cegah terlalu banyak koneksi saat hot-reload (dev)
const prisma = global._prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  global._prisma = prisma;
}

module.exports = prisma;
