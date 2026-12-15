import { jsPDF } from 'jspdf';
import { GAME_CONFIG, type ConceptKey } from '../config/gameConfig';

export interface AnswerHistoryRecord {
  challengeId: string;
  levelId: number;
  concept: ConceptKey;
  prompt: string;
  isCorrect: boolean;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  pointsEarned: number;
}

export interface LevelProgressRecord {
  levelId: number;
  title: string;
  completed: boolean;
  passed: boolean;
  correctCount: number;
  totalCount: number;
  stars: number; // 0-3
  bestAccuracy: number;
}

export interface PdfReportInput {
  studentName: string;
  studentClass: string;
  totalScore: number;
  earnedBadges: string[];
  levelResults: LevelProgressRecord[];
  history: AnswerHistoryRecord[];
  weakConcepts: ConceptKey[];
}

export function downloadStudentPdfReport(data: PdfReportInput) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed: number) => {
    if (y + needed > 278) {
      doc.addPage();
      y = 18;
    }
  };

  // Header Banner
  doc.setFillColor(5, 150, 105);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('LAPORAN HASIL BELAJAR IPA — KURIKULUM MERDEKA', margin, 13);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `${GAME_CONFIG.appTitle} | ${GAME_CONFIG.schoolName}`,
    margin,
    21
  );

  y = 40;
  doc.setTextColor(19, 42, 30);

  // Identitas Siswa
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Identitas Peserta Didik', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const infoLines = [
    `Nama Siswa   : ${data.studentName}`,
    `Kelas / Fase : ${data.studentClass || '7'} (${GAME_CONFIG.gradeLevel})`,
    `Sekolah      : ${GAME_CONFIG.schoolName}`,
    `Topik        : ${GAME_CONFIG.topicLabel}`,
    `Pemandu      : ${GAME_CONFIG.biologist.name}`,
    `Tanggal      : ${dateStr}`,
  ];
  infoLines.forEach((line) => {
    doc.text(line, margin, y);
    y += 5.5;
  });

  // Ringkasan Skor & Lencana
  y += 3;
  doc.setFillColor(236, 253, 245);
  doc.roundedRect(margin, y, maxWidth, 22, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(6, 95, 70);
  doc.text(`Skor Total: ${data.totalScore} Poin`, margin + 5, y + 8);

  const badgeNames = data.earnedBadges
    .map((id) => GAME_CONFIG.badges.find((b) => b.id === id)?.title)
    .filter(Boolean)
    .join(', ');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const badgeText = `Lencana Diraih: ${badgeNames || 'Belum ada lencana'}`;
  const wrappedBadges = doc.splitTextToSize(badgeText, maxWidth - 10);
  doc.text(wrappedBadges, margin + 5, y + 14.5);
  y += 28;

  // Ringkasan Per Level
  doc.setTextColor(19, 42, 30);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Ringkasan Hasil Per Level', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  data.levelResults.forEach((lvl) => {
    ensureSpace(8);
    const starsStr = `${lvl.stars}/3 Bintang`;
    const statusStr = lvl.passed ? 'LULUS' : lvl.completed ? 'PERLU ULANG' : 'BELUM SELESAI';
    doc.text(
      `• ${lvl.title}: ${lvl.correctCount}/${lvl.totalCount} benar (${lvl.bestAccuracy}%) | ${starsStr} | ${statusStr}`,
      margin + 2,
      y
    );
    y += 5.5;
  });

  // Saran Konsep Perlu Diulang
  y += 3;
  ensureSpace(16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Saran Konsep yang Perlu Diulang', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const weakStr =
    data.weakConcepts.length > 0
      ? `Disarankan mengulang materi: ${data.weakConcepts.join(', ')}.`
      : 'Semua konsep sudah dikuasai dengan sangat baik! Pertahankan semangat belajar ekologi.';
  const wrappedWeak = doc.splitTextToSize(weakStr, maxWidth);
  doc.text(wrappedWeak, margin, y);
  y += wrappedWeak.length * 5 + 4;

  // Daftar Soal Salah & Pembahasan
  const wrongItems = data.history.filter((h) => !h.isCorrect);
  ensureSpace(16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(
    `Daftar Soal yang Perlu Dipelajari Ulang (${wrongItems.length} Soal)`,
    margin,
    y
  );
  y += 6;

  if (wrongItems.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text('Tidak ada jawaban salah pada riwayat misi ini. Luar biasa!', margin, y);
  } else {
    wrongItems.forEach((item, idx) => {
      const qLines = doc.splitTextToSize(`${idx + 1}. [${item.concept}] ${item.prompt}`, maxWidth - 4);
      const aLines = doc.splitTextToSize(`Jawaban kamu: ${item.userAnswer} | Kunci: ${item.correctAnswer}`, maxWidth - 4);
      const eLines = doc.splitTextToSize(`Pembahasan: ${item.explanation}`, maxWidth - 4);
      const blockHeight = (qLines.length + aLines.length + eLines.length) * 4.6 + 6;
      ensureSpace(blockHeight);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text(qLines, margin + 2, y);
      y += qLines.length * 4.6;

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(180, 35, 24);
      doc.text(aLines, margin + 4, y);
      y += aLines.length * 4.6;

      doc.setTextColor(6, 95, 70);
      doc.text(eLines, margin + 4, y);
      y += eLines.length * 4.6 + 4;
      doc.setTextColor(19, 42, 30);
    });
  }

  const safeName = (data.studentName || 'Siswa')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_');
  const filename = `Hasil_${GAME_CONFIG.topicCode}_${safeName}.pdf`;
  doc.save(filename);
}
