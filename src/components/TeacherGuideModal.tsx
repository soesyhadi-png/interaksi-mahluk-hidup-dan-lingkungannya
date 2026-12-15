import React, { useState } from 'react';
import { X, Upload, Music, Image as ImageIcon, BookOpen, CheckCircle2, RotateCcw } from 'lucide-react';
import { GAME_CONFIG } from '../config/gameConfig';

interface TeacherGuideModalProps {
  open: boolean;
  onClose: () => void;
  avatarUrl: string;
  onAvatarUpload: (dataUrl: string) => void;
  onAvatarReset: () => void;
  customAudioName: string | null;
  onAudioUpload: (file: File) => void;
  onAudioReset: () => void;
}

export const TeacherGuideModal: React.FC<TeacherGuideModalProps> = ({
  open,
  onClose,
  avatarUrl,
  onAvatarUpload,
  onAvatarReset,
  customAudioName,
  onAudioUpload,
  onAudioReset,
}) => {
  const [activeTab, setActiveTab] = useState<'media' | 'langkah0' | 'panduan'>('media');

  if (!open) return null;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAvatarUpload(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSongChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onAudioUpload(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-emerald-50/60">
          <div>
            <h2 id="teacher-modal-title" className="font-display text-lg font-bold text-slate-900">
              Pusat Guru & Pengaturan Media
            </h2>
            <p className="text-xs text-slate-600">
              {GAME_CONFIG.biologist.name} · {GAME_CONFIG.schoolName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel guru"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-200/70 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-slate-200 flex flex-wrap gap-2 bg-slate-50">
          <button
            type="button"
            onClick={() => setActiveTab('media')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'media'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-200/60'
            }`}
          >
            Foto & Lagu Backsound
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('langkah0')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'langkah0'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-200/60'
            }`}
          >
            Langkah 0 & Miskonsepsi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('panduan')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'panduan'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-200/60'
            }`}
          >
            Panduan Guru & Checklist
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-5 text-sm text-slate-700">
          {activeTab === 'media' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Upload Foto Doctor Soesy */}
              <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/60 space-y-3">
                <div className="flex items-center gap-2 font-display font-bold text-slate-900">
                  <ImageIcon className="w-4 h-4 text-emerald-700" />
                  <span>Foto Ikon Ahli Biologi</span>
                </div>
                <p className="text-xs text-slate-600">
                  Unggah foto pribadi <strong>Doctor Soesy Sri Wulandari</strong> untuk menggantikan avatar ilustrasi bawaan (tersimpan otomatis di peramban).
                </p>
                <div className="flex items-center gap-4">
                  <img
                    src={avatarUrl}
                    alt={GAME_CONFIG.biologist.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-2xl object-cover object-top border-2 border-emerald-300 shadow-sm"
                  />
                  <div className="space-y-2 flex-1">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Unggah Foto (.jpg/.png)</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={onAvatarReset}
                      className="block text-xs font-semibold text-slate-600 hover:text-slate-900 underline"
                    >
                      Kembalikan avatar ilustrasi
                    </button>
                  </div>
                </div>
              </div>

              {/* Upload Lagu Backsound */}
              <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/60 space-y-3">
                <div className="flex items-center gap-2 font-display font-bold text-slate-900">
                  <Music className="w-4 h-4 text-emerald-700" />
                  <span>Lagu Backsound Misi (Looping)</span>
                </div>
                <p className="text-xs text-slate-600">
                  Unggah file lagu (.mp3/.wav/.ogg) untuk diputar berulang dari awal misi hingga selesai. Secara bawaan tersedia musik instrumen ceria otomatis.
                </p>
                <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs">
                  <span className="text-slate-500">Audio aktif: </span>
                  <strong className="text-slate-900">
                    {customAudioName ?? 'Musik Ceria Kebun Raya (Sintesis Bawaan)'}
                  </strong>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Unggah Lagu (.mp3/.wav)</span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleSongChange}
                      className="sr-only"
                    />
                  </label>
                  {customAudioName && (
                    <button
                      type="button"
                      onClick={onAudioReset}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Pakai Musik Bawaan</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'langkah0' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-display font-bold text-slate-900">
                <BookOpen className="w-4 h-4 text-emerald-700" />
                <span>Peta Konsep Inti & Miskonsepsi Umum IPA Kelas 7</span>
              </div>
              <div className="space-y-3">
                {GAME_CONFIG.langkah0.konsepInti.map((item, idx) => (
                  <div
                    key={item.konsep}
                    className="rounded-xl border border-slate-200 p-3.5 bg-slate-50/70"
                  >
                    <div className="font-bold text-emerald-900 text-sm">
                      Level {idx + 1}: {item.konsep}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 mt-1">
                      <strong>Konsep Inti:</strong> {item.inti}
                    </p>
                    <p className="text-xs sm:text-sm text-rose-800 mt-1">
                      <strong>Miskonsepsi Umum:</strong> {item.miskonsepsi}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'panduan' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display font-bold text-slate-900 mb-1.5">
                  Panduan Singkat Guru (SMP Negeri 10 Jember)
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>
                    <strong>Mengganti Soal & Pengaturan:</strong> Seluruh soal, kunci jawaban, penjelasan, ambang lulus (60%), poin dasar (+10), dan nyawa (3 hati) tersimpan terstruktur di konfigurasi utama aplikasi sehingga mudah diperbarui.
                  </li>
                  <li>
                    <strong>Menjalankan di Kelas (± 3 JP / 120 Menit):</strong> Siswa dapat mengakses tautan aplikasi dari laptop maupun HP, memasukkan nama & kelas, lalu berpetualang menyelesaikan 5 level berurutan.
                  </li>
                  <li>
                    <strong>Mengumpulkan Hasil:</strong> Di layar akhir misi, siswa menekan tombol <em>Unduh Laporan PDF</em> dan mengirimkan file PDF berisi skor, bintang, serta pembahasan soal salah kepada guru.
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
                <div className="font-display font-bold text-emerald-900 text-sm">
                  Checklist Kualitas Media Pembelajaran
                </div>
                {[
                  'Setiap dari 30 tantangan memiliki 1 kunci ilmiah akurat, distraktor miskonsepsi, petunjuk bertingkat, dan pembahasan.',
                  'Kesulitan naik bertahap dari Level 1 (Satuan Ekosistem) ke Level 5 (Pencemaran & Iklim Global) dengan ambang lulus 60%.',
                  'Aturan poin, streak (x2 & x3), dan 3 nyawa anti-curang (jawaban terkunci setelah dikirim; nyawa habis mengulang level dengan soal diacak ulang).',
                  'Mendukung 5 variasi mekanik: Pilihan Ganda Visual SVG, Benar/Salah, Pasangkan/Urutkan, Isian Singkat, dan Simulasi Slider Aktivitas.',
                  'Responsif mobile-first, target sentuh >= 44px, ramah keyboard, dan laporan PDF lengkap via jsPDF.',
                ].map((line) => (
                  <div key={line} className="flex items-start gap-2 text-xs text-emerald-950">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
