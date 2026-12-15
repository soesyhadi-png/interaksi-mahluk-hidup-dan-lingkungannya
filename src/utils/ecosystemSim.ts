export interface EcosystemSliders {
  cahaya: number;      // 0 - 100 (%)
  hujan: number;       // 0 - 100 (%)
  penebangan: number;  // 0 - 100 (%)
  polusiAir: number;   // 0 - 100 (%)
  emisiGas: number;    // 0 - 100 (%)
}

export type EcosystemStatus = 'SEIMBANG' | 'TERGANGGU' | 'KRITIS';

export interface EcosystemMetrics {
  suhuUdara: number;           // °C
  oksigenTerlarut: number;     // mg/L (DO)
  populasiProdusen: number;    // 0 - 100
  populasiKonsumen1: number;   // 0 - 100
  populasiKonsumen2: number;   // 0 - 100
  indeksKeseimbangan: number; // 0 - 100
  status: EcosystemStatus;
  ringkasan: string;
}

export const DEFAULT_SLIDERS: EcosystemSliders = {
  cahaya: 75,
  hujan: 65,
  penebangan: 10,
  polusiAir: 10,
  emisiGas: 15,
};

export function simulateKebunRaya(s: EcosystemSliders): EcosystemMetrics {
  // Suhu udara lokal Bogor normal ~24.5°C; naik oleh cahaya berlebih, penebangan kanopi, dan emisi gas rumah kaca
  const suhuRaw =
    21.5 +
    (s.cahaya / 100) * 3.5 +
    (s.penebangan / 100) * 3.2 +
    (s.emisiGas / 100) * 5.8 -
    (s.hujan / 100) * 1.4;
  const suhuUdara = Math.round(suhuRaw * 10) / 10;

  // Faktor cahaya & air optimal untuk produsen (teratai, pakis, pohon inang)
  // Terlalu sedikit cahaya (<25%) atau terlalu kering (<20%) menghambat fotosintesis
  const faktorCahaya = Math.min(1, s.cahaya / 65) * (s.cahaya > 95 ? 0.94 : 1);
  const faktorAir = Math.min(1, s.hujan / 50) * (s.hujan > 95 ? 0.92 : 1);
  const dampakRusakHabitat = 1 - (s.penebangan / 100) * 0.72;
  const dampakPolusiTumbuhan = 1 - (s.polusiAir / 100) * 0.35;

  const populasiProdusen = Math.max(
    4,
    Math.min(
      100,
      Math.round(100 * (0.2 + 0.8 * faktorCahaya * faktorAir) * dampakRusakHabitat * dampakPolusiTumbuhan)
    )
  );

  // Oksigen terlarut (mg/L): normal sehat 7.5 - 9.0 mg/L; turun drastis saat polusi air atau suhu terlalu panas
  const doRaw =
    8.8 -
    (s.polusiAir / 100) * 6.4 -
    Math.max(0, suhuUdara - 27) * 0.32 +
    (populasiProdusen / 100) * 0.8;
  const oksigenTerlarut = Math.max(0.8, Math.min(10.5, Math.round(doRaw * 10) / 10));

  // Konsumen I (kupu-kupu, ulat, ikan kecil) bergantung pada Produsen & kualitas air
  const faktorAirBersih = Math.max(0.1, 1 - (s.polusiAir / 100) * 0.82);
  const faktorUdaraBersih = Math.max(0.25, 1 - (s.emisiGas / 100) * 0.52);
  const populasiKonsumen1 = Math.max(
    2,
    Math.min(
      100,
      Math.round(populasiProdusen * 0.92 * faktorAirBersih * faktorUdaraBersih)
    )
  );

  // Konsumen II (katak & burung pemakan serangga) bergantung pada Konsumen I, air bersih, dan pohon tempat bertengger
  const faktorPohon = Math.max(0.15, 1 - (s.penebangan / 100) * 0.75);
  const populasiKonsumen2 = Math.max(
    2,
    Math.min(
      100,
      Math.round((populasiKonsumen1 * 0.75 + populasiProdusen * 0.25) * faktorPohon * Math.min(1, oksigenTerlarut / 6.0))
    )
  );

  // Indeks keseimbangan ekosistem (0 - 100)
  const skorKeseimbangan = Math.round(
    populasiProdusen * 0.35 +
      populasiKonsumen1 * 0.3 +
      populasiKonsumen2 * 0.2 +
      (oksigenTerlarut / 9) * 15
  );
  const indeksKeseimbangan = Math.max(0, Math.min(100, skorKeseimbangan));

  let status: EcosystemStatus = 'SEIMBANG';
  if (indeksKeseimbangan < 45 || oksigenTerlarut < 4.0) {
    status = 'KRITIS';
  } else if (indeksKeseimbangan < 72 || oksigenTerlarut < 6.0) {
    status = 'TERGANGGU';
  }

  // Ringkasan ilmiah kontekstual
  const masalah: string[] = [];
  if (s.polusiAir >= 45) masalah.push('polusi air menurunkan oksigen terlarut kolam');
  if (s.penebangan >= 45) masalah.push('penebangan mengurangi pohon inang & habitat burung');
  if (s.emisiGas >= 50) masalah.push('emisi gas memicu kenaikan suhu lokal');
  if (s.cahaya < 30) masalah.push('cahaya matahari kurang untuk fotosintesis optimal');
  if (s.hujan < 25) masalah.push('curah hujan rendah membuat taman kekeringan');

  let ringkasan =
    'Ekosistem Kebun Raya Bogor seimbang: produsen berfotosintesis baik, air kolam jernih kaya oksigen, dan rantai makanan stabil.';
  if (masalah.length > 0 && status !== 'SEIMBANG') {
    ringkasan = `Perhatian: ${masalah.join('; ')}.`;
  } else if (status === 'TERGANGGU') {
    ringkasan = 'Ekosistem mulai terganggu. Coba kurangi tekanan aktivitas manusia atau perbaiki faktor cahaya & air.';
  }

  return {
    suhuUdara,
    oksigenTerlarut,
    populasiProdusen,
    populasiKonsumen1,
    populasiKonsumen2,
    indeksKeseimbangan,
    status,
    ringkasan,
  };
}
