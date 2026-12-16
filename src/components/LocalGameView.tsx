import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Crown,
  Flame,
  Plus,
  RotateCcw,
  Scissors,
  Shield,
  Shuffle,
  Trash2,
  UserPlus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AVATAR_CHOICES,
  CATEGORIES_META,
  type CategoryId,
  type DifficultyFilter,
  type PlayerAnswerRecord,
  type PodiumQuestionRecap,
  type Question,
} from '../../shared/types';
import { soundEngine } from '../lib/sound';
import { ANSWER_THEMES, OptionShape } from './AnswerPads';
import { PodiumReviewSection } from './PodiumReviewSection';

interface LocalPlayer {
  id: string;
  name: string;
  avatar: string;
  score: number;
  streak: number;
  joker5050: number;
  jokerShield: number;
  lastAnswerIndex: number | null;
  lastAnswerCorrect: boolean | null;
  lastPoints: number;
  answerTimeMs: number | null;
  answerHistory: PlayerAnswerRecord[];
}

interface LocalGameViewProps {
  muted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
}

type LocalPhase = 'SETUP' | 'HANDOFF' | 'QUESTION' | 'REVEAL' | 'PODIUM';

export function LocalGameView({
  muted,
  onToggleMute,
  onExit,
}: LocalGameViewProps) {
  const [phase, setPhase] = useState<LocalPhase>('SETUP');
  const [loadingBank, setLoadingBank] = useState(false);

  // Setup state
  const [players, setPlayers] = useState<LocalPlayer[]>([
    {
      id: 'p1',
      name: 'Moi',
      avatar: AVATAR_CHOICES[0],
      score: 0,
      streak: 0,
      joker5050: 1,
      jokerShield: 1,
      lastAnswerIndex: null,
      lastAnswerCorrect: null,
      lastPoints: 0,
      answerTimeMs: null,
      answerHistory: [],
    },
  ]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [categories, setCategories] = useState<CategoryId[]>(
    CATEGORIES_META.map((c) => c.id)
  );
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('mix');
  const [questionCount, setQuestionCount] = useState(15);
  const [timePerQuestion, setTimePerQuestion] = useState(20);

  // Game state
  const [questions, setQuestions] = useState<Question[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [turnPlayerIdx, setTurnPlayerIdx] = useState(0);
  const [eliminatedOpts, setEliminatedOpts] = useState<number[]>([]);
  const [shieldActive, setShieldActive] = useState(false);
  const [remainingSec, setRemainingSec] = useState(20);
  const [progressPct, setProgressPct] = useState(100);
  const [extraSec, setExtraSec] = useState(0);
  const [reviewPlayerId, setReviewPlayerId] = useState<string>('p1');
  const turnStartRef = useRef<number>(Date.now());
  const usedIdsRef = useRef<Set<string>>(new Set());

  const currentQuestion = questions[qIndex] ?? null;
  const activePlayer = players[turnPlayerIdx] ?? players[0];
  const isPassAndPlay = players.length > 1;

  const toggleCategory = (id: CategoryId) => {
    setCategories((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) return prev;
        return prev.filter((c) => c !== id);
      }
      return [...prev, id];
    });
  };

  const addLocalPlayer = () => {
    const clean = newPlayerName.trim().slice(0, 16);
    if (!clean || players.length >= 4) return;
    setPlayers((prev) => [
      ...prev,
      {
        id: `p-${Date.now()}-${prev.length}`,
        name: clean,
        avatar: AVATAR_CHOICES[prev.length % AVATAR_CHOICES.length],
        score: 0,
        streak: 0,
        joker5050: 1,
        jokerShield: 1,
        lastAnswerIndex: null,
        lastAnswerCorrect: null,
        lastPoints: 0,
        answerTimeMs: null,
        answerHistory: [],
      },
    ]);
    setNewPlayerName('');
  };

  const removeLocalPlayer = (id: string) => {
    if (players.length <= 1) return;
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const startLocalGame = async () => {
    setLoadingBank(true);
    try {
      const { selectQuestionsForGame } = await import('../../shared/questionEngine');
      const picked = selectQuestionsForGame(
        categories,
        questionCount,
        [],
        Array.from(usedIdsRef.current),
        difficulty
      );
      picked.forEach((q) => usedIdsRef.current.add(q.id));

      setQuestions(picked);
      setQIndex(0);
      setTurnPlayerIdx(0);
      setEliminatedOpts([]);
      setShieldActive(false);
      setExtraSec(0);
      setPlayers((prev) =>
        prev.map((p) => ({
          ...p,
          score: 0,
          streak: 0,
          joker5050: 1,
          jokerShield: 1,
          lastAnswerIndex: null,
          lastAnswerCorrect: null,
          lastPoints: 0,
          answerTimeMs: null,
          answerHistory: [],
        }))
      );

      if (players.length > 1) {
        setPhase('HANDOFF');
      } else {
        turnStartRef.current = Date.now();
        setPhase('QUESTION');
      }
    } finally {
      setLoadingBank(false);
    }
  };

  const beginPlayerTurn = () => {
    setEliminatedOpts([]);
    setShieldActive(false);
    setExtraSec(0);
    turnStartRef.current = Date.now();
    setPhase('QUESTION');
  };

  // Timer effect during QUESTION phase
  useEffect(() => {
    if (phase !== 'QUESTION' || !currentQuestion) return;
    const totalSec = timePerQuestion > 0 ? timePerQuestion + extraSec : 0;
    if (totalSec <= 0) {
      setRemainingSec(0);
      setProgressPct(100);
      return;
    }

    const totalMs = totalSec * 1000;
    const update = () => {
      const elapsed = Date.now() - turnStartRef.current;
      const leftMs = Math.max(0, totalMs - elapsed);
      setRemainingSec(Math.ceil(leftMs / 1000));
      setProgressPct(Math.max(0, Math.min(100, (leftMs / totalMs) * 100)));
      if (leftMs <= 0) {
        handleAnswer(null);
      }
    };

    update();
    const id = window.setInterval(update, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, qIndex, turnPlayerIdx, timePerQuestion, extraSec]);

  const handleUse5050 = () => {
    if (
      !currentQuestion ||
      !activePlayer ||
      activePlayer.joker5050 <= 0 ||
      eliminatedOpts.length > 0 ||
      currentQuestion.options.length <= 2
    ) {
      return;
    }
    const wrong = currentQuestion.options
      .map((_, i) => i)
      .filter((i) => i !== currentQuestion.correctIndex);
    for (let i = wrong.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
    }
    setEliminatedOpts(wrong.slice(0, currentQuestion.options.length >= 4 ? 2 : 1));
    setPlayers((prev) =>
      prev.map((p, idx) =>
        idx === turnPlayerIdx ? { ...p, joker5050: p.joker5050 - 1 } : p
      )
    );
  };

  const handleUseShield = () => {
    if (!activePlayer || activePlayer.jokerShield <= 0 || shieldActive) return;
    setShieldActive(true);
    setPlayers((prev) =>
      prev.map((p, idx) =>
        idx === turnPlayerIdx ? { ...p, jokerShield: p.jokerShield - 1 } : p
      )
    );
  };

  const handleAnswer = (choiceIdx: 0 | 1 | 2 | 3 | null) => {
    if (phase !== 'QUESTION' || !currentQuestion) return;
    if (choiceIdx !== null && eliminatedOpts.includes(choiceIdx)) return;

    const elapsedMs = Date.now() - turnStartRef.current;
    const isCorrect = choiceIdx === currentQuestion.correctIndex;
    const refMs =
      timePerQuestion > 0 ? (timePerQuestion + extraSec) * 1000 : 30000;

    let delta = 0;
    let nextStreak = activePlayer.streak;
    if (isCorrect) {
      nextStreak += 1;
      const ratio = Math.max(0, Math.min(1, 1 - elapsedMs / refMs));
      const base = ratio >= 0.7 ? 1000 : ratio >= 0.4 ? 750 : 500;
      const streakBonus = nextStreak >= 3 ? 250 : 0;
      delta = base + streakBonus;
      soundEngine.playCorrect();
    } else if (choiceIdx !== null) {
      nextStreak = 0;
      delta = shieldActive ? 0 : -500;
      soundEngine.playWrong();
    } else {
      nextStreak = 0;
      delta = 0;
      soundEngine.playWrong();
    }

    const newRecord: PlayerAnswerRecord = {
      questionIndex: qIndex,
      answerIndex: choiceIdx,
      correct: choiceIdx === null ? null : isCorrect,
      passed: false,
      pointsEarned: delta,
    };

    const updatedPlayers = players.map((p, idx) =>
      idx === turnPlayerIdx
        ? {
            ...p,
            score: p.score + delta,
            streak: nextStreak,
            lastAnswerIndex: choiceIdx,
            lastAnswerCorrect: choiceIdx === null ? null : isCorrect,
            lastPoints: delta,
            answerTimeMs: elapsedMs,
            answerHistory: [...p.answerHistory, newRecord],
          }
        : p
    );
    setPlayers(updatedPlayers);

    if (isPassAndPlay && turnPlayerIdx < players.length - 1) {
      setTurnPlayerIdx(turnPlayerIdx + 1);
      setPhase('HANDOFF');
    } else {
      setPhase('REVEAL');
    }
  };

  const nextQuestion = () => {
    if (qIndex + 1 >= questions.length) {
      soundEngine.playWinner();
      try {
        confetti({ particleCount: 110, spread: 85, origin: { y: 0.6 } });
      } catch {
        // Ignore canvas/confetti failures
      }
      setReviewPlayerId((prev) =>
        players.some((p) => p.id === prev) ? prev : players[0]?.id ?? 'p1'
      );
      setPhase('PODIUM');
      return;
    }
    setQIndex(qIndex + 1);
    setTurnPlayerIdx(0);
    setEliminatedOpts([]);
    setShieldActive(false);
    setExtraSec(0);
    if (isPassAndPlay) {
      setPhase('HANDOFF');
    } else {
      turnStartRef.current = Date.now();
      setPhase('QUESTION');
    }
  };

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const activeCatMeta = CATEGORIES_META.find(
    (c) => c.id === currentQuestion?.category
  );

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 bg-[#0B1120]/95 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onExit}
              title="Retour à l’accueil"
              aria-label="Retour à l’accueil"
              className="flex items-center gap-2 min-w-0 cursor-pointer group shrink-0"
            >
              <img
                src="./src/assets/images/oufti_barakquiz_icon_1796339376591.jpg"
                alt="Oufti BarakQuiz"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-xl object-cover border border-slate-700/80 group-hover:border-amber-400/70 transition-colors shrink-0"
              />
              <span className="hidden sm:inline font-display text-sm font-extrabold text-white group-hover:text-amber-300 transition-colors whitespace-nowrap">
                Oufti BarakQuiz
              </span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Accueil</span>
            </button>
            <span className="font-display text-xs sm:text-sm font-extrabold text-amber-300 truncate">
              Mode Local
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-300 cursor-pointer shrink-0"
            aria-label={muted ? 'Activer le son' : 'Couper le son'}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-slate-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-amber-400" />
            )}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col">
        {phase === 'SETUP' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                  Partie locale · Solo ou Passe-passe
                </h1>
                <p className="text-sm text-slate-300 mt-1">
                  Joue avec toutes les 60 000+ questions directement sur cet appareil, même hors-ligne ou sur GitHub Pages.
                </p>
              </div>

              {/* Players on same device */}
              <div className="space-y-3">
                <span className="block text-xs font-medium text-slate-400">
                  Joueurs sur cet écran ({players.length}/4)
                </span>
                <div className="flex flex-wrap gap-2">
                  {players.map((p, idx) => (
                    <div
                      key={p.id}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm font-semibold text-white"
                    >
                      <span>{p.avatar}</span>
                      <input
                        type="text"
                        value={p.name}
                        maxLength={16}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPlayers((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, name: val } : item
                            )
                          );
                        }}
                        className="bg-transparent w-24 focus:outline-none text-white"
                        aria-label={`Nom du joueur ${idx + 1}`}
                      />
                      {players.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLocalPlayer(p.id)}
                          className="text-slate-400 hover:text-rose-400 cursor-pointer"
                          aria-label={`Retirer ${p.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {players.length < 4 && (
                  <div className="flex gap-2 max-w-sm">
                    <input
                      type="text"
                      value={newPlayerName}
                      maxLength={16}
                      placeholder="Ajouter un pote (ex. Tonton)"
                      onChange={(e) => setNewPlayerName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addLocalPlayer();
                        }
                      }}
                      className="flex-1 h-10 px-3 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addLocalPlayer}
                      className="px-3.5 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-amber-300 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Ajouter</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Categories */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-400">
                    Catégories ({categories.length}/{CATEGORIES_META.length})
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCategories(CATEGORIES_META.map((c) => c.id))
                      }
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-xs font-semibold text-amber-200 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Shuffle className="w-3 h-3" />
                      <span>Tout sélectionner</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategories([])}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 cursor-pointer whitespace-nowrap"
                    >
                      Tout désélectionner
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCategories([
                          'questions_wtf',
                          'blagues_tonton',
                          'faits_insolites',
                          'insolite',
                        ])
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                    >
                      WTF, Blagues &amp; Faits divers
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCategories([
                          'harry_potter',
                          'disney',
                          'science_fiction',
                          'mythes_legendes',
                        ])
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-purple-300 cursor-pointer"
                    >
                      Harry Potter, Disney &amp; SF
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CATEGORIES_META.map((cat) => {
                    const active = categories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className={`min-h-[42px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer ${
                          active
                            ? 'bg-slate-800 border-amber-400/70 text-white'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400'
                        }`}
                      >
                        <span className="truncate">{cat.shortLabel}</span>
                        {active && (
                          <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Count & Timer & Difficulty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="block text-xs font-medium text-slate-400 mb-2">
                    Questions
                  </span>
                  <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {[10, 15, 20, 30].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setQuestionCount(cnt)}
                        className={`min-h-[38px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                          questionCount === cnt
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-400 mb-2">
                    Timer par question
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {[
                      { sec: 0, label: 'Sans' },
                      { sec: 15, label: '15s' },
                      { sec: 20, label: '20s' },
                      { sec: 30, label: '30s' },
                      { sec: 60, label: '1 min' },
                      { sec: 90, label: '1min30' },
                    ].map(({ sec, label }) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setTimePerQuestion(sec)}
                        className={`min-h-[38px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                          timePerQuestion === sec
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-400 mb-2">
                  Difficulté
                </span>
                <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  {(
                    [
                      { id: 'mix', label: 'Mix' },
                      { id: 'facile', label: 'Facile' },
                      { id: 'moyen', label: 'Moyen' },
                      { id: 'difficile', label: 'Difficile' },
                    ] as Array<{ id: DifficultyFilter; label: string }>
                  ).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDifficulty(d.id)}
                      className={`min-h-[38px] rounded-lg text-xs font-bold cursor-pointer ${
                        difficulty === d.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={loadingBank || categories.length === 0}
                onClick={startLocalGame}
                className="w-full min-h-[52px] rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 disabled:opacity-80 text-slate-950 font-display text-base sm:text-lg font-extrabold cursor-pointer"
              >
                {loadingBank
                  ? 'Chargement des 60 000+ questions...'
                  : categories.length === 0
                    ? 'Choisis au moins une catégorie'
                    : 'C’est parti ! Lancer la partie'}
              </button>
            </div>
          </div>
        )}

        {phase === 'HANDOFF' && activePlayer && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 py-10">
            <p className="font-mono text-xs font-bold text-amber-400">
              Question {qIndex + 1} / {questions.length}
            </p>
            <div className="text-6xl">{activePlayer.avatar}</div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              Passe l’écran à {activePlayer.name} !
            </h2>
            <p className="text-sm text-slate-300 max-w-md">
              Catégorie : <strong className="text-amber-300">{activeCatMeta?.label}</strong>
            </p>
            <button
              type="button"
              onClick={beginPlayerTurn}
              className="min-h-[52px] px-8 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-lg font-extrabold cursor-pointer"
            >
              Je suis {activePlayer.name}, prêt !
            </button>
          </div>
        )}

        {phase === 'QUESTION' && currentQuestion && activePlayer && (
          <div className="flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="font-mono font-bold text-amber-400 tabular-nums">
                  Q{qIndex + 1}/{questions.length} · {activeCatMeta?.shortLabel}
                  {isPassAndPlay ? ` · ${activePlayer.avatar} ${activePlayer.name}` : ''}
                </span>
                {timePerQuestion <= 0 ? (
                  <span className="font-mono font-extrabold text-emerald-400 inline-flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>∞ Sans timer</span>
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExtraSec((s) => s + 60)}
                      className="px-2 py-1 rounded-lg bg-amber-400/15 border border-amber-400/50 text-[11px] font-bold text-amber-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>1 min</span>
                    </button>
                    <span
                      className={`font-mono text-lg font-extrabold tabular-nums ${
                        remainingSec <= 5 ? 'text-rose-400' : 'text-white'
                      }`}
                    >
                      {remainingSec >= 60
                        ? `${Math.floor(remainingSec / 60)}:${String(remainingSec % 60).padStart(2, '0')}`
                        : `${remainingSec}s`}
                    </span>
                  </div>
                )}
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${
                    timePerQuestion <= 0
                      ? 'bg-emerald-500/80'
                      : remainingSec <= 5
                        ? 'bg-rose-500'
                        : 'bg-amber-400'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-center px-4 py-2 rounded-2xl bg-amber-400/15 border-2 border-amber-400/60">
              <p className="font-display text-xl sm:text-3xl font-black uppercase tracking-wide text-amber-300 leading-tight text-center">
                {activeCatMeta?.label ?? 'Question'}
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-5 sm:p-7">
              <h2
                className="font-display text-xl sm:text-3xl font-extrabold text-white leading-snug"
                style={{ textWrap: 'balance' }}
              >
                {currentQuestion.prompt}
              </h2>
            </div>

            {/* Jokers */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={
                  currentQuestion.options.length <= 2 ||
                  activePlayer.joker5050 <= 0 ||
                  eliminatedOpts.length > 0
                }
                onClick={handleUse5050}
                className="flex-1 min-h-[42px] px-3 rounded-xl bg-slate-900 border border-slate-700 disabled:opacity-40 text-xs font-bold text-amber-300 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>
                  {currentQuestion.options.length <= 2
                    ? '50/50 (2 choix)'
                    : `50/50 (${activePlayer.joker5050})`}
                </span>
              </button>
              <button
                type="button"
                disabled={activePlayer.jokerShield <= 0 || shieldActive}
                onClick={handleUseShield}
                className={`flex-1 min-h-[42px] px-3 rounded-xl border disabled:opacity-40 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  shieldActive
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900 border-slate-700 text-sky-300'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>
                  {shieldActive
                    ? 'Bouclier actif'
                    : `Bouclier (${activePlayer.jokerShield})`}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((opt, idx) => {
                const theme = ANSWER_THEMES[idx];
                const disabled = eliminatedOpts.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleAnswer(idx as 0 | 1 | 2 | 3)}
                    className={`${theme.bgClass} rounded-2xl p-4 sm:p-5 text-left flex items-center gap-3.5 min-h-[82px] transition-transform active:scale-[0.98] disabled:opacity-20 cursor-pointer`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                      <OptionShape index={idx} className="w-5 h-5" />
                    </div>
                    <span className="text-base sm:text-xl font-extrabold leading-snug">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {phase === 'REVEAL' && currentQuestion && (
          <div className="flex-1 flex flex-col justify-between gap-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-lg sm:text-2xl font-black uppercase tracking-wide text-amber-300">
                  {activeCatMeta?.label ?? 'Question'}
                </p>
                <p className="font-mono text-xs font-bold text-slate-400">
                  Question {qIndex + 1} / {questions.length}
                </p>
              </div>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-white">
                {currentQuestion.prompt}
              </h2>
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-400/60">
                <p className="text-xs font-mono font-bold text-emerald-300">
                  Bonne réponse
                </p>
                <p className="text-lg sm:text-xl font-extrabold text-white mt-0.5">
                  {currentQuestion.options[currentQuestion.correctIndex]}
                </p>
              </div>
              <p className="text-sm sm:text-base text-amber-300 font-medium">
                {currentQuestion.punchline}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {players.map((p) => (
                <div
                  key={p.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl">{p.avatar}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{p.name}</p>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5">
                        {p.lastAnswerCorrect === true ? (
                          <span className="text-emerald-400 font-semibold inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Bravo
                          </span>
                        ) : p.lastAnswerCorrect === false ? (
                          <span className="text-rose-400 font-semibold inline-flex items-center gap-1">
                            <X className="w-3.5 h-3.5" /> Raté
                          </span>
                        ) : (
                          <span>Temps écoulé</span>
                        )}
                        {p.streak >= 2 && (
                          <span className="text-amber-300 inline-flex items-center gap-0.5">
                            <Flame className="w-3 h-3" /> {p.streak}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p
                      className={`text-sm font-bold ${
                        p.lastPoints > 0
                          ? 'text-emerald-400'
                          : p.lastPoints < 0
                            ? 'text-rose-400'
                            : 'text-slate-400'
                      }`}
                    >
                      {p.lastPoints >= 0 ? `+${p.lastPoints}` : p.lastPoints} pts
                    </p>
                    <p className="text-xs text-slate-300">
                      Total : {p.score.toLocaleString('fr-FR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={nextQuestion}
              className="w-full min-h-[52px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>
                {qIndex + 1 >= questions.length
                  ? 'Voir le podium final'
                  : 'Question suivante'}
              </span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {phase === 'PODIUM' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6 py-8">
            <div className="text-center space-y-2">
              <Crown className="w-12 h-12 text-amber-400 mx-auto" />
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                Classement final !
              </h2>
            </div>

            <div className="w-full max-w-md space-y-2.5">
              {sortedPlayers.map((p, idx) => (
                <div
                  key={p.id}
                  className={`rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                    idx === 0
                      ? 'bg-amber-400/15 border-amber-400 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-lg text-amber-400">
                      #{idx + 1}
                    </span>
                    <span className="text-2xl">{p.avatar}</span>
                    <span className="font-bold text-lg">{p.name}</span>
                  </div>
                  <span className="font-mono text-xl font-extrabold tabular-nums">
                    {p.score.toLocaleString('fr-FR')} pts
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setPhase('SETUP')}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Rejouer</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold cursor-pointer"
              >
                Retour à l’accueil
              </button>
            </div>

            {questions.length > 0 && (
              <div className="w-full max-w-2xl space-y-2.5">
                {players.length > 1 && (
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    {players.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setReviewPlayerId(p.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${
                          reviewPlayerId === p.id
                            ? 'bg-amber-400 text-slate-950 border-amber-300'
                            : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <span>{p.avatar}</span>
                        <span>{p.name}</span>
                      </button>
                    ))}
                  </div>
                )}
                <PodiumReviewSection
                  questions={questions.map(
                    (q, idx): PodiumQuestionRecap => ({
                      index: idx,
                      id: q.id,
                      category: q.category,
                      theme: q.theme ?? 'Culture Apéro',
                      prompt: q.prompt,
                      options: q.options,
                      correctIndex: q.correctIndex,
                      punchline: q.punchline,
                      specialRound: 'normal',
                    })
                  )}
                  answerHistory={
                    (players.find((p) => p.id === reviewPlayerId) ?? players[0])
                      ?.answerHistory
                  }
                />
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-3 px-4 text-center text-xs text-slate-400 shrink-0">
        Oufti BarakQuiz by Doudou
      </footer>
    </div>
  );
}
