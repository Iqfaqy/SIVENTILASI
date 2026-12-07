import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateAutomaticRecommendation } from "../src/lib/recommendations";

const prisma = new PrismaClient();

async function main() {
  console.log("Memulai proses seed database SiVentilasi...");

  const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
  const petugasPasswordHash = await bcrypt.hash("Petugas123!", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@siventilasi.id" },
    update: {
      name: "Administrator SiVentilasi",
      role: "ADMIN",
    },
    create: {
      id: "user-admin-siventilasi",
      name: "Administrator SiVentilasi",
      email: "admin@siventilasi.id",
      password: adminPasswordHash,
      role: "ADMIN",
    },
  });

  const petugasUser = await prisma.user.upsert({
    where: { email: "petugas@siventilasi.id" },
    update: {
      name: "Budi Santoso, S.KM (Petugas Sanitarian)",
      role: "PETUGAS",
    },
    create: {
      id: "user-petugas-siventilasi",
      name: "Budi Santoso, S.KM (Petugas Sanitarian)",
      email: "petugas@siventilasi.id",
      password: petugasPasswordHash,
      role: "PETUGAS",
    },
  });

  const demoDates = [
    "2026-11-03",
    "2026-11-05",
    "2026-11-07",
    "2026-11-10",
    "2026-11-12",
    "2026-11-14",
    "2026-11-17",
    "2026-11-19",
    "2026-11-21",
    "2026-11-23",
    "2026-11-25",
    "2026-11-27",
    "2026-11-29",
    "2026-12-01",
    "2026-12-02",
    "2026-12-03",
    "2026-12-04",
    "2026-12-05",
    "2026-12-06",
    "2026-12-07",
  ];

  // 8 rumah dengan ventilasi terbatas (Rumah 01 - Rumah 08)
  // 12 rumah dengan ventilasi memadai (Rumah 09 - Rumah 20)
  for (let i = 1; i <= 20; i++) {
    const padded = String(i).padStart(2, "0");
    const isLimited = i <= 8;
    const id = `demo-inspeksi-${padded}`;
    const houseNumber = `Rumah ${padded}`;
    const address = `Lokasi A, Blok ${isLimited ? "1" : "2"} No. ${padded} (Data Demonstrasi)`;
    const inspectionDate = new Date(`${demoDates[i - 1]}T09:00:00.000Z`);

    const ventilationCondition = isLimited ? "TERBATAS" : "MEMADAI";
    const windowCondition = isLimited ? "JARANG_DIBUKA" : "SERING_DIBUKA";
    const airCondition = isLimited ? "PENGAP" : "TIDAK_PENGAP";
    const occupantComplaint = isLimited ? "ADA" : "TIDAK_ADA";
    const followUpStatus = isLimited ? "BELUM_DITINDAKLANJUTI" : "SELESAI";

    const recommendation = generateAutomaticRecommendation({
      ventilationCondition,
      windowCondition,
      airCondition,
    });

    const officerNotes = isLimited
      ? `[Data Demonstrasi UAS] Bukaan ventilasi di ${houseNumber} teramati terbatas, jendela jarang dibuka, dan udara terasa pengap.`
      : `[Data Demonstrasi UAS] Kondisi ventilasi di ${houseNumber} teramati memadai, jendela rutin dibuka, dan sirkulasi udara berjalan baik.`;

    await prisma.inspection.upsert({
      where: { id },
      update: {
        houseNumber,
        address,
        inspectionDate,
        ventilationCondition,
        windowCondition,
        airCondition,
        occupantComplaint,
        officerNotes,
        followUpStatus,
        recommendation,
        userId: petugasUser.id,
      },
      create: {
        id,
        houseNumber,
        address,
        inspectionDate,
        ventilationCondition,
        windowCondition,
        airCondition,
        occupantComplaint,
        officerNotes,
        followUpStatus,
        recommendation,
        userId: petugasUser.id,
      },
    });
  }

  console.log("Seed selesai:");
  console.log(`- Admin: ${adminUser.email}`);
  console.log(`- Petugas: ${petugasUser.email}`);
  console.log("- Data inspeksi simulasi: 20 rumah (8 Terbatas, 12 Memadai)");
}

main()
  .catch((e) => {
    console.error("Gagal menjalankan seed database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
