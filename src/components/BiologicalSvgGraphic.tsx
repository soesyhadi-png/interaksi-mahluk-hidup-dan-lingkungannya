import React from 'react';
import type { SvgGraphicId } from '../config/gameConfig';

interface Props {
  svgId: SvgGraphicId;
}

export const BiologicalSvgGraphic: React.FC<Props> = ({ svgId }) => {
  switch (svgId) {
    case 'burung_individu':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-sky-50 border border-sky-200 mx-auto" role="img" aria-label="Ilustrasi seekor burung kutilang tunggal di dahan pohon">
          <rect width="360" height="150" fill="#E0F2FE" />
          <path d="M0,120 Q90,95 210,115 T360,105 L360,150 L0,150 Z" fill="#BBF7D0" />
          <path d="M20,105 Q140,85 260,92" stroke="#78350F" strokeWidth="10" strokeLinecap="round" fill="none" />
          <ellipse cx="75" cy="78" rx="22" ry="12" fill="#22C55E" transform="rotate(-18 75 78)" />
          <ellipse cx="220" cy="76" rx="20" ry="11" fill="#16A34A" transform="rotate(15 220 76)" />
          {/* 1 ekor burung kutilang */}
          <g transform="translate(155, 68)">
            <ellipse cx="0" cy="8" rx="18" ry="13" fill="#78716C" />
            <circle cx="14" cy="-6" r="10" fill="#292524" />
            <polygon points="23,-6 32,-3 23,0" fill="#F59E0B" />
            <circle cx="17" cy="-8" r="2" fill="#FFFFFF" />
            <polygon points="-16,12 -32,20 -26,6" fill="#44403C" />
            <line x1="-2" y1="20" x2="-2" y2="27" stroke="#D97706" strokeWidth="2" />
            <line x1="6" y1="20" x2="6" y2="27" stroke="#D97706" strokeWidth="2" />
          </g>
          <text x="180" y="138" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E293B">
            1 Ekor Burung Kutilang di Dahan Beringin
          </text>
        </svg>
      );

    case 'piramida_satuan':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-emerald-50 border border-emerald-200 mx-auto" role="img" aria-label="Diagram bertingkat satuan organisasi ekosistem">
          <rect width="360" height="150" fill="#ECFDF5" />
          {[
            { y: 12, w: 110, label: 'Tingkat 1 (Terkecil)', c: '#34D399' },
            { y: 38, w: 155, label: 'Tingkat 2', c: '#10B981' },
            { y: 64, w: 205, label: 'Tingkat 3', c: '#059669' },
            { y: 90, w: 255, label: 'Tingkat 4', c: '#047857' },
            { y: 116, w: 305, label: 'Tingkat 5 (Terluas)', c: '#065F46' },
          ].map((row, idx) => (
            <g key={idx}>
              <rect x={(360 - row.w) / 2} y={row.y} width={row.w} height="22" rx="6" fill={row.c} />
              <text x="180" y={row.y + 15} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
                {row.label}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'kaktus_populasi':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-amber-50 border border-amber-200 mx-auto" role="img" aria-label="Ilustrasi banyak kaktus sejenis di Taman Meksiko Kebun Raya Bogor">
          <rect width="360" height="150" fill="#FEF3C7" />
          <rect x="0" y="108" width="360" height="42" fill="#D97706" opacity="0.25" />
          {[55, 110, 165, 220, 275, 315].map((cx, i) => (
            <g key={i} transform={`translate(${cx}, ${92 - (i % 2) * 8})`}>
              <rect x="-7" y="-26" width="14" height="44" rx="7" fill="#15803D" />
              <path d="M-7,-10 Q-18,-10 -18,-22" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M7,-4 Q18,-4 18,-16" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" fill="none" />
            </g>
          ))}
          <text x="180" y="138" textAnchor="middle" fontSize="11" fontWeight="700" fill="#78350F">
            25 Kaktus Sejenis di Taman Meksiko Kebun Raya Bogor
          </text>
        </svg>
      );

    case 'matahari_fotosintesis':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-sky-50 border border-sky-200 mx-auto" role="img" aria-label="Ilustrasi proses fotosintesis dengan cahaya matahari pada daun teratai">
          <rect width="360" height="150" fill="#E0F2FE" />
          <circle cx="58" cy="40" r="22" fill="#FACC15" />
          <line x1="84" y1="54" x2="150" y2="90" stroke="#EAB308" strokeWidth="3" strokeDasharray="5 4" />
          <text x="108" y="60" fontSize="11" fontWeight="700" fill="#B45309">Energi Cahaya?</text>
          <ellipse cx="190" cy="108" rx="68" ry="18" fill="#16A34A" />
          <circle cx="190" cy="96" r="14" fill="#F472B6" />
          <text x="275" y="95" fontSize="10.5" fontWeight="700" fill="#0369A1">CO₂ + H₂O →</text>
          <text x="275" y="110" fontSize="10.5" fontWeight="700" fill="#047857">Glukosa + O₂</text>
        </svg>
      );

    case 'katak_kelembapan':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-teal-50 border border-teal-200 mx-auto" role="img" aria-label="Katak berlindung di celah batu lembap saat udara terik">
          <rect width="360" height="150" fill="#F0FDFA" />
          <circle cx="305" cy="34" r="18" fill="#F97316" />
          <text x="245" y="38" fontSize="10.5" fontWeight="700" fill="#C2410C">Suhu Terik</text>
          <ellipse cx="135" cy="112" rx="85" ry="26" fill="#64748B" />
          <ellipse cx="155" cy="92" rx="45" ry="20" fill="#16A34A" />
          <g transform="translate(135, 108)">
            <ellipse cx="0" cy="0" rx="16" ry="10" fill="#65A30D" />
            <circle cx="-6" cy="-8" r="4" fill="#FFFFFF" />
            <circle cx="6" cy="-8" r="4" fill="#FFFFFF" />
            <circle cx="-6" cy="-8" r="2" fill="#0F172A" />
            <circle cx="6" cy="-8" r="2" fill="#0F172A" />
          </g>
          <text x="180" y="142" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#115E59">
            Katak mencari tempat lembap di bawah daun & batu basah
          </text>
        </svg>
      );

    case 'rafflesia_parasit':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-rose-50 border border-rose-200 mx-auto" role="img" aria-label="Ilustrasi Rafflesia arnoldii menempel pada akar liana Tetrastigma">
          <rect width="360" height="150" fill="#FFF1F2" />
          <path d="M20,122 Q180,104 340,125" stroke="#78350F" strokeWidth="14" fill="none" />
          <text x="275" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#78350F">Akar Liana Inang</text>
          <g transform="translate(155, 76)">
            <circle cx="-28" cy="-8" r="22" fill="#B91C1C" />
            <circle cx="28" cy="-8" r="22" fill="#B91C1C" />
            <circle cx="-18" cy="22" r="22" fill="#DC2626" />
            <circle cx="18" cy="22" r="22" fill="#DC2626" />
            <circle cx="0" cy="-24" r="22" fill="#991B1B" />
            <circle cx="0" cy="2" r="18" fill="#450A0A" />
            <circle cx="-26" cy="-12" r="3" fill="#FECACA" />
            <circle cx="26" cy="-4" r="3" fill="#FECACA" />
            <circle cx="0" cy="-28" r="3" fill="#FECACA" />
          </g>
          <text x="72" y="40" fontSize="10.5" fontWeight="700" fill="#991B1B">Rafflesia arnoldii</text>
          <text x="72" y="54" fontSize="9.5" fill="#7F1D1D">(Tidak berklorofil)</text>
        </svg>
      );

    case 'anggrek_epifit':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-purple-50 border border-purple-200 mx-auto" role="img" aria-label="Ilustrasi anggrek epifit menempel pada batang pohon kenari">
          <rect width="360" height="150" fill="#FAF5FF" />
          <rect x="75" y="12" width="46" height="138" fill="#78350F" />
          <path d="M121,64 L220,44" stroke="#78350F" strokeWidth="18" strokeLinecap="round" />
          {/* Anggrek epifit hijau + bunga ungu */}
          <g transform="translate(168, 44)">
            <ellipse cx="-8" cy="-8" rx="14" ry="6" fill="#16A34A" transform="rotate(-25 -8 -8)" />
            <ellipse cx="10" cy="-6" rx="14" ry="6" fill="#22C55E" transform="rotate(20 10 -6)" />
            <circle cx="2" cy="-22" r="10" fill="#C084FC" />
            <circle cx="2" cy="-22" r="4" fill="#FDE047" />
          </g>
          <text x="235" y="88" fontSize="10.5" fontWeight="700" fill="#581C87">Anggrek Epifit</text>
          <text x="235" y="102" fontSize="9.5" fill="#6B21A8">(Berklorofil, fotosintesis sendiri)</text>
          <text x="98" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FEF3C7">Pohon Kenari</text>
        </svg>
      );

    case 'burung_netral':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-emerald-50 border border-emerald-200 mx-auto" role="img" aria-label="Burung pipit dan capung hidup berdampingan tanpa saling memengaruhi">
          <rect width="360" height="150" fill="#ECFDF5" />
          <rect x="0" y="108" width="360" height="42" fill="#86EFAC" />
          <g transform="translate(105, 92)">
            <ellipse cx="0" cy="0" rx="16" ry="11" fill="#78350F" />
            <circle cx="13" cy="-8" r="8" fill="#451A03" />
            <polygon points="20,-8 28,-5 20,-2" fill="#F59E0B" />
          </g>
          <g transform="translate(250, 56)">
            <line x1="-14" y1="0" x2="14" y2="0" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="0" cy="-8" rx="10" ry="4" fill="#BAE6FD" />
            <ellipse cx="0" cy="8" rx="10" ry="4" fill="#BAE6FD" />
          </g>
          <text x="105" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E293B">Burung Pemakan Biji</text>
          <text x="250" y="132" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369A1">Capung Pemburu Nyamuk</text>
        </svg>
      );

    case 'jaring_makanan':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-emerald-50 border border-emerald-200 mx-auto" role="img" aria-label="Diagram rantai makanan Tanaman ke Belalang ke Katak ke Ular">
          <rect width="360" height="150" fill="#F0FDF4" />
          {[
            { x: 46, label: 'Tanaman', sub: 'Produsen', bg: '#16A34A' },
            { x: 135, label: 'Belalang', sub: 'Kons. I', bg: '#65A30D' },
            { x: 224, label: 'Katak ↘?', sub: 'Kons. II', bg: '#DC2626' },
            { x: 314, label: 'Ular', sub: 'Kons. III', bg: '#0F766E' },
          ].map((node, i) => (
            <g key={i}>
              <rect x={node.x - 36} y="46" width="72" height="52" rx="10" fill={node.bg} />
              <text x={node.x} y="69" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF">{node.label}</text>
              <text x={node.x} y="85" textAnchor="middle" fontSize="9.5" fill="#ECFDF5">{node.sub}</text>
              {i < 3 && (
                <text x={node.x + 44} y="76" textAnchor="middle" fontSize="16" fontWeight="700" fill="#334155">→</text>
              )}
            </g>
          ))}
          <text x="180" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#991B1B">
            Jika populasi Katak menurun drastis, apa yang terjadi?
          </text>
        </svg>
      );

    case 'energi_trofik':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-amber-50 border border-amber-200 mx-auto" role="img" aria-label="Piramida energi menunjukkan penyusutan energi di tiap tingkat trofik">
          <rect width="360" height="150" fill="#FFFBEB" />
          <polygon points="180,14 290,126 70,126" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <line x1="150" y1="45" x2="210" y2="45" stroke="#D97706" strokeWidth="1.5" />
          <line x1="120" y1="76" x2="240" y2="76" stroke="#D97706" strokeWidth="1.5" />
          <line x1="92" y1="102" x2="268" y2="102" stroke="#D97706" strokeWidth="1.5" />
          <text x="180" y="38" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400E">Kons. III (10 kkal)</text>
          <text x="180" y="65" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400E">Kons. II (100 kkal)</text>
          <text x="180" y="93" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400E">Kons. I (1.000 kkal)</text>
          <text x="180" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803D">Produsen (10.000 kkal)</text>
        </svg>
      );

    case 'eutrofikasi_kolam':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-lime-50 border border-lime-300 mx-auto" role="img" aria-label="Permukaan kolam tertutup ledakan alga akibat limbah detergen dan pupuk">
          <rect width="360" height="150" fill="#F7FEE7" />
          <rect x="20" y="55" width="320" height="72" rx="10" fill="#3F6212" opacity="0.78" />
          <rect x="20" y="52" width="320" height="18" rx="6" fill="#65A30D" />
          <text x="180" y="65" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF">
            Lapisan Alga / Enceng Gondok Menutup Cahaya
          </text>
          <text x="180" y="102" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FEF08A">
            Oksigen Terlarut (DO) Anjlok!
          </text>
          <text x="180" y="32" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#365314">
            Aliran Limbah Detergen & Pupuk Nitrogen/Fosfat
          </text>
        </svg>
      );

    case 'aksi_hijau':
      return (
        <svg viewBox="0 0 360 150" className="w-full max-w-md h-auto rounded-xl bg-emerald-50 border border-emerald-200 mx-auto" role="img" aria-label="Ilustrasi gerakan pelestarian lingkungan sekolah dan taman botani">
          <rect width="360" height="150" fill="#ECFDF5" />
          <circle cx="180" cy="72" r="46" fill="#10B981" opacity="0.2" />
          <circle cx="180" cy="72" r="32" fill="#059669" />
          <path d="M168,72 L177,81 L195,62" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <text x="180" y="136" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46">
            Aksi Nyata Siswa SMP Negeri 10 Jember untuk Bumi
          </text>
        </svg>
      );
  }
};
