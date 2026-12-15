import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Lightbulb,
  ArrowRight,
  GripVertical,
  Sparkles,
} from 'lucide-react';
import {
  GAME_CONFIG,
  type ChallengeItem,
} from '../config/gameConfig';
import { BiologicalSvgGraphic } from './BiologicalSvgGraphic';
import { KebunRayaStage } from './KebunRayaStage';
import { DEFAULT_SLIDERS, type EcosystemSliders } from '../utils/ecosystemSim';

export interface ChallengeOutcome {
  challengeId: string;
  isCorrect: boolean;
  userAnswerSummary: string;
  correctAnswerSummary: string;
  usedHint: boolean;
  elapsedSeconds: number;
}

interface ChallengeRendererProps {
  challenge: ChallengeItem;
  questionIndex: number;
  totalQuestions: number;
  biologistAvatar: string;
  onAnswered: (outcome: ChallengeOutcome) => void;
  onNext: () => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const ChallengeRenderer: React.FC<ChallengeRendererProps> = ({
  challenge,
  questionIndex,
  totalQuestions,
  biologistAvatar,
  onAnswered,
  onNext,
}) => {
  const [startTime, setStartTime] = useState<number>(() => Date.now());
  const [hintLevel, setHintLevel] = useState<number>(0);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);

  // State per mechanic
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [shortInput, setShortInput] = useState<string>('');
  const [sliders, setSliders] = useState<EcosystemSliders>(
    challenge.presetSliders ?? DEFAULT_SLIDERS
  );

  // Drag / Tap matching state: maps pair.id -> chosen right-label
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [draggingRight, setDraggingRight] = useState<string | null>(null);

  const shuffledOptions = useMemo(() => {
    if (!challenge.options) return [];
    return shuffleArray(challenge.options);
  }, [challenge]);

  const shuffledRightLabels = useMemo(() => {
    if (!challenge.pairs) return [];
    return shuffleArray(challenge.pairs.map((p) => p.right));
  }, [challenge]);

  useEffect(() => {
    setStartTime(Date.now());
    setHintLevel(0);
    setSubmitted(false);
    setIsCorrect(false);
    setSelectedOption('');
    setShortInput('');
    setSliders(challenge.presetSliders ?? DEFAULT_SLIDERS);
    setMatches({});
    setActiveLeftId(null);
    setDraggingRight(null);
  }, [challenge]);

  const elapsedSeconds = () => Math.max(1, Math.round((Date.now() - startTime) / 1000));

  const handleSubmitMultipleChoice = (opt: string) => {
    if (submitted) return;
    setSelectedOption(opt);
    const correct = opt === challenge.correctAnswer;
    setIsCorrect(correct);
    setSubmitted(true);
    onAnswered({
      challengeId: challenge.id,
      isCorrect: correct,
      userAnswerSummary: opt,
      correctAnswerSummary: challenge.correctAnswer ?? '',
      usedHint: hintLevel > 0,
      elapsedSeconds: elapsedSeconds(),
    });
  };

  const handleSubmitTrueFalse = (val: boolean) => {
    if (submitted) return;
    const label = val ? 'Benar' : 'Salah';
    setSelectedOption(label);
    const correct = val === challenge.correctBool;
    setIsCorrect(correct);
    setSubmitted(true);
    onAnswered({
      challengeId: challenge.id,
      isCorrect: correct,
      userAnswerSummary: label,
      correctAnswerSummary: challenge.correctBool ? 'Benar' : 'Salah',
      usedHint: hintLevel > 0,
      elapsedSeconds: elapsedSeconds(),
    });
  };

  const handleSubmitShortAnswer = () => {
    if (submitted) return;
    const clean = shortInput.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!clean) return;
    const accepted = (challenge.acceptedAnswers ?? []).map((a) => a.toLowerCase().trim());
    const correct = accepted.includes(clean);
    setIsCorrect(correct);
    setSubmitted(true);
    onAnswered({
      challengeId: challenge.id,
      isCorrect: correct,
      userAnswerSummary: shortInput.trim(),
      correctAnswerSummary: challenge.acceptedAnswers?.[0] ?? '',
      usedHint: hintLevel > 0,
      elapsedSeconds: elapsedSeconds(),
    });
  };

  const handleAssignMatch = (leftId: string, rightLabel: string) => {
    if (submitted) return;
    setMatches((prev) => {
      const next = { ...prev };
      // If another slot already had this rightLabel, swap/clear it so each right item stays unique
      Object.keys(next).forEach((k) => {
        if (next[k] === rightLabel) delete next[k];
      });
      next[leftId] = rightLabel;
      return next;
    });
    setActiveLeftId(null);
  };

  const handleSubmitDragMatch = () => {
    if (submitted || !challenge.pairs) return;
    const allCorrect = challenge.pairs.every((p) => matches[p.id] === p.right);
    const userSummary = challenge.pairs
      .map((p) => `${p.left} → ${matches[p.id] ?? '?'}`)
      .join('; ');
    const correctSummary = challenge.pairs
      .map((p) => `${p.left} → ${p.right}`)
      .join('; ');

    setIsCorrect(allCorrect);
    setSubmitted(true);
    onAnswered({
      challengeId: challenge.id,
      isCorrect: allCorrect,
      userAnswerSummary: userSummary,
      correctAnswerSummary: correctSummary,
      usedHint: hintLevel > 0,
      elapsedSeconds: elapsedSeconds(),
    });
  };

  const sliderTargetMet = challenge.sliderTargetCheck
    ? challenge.sliderTargetCheck.check(sliders)
    : true;

  const handleSubmitSliderPredict = (opt: string) => {
    if (submitted || !sliderTargetMet) return;
    setSelectedOption(opt);
    const correct = opt === challenge.correctAnswer;
    setIsCorrect(correct);
    setSubmitted(true);
    onAnswered({
      challengeId: challenge.id,
      isCorrect: correct,
      userAnswerSummary: opt,
      correctAnswerSummary: challenge.correctAnswer ?? '',
      usedHint: hintLevel > 0,
      elapsedSeconds: elapsedSeconds(),
    });
  };

  const mechanicLabel: Record<ChallengeItem['type'], string> = {
    multiple_choice_svg: 'Pilihan Ganda Visual',
    true_false: 'Benar / Salah Cepat',
    drag_match: challenge.isSequenceOrder ? 'Urutkan Rantai' : 'Pasangkan Konsep',
    short_answer: 'Isian Singkat',
    slider_predict: 'Simulasi Slider & Prediksi',
  };

  const usedRightLabels = new Set(Object.values(matches));
  const allPairsMatched =
    challenge.pairs ? challenge.pairs.every((p) => Boolean(matches[p.id])) : false;

  return (
    <div className="card-3d rounded-2xl p-5 sm:p-7">
      {/* Top Question Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200">
        <div className="text-xs sm:text-sm text-slate-600 flex items-center gap-2">
          <span className="font-bold text-emerald-800">
            Tantangan {questionIndex + 1} dari {totalQuestions}
          </span>
          <span aria-hidden="true">·</span>
          <span>{challenge.concept}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-slate-500">{mechanicLabel[challenge.type]}</span>
        </div>

        {/* Tiered Hint Button */}
        {!submitted && (
          <button
            type="button"
            disabled={hintLevel >= 2}
            onClick={() => setHintLevel((prev) => Math.min(2, prev + 1))}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition-colors disabled:opacity-50"
          >
            <Lightbulb className="w-4 h-4 text-amber-600" aria-hidden="true" />
            <span>
              {hintLevel === 0
                ? 'Petunjuk 1'
                : hintLevel === 1
                  ? 'Petunjuk 2'
                  : 'Petunjuk Terbuka'}
            </span>
          </button>
        )}
      </div>

      {/* Hint Drawer */}
      {hintLevel > 0 && !submitted && (
        <div className="mb-5 rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs sm:text-sm text-amber-950 space-y-1.5">
          <p className="font-semibold text-amber-900">
            Petunjuk dari {GAME_CONFIG.biologist.name} (bonus kecepatan ditiadakan, +10 poin dasar tetap aman):
          </p>
          <p>1. {challenge.hints[0]}</p>
          {hintLevel >= 2 && <p>2. {challenge.hints[1]}</p>}
        </div>
      )}

      {/* Question Prompt */}
      <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 leading-snug mb-5">
        {challenge.prompt}
      </h2>

      {/* Mechanic 1: Multiple Choice SVG */}
      {challenge.type === 'multiple_choice_svg' && (
        <div className="space-y-5">
          {challenge.svgId && <BiologicalSvgGraphic svgId={challenge.svgId} />}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {shuffledOptions.map((opt, idx) => {
              const isChosen = selectedOption === opt;
              const isRightOpt = opt === challenge.correctAnswer;
              let btnStyle =
                'bg-white border-slate-300 text-slate-800 hover:border-emerald-500 hover:bg-emerald-50/50';
              if (submitted) {
                if (isRightOpt) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-200';
                } else if (isChosen && !isRightOpt) {
                  btnStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                } else {
                  btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={submitted}
                  onClick={() => handleSubmitMultipleChoice(opt)}
                  className={`min-h-[52px] text-left px-4 py-3 rounded-xl border-2 font-medium text-sm sm:text-base transition-all flex items-start gap-3 ${btnStyle}`}
                >
                  <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0 mt-0.5">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mechanic 2: True / False */}
      {challenge.type === 'true_false' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto py-2">
          {[
            { val: true, label: 'Benar', desc: 'Pernyataan sesuai konsep IPA' },
            { val: false, label: 'Salah', desc: 'Terdapat kekeliruan konsep' },
          ].map((item) => {
            const isChosen = selectedOption === item.label;
            const isRight = item.val === challenge.correctBool;
            let cardClass =
              'bg-white border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/40';
            if (submitted) {
              if (isRight) {
                cardClass = 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200';
              } else if (isChosen && !isRight) {
                cardClass = 'bg-rose-50 border-rose-400';
              } else {
                cardClass = 'bg-slate-50 border-slate-200 opacity-60';
              }
            }
            return (
              <button
                key={item.label}
                type="button"
                disabled={submitted}
                onClick={() => handleSubmitTrueFalse(item.val)}
                className={`min-h-[88px] p-5 rounded-2xl border-2 text-left transition-all ${cardClass}`}
              >
                <div className="font-display text-lg font-bold text-slate-900">
                  {item.label}
                </div>
                <div className="text-xs text-slate-600 mt-1">{item.desc}</div>
              </button>
            );
          })}
        </div>
      )}

      {/* Mechanic 3: Drag-Drop & Tap-to-Match */}
      {challenge.type === 'drag_match' && challenge.pairs && (
        <div className="space-y-5">
          <p className="text-xs sm:text-sm text-slate-600">
            {challenge.matchInstruction} (Seret kartu jawaban di bawah ke kotak target, atau ketuk kartu lalu ketuk kotaknya).
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {challenge.pairs.map((pair) => {
              const assigned = matches[pair.id];
              const isActive = activeLeftId === pair.id;
              const rowCorrect = submitted && assigned === pair.right;
              const rowWrong = submitted && assigned !== pair.right;

              return (
                <div
                  key={pair.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggingRight) {
                      handleAssignMatch(pair.id, draggingRight);
                      setDraggingRight(null);
                    }
                  }}
                  onClick={() => {
                    if (!submitted) {
                      setActiveLeftId(isActive ? null : pair.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (!submitted) setActiveLeftId(isActive ? null : pair.id);
                    }
                  }}
                  className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                    rowCorrect
                      ? 'bg-emerald-50 border-emerald-500'
                      : rowWrong
                        ? 'bg-rose-50 border-rose-400'
                        : isActive
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200'
                          : 'bg-slate-50 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-500 mb-1">
                    {pair.left}
                  </div>
                  <div className="min-h-[38px] px-3 py-2 rounded-lg bg-white border border-dashed border-slate-300 text-sm font-semibold text-slate-900 flex items-center justify-between gap-2">
                    <span>{assigned || 'Ketuk / lepas jawaban di sini'}</span>
                    {submitted && (
                      rowCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )
                    )}
                  </div>
                  {rowWrong && (
                    <div className="mt-1.5 text-xs font-semibold text-emerald-800">
                      Seharusnya: {pair.right}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submitted && (
            <>
              <div className="pt-2">
                <div className="text-xs font-semibold text-slate-600 mb-2">
                  Pilihan Kartu Jawaban:
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {shuffledRightLabels.map((label) => {
                    const isUsed = usedRightLabels.has(label);
                    return (
                      <button
                        key={label}
                        type="button"
                        draggable={!submitted}
                        onDragStart={() => setDraggingRight(label)}
                        onClick={() => {
                          if (activeLeftId) {
                            handleAssignMatch(activeLeftId, label);
                          } else {
                            // Auto-fill first empty slot if none selected
                            const firstEmpty = challenge.pairs?.find((p) => !matches[p.id]);
                            if (firstEmpty) handleAssignMatch(firstEmpty.id, label);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                          isUsed
                            ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                            : 'bg-white border-slate-300 text-slate-800 hover:border-emerald-500 shadow-sm'
                        }`}
                      >
                        <GripVertical className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!allPairsMatched}
                  onClick={handleSubmitDragMatch}
                  className="btn-3d-primary min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  Periksa Pasangan
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Mechanic 4: Short Answer (No <form> tag per constraint) */}
      {challenge.type === 'short_answer' && (
        <div className="max-w-lg space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              disabled={submitted}
              value={shortInput}
              onChange={(e) => setShortInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSubmitShortAnswer();
                }
              }}
              placeholder={challenge.placeholder ?? 'Ketik jawaban singkat...'}
              aria-label="Kolom jawaban singkat"
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border-2 border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-emerald-600 disabled:bg-slate-100"
            />
            {!submitted && (
              <button
                type="button"
                disabled={!shortInput.trim()}
                onClick={handleSubmitShortAnswer}
                className="btn-3d-primary min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm disabled:opacity-45"
              >
                Kirim Jawaban
              </button>
            )}
          </div>
          {submitted && !isCorrect && challenge.acceptedAnswers && (
            <p className="text-sm font-semibold text-emerald-800">
              Jawaban yang tepat: <span className="underline">{challenge.acceptedAnswers[0]}</span>
            </p>
          )}
        </div>
      )}

      {/* Mechanic 5: Interactive Slider Simulation & Prediction */}
      {challenge.type === 'slider_predict' && (
        <div className="space-y-5">
          <KebunRayaStage
            sliders={sliders}
            onChange={setSliders}
            compact
            targetHintLabel={challenge.sliderTargetCheck?.label}
            targetMet={sliderTargetMet}
          />

          <div className="pt-2">
            <div className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>
                {sliderTargetMet
                  ? 'Target slider tercapai! Sekarang pilih kesimpulan ilmiah yang benar:'
                  : 'Sesuaikan slider pada simulasi di atas hingga target tercapai untuk membuka pilihan kesimpulan:'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {shuffledOptions.map((opt, idx) => {
                const isChosen = selectedOption === opt;
                const isRightOpt = opt === challenge.correctAnswer;
                let btnStyle =
                  'bg-white border-slate-300 text-slate-800 hover:border-emerald-500 hover:bg-emerald-50/50';
                if (submitted) {
                  if (isRightOpt) {
                    btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-200';
                  } else if (isChosen && !isRightOpt) {
                    btnStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                  } else {
                    btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={submitted || !sliderTargetMet}
                    onClick={() => handleSubmitSliderPredict(opt)}
                    className={`min-h-[52px] text-left px-4 py-3 rounded-xl border-2 font-medium text-sm transition-all flex items-start gap-3 disabled:opacity-55 ${btnStyle}`}
                  >
                    <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0 mt-0.5">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Scientific Feedback Box by Doctor Soesy Sri Wulandari */}
      {submitted && (
        <div
          className={`mt-6 rounded-2xl border-2 p-4 sm:p-5 transition-all ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-300'
              : 'bg-rose-50 border-rose-300'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <img
              src={biologistAvatar}
              alt={GAME_CONFIG.biologist.name}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover object-top border-2 border-white shadow shrink-0"
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 font-display font-bold text-base">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-900">
                      Tepat Sekali! (+{GAME_CONFIG.rules.basePoints} Poin)
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-700" aria-hidden="true" />
                    <span className="text-rose-900">
                      Belum Tepat — Nyawa berkurang 1, yuk pahami konsepnya!
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">
                <strong className="text-slate-900">{GAME_CONFIG.biologist.name}:</strong>{' '}
                {challenge.explanation}
              </p>
            </div>
            <button
              type="button"
              onClick={onNext}
              className="btn-3d-primary min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0"
            >
              <span>{questionIndex + 1 === totalQuestions ? 'Lihat Hasil Level' : 'Lanjut'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
