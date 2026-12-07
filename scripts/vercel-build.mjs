import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

function run(command) {
  console.log(`\n[vercel-build] Menjalankan: ${command}`);
  execSync(command, { stdio: "inherit" });
}

async function seedIfDatabaseEmpty() {
  const prisma = new PrismaClient();
  try {
    const [userCount, inspectionCount] = await Promise.all([
      prisma.user.count(),
      prisma.inspection.count(),
    ]);

    if (userCount === 0 && inspectionCount === 0) {
      console.log(
        "[vercel-build] Database masih kosong. Menjalankan seed data awal..."
      );
      run("npx tsx prisma/seed.ts");
    } else {
      console.log(
        `[vercel-build] Database sudah terisi (${userCount} pengguna, ${inspectionCount} inspeksi). Lewati seed.`
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  run("npx prisma generate");

  const dbUrl = process.env.DATABASE_URL ?? "";
  const isRemoteDb =
    dbUrl.length > 0 &&
    !dbUrl.includes("localhost") &&
    !dbUrl.includes("127.0.0.1");

  if (isRemoteDb) {
    try {
      run("npx prisma migrate deploy");
      await seedIfDatabaseEmpty();
    } catch (error) {
      console.error(
        "[vercel-build] Peringatan: Migrasi/seed database saat build gagal. Periksa DATABASE_URL & akses jaringan database Anda.",
        error instanceof Error ? error.message : error
      );
      throw error;
    }
  } else {
    console.log(
      "[vercel-build] DATABASE_URL cloud tidak terdeteksi saat build, melewati migrate deploy."
    );
  }

  run("npx next build");
}

main().catch((err) => {
  console.error("[vercel-build] Build gagal:", err);
  process.exit(1);
});
