import type { EcosystemSliders } from '../utils/ecosystemSim';

export type ChallengeType =
  | 'multiple_choice_svg'
  | 'true_false'
  | 'drag_match'
  | 'short_answer'
  | 'slider_predict';

export type ConceptKey =
  | 'Satuan Ekosistem'
  | 'Komponen Biotik & Abiotik'
  | 'Pola Interaksi'
  | 'Rantai Makanan'
  | 'Pencemaran & Pemanasan Global';

export type SvgGraphicId =
  | 'burung_individu'
  | 'kolam_komunitas'
  | 'piramida_satuan'
  | 'kaktus_populasi'
  | 'matahari_fotosintesis'
  | 'katak_kelembapan'
  | 'rafflesia_parasit'
  | 'anggrek_epifit'
  | 'burung_netral'
  | 'jaring_makanan'
  | 'energi_trofik'
  | 'eutrofikasi_kolam'
  | 'aksi_hijau';

export interface DragPair {
  id: string;
  left: string;
  right: string;
}

export interface ChallengeItem {
  id: string;
  levelId: number;
  type: ChallengeType;
  concept: ConceptKey;
  prompt: string;
  svgId?: SvgGraphicId;
  // multiple_choice_svg & slider_predict
  options?: string[];
  correctAnswer?: string;
  // true_false
  correctBool?: boolean;
  // drag_match (also used for ordering if ordered=true or category classification)
  pairs?: DragPair[];
  matchInstruction?: string;
  isSequenceOrder?: boolean;
  // short_answer
  acceptedAnswers?: string[];
  placeholder?: string;
  // slider_predict
  presetSliders?: EcosystemSliders;
  sliderTargetCheck?: {
    label: string;
    check: (s: EcosystemSliders) => boolean;
  };
  // hints & explanation
  hints: [string, string];
  explanation: string;
}

export interface LevelConfig {
  id: number;
  title: string;
  subtitle: string;
  zoneName: string;
  concept: ConceptKey;
  difficulty: 'Mudah' | 'Mudah-Sedang' | 'Sedang' | 'Sedang-Sulit' | 'Sulit';
  description: string;
  challenges: ChallengeItem[];
}

export interface BadgeConfig {
  id: string;
  title: string;
  description: string;
  iconName: 'sprout' | 'flame' | 'shield' | 'sliders' | 'award';
}

export const GAME_CONFIG = {
  appTitle: 'Petualangan Ekosistem Kebun Raya Bogor',
  topicCode: '6_KLASIFIKASI_MAHLUK_HIDUP',
  topicLabel: '6_KLASIFIKASI MAHLUK HIDUP (Interaksi Makhluk Hidup & Lingkungan)',
  gradeLevel: 'SMP / Kelas 7 / Fase D',
  subject: 'Ilmu Pengetahuan Alam (IPA)',
  schoolName: 'SMP Negeri 10 Jember',
  durationLabel: '3 JP (± 120 menit)',
  biologist: {
    name: 'Doctor Soesy Sri Wulandari',
    role: 'Ahli Biologi & Pemandu Misi',
    defaultAvatar: '/src/assets/images/doctor_soesy_avatar_1797344511543.jpg',
  },
  assets: {
    heroBackdrop: '/src/assets/images/kebun_raya_bogor_hero_1797344513298.jpg',
    ecosystemDiorama: '/src/assets/images/ekosistem_bogor_diorama_1797344516239.jpg',
  },
  rules: {
    basePoints: 10,
    maxSpeedBonus: 5,
    speedThresholdSeconds: 15,
    passThresholdPercent: 60,
    livesPerLevel: 3,
    streakTier1: 3, // >=3 -> x2
    streakTier2: 5, // >=5 -> x3
  },
  badges: [
    {
      id: 'pemula',
      title: 'Penjelajah Pemula',
      description: 'Menyelesaikan Level 1 di Gerbang Kebun Raya Bogor.',
      iconName: 'sprout',
    },
    {
      id: 'streak_5',
      title: 'Rantai Tak Terputus',
      description: 'Mencapai 5 jawaban benar beruntun dalam satu misi.',
      iconName: 'flame',
    },
    {
      id: 'tanpa_salah',
      title: 'Ahli Tanpa Celah',
      description: 'Menuntaskan satu level penuh dengan akurasi 100% tanpa salah.',
      iconName: 'shield',
    },
    {
      id: 'ilmuwan_simulasi',
      title: 'Ilmuwan Simulasi',
      description: 'Berhasil memecahkan tantangan eksperimen slider ekosistem.',
      iconName: 'sliders',
    },
    {
      id: 'tuntas_semua',
      title: 'Duta Kebun Raya',
      description: 'Menuntaskan seluruh 5 level petualangan ekologi.',
      iconName: 'award',
    },
  ] as BadgeConfig[],

  // Ringkasan Langkah 0 untuk Guru & Panel Konsep
  langkah0: {
    konsepInti: [
      {
        konsep: 'Satuan Ekosistem',
        inti: 'Urutan organisasi kehidupan dari individu (1 makhluk hidup), populasi (kumpulan individu sejenis), komunitas (berbagai populasi berinteraksi), ekosistem (komunitas + abiotik), hingga biosfer.',
        miskonsepsi: 'Mengira kumpulan beberapa spesies berbeda di satu taman sudah disebut populasi.',
      },
      {
        konsep: 'Komponen Biotik & Abiotik',
        inti: 'Biotik meliputi produsen, konsumen, dan pengurai (jamur/bakteri); abiotik meliputi cahaya matahari, air, suhu, pH, dan mineral tanah.',
        miskonsepsi: 'Mengira jamur atau bakteri bukan biotik karena berukuran kecil atau tidak bergerak aktif.',
      },
      {
        konsep: 'Pola Interaksi Ekosistem',
        inti: 'Hubungan antarorganisme meliputi netralisme, predasi, kompetisi, serta simbiosis (mutualisme, komensalisme, parasitisme).',
        miskonsepsi: 'Mengira anggrek epifit yang menempel pada pohon bersifat parasit, padahal komensalisme.',
      },
      {
        konsep: 'Rantai Makanan & Aliran Energi',
        inti: 'Energi mengalir dari produsen ke konsumen tingkat I, II, III, lalu dikembalikan nutriennya oleh dekomposer; tiap tingkat trofik kehilangan sebagian besar energi.',
        miskonsepsi: 'Mengira tanda panah (→) berarti "memakan", padahal berarti "dimakan oleh" (arah aliran energi).',
      },
      {
        konsep: 'Aktivitas Manusia, Pencemaran, & Pemanasan Global',
        inti: 'Limbah cair memicu eutrofikasi & penurunan oksigen terlarut; emisi CO₂ dan deforestasi memperkuat efek rumah kaca menjadi pemanasan global.',
        miskonsepsi: 'Mengira efek rumah kaca sepenuhnya buruk, padahal efek rumah kaca alami menjaga Bumi tetap layak huni.',
      },
    ],
  },

  levels: [
    {
      id: 1,
      title: 'Level 1: Gerbang Satuan Ekosistem',
      subtitle: 'Individu, Populasi, Komunitas, Ekosistem, & Biosfer',
      zoneName: 'Taman Teratai & Beringin Tua',
      concept: 'Satuan Ekosistem',
      difficulty: 'Mudah',
      description: 'Kenali tingkatan organisasi makhluk hidup mulai dari satu burung di dahan hingga keseluruhan biosfer.',
      challenges: [
        {
          id: 'L1-Q1',
          levelId: 1,
          type: 'multiple_choice_svg',
          concept: 'Satuan Ekosistem',
          svgId: 'burung_individu',
          prompt: 'Seekor burung kutilang yang sedang bertengger sendirian di dahan pohon beringin Kebun Raya Bogor merupakan contoh satuan ekosistem tingkat...',
          options: ['Individu', 'Populasi', 'Komunitas', 'Ekosistem'],
          correctAnswer: 'Individu',
          hints: [
            'Perhatikan kata kuncinya: hanya ada SATU ekor makhluk hidup tunggal.',
            'Dalam ekologi, satu organisme tunggal disebut individu.',
          ],
          explanation: 'Satu ekor burung kutilang tunggal merupakan satu organisme hidup yang disebut individu.',
        },
        {
          id: 'L1-Q2',
          levelId: 1,
          type: 'true_false',
          concept: 'Satuan Ekosistem',
          prompt: 'Pernyataan: "Sepuluh ekor kupu-kupu raja dan lima ekor katak yang hidup bersama di tepi Kolam Teratai membentuk satu POPULASI."',
          correctBool: false,
          hints: [
            'Apakah kupu-kupu dan katak termasuk dalam satu jenis (spesies) yang sama?',
            'Populasi hanya berlaku untuk kumpulan individu dari satu spesies yang sama.',
          ],
          explanation: 'Salah! Populasi harus terdiri atas individu satu spesies yang sama. Kupu-kupu dan katak berbeda spesies sehingga kumpulan keduanya disebut komunitas.',
        },
        {
          id: 'L1-Q3',
          levelId: 1,
          type: 'drag_match',
          concept: 'Satuan Ekosistem',
          matchInstruction: 'Pasangkan setiap temuan pengamatan di Kebun Raya Bogor dengan tingkatan ekosistem yang tepat!',
          pairs: [
            { id: 'p1', left: '1 batang bunga Rafflesia arnoldii', right: 'Individu' },
            { id: 'p2', left: '12 ekor ikan mas sejenis di kolam', right: 'Populasi' },
            { id: 'p3', left: 'Teratai, katak, ikan, & capung di kolam', right: 'Komunitas' },
            { id: 'p4', left: 'Komunitas kolam + air, cahaya, & batu', right: 'Ekosistem' },
          ],
          hints: [
            'Mulailah dari jumlah 1 organisme (Individu) hingga yang menyertakan air dan cahaya (Ekosistem).',
            'Populasi = 1 spesies banyak individu; Komunitas = banyak spesies hidup bersama.',
          ],
          explanation: 'Individu (1 makhluk) → Populasi (sejenis) → Komunitas (berbagai jenis makhluk hidup) → Ekosistem (komunitas + faktor abiotik).',
        },
        {
          id: 'L1-Q4',
          levelId: 1,
          type: 'multiple_choice_svg',
          concept: 'Satuan Ekosistem',
          svgId: 'piramida_satuan',
          prompt: 'Urutan satuan penyusun ekosistem dari tingkat paling sederhana menuju yang paling luas adalah...',
          options: [
            'Individu → Populasi → Komunitas → Ekosistem → Biosfer',
            'Populasi → Individu → Komunitas → Ekosistem → Biosfer',
            'Individu → Komunitas → Populasi → Biosfer → Ekosistem',
            'Komunitas → Populasi → Individu → Ekosistem → Biosfer',
          ],
          correctAnswer: 'Individu → Populasi → Komunitas → Ekosistem → Biosfer',
          hints: [
            'Tingkat paling kecil dimulai dari satu makhluk hidup tunggal.',
            'Tingkat paling luas yang mencakup seluruh Bumi adalah biosfer.',
          ],
          explanation: 'Hierarki ekologi selalu berurutan dari Individu → Populasi → Komunitas → Ekosistem → Biosfer.',
        },
        {
          id: 'L1-Q5',
          levelId: 1,
          type: 'short_answer',
          concept: 'Satuan Ekosistem',
          prompt: 'Seluruh ekosistem darat maupun perairan yang ada di planet Bumi saling terhubung membentuk lapisan kehidupan terbesar yang disebut...',
          acceptedAnswers: ['biosfer', 'biosfera'],
          placeholder: 'Ketik satu istilah (contoh: ...)',
          hints: [
            'Kata ini berasal dari "bio" (hidup) dan "sphere" (lapisan bulat Bumi).',
            'Tingkatan tertinggi setelah ekosistem adalah bio_ _ _ _.',
          ],
          explanation: 'Biosfer adalah keseluruhan ekosistem yang ada di permukaan Bumi tempat berlangsungnya kehidupan.',
        },
        {
          id: 'L1-Q6',
          levelId: 1,
          type: 'multiple_choice_svg',
          concept: 'Satuan Ekosistem',
          svgId: 'kaktus_populasi',
          prompt: 'Di Taman Meksiko Kebun Raya Bogor terdapat 25 pohon kaktus sejenis yang tumbuh bersama pada waktu yang sama. Kelompok 25 kaktus tersebut disebut...',
          options: ['Populasi', 'Individu', 'Komunitas', 'Biosfer'],
          correctAnswer: 'Populasi',
          hints: [
            'Semua 25 tanaman tersebut berasal dari satu spesies yang sama.',
            'Kumpulan individu sejenis di tempat dan waktu yang sama disebut populasi.',
          ],
          explanation: '25 pohon kaktus sejenis yang menempati area dan waktu yang sama merupakan satu populasi.',
        },
      ],
    },
    {
      id: 2,
      title: 'Level 2: Detektif Biotik & Abiotik',
      subtitle: 'Mengungkap Faktor Hidup & Tak Hidup Penopang Taman',
      zoneName: 'Rumah Kaca Anggrek & Sungai Ciliwung',
      concept: 'Komponen Biotik & Abiotik',
      difficulty: 'Mudah-Sedang',
      description: 'Bedakan komponen penyusun ekosistem dan amati lewat slider bagaimana cahaya memengaruhi tumbuhan.',
      challenges: [
        {
          id: 'L2-Q1',
          levelId: 2,
          type: 'drag_match',
          concept: 'Komponen Biotik & Abiotik',
          matchInstruction: 'Pasangkan setiap komponen ekosistem di Kebun Raya Bogor dengan jenis dan peran utamanya!',
          pairs: [
            { id: 'b1', left: 'Jamur pelapuk kayu tumbang', right: 'Biotik (Pengurai)' },
            { id: 'b2', left: 'Cahaya matahari pagi', right: 'Abiotik (Sumber Energi)' },
            { id: 'b3', left: 'Daun pakis hijau', right: 'Biotik (Produsen)' },
            { id: 'b4', left: 'Kadar oksigen terlarut air', right: 'Abiotik (Zat Kimia Air)' },
          ],
          hints: [
            'Biotik adalah makhluk hidup (tumbuhan, hewan, jamur, bakteri), sedangkan abiotik bersifat tak hidup.',
            'Oksigen dan cahaya matahari adalah faktor fisik/kimia tak hidup (abiotik).',
          ],
          explanation: 'Jamur dan pakis adalah makhluk hidup (biotik), sedangkan cahaya matahari dan oksigen terlarut adalah faktor tak hidup (abiotik).',
        },
        {
          id: 'L2-Q2',
          levelId: 2,
          type: 'true_false',
          concept: 'Komponen Biotik & Abiotik',
          prompt: 'Pernyataan: "Jamur dan bakteri mikroskopis di serasah daun Kebun Raya Bogor termasuk komponen abiotik karena tidak memiliki kaki dan tidak berpindah tempat."',
          correctBool: false,
          hints: [
            'Apakah jamur dan bakteri melakukan metabolisme, tumbuh, dan berkembang biak?',
            'Ciri makhluk hidup tidak harus berjalan atau berpindah tempat.',
          ],
          explanation: 'Salah! Jamur dan bakteri adalah komponen BIOTIK karena mereka makhluk hidup yang bernapas, tumbuh, berkembang biak, dan menguraikan bahan organik.',
        },
        {
          id: 'L2-Q3',
          levelId: 2,
          type: 'multiple_choice_svg',
          concept: 'Komponen Biotik & Abiotik',
          svgId: 'matahari_fotosintesis',
          prompt: 'Komponen abiotik manakah yang berperan langsung sebagai sumber energi utama bagi daun teratai dan pakis untuk berfotosintesis?',
          options: ['Cahaya matahari', 'Batu kerikil', 'Angin sepoi-sepoi', 'Pasir sungai'],
          correctAnswer: 'Cahaya matahari',
          hints: [
            'Fotosintesis berarti menyusun makanan menggunakan energi cahaya.',
            'Sumber energi utama hampir seluruh ekosistem di Bumi berasal dari langit.',
          ],
          explanation: 'Cahaya matahari diserap klorofil tumbuhan untuk mengubah air dan karbon dioksida menjadi glukosa dan oksigen.',
        },
        {
          id: 'L2-Q4',
          levelId: 2,
          type: 'slider_predict',
          concept: 'Komponen Biotik & Abiotik',
          prompt: 'Eksperimen Slider! Geser **Intensitas Cahaya Matahari** hingga minimal `80%` pada simulator di bawah, amati grafik Produsen, lalu pilih kesimpulan ilmiah yang benar!',
          presetSliders: { cahaya: 20, hujan: 70, penebangan: 10, polusiAir: 10, emisiGas: 10 },
          sliderTargetCheck: {
            label: 'Target Slider: Naikkan Cahaya Matahari ≥ 80%',
            check: (s) => s.cahaya >= 80,
          },
          options: [
            'Populasi produsen meningkat pesat karena laju fotosintesis bertambah',
            'Populasi produsen menurun karena tumbuhan tidak menyukai cahaya',
            'Populasi produsen tetap sama dan tidak berubah sedikit pun',
            'Air kolam langsung mengering habis dalam sekejap',
          ],
          correctAnswer: 'Populasi produsen meningkat pesat karena laju fotosintesis bertambah',
          hints: [
            'Geser dulu slider "Intensitas Cahaya" ke kanan sampai angka ≥ 80%.',
            'Perhatikan bagaimana batang populasi Produsen ikut naik saat cahaya cukup.',
          ],
          explanation: 'Ketika cahaya matahari meningkat pada kondisi air tercukupi, laju fotosintesis tumbuhan hijau (produsen) meningkat sehingga pertumbuhannya lebih optimal.',
        },
        {
          id: 'L2-Q5',
          levelId: 2,
          type: 'short_answer',
          concept: 'Komponen Biotik & Abiotik',
          prompt: 'Faktor penyusun ekosistem yang berupa benda tak hidup seperti suhu, kelembapan udara, pH tanah, dan air disebut komponen...',
          acceptedAnswers: ['abiotik', 'komponen abiotik'],
          placeholder: 'Ketik jawaban (1 kata)...',
          hints: [
            'Kebalikan dari biotik adalah kata yang diawali huruf "a-" (artinya tidak).',
            'Komponen tak hidup = a _ _ _ _ _ _.',
          ],
          explanation: 'Komponen abiotik mencakup seluruh faktor fisik dan kimia tak hidup yang memengaruhi kehidupan makhluk hidup.',
        },
        {
          id: 'L2-Q6',
          levelId: 2,
          type: 'multiple_choice_svg',
          concept: 'Komponen Biotik & Abiotik',
          svgId: 'katak_kelembapan',
          prompt: 'Saat udara Kebun Raya Bogor menjadi terik dan kering, katak berpindah ke celah batu lembap di dekat air. Hal ini menunjukkan bahwa...',
          options: [
            'Komponen abiotik memengaruhi perilaku dan kelangsungan hidup komponen biotik',
            'Komponen biotik sama sekali tidak bergantung pada komponen abiotik',
            'Katak mampu menciptakan air hujan secara mandiri',
            'Kelembapan udara termasuk ke dalam komponen biotik',
          ],
          correctAnswer: 'Komponen abiotik memengaruhi perilaku dan kelangsungan hidup komponen biotik',
          hints: [
            'Kulit katak membutuhkan kondisi lembap agar dapat bernapas dan tidak dehidrasi.',
            'Kelembapan dan suhu adalah faktor abiotik yang memengaruhi makhluk hidup (biotik).',
          ],
          explanation: 'Makhluk hidup (biotik) selalu merespons dan bergantung pada perubahan faktor abiotik seperti kelembapan dan suhu.',
        },
      ],
    },
    {
      id: 3,
      title: 'Level 3: Misteri Pola Interaksi',
      subtitle: 'Simbiosis, Predasi, Kompetisi, & Netralisme',
      zoneName: 'Zona Rafflesia & Taman Anggrek',
      concept: 'Pola Interaksi',
      difficulty: 'Sedang',
      description: 'Selidiki hubungan unik flora dan fauna khas Kebun Raya Bogor—dari bunga Rafflesia hingga anggrek epifit.',
      challenges: [
        {
          id: 'L3-Q1',
          levelId: 3,
          type: 'multiple_choice_svg',
          concept: 'Pola Interaksi',
          svgId: 'rafflesia_parasit',
          prompt: 'Bunga Rafflesia arnoldii di Kebun Raya Bogor tidak berklorofil sehingga menyerap air dan zat makanan langsung dari akar liana inangnya (Tetrastigma). Pola interaksi ini adalah...',
          options: [
            'Simbiosis parasitisme',
            'Simbiosis komensalisme',
            'Simbiosis mutualisme',
            'Predasi',
          ],
          correctAnswer: 'Simbiosis parasitisme',
          hints: [
            'Rafflesia diuntungkan dengan mendapat makanan, sedangkan tumbuhan inangnya dirugikan.',
            'Interaksi satu untung dan satu rugi disebut para_ _ _ _ _ _.',
          ],
          explanation: 'Rafflesia arnoldii adalah tumbuhan parasit obligat yang mengambil air dan nutrien dari inangnya, sehingga merugikan liana Tetrastigma.',
        },
        {
          id: 'L3-Q2',
          levelId: 3,
          type: 'multiple_choice_svg',
          concept: 'Pola Interaksi',
          svgId: 'anggrek_epifit',
          prompt: 'Anggrek epifit menempel pada batang pohon kenari yang tinggi untuk memperoleh cahaya matahari tanpa menyerap sari makanan dari pohon kenari. Hubungan keduanya adalah...',
          options: [
            'Simbiosis komensalisme',
            'Simbiosis parasitisme',
            'Simbiosis mutualisme',
            'Kompetisi',
          ],
          correctAnswer: 'Simbiosis komensalisme',
          hints: [
            'Anggrek untung karena mendapat tempat tinggi terkena matahari, sedangkan pohon kenari tidak dirugikan maupun diuntungkan.',
            'Awas miskonsepsi! Anggrek membuat makanannya sendiri (berklorofil), bukan parasit.',
          ],
          explanation: 'Simbiosis komensalisme terjadi saat satu pihak (anggrek) mendapat keuntungan tempat dan cahaya, sementara pohon inang tidak dirugikan.',
        },
        {
          id: 'L3-Q3',
          levelId: 3,
          type: 'drag_match',
          concept: 'Pola Interaksi',
          matchInstruction: 'Cocokkan pasangan makhluk hidup di Kebun Raya Bogor dengan jenis interaksinya!',
          pairs: [
            { id: 'i1', left: 'Lebah madu & Bunga soka', right: 'Simbiosis mutualisme' },
            { id: 'i2', left: 'Anggrek epifit & Pohon kenari', right: 'Simbiosis komensalisme' },
            { id: 'i3', left: 'Rafflesia & Liana Tetrastigma', right: 'Simbiosis parasitisme' },
            { id: 'i4', left: 'Katak & Nyamuk', right: 'Predasi' },
          ],
          hints: [
            'Lebah mendapat nektar dan bunga terbantu penyerbukannya (keduanya untung).',
            'Katak memangsa nyamuk merupakan hubungan pemangsa dan mangsa.',
          ],
          explanation: 'Mutualisme menguntungkan kedua pihak; komensalisme 1 untung 1 netral; parasitisme 1 untung 1 rugi; predasi adalah hubungan pemangsa-mangsa.',
        },
        {
          id: 'L3-Q4',
          levelId: 3,
          type: 'true_false',
          concept: 'Pola Interaksi',
          prompt: 'Pernyataan: "Dua pohon palem yang tumbuh sangat berdekatan sehingga saling berebut cahaya matahari dan unsur hara tanah mengalami interaksi KOMPETISI."',
          correctBool: true,
          hints: [
            'Keduanya membutuhkan sumber daya terbatas yang sama.',
            'Persaingan memperebutkan cahaya, air, dan nutrien disebut kompetisi.',
          ],
          explanation: 'Benar! Kompetisi terjadi ketika dua organisme atau lebih bersaing memperebutkan sumber daya yang sama dalam jumlah terbatas.',
        },
        {
          id: 'L3-Q5',
          levelId: 3,
          type: 'short_answer',
          concept: 'Pola Interaksi',
          prompt: 'Hubungan antara kupu-kupu yang memperoleh nektar manis dan bunga teratai yang terbantu penyerbukannya disebut simbiosis...',
          acceptedAnswers: ['mutualisme', 'simbiosis mutualisme'],
          placeholder: 'Ketik jenis simbiosis...',
          hints: [
            'Kedua pihak sama-sama memperoleh keuntungan.',
            'Berasal dari kata "mutual" (saling menguntungkan).',
          ],
          explanation: 'Simbiosis mutualisme adalah interaksi yang saling menguntungkan kedua organisme yang berinteraksi.',
        },
        {
          id: 'L3-Q6',
          levelId: 3,
          type: 'multiple_choice_svg',
          concept: 'Pola Interaksi',
          svgId: 'burung_netral',
          prompt: 'Seekor burung pipit mencari biji rumput di taman, sementara di sebelahnya seekor capung terbang di atas air tanpa saling memengaruhi. Pola interaksi keduanya disebut...',
          options: ['Netralisme', 'Komensalisme', 'Kompetisi', 'Parasitisme'],
          correctAnswer: 'Netralisme',
          hints: [
            'Burung dan capung memiliki makanan dan peran yang berbeda sehingga tidak saling mengganggu.',
            'Tidak untung dan tidak rugi = netral.',
          ],
          explanation: 'Netralisme adalah hubungan antarpopulasi di habitat sama yang tidak saling menguntungkan maupun merugikan.',
        },
      ],
    },
    {
      id: 4,
      title: 'Level 4: Arsitek Rantai Makanan',
      subtitle: 'Aliran Energi, Tingkat Trofik, & Peran Dekomposer',
      zoneName: 'Ekologi Kolam & Hutan Kanopi',
      concept: 'Rantai Makanan',
      difficulty: 'Sedang-Sulit',
      description: 'Susun aliran energi rantai makanan dan prediksi dampaknya jika satu tingkat trofik terganggu.',
      challenges: [
        {
          id: 'L4-Q1',
          levelId: 4,
          type: 'drag_match',
          concept: 'Rantai Makanan',
          isSequenceOrder: true,
          matchInstruction: 'Susunlah urutan rantai makanan Kolam Teratai dari awal aliran energi (1) hingga pengurai (5)!',
          pairs: [
            { id: 'r1', left: 'Urutan 1 (Produsen)', right: 'Tumbuhan air & Fitoplankton' },
            { id: 'r2', left: 'Urutan 2 (Konsumen I)', right: 'Larva serangga air / Ikan kecil' },
            { id: 'r3', left: 'Urutan 3 (Konsumen II)', right: 'Katak kolam' },
            { id: 'r4', left: 'Urutan 4 (Konsumen III)', right: 'Ular air / Burung bangau' },
            { id: 'r5', left: 'Urutan 5 (Pengurai)', right: 'Bakteri & Jamur pengurai' },
          ],
          hints: [
            'Rantai makanan selalu dimulai dari organisme yang dapat berfotosintesis (Produsen).',
            'Konsumen I memakan produsen, lalu dimakan Konsumen II (katak), hingga diuraikan dekomposer.',
          ],
          explanation: 'Energi matahari ditangkap Produsen → Konsumen I (herbivor) → Konsumen II (karnivor) → Konsumen III (puncak) → Pengurai mengembalikan mineral ke tanah/air.',
        },
        {
          id: 'L4-Q2',
          levelId: 4,
          type: 'true_false',
          concept: 'Rantai Makanan',
          prompt: 'Pernyataan: "Pada diagram rantai makanan: Daun Pakis → Ulat → Burung, tanda panah (→) berarti \'memakan\', yaitu Daun Pakis memakan Ulat."',
          correctBool: false,
          hints: [
            'Arah panah menunjukkan ke mana energi makanan berpindah.',
            'Apakah daun pakis memakan ulat, atau justru ulat yang memakan daun pakis?',
          ],
          explanation: 'Salah! Ini miskonsepsi yang sering terjadi. Tanda panah (→) menunjukkan aliran energi dan dibaca "dimakan oleh" (Daun Pakis dimakan oleh Ulat).',
        },
        {
          id: 'L4-Q3',
          levelId: 4,
          type: 'multiple_choice_svg',
          concept: 'Rantai Makanan',
          svgId: 'jaring_makanan',
          prompt: 'Dalam rantai makanan: Tanaman → Belalang → Katak → Ular. Jika populasi katak menurun drastis karena perburuan liar, dampak paling langsung adalah...',
          options: [
            'Populasi belalang meningkat dan populasi ular menurun',
            'Populasi belalang ikut punah seketika dan tanaman tumbuh tanpa batas',
            'Populasi ular bertambah pesat karena katak berkurang',
            'Tanaman berubah menjadi konsumen tingkat dua',
          ],
          correctAnswer: 'Populasi belalang meningkat dan populasi ular menurun',
          hints: [
            'Katak adalah pemangsa belalang sekaligus makanan bagi ular.',
            'Jika pemangsa belalang hilang, belalang berkembang biak banyak; sementara ular kehilangan mangsanya.',
          ],
          explanation: 'Berkurangnya katak menyebabkan belalang kehilangan pemangsa (populasi naik) dan ular kekurangan sumber makanan (populasi turun).',
        },
        {
          id: 'L4-Q4',
          levelId: 4,
          type: 'slider_predict',
          concept: 'Rantai Makanan',
          prompt: 'Eksperimen Kekeringan! Atur slider **Curah Hujan ≤ 20%** dan **Cahaya ≤ 30%** pada simulator di bawah, lalu amati efek berantai pada Produsen, Konsumen I, dan Konsumen II!',
          presetSliders: { cahaya: 75, hujan: 65, penebangan: 10, polusiAir: 10, emisiGas: 10 },
          sliderTargetCheck: {
            label: 'Target Slider: Turunkan Curah Hujan ≤ 20% dan Cahaya ≤ 30%',
            check: (s) => s.hujan <= 20 && s.cahaya <= 30,
          },
          options: [
            'Produsen menyusut tajam sehingga Konsumen I dan Konsumen II ikut turun karena kekurangan energi',
            'Konsumen II meningkat pesat meskipun produsen hampir habis',
            'Hanya produsen yang turun, sedangkan konsumen I tetap 100%',
            'Oksigen terlarut meningkat hingga titik maksimum',
          ],
          correctAnswer: 'Produsen menyusut tajam sehingga Konsumen I dan Konsumen II ikut turun karena kekurangan energi',
          hints: [
            'Turunkan slider Curah Hujan sampai ≤ 20% dan Intensitas Cahaya sampai ≤ 30%.',
            'Lihat grafik batang populasi: jika dasar piramida (Produsen) turun, tingkat di atasnya ikut terdampak.',
          ],
          explanation: 'Gangguan pada produsen langsung memengaruhi seluruh tingkat konsumen di atasnya karena seluruh energi rantai makanan berasal dari produsen.',
        },
        {
          id: 'L4-Q5',
          levelId: 4,
          type: 'short_answer',
          concept: 'Rantai Makanan',
          prompt: 'Bakteri dan jamur yang bertugas menguraikan bangkai serta daun gugur menjadi zat hara mineral agar dapat diserap kembali oleh tumbuhan disebut...',
          acceptedAnswers: ['dekomposer', 'pengurai'],
          placeholder: 'Ketik peran organisme ini...',
          hints: [
            'Istilah Indonesianya diawali "pe-" dan istilah ilmiahnya "dekom-...".',
            'Mereka menguraikan bahan organik mati.',
          ],
          explanation: 'Dekomposer (pengurai) mendaur ulang materi organik mati menjadi mineral anorganik penyubur tanah.',
        },
        {
          id: 'L4-Q6',
          levelId: 4,
          type: 'multiple_choice_svg',
          concept: 'Rantai Makanan',
          svgId: 'energi_trofik',
          prompt: 'Mengapa jumlah energi pada Konsumen III (elang/ular) jauh lebih sedikit daripada jumlah energi pada Produsen (tumbuhan hijau)?',
          options: [
            'Sebagian besar energi dipakai untuk aktivitas hidup dan dilepas sebagai panas di tiap tingkat trofik',
            'Energi selalu bertambah dua kali lipat setiap berpindah ke pemangsa',
            'Tumbuhan tidak menyimpan energi kimia hasil fotosintesis',
            'Elang tidak membutuhkan energi dari makanan untuk terbang',
          ],
          correctAnswer: 'Sebagian besar energi dipakai untuk aktivitas hidup dan dilepas sebagai panas di tiap tingkat trofik',
          hints: [
            'Ingat bentuk piramida energi: bagian dasar paling lebar dan puncak paling sempit.',
            'Sekitar 90% energi digunakan atau hilang sebagai panas pada setiap perpindahan tingkat trofik.',
          ],
          explanation: 'Pada setiap tingkat trofik, sebagian besar energi digunakan untuk respirasi, gerak, dan terbuang sebagai panas sehingga makin ke puncak energi yang tersisa makin kecil.',
        },
      ],
    },
    {
      id: 5,
      title: 'Level 5: Penjaga Bumi & Iklim Bogor',
      subtitle: 'Aktivitas Manusia, Pencemaran, & Pemanasan Global',
      zoneName: 'Pos Pemantauan Lingkungan Kebun Raya',
      concept: 'Pencemaran & Pemanasan Global',
      difficulty: 'Sulit',
      description: 'Pulihkan ekosistem yang tercemar menggunakan slider aktivitas manusia dan pecahkan kasus iklim global.',
      challenges: [
        {
          id: 'L5-Q1',
          levelId: 5,
          type: 'slider_predict',
          concept: 'Pencemaran & Pemanasan Global',
          prompt: 'Misi Pemulihan Krisis! Saat ini **Polusi Air (80%)** dan **Penebangan (65%)** membuat kolam KRITIS. Geser **Polusi Air ≤ 15%** dan **Penebangan ≤ 20%** agar status menjadi SEIMBANG, lalu pilih dampak utamanya!',
          presetSliders: { cahaya: 75, hujan: 65, penebangan: 65, polusiAir: 80, emisiGas: 30 },
          sliderTargetCheck: {
            label: 'Target Pemulihan: Polusi Air ≤ 15% dan Penebangan ≤ 20%',
            check: (s) => s.polusiAir <= 15 && s.penebangan <= 20,
          },
          options: [
            'Oksigen terlarut (DO) naik kembali, air jernih, dan populasi ikan, katak, serta burung pulih',
            'Suhu udara semakin panas ekstrem dan oksigen air menghilang',
            'Populasi tumbuhan hijau musnah karena tidak ada polutan',
            'Tidak ada perubahan pada kualitas air kolam sama sekali',
          ],
          correctAnswer: 'Oksigen terlarut (DO) naik kembali, air jernih, dan populasi ikan, katak, serta burung pulih',
          hints: [
            'Turunkan slider Limbah & Polusi Air hingga ≤ 15% serta Penebangan hingga ≤ 20%.',
            'Perhatikan indikator oksigen terlarut (mg/L) dan status ekosistem di layar simulasi.',
          ],
          explanation: 'Menghentikan pembuangan limbah dan penebangan memulihkan kadar oksigen terlarut (DO) dan habitat pohon sehingga rantai makanan kembali stabil.',
        },
        {
          id: 'L5-Q2',
          levelId: 5,
          type: 'true_false',
          concept: 'Pencemaran & Pemanasan Global',
          prompt: 'Pernyataan: "Efek rumah kaca adalah proses yang 100% merugikan sehingga Bumi akan jauh lebih baik jika tidak memiliki gas rumah kaca sama sekali."',
          correctBool: false,
          hints: [
            'Berapa suhu Bumi jika tidak ada atmosfer dan gas rumah kaca penahan panas matahari?',
            'Bedakan antara efek rumah kaca alami dengan peningkatan efek rumah kaca akibat polusi.',
          ],
          explanation: 'Salah! Efek rumah kaca ALAMI menjaga suhu rata-rata Bumi hangat (~15°C) agar layak huni. Tanpa efek rumah kaca alami, Bumi akan membeku sekitar -18°C. Yang berbahaya adalah peningkatan berlebihan gas rumah kaca (CO₂, CH₄) oleh manusia.',
        },
        {
          id: 'L5-Q3',
          levelId: 5,
          type: 'multiple_choice_svg',
          concept: 'Pencemaran & Pemanasan Global',
          svgId: 'eutrofikasi_kolam',
          prompt: 'Limbah detergen dan pupuk kimia berlebih masuk ke kolam sehingga memicu pertumbuhan alga/enceng gondok tak terkendali, menutupi cahaya, dan menurunkan oksigen air. Peristiwa ini disebut...',
          options: ['Eutrofikasi', 'Reboisasi', 'Bioremediasi', 'Kondensasi'],
          correctAnswer: 'Eutrofikasi',
          hints: [
            'Pengayaan nutrien berlebih di perairan menyebabkan "blooming" alga.',
            'Istilah ilmiahnya diawali huruf "Eu-" (eutro...).',
          ],
          explanation: 'Eutrofikasi adalah pengayaan nutrien (fosfat/nitrat) di perairan yang memicu ledakan alga, menghalangi sinar matahari ke dasar, dan menguras oksigen terlarut.',
        },
        {
          id: 'L5-Q4',
          levelId: 5,
          type: 'drag_match',
          concept: 'Pencemaran & Pemanasan Global',
          matchInstruction: 'Pasangkan aktivitas manusia dengan dampak pencemaran atau perubahan lingkungan utamanya!',
          pairs: [
            { id: 'd1', left: 'Asap kendaraan & pembakaran batu bara', right: 'Peningkatan CO₂ & pemanasan global' },
            { id: 'd2', left: 'Sampah plastik tertimbun di tanah', right: 'Pencemaran tanah (sulit terurai)' },
            { id: 'd3', left: 'Penebangan liar di hulu sungai', right: 'Erosi tanah, banjir, & hilangnya habitat' },
            { id: 'd4', left: 'Limbah detergen masuk ke kolam', right: 'Turunnya oksigen terlarut & ikan mati' },
          ],
          hints: [
            'Plastik tidak dapat diuraikan cepat oleh mikroorganisme tanah.',
            'Asap bahan bakar fosil melepas gas karbon dioksida ke atmosfer.',
          ],
          explanation: 'Setiap aktivitas manusia berdampak langsung pada media udara, tanah, air, dan kestabilan iklim serta keanekaragaman hayati.',
        },
        {
          id: 'L5-Q5',
          levelId: 5,
          type: 'short_answer',
          concept: 'Pencemaran & Pemanasan Global',
          prompt: 'Gas rumah kaca utama dari pembakaran bahan bakar fosil yang juga diserap pohon Kebun Raya Bogor saat fotosintesis adalah karbon dioksida dengan rumus kimia...',
          acceptedAnswers: ['co2', 'karbon dioksida', 'karbondioksida'],
          placeholder: 'Ketik rumus kimia (contoh: H2O atau CO2)...',
          hints: [
            'Terdiri atas 1 atom karbon (C) dan 2 atom oksigen (O).',
            'Rumusnya adalah C O _.',
          ],
          explanation: 'CO₂ (karbon dioksida) adalah gas rumah kaca utama akibat pembakaran fosil; pelestarian hutan kota seperti Kebun Raya membantu menyerap CO₂ melalui fotosintesis.',
        },
        {
          id: 'L5-Q6',
          levelId: 5,
          type: 'multiple_choice_svg',
          concept: 'Pencemaran & Pemanasan Global',
          svgId: 'aksi_hijau',
          prompt: 'Tindakan nyata paling tepat yang dapat dilakukan siswa SMP Negeri 10 Jember untuk mengurangi pencemaran dan pemanasan global adalah...',
          options: [
            'Membawa botol minum isi ulang, memilah sampah, menanam pohon, dan menghemat listrik',
            'Membakar seluruh sampah plastik dan daun di halaman sekolah',
            'Membuang sisa detergen ke selokan agar cepat terbawa ke laut',
            'Menyalakan lampu kelas dan AC sepanjang malam meski ruangan kosong',
          ],
          correctAnswer: 'Membawa botol minum isi ulang, memilah sampah, menanam pohon, dan menghemat listrik',
          hints: [
            'Pilih tindakan yang mengurangi timbulan sampah, menekan emisi energi, dan menambah penyerap CO₂.',
            'Membakar plastik justru melepas gas beracun dan gas rumah kaca ke udara.',
          ],
          explanation: 'Prinsip 3R (Reduce, Reuse, Recycle), hemat energi, dan penghijauan adalah langkah efektif mengatasi pencemaran sekaligus mitigasi pemanasan global.',
        },
      ],
    },
  ] as LevelConfig[],
};
