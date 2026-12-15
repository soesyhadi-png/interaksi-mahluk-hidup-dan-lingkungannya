import React from 'react';
import {
  Sun,
  CloudRain,
  Axe,
  Droplets,
  Factory,
  CheckCircle2,
  AlertTriangle,
  XOctagon,
  RotateCcw,
} from 'lucide-react';
import {
  DEFAULT_SLIDERS,
  simulateKebunRaya,
  type EcosystemSliders,
} from '../utils/ecosystemSim';

interface KebunRayaStageProps {
  sliders: EcosystemSliders;
  onChange: (next: EcosystemSliders) => void;
  compact?: boolean;
  targetHintLabel?: string;
  targetMet?: boolean;
}

export const KebunRayaStage: React.FC<KebunRayaStageProps> = ({
  sliders,
  onChange,
  compact = false,
  targetHintLabel,
  targetMet,
}) => {
  const metrics = simulateKebunRaya(sliders);

  const updateField = (key: keyof EcosystemSliders, val: number) => {
    onChange({ ...sliders, [key]: val });
  };

  // Visual mappings for dynamic SVG diorama
  const treeCount = Math.max(1, Math.round((1 - sliders.penebangan / 100) * 5));
  const fishCount = Math.max(0, Math.round((metrics.populasiKonsumen1 / 100) * 5));
  const butterflyCount = Math.max(0, Math.round((metrics.populasiKonsumen1 / 100) * 4));
  const frogCount = Math.max(0, Math.round((metrics.populasiKonsumen2 / 100) * 3));
  const plantHealthOpacity = 0.35 + (metrics.populasiProdusen / 100) * 0.65;

  // Water color shifts smoothly from clear tropical teal to murky brown-green with pollution
  const waterColor =
    sliders.polusiAir < 25
      ? '#38BDF8'
      : sliders.polusiAir < 55
        ? '#5EA897'
        : '#7C6F47';

  // Sky tint responds to sunlight & greenhouse gas haze
  const skyTop =
    sliders.emisiGas > 60
      ? '#CBD5E1'
      : sliders.cahaya < 30
        ? '#64748B'
        : '#BAE6FD';
  const skyBottom =
    sliders.emisiGas > 60 ? '#E2E8F0' : '#ECFDF5';

  const statusConfig = {
    SEIMBANG: {
      text: 'SEIMBANG',
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
      Icon: CheckCircle2,
      iconColor: 'text-emerald-600',
    },
    TERGANGGU: {
      text: 'TERGANGGU',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
      Icon: AlertTriangle,
      iconColor: 'text-amber-600',
    },
    KRITIS: {
      text: 'KRITIS',
      badgeClass: 'bg-rose-50 text-rose-800 border-rose-300',
      Icon: XOctagon,
      iconColor: 'text-rose-600',
    },
  }[metrics.status];

  const StatusIcon = statusConfig.Icon;

  return (
    <div className={`grid gap-5 ${compact ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'}`}>
      {/* Left / Top Zone: Interactive Stage (60-65% width) */}
      <div className="lg:col-span-7 card-3d rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Diorama Ekosistem Kebun Raya Bogor
            </h3>
            <p className="text-xs text-slate-600">
              Ubah slider aktivitas untuk melihat reaksi makhluk hidup & lingkungan secara langsung
            </p>
          </div>
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-bold tracking-wide ${statusConfig.badgeClass}`}
          >
            <StatusIcon className={`w-4 h-4 ${statusConfig.iconColor}`} aria-hidden="true" />
            <span>Status: {statusConfig.text}</span>
          </div>
        </div>

        {targetHintLabel && (
          <div
            className={`mb-3 px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
              targetMet
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            <span>{targetHintLabel}</span>
            <span className="shrink-0 font-bold">
              {targetMet ? '✓ Target Tercapai' : 'Belum Tercapai'}
            </span>
          </div>
        )}

        {/* Interactive 3D-Layered Botanical Diorama SVG */}
        <div className="relative rounded-xl overflow-hidden border border-emerald-200 bg-sky-100">
          <svg
            viewBox="0 0 640 330"
            className="w-full h-auto block"
            role="img"
            aria-label={`Simulasi visual Kebun Raya Bogor berstatus ${metrics.status}, suhu ${metrics.suhuUdara} derajat Celcius, oksigen terlarut ${metrics.oksigenTerlarut} mg per liter`}
          >
            <defs>
              <linearGradient id="krSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={skyTop} />
                <stop offset="100%" stopColor={skyBottom} />
              </linearGradient>
              <linearGradient id="krGround" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#86EFAC" />
                <stop offset="100%" stopColor="#16A34A" />
              </linearGradient>
              <linearGradient id="krSoil" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#92400E" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
            </defs>

            {/* Sky */}
            <rect x="0" y="0" width="640" height="240" fill="url(#krSky)" />

            {/* Sun & Sunbeams proportional to Cahaya slider */}
            <g opacity={0.25 + (sliders.cahaya / 100) * 0.75}>
              <circle cx="88" cy="64" r={22 + (sliders.cahaya / 100) * 14} fill="#FDE047" />
              <circle cx="88" cy="64" r={16 + (sliders.cahaya / 100) * 9} fill="#FACC15" />
              {sliders.cahaya > 45 && (
                <polygon
                  points="88,64 250,240 160,240"
                  fill="#FEF08A"
                  opacity="0.22"
                />
              )}
            </g>

            {/* Distant Istana Bogor Greenhouse Silhouette */}
            <g transform="translate(245, 118)" opacity="0.88">
              <rect x="0" y="25" width="140" height="45" rx="3" fill="#F8FAFC" stroke="#CBD5E1" />
              <polygon points="35,25 70,4 105,25" fill="#E2E8F0" stroke="#CBD5E1" />
              <rect x="62" y="42" width="16" height="28" fill="#94A3B8" />
              <circle cx="70" cy="18" r="4" fill="#94A3B8" />
            </g>

            {/* Clouds & Rain drops based on Hujan slider */}
            <g transform="translate(380, 34)">
              <ellipse cx="40" cy="22" rx="34" ry="16" fill={sliders.hujan > 60 ? '#94A3B8' : '#FFFFFF'} />
              <ellipse cx="70" cy="24" rx="28" ry="14" fill={sliders.hujan > 60 ? '#94A3B8' : '#FFFFFF'} />
              {sliders.hujan > 35 &&
                [15, 32, 50, 68, 84].map((rx, idx) => (
                  <line
                    key={idx}
                    x1={rx}
                    y1={44}
                    x2={rx - 6}
                    y2={68 + (idx % 2) * 14}
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    opacity={Math.min(1, sliders.hujan / 90)}
                  />
                ))}
            </g>

            {/* Greenhouse gas smog haze if Emisi > 35 */}
            {sliders.emisiGas > 35 && (
              <rect
                x="0"
                y="0"
                width="640"
                height="240"
                fill="#64748B"
                opacity={((sliders.emisiGas - 35) / 65) * 0.36}
              />
            )}

            {/* Rolling Lawn & 3D Diorama Base */}
            <path d="M0,185 Q180,155 340,185 T640,175 L640,280 L0,280 Z" fill="url(#krGround)" />
            <rect x="0" y="280" width="640" height="50" fill="url(#krSoil)" />

            {/* Tree stumps when Penebangan increases */}
            {[52, 118, 520, 582].slice(0, Math.max(0, 5 - treeCount)).map((tx, i) => (
              <g key={`stump-${i}`} transform={`translate(${tx}, 182)`}>
                <rect x="-10" y="0" width="20" height="16" rx="2" fill="#92400E" />
                <ellipse cx="0" cy="0" rx="10" ry="4" fill="#D97706" />
              </g>
            ))}

            {/* Living Canopy Trees (Pohon Kenari & Beringin) */}
            {[46, 114, 488, 558, 608].slice(0, treeCount).map((tx, i) => (
              <g key={`tree-${i}`} transform={`translate(${tx}, 122)`}>
                <rect x="-7" y="28" width="14" height="46" rx="3" fill="#78350F" />
                <circle cx="0" cy="18" r="28" fill="#15803D" opacity={plantHealthOpacity} />
                <circle cx="-16" cy="26" r="19" fill="#16A34A" opacity={plantHealthOpacity} />
                <circle cx="16" cy="26" r="19" fill="#22C55E" opacity={plantHealthOpacity} />
              </g>
            ))}

            {/* Lotus Pond (Kolam Teratai Kebun Raya) */}
            <ellipse cx="320" cy="242" rx="175" ry="44" fill="#A16207" opacity="0.35" />
            <ellipse cx="320" cy="238" rx="168" ry="38" fill={waterColor} stroke="#0284C7" strokeWidth="2" />

            {/* Lotus Leaves & Flowers (Produsen) */}
            {metrics.populasiProdusen > 20 && (
              <g opacity={plantHealthOpacity}>
                <ellipse cx="240" cy="235" rx="18" ry="7" fill="#15803D" />
                <circle cx="240" cy="230" r="6" fill="#F472B6" />
                {metrics.populasiProdusen > 45 && (
                  <>
                    <ellipse cx="388" cy="244" rx="20" ry="8" fill="#16A34A" />
                    <circle cx="388" cy="239" r="7" fill="#FB7185" />
                  </>
                )}
                {metrics.populasiProdusen > 70 && (
                  <>
                    <ellipse cx="305" cy="256" rx="15" ry="6" fill="#22C55E" />
                    <circle cx="305" cy="252" r="5" fill="#FBCFE8" />
                  </>
                )}
              </g>
            )}

            {/* Rafflesia arnoldii icon on left bank */}
            <g transform="translate(105, 224)" opacity={plantHealthOpacity}>
              <circle cx="0" cy="0" r="14" fill="#B91C1C" />
              <circle cx="0" cy="0" r="7" fill="#450A0A" />
              <circle cx="-8" cy="-5" r="2" fill="#FECACA" />
              <circle cx="7" cy="6" r="2" fill="#FECACA" />
              <circle cx="6" cy="-7" r="2" fill="#FECACA" />
            </g>

            {/* Swimming Fish in Pond (Konsumen I) */}
            {[265, 315, 355, 290, 410].slice(0, fishCount).map((fx, i) => (
              <g key={`fish-${i}`} transform={`translate(${fx}, ${230 + (i % 2) * 16})`}>
                <ellipse cx="0" cy="0" rx="8" ry="4" fill="#FB923C" />
                <polygon points="-8,0 -13,-4 -13,4" fill="#EA580C" />
              </g>
            ))}

            {/* Butterflies (Konsumen I) */}
            {[
              [175, 165],
              [225, 148],
              [425, 158],
              [465, 140],
            ]
              .slice(0, butterflyCount)
              .map(([bx, by], i) => (
                <g key={`bf-${i}`} transform={`translate(${bx}, ${by})`}>
                  <ellipse cx="-4" cy="0" rx="5" ry="3.5" fill="#FACC15" />
                  <ellipse cx="4" cy="0" rx="5" ry="3.5" fill="#F59E0B" />
                  <line x1="0" y1="-4" x2="0" y2="4" stroke="#1E293B" strokeWidth="1.5" />
                </g>
              ))}

            {/* Frogs on Pond Bank (Konsumen II) */}
            {[
              [192, 245],
              [442, 242],
              [345, 206],
            ]
              .slice(0, frogCount)
              .map(([kx, ky], i) => (
                <g key={`frog-${i}`} transform={`translate(${kx}, ${ky})`}>
                  <ellipse cx="0" cy="0" rx="8" ry="5.5" fill="#65A30D" />
                  <circle cx="-3" cy="-5" r="2.2" fill="#FFFFFF" />
                  <circle cx="3" cy="-5" r="2.2" fill="#FFFFFF" />
                  <circle cx="-3" cy="-5" r="1" fill="#0F172A" />
                  <circle cx="3" cy="-5" r="1" fill="#0F172A" />
                </g>
              ))}

            {/* Soil Decomposer indicator */}
            <g transform="translate(22, 304)">
              <text x="0" y="0" fill="#FEF3C7" fontSize="11" fontWeight="600">
                Lapisan Tanah & Pengurai (Bakteri, Jamur, Cacing)
              </text>
            </g>
          </svg>
        </div>

        {/* Live Telemetry & Population Bars */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
            <div className="text-[11px] font-medium text-slate-500">Suhu Lokal</div>
            <div className="font-mono-num text-base font-bold text-slate-900">
              {metrics.suhuUdara.toFixed(1)} °C
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
            <div className="text-[11px] font-medium text-slate-500">Oksigen Air (DO)</div>
            <div className="font-mono-num text-base font-bold text-sky-700">
              {metrics.oksigenTerlarut.toFixed(1)} mg/L
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
            <div className="text-[11px] font-medium text-slate-500">Produsen</div>
            <div className="font-mono-num text-base font-bold text-emerald-700">
              {metrics.populasiProdusen}%
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
            <div className="text-[11px] font-medium text-slate-500">Konsumen I & II</div>
            <div className="font-mono-num text-base font-bold text-amber-700">
              {metrics.populasiKonsumen1}% · {metrics.populasiKonsumen2}%
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs sm:text-sm text-slate-700 bg-emerald-50/70 border border-emerald-200/80 rounded-xl px-3.5 py-2.5">
          <strong className="text-emerald-900">Analisis Ekologi:</strong> {metrics.ringkasan}
        </p>
      </div>

      {/* Right / Bottom Zone: 5 Labeled Activity Sliders */}
      <div className="lg:col-span-5 card-3d rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Slider Aktivitas & Faktor Lingkungan
            </h3>
            <button
              type="button"
              onClick={() => onChange(DEFAULT_SLIDERS)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 px-2.5 py-1.5 rounded-lg hover:bg-emerald-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Normal</span>
            </button>
          </div>

          <div className="space-y-4">
            {/* Slider 1: Cahaya */}
            <div>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-1.5">
                <label htmlFor="slider-cahaya" className="inline-flex items-center gap-1.5 text-slate-800">
                  <Sun className="w-4 h-4 text-amber-500" aria-hidden="true" />
                  <span>Intensitas Cahaya Matahari</span>
                </label>
                <span className="font-mono-num text-emerald-800">{sliders.cahaya}%</span>
              </div>
              <input
                id="slider-cahaya"
                type="range"
                min={0}
                max={100}
                value={sliders.cahaya}
                onChange={(e) => updateField('cahaya', Number(e.target.value))}
                className="eco-slider w-full"
              />
            </div>

            {/* Slider 2: Curah Hujan */}
            <div>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-1.5">
                <label htmlFor="slider-hujan" className="inline-flex items-center gap-1.5 text-slate-800">
                  <CloudRain className="w-4 h-4 text-sky-500" aria-hidden="true" />
                  <span>Curah Hujan & Air</span>
                </label>
                <span className="font-mono-num text-emerald-800">{sliders.hujan}%</span>
              </div>
              <input
                id="slider-hujan"
                type="range"
                min={0}
                max={100}
                value={sliders.hujan}
                onChange={(e) => updateField('hujan', Number(e.target.value))}
                className="eco-slider w-full"
              />
            </div>

            {/* Slider 3: Penebangan */}
            <div>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-1.5">
                <label htmlFor="slider-penebangan" className="inline-flex items-center gap-1.5 text-slate-800">
                  <Axe className="w-4 h-4 text-orange-600" aria-hidden="true" />
                  <span>Aktivitas Penebangan Pohon</span>
                </label>
                <span className="font-mono-num text-rose-700">{sliders.penebangan}%</span>
              </div>
              <input
                id="slider-penebangan"
                type="range"
                min={0}
                max={100}
                value={sliders.penebangan}
                onChange={(e) => updateField('penebangan', Number(e.target.value))}
                className="eco-slider w-full"
              />
            </div>

            {/* Slider 4: Polusi Air */}
            <div>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-1.5">
                <label htmlFor="slider-polusi" className="inline-flex items-center gap-1.5 text-slate-800">
                  <Droplets className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  <span>Limbah & Polusi Air</span>
                </label>
                <span className="font-mono-num text-rose-700">{sliders.polusiAir}%</span>
              </div>
              <input
                id="slider-polusi"
                type="range"
                min={0}
                max={100}
                value={sliders.polusiAir}
                onChange={(e) => updateField('polusiAir', Number(e.target.value))}
                className="eco-slider w-full"
              />
            </div>

            {/* Slider 5: Emisi Gas */}
            <div>
              <div className="flex items-center justify-between text-xs sm:text-sm font-semibold mb-1.5">
                <label htmlFor="slider-emisi" className="inline-flex items-center gap-1.5 text-slate-800">
                  <Factory className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  <span>Emisi Gas Rumah Kaca</span>
                </label>
                <span className="font-mono-num text-rose-700">{sliders.emisiGas}%</span>
              </div>
              <input
                id="slider-emisi"
                type="range"
                min={0}
                max={100}
                value={sliders.emisiGas}
                onChange={(e) => updateField('emisiGas', Number(e.target.value))}
                className="eco-slider w-full"
              />
            </div>
          </div>
        </div>

        {/* Live Population Equilibrium Meter */}
        <div className="mt-5 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
            <span>Indeks Keseimbangan Ekosistem</span>
            <span className="font-mono-num font-bold">{metrics.indeksKeseimbangan}/100</span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
            <div
              className={`h-full transition-all duration-200 ${
                metrics.status === 'SEIMBANG'
                  ? 'bg-emerald-500'
                  : metrics.status === 'TERGANGGU'
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
              }`}
              style={{ width: `${metrics.indeksKeseimbangan}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
