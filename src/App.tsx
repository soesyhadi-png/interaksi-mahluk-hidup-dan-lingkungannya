import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  Star,
  Flame,
  Trophy,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Download,
  Lock,
  CheckCircle2,
  Sliders,
  Compass,
  BookOpen,
  Sprout,
  ShieldCheck,
  Award,
  AlertCircle,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  GAME_CONFIG,
  type BadgeConfig,
  type ChallengeItem,
  type ConceptKey,
} from './config/gameConfig';
import { DEFAULT_SLIDERS, type EcosystemSliders } from './utils/ecosystemSim';
import { soundEngine } from './utils/audioEngine';
import { KebunRayaStage } from './components/KebunRayaStage';
import {
  ChallengeRenderer,
  type ChallengeOutcome,
} from './components/ChallengeRenderer';
import { TeacherGuideModal } from './components/TeacherGuideModal';
import { ConfettiBurst } from './components/ConfettiBurst';
import {
  downloadStudentPdfReport,
  type AnswerHistoryRecord,
  type LevelProgressRecord,
} from './utils/pdfReport';

type ScreenView = 'welcome' | 'sandbox' | 'map' | 'play' | 'summary';

interface LeaderboardEntry {
  name: string;
  school: string;
  studentClass: string;
  score: number;
  date: string;
}

interface GameState {
  studentName: string;
  studentClass: string;
  totalScore: number;
  streak: number;
  maxStreak: number;
  earnedBadges: string[];
  sliderChallengeCleared: boolean;
  levelProgress: Record<number, LevelProgressRecord>;
  history: AnswerHistoryRecord[];
  missionStarted: boolean;
  missionCompleted: boolean;
}

const STORAGE_KEY_STATE = 'kr_bogor_bioquest_state_v1';
const STORAGE_KEY_BOARD = 'kr_bogor_bioquest_board_v1';
const STORAGE_KEY_AVATAR = 'kr_bogor_soesy_avatar_v1';

// IndexedDB helper for persisting custom uploaded Backsound audio files across sessions
const AUDIO_DB_NAME = 'kr_bogor_audio_db';
const AUDIO_STORE_NAME = 'tracks';
const AUDIO_TRACK_KEY = 'custom_backsound';

function saveCustomAudioToDb(file: File): Promise<void> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(AUDIO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore(AUDIO_STORE_NAME);
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
        tx.objectStore(AUDIO_STORE_NAME).put({ name: file.name, blob: file }, AUDIO_TRACK_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      };
      req.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function loadCustomAudioFromDb(): Promise<{ name: string; url: string } | null> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(AUDIO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore(AUDIO_STORE_NAME);
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
        const getReq = tx.objectStore(AUDIO_STORE_NAME).get(AUDIO_TRACK_KEY);
        getReq.onsuccess = () => {
          const val = getReq.result as { name: string; blob: Blob } | undefined;
          if (val?.blob) {
            resolve({ name: val.name, url: URL.createObjectURL(val.blob) });
          } else {
            resolve(null);
          }
        };
        getReq.onerror = () => resolve(null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function clearCustomAudioFromDb(): Promise<void> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(AUDIO_DB_NAME, 1);
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
        tx.objectStore(AUDIO_STORE_NAME).delete(AUDIO_TRACK_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      };
      req.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function createInitialGameState(): GameState {
  const levelProgress: Record<number, LevelProgressRecord> = {};
  GAME_CONFIG.levels.forEach((lvl) => {
    levelProgress[lvl.id] = {
      levelId: lvl.id,
      title: lvl.title,
      completed: false,
      passed: false,
      correctCount: 0,
      totalCount: lvl.challenges.length,
      stars: 0,
      bestAccuracy: 0,
    };
  });

  return {
    studentName: '',
    studentClass: '7A',
    totalScore: 0,
    streak: 0,
    maxStreak: 0,
    earnedBadges: [],
    sliderChallengeCleared: false,
    levelProgress,
    history: [],
    missionStarted: false,
    missionCompleted: false,
  };
}

function shuffleChallenges(items: ChallengeItem[]): ChallengeItem[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenView>('welcome');
  const [gameState, setGameState] = useState<GameState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_STATE);
      if (raw) {
        const parsed = JSON.parse(raw) as GameState;
        if (parsed && parsed.levelProgress) return parsed;
      }
    } catch {
      // ignore storage error
    }
    return createInitialGameState();
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_BOARD);
      return raw ? (JSON.parse(raw) as LeaderboardEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [biologistAvatar, setBiologistAvatar] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_AVATAR) ?? GAME_CONFIG.biologist.defaultAvatar;
    } catch {
      return GAME_CONFIG.biologist.defaultAvatar;
    }
  });

  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [sandboxSliders, setSandboxSliders] = useState<EcosystemSliders>(DEFAULT_SLIDERS);

  // Active level play session state
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const [shuffledQueue, setShuffledQueue] = useState<ChallengeItem[]>([]);
  const [qIndex, setQIndex] = useState<number>(0);
  const [lives, setLives] = useState<number>(GAME_CONFIG.rules.livesPerLevel);
  const [levelCorrectCount, setLevelCorrectCount] = useState<number>(0);
  const [levelFailedOut, setLevelFailedOut] = useState<boolean>(false);
  const [levelFinishResult, setLevelFinishResult] = useState<{
    passed: boolean;
    accuracy: number;
    stars: number;
    correct: number;
    total: number;
  } | null>(null);

  // UI Feedback & Modals
  const [teacherModalOpen, setTeacherModalOpen] = useState<boolean>(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState<boolean>(false);
  const [badgeToast, setBadgeToast] = useState<BadgeConfig | null>(null);
  const [confettiKey, setConfettiKey] = useState<number>(0);
  const [nameWarning, setNameWarning] = useState<string>('');
  const [heroImgError, setHeroImgError] = useState<boolean>(false);

  // Load persisted custom audio track on mount
  useEffect(() => {
    loadCustomAudioFromDb().then((res) => {
      if (res) {
        setCustomAudioName(res.name);
        soundEngine.setCustomTrack(res.url);
      }
    });
  }, []);

  // Autosave gameState to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(gameState));
    } catch {
      // ignore storage quota errors
    }
  }, [gameState]);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
  };

  const handleAvatarUpload = (dataUrl: string) => {
    setBiologistAvatar(dataUrl);
    try {
      localStorage.setItem(STORAGE_KEY_AVATAR, dataUrl);
    } catch {
      // ignore if image is very large
    }
  };

  const handleAvatarReset = () => {
    setBiologistAvatar(GAME_CONFIG.biologist.defaultAvatar);
    try {
      localStorage.removeItem(STORAGE_KEY_AVATAR);
    } catch {
      // ignore
    }
  };

  const handleAudioUpload = async (file: File) => {
    const url = URL.createObjectURL(file);
    setCustomAudioName(file.name);
    soundEngine.setCustomTrack(url);
    await saveCustomAudioToDb(file);
    if (gameState.missionStarted && !gameState.missionCompleted) {
      soundEngine.startMissionBgm();
    }
  };

  const handleAudioReset = async () => {
    setCustomAudioName(null);
    soundEngine.setCustomTrack(null);
    await clearCustomAudioFromDb();
  };

  const triggerBadgeUnlock = (badgeId: string, currentEarned: string[]): string[] => {
    if (currentEarned.includes(badgeId)) return currentEarned;
    const badge = GAME_CONFIG.badges.find((b) => b.id === badgeId);
    if (badge) {
      setBadgeToast(badge);
      soundEngine.playBadge();
      window.setTimeout(() => setBadgeToast(null), 4000);
    }
    return [...currentEarned, badgeId];
  };

  const startMission = () => {
    if (!gameState.studentName.trim()) {
      setNameWarning('Silakan isi nama lengkapmu terlebih dahulu sebelum memulai misi.');
      return;
    }
    setNameWarning('');
    soundEngine.playClick();
    soundEngine.startMissionBgm();
    setGameState((prev) => ({
      ...prev,
      missionStarted: true,
    }));
    setScreen('map');
  };

  const startLevel = (levelId: number) => {
    const levelCfg = GAME_CONFIG.levels.find((l) => l.id === levelId);
    if (!levelCfg) return;
    soundEngine.playClick();
    if (!gameState.missionCompleted) {
      soundEngine.startMissionBgm();
    }
    setActiveLevelId(levelId);
    setShuffledQueue(shuffleChallenges(levelCfg.challenges));
    setQIndex(0);
    setLives(GAME_CONFIG.rules.livesPerLevel);
    setLevelCorrectCount(0);
    setLevelFailedOut(false);
    setLevelFinishResult(null);
    setScreen('play');
  };

  const handleChallengeAnswered = (outcome: ChallengeOutcome) => {
    const currentChallenge = shuffledQueue[qIndex];
    if (!currentChallenge) return;

    let pointsEarned = 0;
    let nextStreak = gameState.streak;

    if (outcome.isCorrect) {
      soundEngine.playCorrect();
      nextStreak = gameState.streak + 1;
      const multiplier =
        outcome.usedHint
          ? 1
          : nextStreak >= GAME_CONFIG.rules.streakTier2
            ? 3
            : nextStreak >= GAME_CONFIG.rules.streakTier1
              ? 2
              : 1;
      const speedBonus =
        !outcome.usedHint && outcome.elapsedSeconds <= GAME_CONFIG.rules.speedThresholdSeconds
          ? Math.max(1, GAME_CONFIG.rules.maxSpeedBonus - Math.floor(outcome.elapsedSeconds / 3))
          : 0;
      pointsEarned = (GAME_CONFIG.rules.basePoints + speedBonus) * multiplier;
      setLevelCorrectCount((c) => c + 1);
    } else {
      soundEngine.playWrong();
      nextStreak = 0;
      setLives((l) => Math.max(0, l - 1));
    }

    setGameState((prev) => {
      let updatedBadges = [...prev.earnedBadges];
      if (nextStreak >= 5) {
        updatedBadges = triggerBadgeUnlock('streak_5', updatedBadges);
      }
      if (outcome.isCorrect && currentChallenge.type === 'slider_predict') {
        updatedBadges = triggerBadgeUnlock('ilmuwan_simulasi', updatedBadges);
      }

      const newRecord: AnswerHistoryRecord = {
        challengeId: currentChallenge.id,
        levelId: currentChallenge.levelId,
        concept: currentChallenge.concept,
        prompt: currentChallenge.prompt,
        isCorrect: outcome.isCorrect,
        userAnswer: outcome.userAnswerSummary,
        correctAnswer: outcome.correctAnswerSummary,
        explanation: currentChallenge.explanation,
        pointsEarned,
      };

      // Replace previous history entry for the same challengeId so retries stay clean
      const filteredHistory = prev.history.filter(
        (h) => h.challengeId !== currentChallenge.id
      );

      return {
        ...prev,
        totalScore: prev.totalScore + pointsEarned,
        streak: nextStreak,
        maxStreak: Math.max(prev.maxStreak, nextStreak),
        earnedBadges: updatedBadges,
        sliderChallengeCleared:
          prev.sliderChallengeCleared ||
          (outcome.isCorrect && currentChallenge.type === 'slider_predict'),
        history: [...filteredHistory, newRecord],
      };
    });
  };

  const handleNextChallenge = () => {
    soundEngine.playClick();

    // Check if lives ran out on the question just answered
    if (lives <= 0) {
      setLevelFailedOut(true);
      return;
    }

    if (qIndex + 1 < shuffledQueue.length) {
      setQIndex((i) => i + 1);
      return;
    }

    // Level Finished!
    const total = shuffledQueue.length;
    const accuracy = Math.round((levelCorrectCount / total) * 100);
    const passed = accuracy >= GAME_CONFIG.rules.passThresholdPercent;
    const stars =
      accuracy >= 90 ? 3 : accuracy >= 75 ? 2 : accuracy >= 60 ? 1 : 0;

    setLevelFinishResult({
      passed,
      accuracy,
      stars,
      correct: levelCorrectCount,
      total,
    });

    if (passed) {
      soundEngine.playLevelUp();
      setConfettiKey((k) => k + 1);
    }

    setGameState((prev) => {
      const prevLvl = prev.levelProgress[activeLevelId];
      const nextProgress: Record<number, LevelProgressRecord> = {
        ...prev.levelProgress,
        [activeLevelId]: {
          ...prevLvl,
          completed: true,
          passed: prevLvl.passed || passed,
          correctCount: Math.max(prevLvl.correctCount, levelCorrectCount),
          totalCount: total,
          stars: Math.max(prevLvl.stars, stars),
          bestAccuracy: Math.max(prevLvl.bestAccuracy, accuracy),
        },
      };

      let updatedBadges = [...prev.earnedBadges];
      if (activeLevelId === 1 && passed) {
        updatedBadges = triggerBadgeUnlock('pemula', updatedBadges);
      }
      if (accuracy === 100) {
        updatedBadges = triggerBadgeUnlock('tanpa_salah', updatedBadges);
      }

      const allPassed = GAME_CONFIG.levels.every(
        (l) => nextProgress[l.id]?.passed
      );
      if (allPassed) {
        updatedBadges = triggerBadgeUnlock('tuntas_semua', updatedBadges);
        // Save to Top 5 local leaderboard
        saveScoreToLeaderboard(prev.studentName, prev.studentClass, prev.totalScore);
        // End of full mission -> stop looping mission BGM cleanly
        soundEngine.stopMissionBgm();
      }

      return {
        ...prev,
        earnedBadges: updatedBadges,
        levelProgress: nextProgress,
        missionCompleted: allPassed,
      };
    });
  };

  const saveScoreToLeaderboard = (name: string, sClass: string, score: number) => {
    const cleanName = name.trim() || 'Penjelajah IPA';
    const entry: LeaderboardEntry = {
      name: cleanName,
      school: GAME_CONFIG.schoolName,
      studentClass: sClass || '7',
      score,
      date: new Date().toLocaleDateString('id-ID'),
    };
    setLeaderboard((prev) => {
      const merged = [...prev.filter((e) => e.name !== cleanName || e.score !== score), entry]
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
      try {
        localStorage.setItem(STORAGE_KEY_BOARD, JSON.stringify(merged));
      } catch {
        // ignore
      }
      return merged;
    });
  };

  const handleRestartConfirm = () => {
    soundEngine.stopMissionBgm();
    const fresh = createInitialGameState();
    setGameState(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY_STATE);
    } catch {
      // ignore
    }
    setResetConfirmOpen(false);
    setScreen('welcome');
  };

  const completedLevelsCount = useMemo(
    () => Object.values(gameState.levelProgress).filter((l) => l.passed).length,
    [gameState.levelProgress]
  );

  // Concept breakdown & weak concepts for End Screen & PDF
  const conceptStats = useMemo(() => {
    const concepts: ConceptKey[] = [
      'Satuan Ekosistem',
      'Komponen Biotik & Abiotik',
      'Pola Interaksi',
      'Rantai Makanan',
      'Pencemaran & Pemanasan Global',
    ];
    return concepts.map((concept) => {
      const items = gameState.history.filter((h) => h.concept === concept);
      const correct = items.filter((h) => h.isCorrect).length;
      const total = items.length;
      const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
      return { concept, correct, total, percent };
    });
  }, [gameState.history]);

  const weakConcepts = useMemo(
    () =>
      conceptStats
        .filter((c) => c.total > 0 && c.percent < 75)
        .map((c) => c.concept),
    [conceptStats]
  );

  const isLevelUnlocked = (levelId: number): boolean => {
    if (levelId === 1) return true;
    return Boolean(gameState.levelProgress[levelId - 1]?.passed);
  };

  const renderBadgeIcon = (iconName: BadgeConfig['iconName']) => {
    switch (iconName) {
      case 'sprout':
        return <Sprout className="w-5 h-5 text-emerald-600" aria-hidden="true" />;
      case 'flame':
        return <Flame className="w-5 h-5 text-amber-600" aria-hidden="true" />;
      case 'shield':
        return <ShieldCheck className="w-5 h-5 text-sky-600" aria-hidden="true" />;
      case 'sliders':
        return <Sliders className="w-5 h-5 text-teal-600" aria-hidden="true" />;
      case 'award':
        return <Award className="w-5 h-5 text-amber-500" aria-hidden="true" />;
    }
  };

  const streakMultiplier =
    gameState.streak >= GAME_CONFIG.rules.streakTier2
      ? 3
      : gameState.streak >= GAME_CONFIG.rules.streakTier1
        ? 2
        : 1;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5FAF6] text-slate-900">
      <ConfettiBurst triggerKey={confettiKey} />

      {/* Badge Unlocked Floating Notification */}
      {badgeToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 animate-pop-badge bg-white border-2 border-amber-400 shadow-xl rounded-2xl p-4 flex items-center gap-3.5 max-w-xs"
        >
          <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            {renderBadgeIcon(badgeToast.iconName)}
          </div>
          <div>
            <div className="text-xs font-bold text-amber-700">Lencana Baru Diraih!</div>
            <div className="font-display font-bold text-sm text-slate-900">
              {badgeToast.title}
            </div>
          </div>
        </div>
      )}

      {/* Top Navigation Bar: Strict 3-Zone Contract */}
      <header className="bg-white border-b border-emerald-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setScreen('welcome')}
            className="font-display text-lg font-extrabold tracking-tight text-emerald-900 whitespace-nowrap shrink-0 hover:text-emerald-700 transition-colors"
          >
            Kebun Raya BioQuest
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setScreen('welcome')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-emerald-800 ${
                screen === 'welcome' ? 'text-emerald-800 underline underline-offset-4' : ''
              }`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => setScreen('sandbox')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-emerald-800 ${
                screen === 'sandbox' ? 'text-emerald-800 underline underline-offset-4' : ''
              }`}
            >
              Simulator Slider
            </button>
            <button
              type="button"
              onClick={() => {
                if (gameState.studentName.trim()) setScreen('map');
                else setScreen('welcome');
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-emerald-800 ${
                screen === 'map' || screen === 'play' ? 'text-emerald-800 underline underline-offset-4' : ''
              }`}
            >
              Peta Level
            </button>
            <button
              type="button"
              onClick={() => setTeacherModalOpen(true)}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-emerald-800"
            >
              Panduan Guru
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action (Audio Toggle) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Bunyikan musik latar' : 'Bisukan musik latar'}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                  <span>Dibisukan</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Musik Aktif</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Quick Sub-nav (non-sticky so 0% sticky height penalty) */}
        <div className="md:hidden px-4 pb-2.5 flex items-center gap-4 overflow-x-auto text-xs font-semibold text-slate-600 border-t border-slate-100 pt-2">
          <button type="button" onClick={() => setScreen('welcome')} className="whitespace-nowrap shrink-0">
            Beranda
          </button>
          <button type="button" onClick={() => setScreen('sandbox')} className="whitespace-nowrap shrink-0">
            Simulator Slider
          </button>
          <button
            type="button"
            onClick={() => setScreen(gameState.studentName.trim() ? 'map' : 'welcome')}
            className="whitespace-nowrap shrink-0"
          >
            Peta Level
          </button>
          <button type="button" onClick={() => setTeacherModalOpen(true)} className="whitespace-nowrap shrink-0">
            Panduan Guru
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* ======================== SCREEN 1: WELCOME / HERO ======================== */}
        {screen === 'welcome' && (
          <div className="space-y-8">
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left Hero Column */}
              <div className="lg:col-span-6 card-3d rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="text-xs sm:text-sm font-medium text-emerald-800 flex flex-wrap items-center gap-2">
                    <span>{GAME_CONFIG.schoolName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{GAME_CONFIG.gradeLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{GAME_CONFIG.durationLabel}</span>
                  </div>

                  <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                    Simulasi Interaksi Makhluk Hidup di Kebun Raya Bogor
                  </h1>

                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    Jelajahi keanekaragaman ekosistem Kebun Raya Nasional Bogor bersama{' '}
                    <strong className="text-emerald-900">{GAME_CONFIG.biologist.name}</strong>.
                    Uji keseimbangan alam dengan slider aktivitas dan taklukkan 5 level petualangan!
                  </p>

                  {/* Student Identity Inputs (No <form> tag per requirement) */}
                  <div className="pt-2 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label htmlFor="student-name" className="block text-xs font-bold text-slate-700 mb-1">
                          Nama Lengkap Siswa
                        </label>
                        <input
                          id="student-name"
                          type="text"
                          value={gameState.studentName}
                          onChange={(e) => {
                            setNameWarning('');
                            setGameState((p) => ({ ...p, studentName: e.target.value }));
                          }}
                          placeholder="Contoh: Aulia Rahma"
                          className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border-2 border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-emerald-600"
                        />
                      </div>
                      <div>
                        <label htmlFor="student-class" className="block text-xs font-bold text-slate-700 mb-1">
                          Kelas
                        </label>
                        <input
                          id="student-class"
                          type="text"
                          value={gameState.studentClass}
                          onChange={(e) =>
                            setGameState((p) => ({ ...p, studentClass: e.target.value }))
                          }
                          placeholder="7A"
                          className="w-full min-h-[46px] px-3.5 py-2 rounded-xl border-2 border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:border-emerald-600"
                        />
                      </div>
                    </div>

                    {nameWarning && (
                      <p className="text-xs font-semibold text-rose-700 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{nameWarning}</span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={startMission}
                        className="btn-3d-primary min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm sm:text-base inline-flex items-center gap-2"
                      >
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                        <span>
                          {gameState.missionStarted ? 'Lanjutkan Misi' : 'Mulai Misi'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setScreen('sandbox')}
                        className="min-h-[48px] px-5 py-3 rounded-xl border-2 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-sm inline-flex items-center gap-2 transition-colors"
                      >
                        <Sliders className="w-4 h-4" aria-hidden="true" />
                        <span>Coba Simulator Slider</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quick Biologist Customization Strip */}
                <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={biologistAvatar}
                      alt={GAME_CONFIG.biologist.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover object-top border-2 border-emerald-400 shadow-sm shrink-0"
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {GAME_CONFIG.biologist.name}
                      </div>
                      <div className="text-[11px] text-slate-600">
                        {customAudioName ? `Backsound: ${customAudioName}` : 'Backsound ceria siap diputar looping'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTeacherModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Foto & Lagu Guru</span>
                  </button>
                </div>
              </div>

              {/* Right Hero Column: 3D Kebun Raya Bogor Diorama Artwork */}
              <div className="lg:col-span-6 relative rounded-3xl overflow-hidden border-2 border-emerald-200 shadow-lg min-h-[280px] bg-gradient-to-br from-emerald-700 to-teal-900 flex flex-col justify-end">
                {!heroImgError ? (
                  <img
                    src={GAME_CONFIG.assets.heroBackdrop}
                    alt="Ilustrasi 3D Kebun Raya Bogor dengan kolam teratai, pohon beringin, dan Rafflesia arnoldii"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center p-8 text-emerald-100 text-center">
                    <Compass className="w-16 h-16 opacity-60" />
                  </div>
                )}
                <div className="relative z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 text-white">
                  <div className="text-xs font-semibold text-emerald-200 mb-1">
                    Topik: {GAME_CONFIG.topicLabel}
                  </div>
                  <p className="text-sm sm:text-base font-semibold leading-snug">
                    “Halo penjelajah muda! Mari jaga keseimbangan Kebun Raya Bogor dan kumpulkan ke-5 lencana ahli ekologi.” — {GAME_CONFIG.biologist.name}
                  </p>
                </div>
              </div>
            </section>

            {/* Bottom Row: Overview of 5 Levels & Top 5 Local Scoreboard */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 card-3d rounded-2xl p-5 sm:p-6">
                <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                  Rute Petualangan 5 Level
                </h2>
                <div className="space-y-2.5">
                  {GAME_CONFIG.levels.map((lvl) => (
                    <div
                      key={lvl.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
                    >
                      <div>
                        <div className="font-bold text-sm text-slate-900">{lvl.title}</div>
                        <div className="text-xs text-slate-600">{lvl.subtitle}</div>
                      </div>
                      <span className="text-xs font-semibold text-emerald-800 shrink-0">
                        {lvl.difficulty}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 card-3d rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-500" aria-hidden="true" />
                      <span>Papan Skor Tertinggi (Top 5)</span>
                    </h2>
                  </div>
                  {leaderboard.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs sm:text-sm text-slate-500">
                      Belum ada catatan skor tuntas di perangkat ini. Jadilah penjelajah pertama yang menuntaskan 5 level!
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {leaderboard.map((entry, idx) => (
                        <div
                          key={`${entry.name}-${idx}`}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50/60 border border-amber-200"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-mono-num text-xs font-bold w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <div className="truncate">
                              <div className="text-sm font-bold text-slate-900 truncate">
                                {entry.name}
                              </div>
                              <div className="text-[11px] text-slate-600">
                                Kelas {entry.studentClass} · {entry.date}
                              </div>
                            </div>
                          </div>
                          <span className="font-mono-num text-sm font-extrabold text-emerald-800 shrink-0">
                            {entry.score} pt
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {gameState.missionStarted && (
                  <div className="mt-4 pt-3 border-t border-slate-200 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setResetConfirmOpen(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-900"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mulai Ulang Misi</span>
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* ======================== SCREEN 2: SANDBOX SIMULATOR ======================== */}
        {screen === 'sandbox' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Laboratorium Simulasi Kebun Raya Bogor
                </h1>
                <p className="text-sm text-slate-600">
                  Eksperimen bebas dengan 5 slider faktor abiotik & aktivitas manusia sebelum atau sesudah misi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (gameState.studentName.trim()) startMission();
                  else setScreen('welcome');
                }}
                className="btn-3d-primary min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold text-sm"
              >
                {gameState.studentName.trim() ? 'Masuk ke Peta Level' : 'Daftar & Mulai Misi'}
              </button>
            </div>

            <KebunRayaStage sliders={sandboxSliders} onChange={setSandboxSliders} />

            {/* Biological Reference Diorama Card */}
            <div className="card-3d rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-5">
                <img
                  src={GAME_CONFIG.assets.ecosystemDiorama}
                  alt="Peta komponen biotik dan abiotik ekosistem kolam dan hutan Kebun Raya Bogor"
                  referrerPolicy="no-referrer"
                  className="w-full rounded-xl border border-emerald-200 object-cover"
                />
              </div>
              <div className="md:col-span-7 space-y-2">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Panduan Pengamatan Diorama
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Perhatikan keterkaitan antar komponen di Kebun Raya Bogor: sinar matahari menggerakkan fotosintesis teratai dan pohon kenari (Produsen), menyuplai energi bagi kupu-kupu dan ikan (Konsumen I), lalu katak dan burung (Konsumen II), hingga diuraikan oleh mikroorganisme dan cacing tanah (Pengurai).
                </p>
                <p className="text-xs text-slate-600">
                  Coba naikkan slider <strong>Limbah & Polusi Air</strong> ke 75% untuk melihat bagaimana penurunan oksigen terlarut memengaruhi seluruh rantai makanan!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ======================== SCREEN 3: LEVEL MAP ======================== */}
        {screen === 'map' && (
          <div className="space-y-6">
            {/* Student Progress Banner */}
            <div className="card-3d rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={biologistAvatar}
                  alt={GAME_CONFIG.biologist.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover object-top border-2 border-emerald-400 shadow shrink-0"
                />
                <div>
                  <div className="text-xs font-semibold text-emerald-800">
                    Penjelajah: {gameState.studentName} (Kelas {gameState.studentClass})
                  </div>
                  <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                    Peta Misi Kebun Raya Bogor
                  </h1>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                    <span className="font-mono-num text-emerald-800">
                      Skor Total: {gameState.totalScore} Poin
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">
                      Progres: {completedLevelsCount}/5 Level Tuntas
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">
                      Streak Terbaik: {gameState.maxStreak}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {completedLevelsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setScreen('summary')}
                    className="min-h-[44px] px-4 py-2 rounded-xl border-2 border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold text-xs sm:text-sm inline-flex items-center gap-2"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>Laporan Hasil & PDF</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-800 font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Mulai Ulang</span>
                </button>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                <span>Bilah Progres Misi Keseluruhan</span>
                <span className="font-mono-num">
                  {Math.round((completedLevelsCount / 5) * 100)}%
                </span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${(completedLevelsCount / 5) * 100}%` }}
                />
              </div>
            </div>

            {/* 5 Level Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {GAME_CONFIG.levels.map((lvl) => {
                const prog = gameState.levelProgress[lvl.id];
                const unlocked = isLevelUnlocked(lvl.id);

                return (
                  <div
                    key={lvl.id}
                    className={`card-3d rounded-2xl p-5 flex flex-col justify-between transition-all ${
                      unlocked ? 'opacity-100' : 'opacity-75 bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-emerald-700">
                          {lvl.difficulty} · {lvl.challenges.length} Tantangan
                        </span>
                        <div className="flex items-center gap-0.5" aria-label={`${prog.stars} dari 3 bintang`}>
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${
                                s <= prog.stars
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <h2 className="font-display text-lg font-bold text-slate-900">
                        {lvl.title}
                      </h2>
                      <p className="text-xs font-semibold text-slate-500 mt-0.5">
                        Lokasi: {lvl.zoneName}
                      </p>
                      <p className="text-sm text-slate-700 mt-2.5 leading-relaxed">
                        {lvl.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-slate-600">
                        {prog.passed
                          ? `Lulus (${prog.bestAccuracy}%)`
                          : unlocked
                            ? 'Siap Dijelajahi'
                            : 'Terkunci'}
                      </span>

                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => startLevel(lvl.id)}
                        className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-all ${
                          unlocked
                            ? 'btn-3d-primary bg-emerald-600 hover:bg-emerald-700 text-white'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            <span>{prog.passed ? 'Mainkan Ulang' : 'Mulai Level'}</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Lulus Level {lvl.id - 1}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Badges Showcase */}
            <div className="card-3d rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                Koleksi Lencana Petualangan ({gameState.earnedBadges.length}/{GAME_CONFIG.badges.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {GAME_CONFIG.badges.map((b) => {
                  const earned = gameState.earnedBadges.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`p-3.5 rounded-xl border transition-all ${
                        earned
                          ? 'bg-amber-50/70 border-amber-300'
                          : 'bg-slate-50 border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                          {renderBadgeIcon(b.iconName)}
                        </div>
                        <div className="font-display font-bold text-xs sm:text-sm text-slate-900">
                          {b.title}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 leading-snug">{b.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ======================== SCREEN 4: ACTIVE LEVEL PLAY ======================== */}
        {screen === 'play' && (
          <div className="space-y-5">
            {/* Level Status Bar */}
            <div className="card-3d rounded-2xl px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setScreen('map')}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
                >
                  ← Peta Level
                </button>
                <div>
                  <div className="font-display font-bold text-sm sm:text-base text-slate-900">
                    {GAME_CONFIG.levels.find((l) => l.id === activeLevelId)?.title}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-bold">
                {/* Lives (3 Hearts) */}
                <div className="flex items-center gap-1" aria-label={`Sisa nyawa ${lives} dari ${GAME_CONFIG.rules.livesPerLevel}`}>
                  {Array.from({ length: GAME_CONFIG.rules.livesPerLevel }, (_, i) => (
                    <Heart
                      key={i}
                      className={`w-5 h-5 transition-transform ${
                        i < lives
                          ? 'text-rose-500 fill-rose-500'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>

                {/* Streak */}
                <div className="inline-flex items-center gap-1.5 text-amber-700">
                  <Flame className="w-4 h-4 text-amber-500" aria-hidden="true" />
                  <span className="font-mono-num">
                    Streak {gameState.streak} (x{streakMultiplier})
                  </span>
                </div>

                {/* Score */}
                <div className="font-mono-num text-emerald-800">
                  Skor: {gameState.totalScore}
                </div>
              </div>
            </div>

            {/* Level Progress Bar */}
            <div className="w-full h-2.5 rounded-full bg-emerald-100 overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{
                  width: `${((qIndex + (levelFinishResult ? 1 : 0)) / Math.max(1, shuffledQueue.length)) * 100}%`,
                }}
              />
            </div>

            {/* Out-of-lives friendly retry screen */}
            {levelFailedOut ? (
              <div className="card-3d rounded-3xl p-7 text-center max-w-xl mx-auto space-y-4">
                <img
                  src={biologistAvatar}
                  alt={GAME_CONFIG.biologist.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-full object-cover object-top border-2 border-amber-400 mx-auto"
                />
                <h2 className="font-display text-2xl font-extrabold text-slate-900">
                  Nyawa Habis — Jangan Menyerah!
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Tenang, skor yang sudah kamu kumpulkan tetap aman. Ayo ulangi level ini dengan urutan soal yang diacak ulang agar kamu makin paham!
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => startLevel(activeLevelId)}
                    className="btn-3d-primary min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm"
                  >
                    Ulangi Level Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('map')}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-sm text-slate-700"
                  >
                    Kembali ke Peta
                  </button>
                </div>
              </div>
            ) : levelFinishResult ? (
              /* Level Complete Card */
              <div className="card-3d rounded-3xl p-7 text-center max-w-xl mx-auto space-y-5">
                <div className="flex justify-center gap-2">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-10 h-10 ${
                        s <= levelFinishResult.stars
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>

                <div>
                  <h2 className="font-display text-2xl font-extrabold text-slate-900">
                    {levelFinishResult.passed
                      ? 'Selamat! Level Berhasil Dituntaskan'
                      : 'Hampir Berhasil — Ayo Coba Sekali Lagi!'}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Skor Benar: <strong className="font-mono-num">{levelFinishResult.correct}/{levelFinishResult.total}</strong> ({levelFinishResult.accuracy}%) · Ambang lulus: {GAME_CONFIG.rules.passThresholdPercent}%
                  </p>
                </div>

                <p className="text-sm text-slate-700 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                  <strong>{GAME_CONFIG.biologist.name}:</strong>{' '}
                  {levelFinishResult.passed
                    ? 'Hebat! Pemahaman ekologimu semakin matang. Lanjutkan ke zona berikutnya di Kebun Raya Bogor!'
                    : 'Kamu butuh minimal 60% jawaban benar untuk membuka level berikutnya. Ulangi level ini untuk memperkuat pemahamanmu.'}
                </p>

                <div className="flex flex-wrap justify-center gap-3">
                  {levelFinishResult.passed && activeLevelId < GAME_CONFIG.levels.length && (
                    <button
                      type="button"
                      onClick={() => startLevel(activeLevelId + 1)}
                      className="btn-3d-primary min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm"
                    >
                      Lanjut ke Level {activeLevelId + 1}
                    </button>
                  )}
                  {levelFinishResult.passed && activeLevelId === GAME_CONFIG.levels.length && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.stopMissionBgm();
                        setScreen('summary');
                      }}
                      className="btn-3d-amber min-h-[46px] px-6 py-2.5 rounded-xl bg-amber-500 text-white font-bold text-sm inline-flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <span>Lihat Laporan Akhir & Unduh PDF</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => startLevel(activeLevelId)}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-sm text-slate-800"
                  >
                    Ulangi Level Ini
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('map')}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-sm text-slate-800"
                  >
                    Peta Level
                  </button>
                </div>
              </div>
            ) : (
              shuffledQueue[qIndex] && (
                <ChallengeRenderer
                  challenge={shuffledQueue[qIndex]}
                  questionIndex={qIndex}
                  totalQuestions={shuffledQueue.length}
                  biologistAvatar={biologistAvatar}
                  onAnswered={handleChallengeAnswered}
                  onNext={handleNextChallenge}
                />
              )
            )}
          </div>
        )}

        {/* ======================== SCREEN 5: END SUMMARY & PDF REPORT ======================== */}
        {screen === 'summary' && (
          <div className="space-y-6">
            <div className="card-3d rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <img
                  src={biologistAvatar}
                  alt={GAME_CONFIG.biologist.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-full object-cover object-top border-2 border-emerald-400 shadow shrink-0"
                />
                <div>
                  <div className="text-xs font-bold text-emerald-700">
                    {GAME_CONFIG.schoolName} · {GAME_CONFIG.gradeLevel}
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Laporan Hasil Petualangan: {gameState.studentName}
                  </h1>
                  <p className="text-sm text-slate-600 mt-1">
                    Skor Total: <strong className="font-mono-num text-emerald-800">{gameState.totalScore} Poin</strong> · Level Tuntas: <strong className="font-mono-num">{completedLevelsCount}/5</strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    downloadStudentPdfReport({
                      studentName: gameState.studentName || 'Siswa',
                      studentClass: gameState.studentClass,
                      totalScore: gameState.totalScore,
                      earnedBadges: gameState.earnedBadges,
                      levelResults: Object.values(gameState.levelProgress),
                      history: gameState.history,
                      weakConcepts,
                    })
                  }
                  className="btn-3d-primary min-h-[48px] px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Unduh Laporan PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('map')}
                  className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 font-bold text-sm text-slate-800"
                >
                  Kembali ke Peta
                </button>
              </div>
            </div>

            {/* Stars per Level + Concept Accuracy */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 card-3d rounded-2xl p-5 sm:p-6 space-y-3">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Bintang & Capaian Per Level
                </h2>
                {Object.values(gameState.levelProgress).map((lvl) => (
                  <div
                    key={lvl.levelId}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div>
                      <div className="font-bold text-sm text-slate-900">{lvl.title}</div>
                      <div className="text-xs text-slate-600">
                        Benar: {lvl.correctCount}/{lvl.totalCount} ({lvl.bestAccuracy}%)
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-4 h-4 ${
                            s <= lvl.stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-6 card-3d rounded-2xl p-5 sm:p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Analisis Penguasaan Konsep
                </h2>
                <div className="space-y-3">
                  {conceptStats.map((c) => (
                    <div key={c.concept}>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-800">{c.concept}</span>
                        <span className="font-mono-num text-slate-700">
                          {c.total > 0 ? `${c.correct}/${c.total} benar (${c.percent}%)` : 'Belum dicoba'}
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full ${
                            c.percent >= 75
                              ? 'bg-emerald-500'
                              : c.total === 0
                                ? 'bg-slate-300'
                                : 'bg-amber-500'
                          }`}
                          style={{ width: `${c.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950">
                  <strong>Saran Konsep yang Perlu Diulang:</strong>{' '}
                  {weakConcepts.length > 0
                    ? weakConcepts.join(', ')
                    : 'Hebat! Seluruh konsep yang sudah kamu kerjakan telah dikuasai dengan sangat baik.'}
                </div>
              </div>
            </div>

            {/* Wrong Answers Review */}
            <div className="card-3d rounded-2xl p-5 sm:p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Catatan Pembahasan Soal yang Perlu Dipelajari
              </h2>
              {gameState.history.filter((h) => !h.isCorrect).length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Tidak ada jawaban salah tercatat pada riwayat terakhirmu. Pertahankan ketelitianmu!</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {gameState.history
                    .filter((h) => !h.isCorrect)
                    .map((item, idx) => (
                      <div
                        key={item.challengeId}
                        className="p-4 rounded-xl bg-rose-50/60 border border-rose-200 space-y-1.5 text-sm"
                      >
                        <div className="font-bold text-slate-900">
                          {idx + 1}. [{item.concept}] {item.prompt}
                        </div>
                        <div className="text-xs text-rose-800">
                          Jawabanmu: <strong>{item.userAnswer}</strong> · Kunci:{' '}
                          <strong className="text-emerald-800">{item.correctAnswer}</strong>
                        </div>
                        <div className="text-xs sm:text-sm text-slate-700">
                          <strong>Pembahasan:</strong> {item.explanation}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-emerald-200/70 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            {GAME_CONFIG.schoolName} · {GAME_CONFIG.subject} ({GAME_CONFIG.gradeLevel})
          </span>
          <span>Pemandu Ahli Biologi: {GAME_CONFIG.biologist.name}</span>
        </div>
      </footer>

      {/* Teacher & Media Customization Modal */}
      <TeacherGuideModal
        open={teacherModalOpen}
        onClose={() => setTeacherModalOpen(false)}
        avatarUrl={biologistAvatar}
        onAvatarUpload={handleAvatarUpload}
        onAvatarReset={handleAvatarReset}
        customAudioName={customAudioName}
        onAudioUpload={handleAudioUpload}
        onAudioReset={handleAudioReset}
      />

      {/* In-App Confirmation Modal for Restart (replaces window.confirm) */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <h2 id="reset-dialog-title" className="font-display text-lg font-bold text-slate-900">
              Mulai Ulang Petualangan?
            </h2>
            <p className="text-sm text-slate-600">
              Semua progres level, skor, dan lencana misi saat ini akan dihapus agar siswa baru dapat memulai dari awal. Papan skor tertinggi tetap tersimpan.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleRestartConfirm}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold"
              >
                Ya, Mulai Ulang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
