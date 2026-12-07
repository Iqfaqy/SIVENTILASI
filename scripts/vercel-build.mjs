import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

function run(command) {
  console.log(`\n[vercel-build] Menjalankan: ${command}`);
  execSync(command, { stdio: "inherit" });
}

function validateMysqlUrl(rawUrl) {
  const dbUrl = (rawUrl ?? "").trim();
  if (!dbUrl) {
    return {
      ok: false,
      reason: "Environment variable DATABASE_URL belum diatur.",
    };
  }
  if (dbUrl.startsWith('"') || dbUrl.startsWith("'")) {
    return {
      ok: false,
      reason:
        "DATABASE_URL diawali tanda kutip. Hapus tanda kutip di awal/akhir nilai pada Vercel Environment Variables.",
    };
  }
  if (dbUrl.startsWith("mysqls://")) {
    return {
      ok: false,
      reason:
        "DATABASE_URL memakai protokol mysqls://. Ubah menjadi mysql:// dan tambahkan ?sslaccept=strict.",
    };
  }
  if (dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://")) {
    return {
      ok: false,
      reason:
        "DATABASE_URL berisi URL PostgreSQL. Aplikasi SiVentilasi menggunakan MySQL (harus diawali mysql://).",
    };
  }
  if (dbUrl.startsWith("jdbc:")) {
    return {
      ok: false,
      reason:
        "DATABASE_URL memakai format JDBC (jdbc:mysql://). Gunakan format Prisma: mysql://USER:PASSWORD@HOST:PORT/NAMA_DB",
    };
  }
  if (dbUrl.startsWith("mysql ")) {
    return {
      ok: false,
      reason:
        "DATABASE_URL berisi perintah CLI mysql, bukan connection URL. Gunakan format: mysql://USER:PASSWORD@HOST:PORT/NAMA_DB",
    };
  }
  if (!dbUrl.startsWith("mysql://")) {
    return {
      ok: false,
      reason:
        "Format DATABASE_URL tidak valid: wajib diawali protokol mysql://USER:PASSWORD@HOST:PORT/NAMA_DB",
    };
  }
  if (dbUrl.includes("localhost") || dbUrl.includes("127.0.0.1")) {
    return {
      ok: false,
      reason:
        "DATABASE_URL masih mengarah ke localhost/127.0.0.1 sehingga tidak bisa diakses dari Vercel.",
    };
  }
  return { ok: true, reason: "" };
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

  const validation = validateMysqlUrl(process.env.DATABASE_URL);
  if (validation.ok) {
    try {
      run("npx prisma migrate deploy");
      await seedIfDatabaseEmpty();
    } catch (error) {
      console.error(
        "[vercel-build] Peringatan: Migrasi/seed database saat build gagal:",
        error instanceof Error ? error.message : error
      );
    }
  } else {
    console.warn(`[vercel-build] Lewati migrate deploy: ${validation.reason}`);
  }

  run("npx next build");
}

main().catch((err) => {
  console.error("[vercel-build] Build gagal:", err);
  process.exit(1);
});
