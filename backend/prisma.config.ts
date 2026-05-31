// prisma.config.ts - Prisma v7 Configuration
// Prisma 7: koneksi URL dipindah ke sini, bukan lagi di schema.prisma

import "dotenv/config";
import { defineConfig } from "prisma/config";
import { PrismaPg } from "@prisma/adapter-pg";

export default defineConfig({
  schema: "prisma/schema.prisma",

  migrate: {
    // URL untuk operasi migrate (prisma migrate dev/deploy/reset)
    adapter: () => {
      const connectionString = process.env.DATABASE_URL;
      if (!connectionString) {
        throw new Error(
          "DATABASE_URL tidak ditemukan di .env\n" +
          "Pastikan file .env berisi: DATABASE_URL=\"postgresql://user:password@localhost:5432/sodara_fresh_market\""
        );
      }
      return new PrismaPg({ connectionString });
    },
  },

  // URL juga diperlukan untuk prisma migrate dev
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
