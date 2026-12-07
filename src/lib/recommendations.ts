import type {
  AirCondition,
  VentilationCondition,
  WindowCondition,
} from "@/types";

export interface RecommendationRule {
  title: string;
  category: "peringatan" | "perhatian" | "baik";
  summary: string;
  actions: string[];
}

/**
 * Menghasilkan teks rekomendasi otomatis untuk formulir inspeksi
 * berdasarkan kondisi ventilasi, jendela, dan udara.
 */
export function generateAutomaticRecommendation(params: {
  ventilationCondition: VentilationCondition;
  windowCondition: WindowCondition;
  airCondition: AirCondition;
}): string {
  const parts: string[] = [];

  if (params.ventilationCondition === "TERBATAS") {
    parts.push(
      "Disarankan melakukan perbaikan atau penambahan ventilasi serta membiasakan membuka jendela secara rutin agar pertukaran udara lebih optimal."
    );
  }

  if (params.windowCondition === "JARANG_DIBUKA") {
    parts.push(
      "Penghuni disarankan membuka jendela secara rutin apabila kondisi lingkungan memungkinkan."
    );
  }

  if (params.airCondition === "PENGAP") {
    parts.push(
      "Disarankan melakukan pemeriksaan lebih lanjut terhadap sirkulasi udara di dalam rumah."
    );
  }

  if (params.ventilationCondition === "MEMADAI" && parts.length === 0) {
    parts.push(
      "Pertahankan kondisi ventilasi dan kebiasaan menjaga sirkulasi udara yang baik."
    );
  } else if (params.ventilationCondition === "MEMADAI" && parts.length > 0) {
    parts.unshift(
      "Pertahankan kondisi ventilasi dan kebiasaan menjaga sirkulasi udara yang baik."
    );
  }

  return parts.join(" ");
}

/**
 * Daftar aturan rekomendasi terstruktur untuk halaman detail inspeksi dan analisis.
 */
export function getStructuredRecommendations(params: {
  ventilationCondition: VentilationCondition;
  windowCondition: WindowCondition;
  airCondition: AirCondition;
}): RecommendationRule[] {
  const rules: RecommendationRule[] = [];

  if (params.ventilationCondition === "TERBATAS") {
    rules.push({
      title: "Kondisi Ventilasi Terbatas",
      category: "peringatan",
      summary:
        "Diperlukan perhatian khusus terhadap ketersediaan dan fungsi bukaan ventilasi rumah.",
      actions: [
        "Periksa kembali jumlah dan kondisi ventilasi pada ruang utama rumah.",
        "Pertimbangkan perbaikan atau penambahan ventilasi agar pertukaran udara lebih lancar.",
        "Berikan edukasi kepada penghuni mengenai pentingnya pertukaran udara dalam rumah.",
      ],
    });
  } else {
    rules.push({
      title: "Kondisi Ventilasi Memadai",
      category: "baik",
      summary:
        "Kategori pencatatan ventilasi berada pada kondisi memadai sesuai hasil observasi petugas.",
      actions: [
        "Pertahankan kondisi fisik ventilasi agar tidak terhalang perabot atau debu.",
        "Lanjutkan kebiasaan menjaga sirkulasi udara harian di dalam rumah.",
      ],
    });
  }

  if (params.windowCondition === "JARANG_DIBUKA") {
    rules.push({
      title: "Kebiasaan Membuka Jendela",
      category: "perhatian",
      summary: "Jendela tercatat jarang dibuka sehingga aliran udara alami berpotensi kurang optimal.",
      actions: [
        "Edukasi penghuni untuk membuka jendela secara rutin pada pagi hingga siang hari.",
        "Perhatikan kondisi keamanan rumah dan kualitas udara di luar rumah saat jendela dibuka.",
      ],
    });
  }

  if (params.airCondition === "PENGAP") {
    rules.push({
      title: "Kondisi Udara Terasa Pengap",
      category: "peringatan",
      summary:
        "Hasil observasi mencatat udara terasa pengap sehingga perlu evaluasi sirkulasi udara.",
      actions: [
        "Lakukan pemeriksaan lanjutan terhadap jalur sirkulasi udara silang di dalam rumah.",
        "Evaluasi sumber pengap atau kelembapan berlebih di dalam ruangan tanpa menarik kesimpulan medis.",
      ],
    });
  }

  return rules;
}

export const APP_DISCLAIMER =
  "Catatan: Kategori 'Memadai' dan 'Terbatas' merupakan kategori pencatatan operasional dalam aplikasi SiVentilasi, bukan penetapan pemenuhan standar kesehatan secara hukum ataupun diagnosis penyakit/pengukuran kualitas udara laboratorium.";
