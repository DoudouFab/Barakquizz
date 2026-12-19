import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Bookmark,
  Check,
  ChevronRight,
  Crown,
  Download,
  Eye,
  Flame,
  FlaskConical,
  HelpCircle,
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Table2,
  Trash2,
  Trophy,
  Tv,
  Upload,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  FAKE_ARTIST_WORDS,
  getTimeBombRecommendedSetup,
} from '../../shared/newPartyGames';
import {
  getImposteurBalanceLimits,
  getMoutonPromptsByTheme,
  getRecommendedImposteurSetup,
  getRecommendedLgComposition,
  IMPOSTEUR_THEMES,
  LG_ROLE_PRIORITY_ORDER,
  MOUTON_PROMPTS,
  MOUTON_THEME_CATEGORIES,
  normalizePartyConfig,
  QS_CATEGORY_GROUPS,
} from '../../shared/partyData';
import {
  parseImportedCustomQuestions,
  serializeCustomQuestionsForExport,
  sortPlayersBySessionScore,
} from '../../shared/sessionScoring';
import { getGameTheme } from '../lib/gameThemes';
import {
  addHostPreset,
  deleteHostPreset,
  loadHostPresets,
  type SavedHostPreset,
} from '../lib/hostStorage';
import { soundEngine } from '../lib/sound';
import {
  CATEGORIES_META,
  TEAMS_META,
  type CatalogSummary,
  type CategoryId,
  type ClientMessage,
  type DifficultyFilter,
  type DifficultyLevel,
  type LoupGarouRoleId,
  type PartyConfig,
  type Player,
  type ReactionEvent,
  type ReadyMode,
  type RoomPublicState,
  type ScoringMode,
} from '../../shared/types';

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};

const DIFFICULTY_OPTIONS: Array<{
  id: DifficultyFilter;
  label: string;
  hint: string;
}> = [
  { id: 'mix', label: 'Tous niveaux', hint: 'Mélange équilibré' },
  { id: 'facile', label: 'Facile', hint: 'Ambiance & détente' },
  { id: 'moyen', label: 'Moyen', hint: 'Classique apéro' },
  { id: 'difficile', label: 'Difficile', hint: 'Costaud & pièges' },
];

const READY_MODE_OPTIONS: Array<{
  id: ReadyMode;
  label: string;
  hint: string;
}> = [
  { id: 'off', label: 'Direct', hint: 'Sans attente' },
  { id: 'before_game', label: 'Début de partie', hint: 'Tous prêts au salon' },
  { id: 'every_question', label: 'Chaque question', hint: 'Prêt avant chaque tour' },
];

function computeTeamStandings(roomState: RoomPublicState) {
  const activeTeams = TEAMS_META.slice(0, roomState.settings.teamCount ?? 2);
  return activeTeams
    .map((team) => {
      const members = roomState.players.filter((p) => p.teamId === team.id);
      const totalScore = members.reduce((sum, p) => sum + (p.score ?? 0), 0);
      return {
        team,
        members,
        totalScore,
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore);
}

function getTeamMeta(player: Player) {
  if (!player.teamId) return null;
  return TEAMS_META.find((t) => t.id === player.teamId) ?? null;
}
import { ANSWER_THEMES, OptionShape } from './AnswerPads';
import { CastTvModal } from './CastTvModal';
import { CodeBarakGuideModal, type CbGuideTab } from './CodeBarakGuideModal';
import { GameTabsBar } from './GameTabsBar';
import { HostControlDrawer } from './HostControlDrawer';
import { LoupGarouGuideModal, type LgGuideTab } from './LoupGarouGuideModal';
import { ModeRulesModal } from './ModeRulesModal';
import { PartyHostStage } from './PartyHostStage';
import { PlayerAvatar } from './PlayerAvatar';
import { PodiumReviewSection } from './PodiumReviewSection';
import { PWAInstallButton } from './PWAInstallButton';
import { QrJoinCard } from './QrJoinCard';
import { FloatingReactions } from './Reactions';

interface HostViewProps {
  roomState: RoomPublicState;
  serverOffsetMs: number;
  reactions: ReactionEvent[];
  errorMessage: string | null;
  muted: boolean;
  cloudMode?: boolean;
  onToggleMute: () => void;
  onSend: (msg: ClientMessage) => void;
  onClearError?: () => void;
  onBrowseHome?: () => void;
  onLeave: () => void;
}

export function HostView({
  roomState,
  serverOffsetMs,
  reactions,
  errorMessage,
  muted,
  cloudMode = false,
  onToggleMute,
  onSend,
  onClearError,
  onBrowseHome,
  onLeave,
}: HostViewProps) {
  const [remainingSec, setRemainingSec] = useState(roomState.settings.timePerQuestion);
  const [progressPct, setProgressPct] = useState(100);
  const [revealSecLeft, setRevealSecLeft] = useState(roomState.settings.revealDurationSec);
  const [revealPct, setRevealPct] = useState(100);
  const [introSecLeft, setIntroSecLeft] = useState(7);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [catalog, setCatalog] = useState<CatalogSummary | null>(null);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [castModalOpen, setCastModalOpen] = useState(false);
  const [lgGuideOpen, setLgGuideOpen] = useState(false);
  const [lgGuideTab, setLgGuideTab] = useState<LgGuideTab>('walkthrough');
  const [lgGuideRole, setLgGuideRole] = useState<LoupGarouRoleId>('loup');
  const [cbGuideOpen, setCbGuideOpen] = useState(false);
  const [cbGuideTab, setCbGuideTab] = useState<CbGuideTab>('walkthrough');
  const [tbTableModalOpen, setTbTableModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [presets, setPresets] = useState<SavedHostPreset[]>(() => loadHostPresets());
  const [presetNameInput, setPresetNameInput] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);
  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [confirmResetLobby, setConfirmResetLobby] = useState(false);

  const openLgGuide = (tab: LgGuideTab = 'walkthrough', role: LoupGarouRoleId = 'loup') => {
    setLgGuideTab(tab);
    setLgGuideRole(role);
    setLgGuideOpen(true);
  };

  const openCbGuide = (tab: CbGuideTab = 'walkthrough') => {
    setCbGuideTab(tab);
    setCbGuideOpen(true);
  };

  const lastTickSecRef = useRef<number | null>(null);
  const lastPhaseRef = useRef<string>(roomState.phase);
  const loserSoundTimerRef = useRef<number | null>(null);

  // Custom question form state
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  const [customOpts, setCustomOpts] = useState<[string, string, string, string]>([
    '',
    '',
    '',
    '',
  ]);
  const [customCorrect, setCustomCorrect] = useState<0 | 1 | 2 | 3>(0);
  const [customPunchline, setCustomPunchline] = useState('');

  // Track browser fullscreen state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Fetch catalog summary (API on Node server, static catalog.json fallback on GitHub Pages)
  useEffect(() => {
    if (roomState.phase !== 'LOBBY') return;
    let cancelled = false;
    fetch('./api/catalog')
      .then((res) => (res.ok ? (res.json() as Promise<CatalogSummary>) : null))
      .then((data) => data ?? fetch('./catalog.json').then((r) => (r.ok ? (r.json() as Promise<CatalogSummary>) : null)))
      .then((data) => {
        if (!cancelled && data) {
          setCatalog(data);
        }
      })
      .catch(() => {
        fetch('./catalog.json')
          .then((r) => (r.ok ? (r.json() as Promise<CatalogSummary>) : null))
          .then((data) => {
            if (!cancelled && data) setCatalog(data);
          })
          .catch(() => {});
      });
    return () => {
      cancelled = true;
    };
  }, [roomState.phase]);

  const toggleBrowserFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Cleanup loser sound timer on unmount
  useEffect(() => {
    return () => {
      if (loserSoundTimerRef.current !== null) {
        clearTimeout(loserSoundTimerRef.current);
      }
    };
  }, []);

  // Sound cues on phase change
  useEffect(() => {
    if (lastPhaseRef.current !== roomState.phase) {
      lastPhaseRef.current = roomState.phase;
      if (loserSoundTimerRef.current !== null) {
        clearTimeout(loserSoundTimerRef.current);
        loserSoundTimerRef.current = null;
      }

      if (roomState.phase === 'QUESTION_INTRO') {
        soundEngine.playQuestionStart();
      } else if (roomState.phase === 'QUESTION_REVEAL') {
        soundEngine.playCorrect();
      } else if (roomState.phase === 'PODIUM') {
        soundEngine.playWinner();
        try {
          confetti({
            particleCount: 140,
            spread: 95,
            origin: { y: 0.6 },
            colors: getGameTheme(roomState.activeGame).confettiColors,
          });
        } catch {
          // Ignore canvas/confetti failures on restricted browsers
        }
        if (roomState.players.length >= 2) {
          loserSoundTimerRef.current = window.setTimeout(() => {
            soundEngine.playLoser();
            loserSoundTimerRef.current = null;
          }, 1850);
        }
      }
    }
  }, [roomState.phase, roomState.players.length, roomState.activeGame]);

  // Countdown timer loop during QUESTION_ACTIVE
  useEffect(() => {
    if (roomState.phase !== 'QUESTION_ACTIVE' || !roomState.questionStartedAt) {
      lastTickSecRef.current = null;
      return;
    }

    if (roomState.questionDurationMs <= 0) {
      lastTickSecRef.current = null;
      setRemainingSec(0);
      setProgressPct(100);
      return;
    }

    const updateTimer = () => {
      const nowServer = Date.now() + serverOffsetMs;
      const elapsed = nowServer - (roomState.questionStartedAt ?? nowServer);
      const remainingMs = roomState.phaseEndsAt
        ? Math.max(0, roomState.phaseEndsAt - nowServer)
        : Math.max(0, roomState.questionDurationMs - elapsed);
      const sec = Math.ceil(remainingMs / 1000);
      const pct = Math.max(
        0,
        Math.min(100, (remainingMs / roomState.questionDurationMs) * 100)
      );

      setRemainingSec(sec);
      setProgressPct(pct);

      if (sec > 0 && sec <= 5 && lastTickSecRef.current !== sec) {
        lastTickSecRef.current = sec;
        soundEngine.playTick(sec <= 3);
      }
    };

    updateTimer();
    const id = window.setInterval(updateTimer, 80);
    return () => clearInterval(id);
  }, [
    roomState.phase,
    roomState.questionStartedAt,
    roomState.questionDurationMs,
    roomState.phaseEndsAt,
    serverOffsetMs,
  ]);

  // Reveal auto-advance timer loop
  useEffect(() => {
    if (
      roomState.phase !== 'QUESTION_REVEAL' ||
      !roomState.settings.autoAdvance ||
      roomState.autoAdvancePaused ||
      !roomState.phaseEndsAt
    ) {
      setRevealPct(100);
      setRevealSecLeft(roomState.settings.revealDurationSec);
      return;
    }

    const totalMs = Math.max(1000, roomState.settings.revealDurationSec * 1000);
    const updateRevealTimer = () => {
      const nowServer = Date.now() + serverOffsetMs;
      const remainingMs = Math.max(0, (roomState.phaseEndsAt ?? nowServer) - nowServer);
      setRevealSecLeft(Math.ceil(remainingMs / 1000));
      setRevealPct(Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)));
    };

    updateRevealTimer();
    const id = window.setInterval(updateRevealTimer, 80);
    return () => clearInterval(id);
  }, [
    roomState.phase,
    roomState.phaseEndsAt,
    roomState.settings.autoAdvance,
    roomState.settings.revealDurationSec,
    roomState.autoAdvancePaused,
    serverOffsetMs,
  ]);

  // Bet Mode / Intro countdown timer
  useEffect(() => {
    if (roomState.phase !== 'QUESTION_INTRO' || !roomState.phaseEndsAt) {
      return;
    }
    const updateIntro = () => {
      const nowServer = Date.now() + serverOffsetMs;
      const remainingMs = Math.max(0, (roomState.phaseEndsAt ?? nowServer) - nowServer);
      setIntroSecLeft(Math.ceil(remainingMs / 1000));
    };
    updateIntro();
    const id = window.setInterval(updateIntro, 100);
    return () => clearInterval(id);
  }, [roomState.phase, roomState.phaseEndsAt, serverOffsetMs]);

  const toggleCategory = (catId: CategoryId) => {
    const current = roomState.settings.categories;
    const exists = current.includes(catId);
    const next = exists
      ? current.filter((c) => c !== catId)
      : [...current, catId];
    onSend({ type: 'update_settings', settings: { categories: next } });
  };

  const applyMixPreset = (cats: CategoryId[]) => {
    onSend({ type: 'update_settings', settings: { categories: cats } });
  };

  const activeGame = roomState.activeGame ?? 'quiz';
  const activeTheme = getGameTheme(activeGame);
  const partyCfg = normalizePartyConfig(roomState.settings.partyConfig);

  const updatePartyConfig = (patch: Partial<PartyConfig>) => {
    onSend({
      type: 'update_settings',
      settings: {
        partyConfig: {
          ...partyCfg,
          ...patch,
        },
      },
    });
  };

  const updateLgRoles = (patch: Partial<PartyConfig['lgRoles']>, disableAuto = false) => {
    updatePartyConfig({
      ...(disableAuto ? { lgAutoBalance: false } : {}),
      lgRoles: {
        ...partyCfg.lgRoles,
        ...patch,
      },
    });
  };

  const lastLgAutoKeyRef = useRef<string>('');

  // Auto-balance Loup-Garou special roles when player count changes while lgAutoBalance is enabled
  useEffect(() => {
    if (
      roomState.phase !== 'LOBBY' ||
      activeGame !== 'loup_garou' ||
      partyCfg.lgAutoBalance === false
    ) {
      lastLgAutoKeyRef.current = '';
      return;
    }
    const rec = getRecommendedLgComposition(Math.max(3, roomState.players.length));
    const cur = partyCfg.lgRoles;
    const differs =
      Boolean(cur.voyante) !== Boolean(rec.roles.voyante) ||
      Boolean(cur.sorciere) !== Boolean(rec.roles.sorciere) ||
      Boolean(cur.chasseur) !== Boolean(rec.roles.chasseur) ||
      Boolean(cur.cupidon) !== Boolean(rec.roles.cupidon) ||
      Boolean(cur.salvateur) !== Boolean(rec.roles.salvateur) ||
      Boolean(cur.corbeau) !== Boolean(rec.roles.corbeau) ||
      Boolean(cur.ancien) !== Boolean(rec.roles.ancien) ||
      Boolean(cur.petite_fille) !== Boolean(rec.roles.petite_fille) ||
      partyCfg.lgWolfCount !== 0;

    if (!differs) {
      lastLgAutoKeyRef.current = '';
      return;
    }

    const syncKey = `${roomState.players.length}:${JSON.stringify(rec.roles)}`;
    if (lastLgAutoKeyRef.current === syncKey) return;
    lastLgAutoKeyRef.current = syncKey;

    onSend({
      type: 'update_settings',
      settings: {
        partyConfig: {
          ...partyCfg,
          lgAutoBalance: true,
          lgWolfCount: 0,
          lgRoles: rec.roles,
        },
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomState.phase, activeGame, roomState.players.length, partyCfg.lgAutoBalance]);

  const handleStartGame = () => {
    soundEngine.unlock();
    onClearError?.();
    onSend({ type: 'start_game' });
    document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const handleStartTestDemo = () => {
    soundEngine.unlock();
    onClearError?.();
    onSend({ type: 'start_game', options: { testDemo3: true } });
    document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const handleAddCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const filledOpts = customOpts.map((o) => o.trim()).filter(Boolean);
    if (!customPrompt.trim() || filledOpts.length < 2) return;
    const safeCorrect =
      customCorrect >= 0 && customCorrect < filledOpts.length ? customCorrect : 0;
    onSend({
      type: 'add_custom_question',
      question: {
        prompt: customPrompt.trim(),
        options: filledOpts,
        correctIndex: safeCorrect as 0 | 1 | 2 | 3,
        punchline: customPunchline.trim(),
      },
    });
    setCustomPrompt('');
    setCustomOpts(['', '', '', '']);
    setCustomCorrect(0);
    setCustomPunchline('');
    setShowCustomForm(false);
  };

  const handleSavePreset = () => {
    const trimmed = presetNameInput.trim() || `Preset ${presets.length + 1}`;
    const updated = addHostPreset(trimmed, activeGame, roomState.settings);
    setPresets(updated);
    setPresetNameInput('');
  };

  const handleApplyPreset = (preset: SavedHostPreset) => {
    onSend({ type: 'update_settings', settings: preset.settings });
  };

  const handleDeletePreset = (id: string) => {
    setPresets(deleteHostPreset(id));
  };

  const handleImportQuestions = (raw: string) => {
    const { questions: parsed, errors } = parseImportedCustomQuestions(raw);
    if (parsed.length === 0) {
      setImportFeedback(
        errors[0] ||
          'Aucune question valide détectée (format JSON ou "Question | A | B | C | D | 1").'
      );
      return;
    }
    const remainingCapacity = Math.max(0, 25 - roomState.customQuestions.length);
    const slice = parsed.slice(0, remainingCapacity);
    for (const q of slice) {
      onSend({ type: 'add_custom_question', question: q });
    }
    setImportFeedback(
      slice.length > 0
        ? `${slice.length} question${slice.length > 1 ? 's' : ''} ajoutée${slice.length > 1 ? 's' : ''} à la table.`
        : 'Limite maximale de 25 questions privées atteinte.'
    );
    if (slice.length > 0) {
      setImportText('');
    }
  };

  const handleExportQuestions = () => {
    if (roomState.customQuestions.length === 0) return;
    const json = serializeCustomQuestionsForExport(roomState.customQuestions);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barakquiz-questions-${roomState.roomCode}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const activePlayers = roomState.players.filter((p) => !p.spectator);
  const spectatorPlayersCount = roomState.players.length - activePlayers.length;
  const connectedPlayers = activePlayers.filter((p) => p.connected);
  const activeSurvivors = activePlayers.filter((p) => !p.eliminated);
  const connectedActivePlayers = connectedPlayers.filter((p) => !p.eliminated);
  const answeredCount = connectedActivePlayers.filter((p) => p.answeredCurrent).length;
  const readyPlayersCount = connectedPlayers.filter((p) => p.ready).length;
  const readyActiveCount = connectedActivePlayers.filter((p) => p.ready).length;
  const betLockedCount = connectedActivePlayers.filter((p) => p.betLocked).length;
  const allReady =
    roomState.settings.readyMode === 'off' ||
    (connectedPlayers.length > 0 && readyPlayersCount === connectedPlayers.length);
  const sessionRankedPlayers = sortPlayersBySessionScore(roomState.players);
  const hasSessionScores =
    (roomState.sessionGamesPlayed ?? 0) > 0 ||
    roomState.players.some((p) => (p.sessionScore ?? 0) > 0);
  const activeCatMeta = CATEGORIES_META.find(
    (c) => c.id === roomState.currentQuestion?.category
  );

  const totalCatalogCount = catalog?.totalCount ?? 0;
  const poolBaseCount =
    roomState.settings.categories.length === 0
      ? totalCatalogCount
      : roomState.settings.categories.reduce(
          (sum, catId) => sum + (catalog?.byCategory?.[catId] ?? 0),
          0
        );
  const availablePoolCount = poolBaseCount + roomState.customQuestionsCount;
  const teamStandings = computeTeamStandings(roomState);

  // ==========================================================
  // FULLSCREEN ARENA MODE (when game is active: phase !== LOBBY)
  // ==========================================================
  if (roomState.phase !== 'LOBBY') {
    return (
      <div
        className={`fixed inset-0 z-40 ${activeTheme.pageBgClass} text-slate-100 flex flex-col overflow-y-auto`}
        style={activeTheme.backdropStyle}
      >
        <FloatingReactions reactions={reactions} />

        {/* Clean non-overlapping top header bar */}
        <header className="w-full max-w-7xl mx-auto px-4 sm:px-10 pt-3 sm:pt-4 pb-1 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (document.fullscreenElement) {
                  document.exitFullscreen?.().catch(() => {});
                }
                if (onBrowseHome) {
                  onBrowseHome();
                } else {
                  onLeave();
                }
              }}
              title="Retour au menu principal (table toujours connectée)"
              aria-label="Retour au menu principal"
              className="flex items-center gap-2 sm:gap-2.5 min-w-0 cursor-pointer group"
            >
              <img
                src="./src/assets/images/oufti_barakquiz_icon_1796339376591.jpg"
                alt="Oufti BarakQuiz"
                referrerPolicy="no-referrer"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover border border-slate-700/80 group-hover:border-amber-400/70 transition-colors shrink-0"
              />
              <span className="font-display text-sm sm:text-base font-extrabold text-white transition-colors truncate">
                Oufti BarakQuiz
              </span>
            </button>
            <span className="text-slate-600 shrink-0" aria-hidden="true">
              ·
            </span>
            <span
              className={`font-mono text-xs sm:text-sm font-bold ${activeTheme.accentTextClass} tabular-nums whitespace-nowrap shrink-0`}
            >
              Table {roomState.roomCode}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onBrowseHome && (
              <button
                type="button"
                onClick={() => {
                  if (document.fullscreenElement) {
                    document.exitFullscreen?.().catch(() => {});
                  }
                  onBrowseHome();
                }}
                className={`h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold ${activeTheme.accentMutedTextClass} inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap`}
                title="Explorer les autres jeux sans fermer la table"
              >
                <span>Jeux</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCastModalOpen(true)}
              className={`h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl border text-xs font-bold ${activeTheme.accentSoftClass} inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap`}
              title="Projeter l’écran principal sur une TV (Cast / Miracast / lien TV)"
            >
              <Tv className={`w-4 h-4 ${activeTheme.accentTextClass}`} />
              <span className="hidden sm:inline">Projeter TV</span>
            </button>

            <button
              type="button"
              onClick={() => setRulesModalOpen(true)}
              className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Règles du jeu en cours"
            >
              <HelpCircle className={`w-4 h-4 ${activeTheme.accentTextClass}`} />
              <span className="hidden sm:inline">Règles</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 flex items-center justify-center cursor-pointer"
              aria-label={muted ? 'Activer le son' : 'Couper le son'}
              title={muted ? 'Activer le son' : 'Couper le son'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
            </button>

            <button
              type="button"
              onClick={toggleBrowserFullscreen}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 flex items-center justify-center cursor-pointer"
              aria-label={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
              title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-xs font-bold text-amber-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Ouvrir le volet de régie (passer étape, spectateurs, bruitages, soirée)"
            >
              <SlidersHorizontal className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Régie</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (document.fullscreenElement) {
                  document.exitFullscreen?.().catch(() => {});
                }
                onSend({ type: 'restart_game' });
              }}
              className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Revenir au salon de la table sans déconnecter les joueurs"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>Salon</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-10 pt-2 pb-6 sm:py-6 flex flex-col">
          {errorMessage && (
            <div
              role="alert"
              className="mb-4 px-4 py-3 rounded-xl bg-rose-950/85 border border-rose-500/60 text-rose-100 text-sm flex items-center justify-between gap-3"
            >
              <span>{errorMessage}</span>
              {onClearError && (
                <button
                  type="button"
                  onClick={onClearError}
                  className="p-1 rounded-lg hover:bg-rose-900/60 text-rose-200 cursor-pointer shrink-0"
                  aria-label="Fermer le message"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* PARTY GAMES (Mouton / Code Name / Loup-Garou / Qui Suis-Je / L'Imposteur) */}
          {roomState.phase === 'PARTY_ACTIVE' && roomState.partyState && (
            <PartyHostStage
              roomState={roomState}
              serverOffsetMs={serverOffsetMs}
              muted={muted}
              onSend={onSend}
            />
          )}

          {/* QUESTION INTRO */}
          {roomState.phase === 'QUESTION_INTRO' && (
            <div className="flex-1 flex flex-col items-center justify-center text-center max-w-4xl mx-auto w-full">
              <p className="font-mono text-base sm:text-lg font-bold text-amber-400 tabular-nums">
                Question {roomState.currentQuestionIndex + 1} sur {roomState.totalQuestions}
              </p>

              {roomState.isSubsidiary && (
                <div className="mt-4 px-5 py-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/60 text-emerald-200 text-sm sm:text-base font-bold">
                  Question Subsidiaire · Pot à partager (-2 500 pts si erreur · -250 pts pour passer)
                </div>
              )}

              {roomState.specialRound === 'sudden_death' && (
                <div className="mt-4 px-5 py-2.5 rounded-2xl bg-rose-500/15 border border-rose-400/60 text-rose-200 text-sm sm:text-base font-bold">
                  Manche Mort Subite · Une erreur élimine ({activeSurvivors.length} survivants en lice)
                </div>
              )}

              {roomState.specialRound === 'normal' &&
                (roomState.settings.betModeEnabled ||
                  roomState.settings.subsidiaryEnabled ||
                  roomState.settings.suddenDeathEnabled) && (
                  <div className="mt-4 px-4 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 text-slate-300 text-xs sm:text-sm font-semibold">
                    Manche classique · Règles de base
                  </div>
                )}

              <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-white mt-4 max-w-3xl leading-tight">
                {activeCatMeta?.label ?? 'Question spéciale de la table'}
              </h1>

              {roomState.currentQuestion?.theme && (
                <p className="mt-3 text-lg sm:text-2xl font-semibold text-amber-300">
                  Thème : {roomState.currentQuestion.theme}
                </p>
              )}

              {roomState.isDoublePoints && (
                <p className="mt-4 text-xl font-bold text-amber-300">
                  Dernière question : points doublés !
                </p>
              )}

              {roomState.specialRound === 'bet' && (
                <div className="mt-6 w-full max-w-xl bg-amber-400/10 border border-amber-400/50 rounded-2xl p-5 space-y-2">
                  <p className="font-display text-lg font-extrabold text-amber-300">
                    Manche Pari : Normal (x1) ou Quitte ou Double (x2) ?
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Mise sur ton téléphone avant le départ · {betLockedCount} /{' '}
                    {connectedActivePlayers.length} paris verrouillés
                    {roomState.phaseEndsAt ? ` · Départ dans ${introSecLeft}s` : ''}
                  </p>
                  {roomState.settings.readyMode !== 'every_question' && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => onSend({ type: 'next_phase' })}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Lancer la question maintenant</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {roomState.settings.readyMode === 'every_question' ? (
                <div className="mt-6 w-full max-w-2xl bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
                  <p className="text-base font-semibold text-white tabular-nums">
                    En attente des participants : {readyActiveCount} /{' '}
                    {connectedActivePlayers.length} prêts
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    {connectedActivePlayers.map((p) => (
                      <div
                        key={p.id}
                        className={`px-3 py-2 rounded-xl border text-sm font-medium inline-flex items-center gap-2 ${
                          p.ready
                            ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                        <span>{p.name}</span>
                        <span className="text-xs font-bold">
                          {p.ready ? 'Prêt' : '...'}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => onSend({ type: 'next_phase' })}
                      className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Lancer la question maintenant</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                roomState.specialRound !== 'bet' && (
                  <p className="mt-4 text-slate-400 text-lg">À vos téléphones...</p>
                )
              )}
            </div>
          )}

          {/* QUESTION ACTIVE */}
          {roomState.phase === 'QUESTION_ACTIVE' && roomState.currentQuestion && (
            <div className="flex-1 flex flex-col justify-between gap-6 pt-2">
              {/* Progress + Counter */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                  <div className="text-sm sm:text-base font-medium text-slate-300">
                    <span className="font-mono font-bold text-amber-400 tabular-nums">
                      {roomState.currentQuestionIndex + 1}/{roomState.totalQuestions}
                    </span>
                    <span className="mx-2.5 text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span>{activeCatMeta?.label ?? 'Question privée'}</span>
                    {roomState.currentQuestion.difficulty && (
                      <>
                        <span className="mx-2.5 text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-400">
                          {DIFFICULTY_LABELS[roomState.currentQuestion.difficulty]}
                        </span>
                      </>
                    )}
                    {roomState.specialRound === 'bet' && (
                      <>
                        <span className="mx-2.5 text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-amber-300 font-bold">
                          Quitte ou Double
                        </span>
                      </>
                    )}
                    {roomState.isSubsidiary && (
                      <>
                        <span className="mx-2.5 text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-emerald-300 font-bold">
                          Subsidiaire (-2 500 pts / Passer -250 pts)
                        </span>
                      </>
                    )}
                    {roomState.specialRound === 'sudden_death' && (
                      <>
                        <span className="mx-2.5 text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-rose-300 font-bold tabular-nums">
                          Mort Subite · {activeSurvivors.length} survivants
                        </span>
                      </>
                    )}
                    {roomState.isDoublePoints && (
                      <>
                        <span className="mx-2.5 text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-amber-300 font-bold">Points x2</span>
                      </>
                    )}
                    {roomState.currentQuestion.options.length === 2 && (
                      <>
                        <span className="mx-2.5 text-slate-600" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-sky-300 font-bold">Vrai / Faux</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-6">
                    <span className="text-base text-slate-300 tabular-nums">
                      <strong className="font-mono text-white text-xl">
                        {answeredCount}
                      </strong>{' '}
                      / {connectedActivePlayers.length} réponses
                    </span>
                    {roomState.questionDurationMs <= 0 ? (
                      <span className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-400">
                        ∞ Sans timer
                      </span>
                    ) : (
                      <span
                        className={`font-mono text-4xl sm:text-5xl font-extrabold tabular-nums ${
                          remainingSec <= 5 ? 'text-rose-400' : 'text-amber-400'
                        }`}
                      >
                        {remainingSec >= 60
                          ? `${Math.floor(remainingSec / 60)}:${String(remainingSec % 60).padStart(2, '0')}`
                          : `${remainingSec}s`}
                      </span>
                    )}
                  </div>
                </div>

                <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-100 ${
                      roomState.questionDurationMs <= 0
                        ? 'bg-emerald-500/80'
                        : remainingSec <= 5
                          ? 'bg-rose-500'
                          : 'bg-amber-400'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Giant Category Banner + Question Centerpiece */}
              <div className="flex-1 flex flex-col items-center justify-center gap-3 sm:gap-4">
                <div className="inline-flex items-center justify-center px-6 py-2.5 rounded-2xl bg-amber-400/15 border-2 border-amber-400/70 shadow-lg">
                  <span className="font-display text-2xl sm:text-4xl lg:text-[2.6rem] font-black uppercase tracking-wider text-amber-300 leading-none">
                    {activeCatMeta?.label ?? 'Question privée'}
                  </span>
                </div>
                <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-8 sm:p-12 text-center">
                  <h2
                    className="font-display text-3xl sm:text-5xl font-extrabold text-white leading-snug mx-auto max-w-5xl"
                    style={{ textWrap: 'balance' }}
                  >
                    {roomState.currentQuestion.prompt}
                  </h2>
                </div>
              </div>

              {/* Big Tactile Display Cards (2, 3, or 4 options) */}
              <div
                className={`grid gap-4 sm:gap-5 ${
                  roomState.currentQuestion.options.length === 2
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : 'grid-cols-1 md:grid-cols-2'
                }`}
              >
                {roomState.currentQuestion.options.map((opt, idx) => {
                  const theme = ANSWER_THEMES[idx];
                  const isBinary = roomState.currentQuestion!.options.length === 2;
                  return (
                    <div
                      key={idx}
                      className={`${theme.bgClass} rounded-2xl p-6 sm:p-7 flex items-center gap-5 ${
                        isBinary ? 'min-h-[140px] sm:min-h-[168px]' : 'min-h-[108px]'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                        <OptionShape index={idx} className="w-7 h-7" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-mono font-bold opacity-80">
                          {theme.letter}
                        </span>
                        <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold leading-snug">{opt}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                {roomState.questionDurationMs > 0 && (
                  <button
                    type="button"
                    onClick={() => onSend({ type: 'add_question_time', seconds: 60 })}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-sm font-bold text-amber-300 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+1 min</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSend({ type: 'next_phase' })}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sm font-semibold text-slate-300 inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Révéler maintenant</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* QUESTION REVEAL */}
          {roomState.phase === 'QUESTION_REVEAL' &&
            roomState.currentQuestion &&
            roomState.revealStats && (
              <div className="flex-1 flex flex-col justify-between gap-6 pt-2">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-9">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <p className="font-display text-xl sm:text-3xl font-black uppercase tracking-wide text-amber-300">
                      {activeCatMeta?.label ?? 'Question privée'}
                    </p>
                    <p className="text-xs sm:text-sm font-mono font-bold text-slate-400 tabular-nums">
                      Question {roomState.currentQuestionIndex + 1} sur{' '}
                      {roomState.totalQuestions}
                      {roomState.revealStats.isSubsidiary ? ' · Question Subsidiaire' : ''}
                    </p>
                  </div>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-snug">
                    {roomState.currentQuestion.prompt}
                  </h2>
                  <p className="mt-4 text-lg sm:text-xl text-amber-300 font-medium">
                    {roomState.revealStats.punchline}
                  </p>

                  {roomState.revealStats.isSubsidiary && (
                    <div className="mt-4 px-4 py-3.5 rounded-2xl bg-emerald-950/50 border border-emerald-500/50 text-sm space-y-1">
                      <p className="font-bold text-emerald-300 tabular-nums">
                        Pot à partager : {roomState.revealStats.subsidiaryPot.toLocaleString('fr-FR')} pts (
                        {roomState.revealStats.subsidiaryWrongCount} erreur
                        {roomState.revealStats.subsidiaryWrongCount > 1 ? 's' : ''} à -2 500 ·{' '}
                        {roomState.revealStats.subsidiaryPassCount} passe
                        {roomState.revealStats.subsidiaryPassCount > 1 ? 's' : ''} à -250)
                      </p>
                      <p className="text-slate-200 tabular-nums">
                        {roomState.revealStats.subsidiaryWinnersCount === 0
                          ? 'Personne n’a trouvé la bonne réponse — le pot est perdu !'
                          : roomState.revealStats.subsidiaryPot === 0
                            ? `${roomState.revealStats.subsidiaryWinnersCount} gagnant(s), mais aucun perdant donc 0 pt à partager.`
                            : roomState.revealStats.subsidiaryRemainder === 0
                              ? `${roomState.revealStats.subsidiaryWinnersCount} gagnant(s) se partagent +${roomState.revealStats.subsidiaryBaseShare.toLocaleString('fr-FR')} pts chacun !`
                              : `${roomState.revealStats.subsidiaryWinnersCount} gagnant(s) : +${(roomState.revealStats.subsidiaryBaseShare + 1).toLocaleString('fr-FR')} pts aux ${roomState.revealStats.subsidiaryRemainder} plus rapide(s) et +${roomState.revealStats.subsidiaryBaseShare.toLocaleString('fr-FR')} pts aux autres !`}
                      </p>
                    </div>
                  )}

                  {roomState.revealStats.isSuddenDeath && (
                    <div className="mt-4 px-4 py-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-sm">
                      {roomState.revealStats.repechage ? (
                        <p className="text-amber-300 font-semibold">
                          Repêchage collectif : tous les survivants ont raté, personne n’est
                          éliminé !
                        </p>
                      ) : roomState.revealStats.eliminatedNames.length > 0 ? (
                        <p className="text-rose-200 font-semibold">
                          Éliminés en Mort Subite :{' '}
                          {roomState.revealStats.eliminatedNames.join(', ')} (
                          {activeSurvivors.length} survivant
                          {activeSurvivors.length > 1 ? 's' : ''} restant
                          {activeSurvivors.length > 1 ? 's' : ''})
                        </p>
                      ) : (
                        <p className="text-emerald-300 font-semibold">
                          Tout le monde survit à cette manche ({activeSurvivors.length} en lice) !
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                    {!roomState.revealStats.isSubsidiary &&
                      roomState.revealStats.fastestPlayerName && (
                        <span className="text-emerald-300 inline-flex items-center gap-1.5">
                          <Zap className="w-4 h-4" />
                          <span>
                            1er :{' '}
                            <strong>{roomState.revealStats.fastestPlayerName}</strong>
                            {roomState.settings.scoringMode === 'apero_speed'
                              ? ` (+${roomState.isDoublePoints ? '2 000' : '1 000'})`
                              : ''}
                          </span>
                        </span>
                      )}
                    {!roomState.revealStats.isSubsidiary &&
                      roomState.settings.scoringMode === 'apero_speed' &&
                      roomState.revealStats.secondPlayerName && (
                        <span className="text-amber-300">
                          2e : <strong>{roomState.revealStats.secondPlayerName}</strong> (+
                          {roomState.isDoublePoints ? '1 500' : '750'})
                        </span>
                      )}
                    {!roomState.revealStats.isSubsidiary &&
                      roomState.settings.scoringMode === 'apero_speed' &&
                      roomState.revealStats.lastCorrectPlayerName && (
                        <span className="text-slate-400">
                          Dernier bon :{' '}
                          <strong className="text-slate-200">
                            {roomState.revealStats.lastCorrectPlayerName}
                          </strong>{' '}
                          (0 pt)
                        </span>
                      )}
                    {!roomState.settings.showIntermediateLeaderboard && (
                      <span className="text-slate-300 inline-flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-amber-400" />
                        <span>
                          Points attribués en privé — chacun consulte ses points sur son téléphone
                        </span>
                      </span>
                    )}
                  </div>
                  {roomState.revealStats.partyGage && (
                    <div className="mt-4 px-4 py-3 rounded-xl bg-amber-400/15 border border-amber-400/50 text-amber-200 text-sm font-semibold">
                      Gage de la table : {roomState.revealStats.partyGage}
                    </div>
                  )}
                </div>

                {/* Vote Distribution */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  {roomState.currentQuestion.options.map((opt, idx) => {
                    const theme = ANSWER_THEMES[idx];
                    const isCorrect = idx === roomState.revealStats!.correctIndex;
                    const votes = roomState.revealStats!.optionCounts[idx] ?? 0;
                    const totalVotes = roomState.revealStats!.optionCounts.reduce(
                      (a, b) => a + b,
                      0
                    );
                    const pct =
                      totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;

                    return (
                      <div
                        key={idx}
                        className={`rounded-2xl p-6 border transition-opacity ${
                          isCorrect
                            ? `${theme.bgClass} border-white ring-2 ring-white/80`
                            : 'bg-slate-900 border-slate-800 text-slate-400 opacity-55'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                              <OptionShape index={idx} className="w-5 h-5" />
                            </div>
                            <p className="font-bold text-lg sm:text-xl truncate sm:whitespace-normal">
                              {opt}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-mono font-bold text-xl tabular-nums">
                              {votes}
                            </span>
                            <span className="text-sm ml-1.5 opacity-80 tabular-nums">
                              ({pct}%)
                            </span>
                          </div>
                        </div>
                        <div className="mt-4 h-2.5 rounded-full bg-black/25 overflow-hidden">
                          <div
                            className={`h-full ${isCorrect ? 'bg-white' : theme.barClass}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Auto-advance bar + Host controls */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-4">
                  <div className="flex-1 min-w-0">
                    {roomState.settings.autoAdvance ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-slate-300">
                          <span>
                            {roomState.autoAdvancePaused
                              ? 'Enchaînement en pause'
                              : roomState.currentQuestionIndex >=
                                  roomState.totalQuestions - 1
                                ? `Podium final dans ${revealSecLeft}s...`
                                : `Question suivante dans ${revealSecLeft}s...`}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-400 transition-all duration-100"
                            style={{
                              width: `${roomState.autoAdvancePaused ? 100 : revealPct}%`,
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400">
                        Mode manuel : passez à la suite quand la table est prête.
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {roomState.settings.autoAdvance && (
                      <button
                        type="button"
                        onClick={() => onSend({ type: 'toggle_auto_pause' })}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm font-semibold text-slate-200 inline-flex items-center gap-2 cursor-pointer"
                      >
                        {roomState.autoAdvancePaused ? (
                          <>
                            <Play className="w-4 h-4 text-amber-400" />
                            <span>Reprendre</span>
                          </>
                        ) : (
                          <>
                            <Pause className="w-4 h-4" />
                            <span>Pause</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onSend({ type: 'next_phase' })}
                      className="min-h-[48px] px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-base sm:text-lg font-extrabold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>
                        {roomState.currentQuestionIndex >= roomState.totalQuestions - 1
                          ? 'Voir le podium final'
                          : roomState.settings.showIntermediateLeaderboard
                            ? 'Voir le classement'
                            : 'Question suivante'}
                      </span>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}

          {/* OPTIONAL LEADERBOARD (only if enabled in settings) */}
          {roomState.phase === 'LEADERBOARD' && (
            <div className="flex-1 flex flex-col justify-between gap-6 max-w-4xl w-full mx-auto py-4">
              <div>
                <p className="text-sm font-mono font-bold text-amber-400 tabular-nums">
                  Après la question {roomState.currentQuestionIndex + 1} sur{' '}
                  {roomState.totalQuestions}
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white mt-1">
                  Classement de la table
                </h1>
              </div>

              <div className="space-y-3">
                {roomState.players.map((p, idx) => (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between gap-4 px-5 py-4 rounded-2xl border ${
                      idx === 0
                        ? 'bg-amber-400/10 border-amber-400/60'
                        : 'bg-slate-900 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-mono text-xl font-extrabold text-slate-400 w-7 tabular-nums">
                        {idx + 1}.
                      </span>
                      <PlayerAvatar avatar={p.avatar} alt={p.name} size="md" />
                      <div className="min-w-0">
                        <p className="font-display text-lg font-bold text-white truncate">
                          {p.name}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          {p.lastPointsEarned > 0 ? (
                            <span className="text-emerald-400 font-semibold tabular-nums">
                              +{p.lastPointsEarned.toLocaleString('fr-FR')} pts
                            </span>
                          ) : p.lastPointsEarned < 0 ? (
                            <span className="text-rose-400 font-semibold tabular-nums">
                              {p.lastPointsEarned.toLocaleString('fr-FR')} pts
                            </span>
                          ) : (
                            <span>+0 pt</span>
                          )}
                          {p.streak >= 2 && (
                            <span className="inline-flex items-center gap-1 text-amber-300 font-medium tabular-nums">
                              <Flame className="w-3.5 h-3.5" />
                              <span>{p.streak} de suite</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="font-mono text-2xl font-extrabold text-white tabular-nums shrink-0">
                      {(p.score ?? 0).toLocaleString('fr-FR')}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => onSend({ type: 'next_phase' })}
                  className="min-h-[52px] px-7 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-lg font-extrabold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Question suivante</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

              {/* PODIUM FINAL */}
          {roomState.phase === 'PODIUM' && (
            <div className="flex-1 flex flex-col justify-between gap-8 max-w-5xl w-full mx-auto py-4">
              <div className="text-center">
                <p className="text-sm font-medium text-amber-400">
                  Fin de partie · Table {roomState.roomCode}
                </p>
                <h1 className="font-display text-4xl sm:text-6xl font-extrabold text-white mt-2">
                  {roomState.settings.teamMode
                    ? 'Podium des Équipes'
                    : 'Le Podium de l’Apéro'}
                </h1>
              </div>

              {roomState.settings.teamMode && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {teamStandings.map((entry, idx) => (
                    <div
                      key={entry.team.id}
                      className={`rounded-2xl p-6 border ${
                        idx === 0
                          ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-xl'
                          : 'bg-slate-900 border-slate-800 text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{entry.team.emoji}</span>
                          <div>
                            <p
                              className={`text-xs font-mono font-bold ${
                                idx === 0 ? 'text-slate-800' : 'text-amber-400'
                              }`}
                            >
                              {idx === 0 ? '1er · Équipe championne' : `${idx + 1}e`}
                            </p>
                            <h2 className="font-display text-2xl font-extrabold">
                              {entry.team.name}
                            </h2>
                          </div>
                        </div>
                        <div className="font-mono text-3xl font-extrabold tabular-nums">
                          {(entry.totalScore ?? 0).toLocaleString('fr-FR')} pts
                        </div>
                      </div>
                      {entry.members.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {entry.members.map((m) => (
                            <span
                              key={m.id}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold tabular-nums ${
                                idx === 0
                                  ? 'bg-black/15 text-slate-950'
                                  : 'bg-slate-950 text-slate-200 border border-slate-800'
                              }`}
                            >
                              <PlayerAvatar avatar={m.avatar} alt={m.name} size="xs" />
                              <span>
                                {m.name} ({(m.score ?? 0).toLocaleString('fr-FR')})
                              </span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                {roomState.players[1] && (
                  <div className="order-2 sm:order-1 bg-slate-900 border border-slate-700 rounded-2xl p-6 text-center sm:min-h-[220px] flex flex-col justify-center">
                    <span className="font-mono text-sm font-bold text-slate-400">
                      {roomState.players.length === 2 ? '2e · Dernier' : '2e'}
                    </span>
                    <div className="my-2 flex justify-center">
                      <PlayerAvatar
                        avatar={roomState.players[1].avatar}
                        alt={roomState.players[1].name}
                        size="lg"
                      />
                    </div>
                    <p className="font-display text-xl font-bold text-white truncate">
                      {roomState.players[1].name}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {roomState.players.length === 2
                        ? 'Paie la tournée !'
                        : getTeamMeta(roomState.players[1])
                          ? `${getTeamMeta(roomState.players[1])!.emoji} ${getTeamMeta(roomState.players[1])!.name}`
                          : 'Vice-Roi de la Friterie'}
                    </p>
                    <p className="font-mono text-2xl font-extrabold text-slate-200 tabular-nums mt-3">
                      {(roomState.players[1].score ?? 0).toLocaleString('fr-FR')} pts
                    </p>
                    {hasSessionScores && (
                      <p className="text-[11px] font-mono text-amber-300 mt-1 tabular-nums">
                        Soirée : {(roomState.players[1].sessionScore ?? 0).toLocaleString('fr-FR')} pts
                      </p>
                    )}
                  </div>
                )}

                {roomState.players[0] && (
                  <div
                    className={`order-1 sm:order-2 rounded-2xl p-7 text-center sm:min-h-[270px] flex flex-col justify-center ${
                      roomState.settings.teamMode
                        ? 'bg-slate-900 border-2 border-amber-400 text-white'
                        : 'bg-amber-400 text-slate-950 shadow-xl'
                    }`}
                  >
                    <div className="flex justify-center mb-1">
                      <Crown className={`w-8 h-8 ${roomState.settings.teamMode ? 'text-amber-400' : ''}`} />
                    </div>
                    <span className="font-mono text-sm font-bold">
                      1er ·{' '}
                      {roomState.settings.suddenDeathEnabled
                        ? 'Dernier Survivant'
                        : roomState.settings.teamMode
                          ? 'MVP de la table'
                          : 'Roi de l’Apéro'}
                    </span>
                    <div className="my-2 flex justify-center">
                      <PlayerAvatar
                        avatar={roomState.players[0].avatar}
                        alt={roomState.players[0].name}
                        size="xl"
                      />
                    </div>
                    <p className="font-display text-2xl sm:text-3xl font-extrabold truncate">
                      {roomState.players[0].name}
                    </p>
                    {getTeamMeta(roomState.players[0]) && (
                      <p className="text-xs text-amber-300 mt-1">
                        {getTeamMeta(roomState.players[0])!.emoji}{' '}
                        {getTeamMeta(roomState.players[0])!.name}
                      </p>
                    )}
                    <p className="font-mono text-3xl font-extrabold tabular-nums mt-3">
                      {(roomState.players[0].score ?? 0).toLocaleString('fr-FR')} pts
                    </p>
                    {hasSessionScores && (
                      <p
                        className={`text-xs font-mono font-bold mt-1 tabular-nums ${
                          roomState.settings.teamMode ? 'text-amber-300' : 'text-slate-900/80'
                        }`}
                      >
                        Soirée : {(roomState.players[0].sessionScore ?? 0).toLocaleString('fr-FR')} pts
                      </p>
                    )}
                  </div>
                )}

                {roomState.players[2] && (
                  <div className="order-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center sm:min-h-[185px] flex flex-col justify-center">
                    <span className="font-mono text-sm font-bold text-amber-600">
                      {roomState.players.length === 3 ? '3e · Dernier' : '3e'}
                    </span>
                    <div className="my-2 flex justify-center">
                      <PlayerAvatar
                        avatar={roomState.players[2].avatar}
                        alt={roomState.players[2].name}
                        size="lg"
                      />
                    </div>
                    <p className="font-display text-xl font-bold text-white truncate">
                      {roomState.players[2].name}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {roomState.players.length === 3
                        ? 'Paie la tournée !'
                        : getTeamMeta(roomState.players[2])
                          ? `${getTeamMeta(roomState.players[2])!.emoji} ${getTeamMeta(roomState.players[2])!.name}`
                          : 'Podium de la Cara Pils'}
                    </p>
                    <p className="font-mono text-2xl font-extrabold text-slate-200 tabular-nums mt-3">
                      {(roomState.players[2].score ?? 0).toLocaleString('fr-FR')} pts
                    </p>
                    {hasSessionScores && (
                      <p className="text-[11px] font-mono text-amber-300 mt-1 tabular-nums">
                        Soirée : {(roomState.players[2].sessionScore ?? 0).toLocaleString('fr-FR')} pts
                      </p>
                    )}
                  </div>
                )}
              </div>

              {roomState.players.length > 3 && (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2.5">
                  {roomState.players.slice(3).map((p, idx) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-slate-800"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-sm font-bold text-slate-500 w-6 tabular-nums">
                          {idx + 4}.
                        </span>
                        <PlayerAvatar avatar={p.avatar} alt={p.name} size="sm" />
                        <span className="font-medium text-slate-200 truncate">{p.name}</span>
                        {getTeamMeta(p) && (
                          <span className="text-xs text-slate-400">
                            {getTeamMeta(p)!.emoji} {getTeamMeta(p)!.name}
                          </span>
                        )}
                        {idx === roomState.players.slice(3).length - 1 && (
                          <span className="text-xs text-rose-300 font-semibold">
                            · Dernier · Paie la tournée !
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-base font-bold text-slate-300 tabular-nums">
                        {(p.score ?? 0).toLocaleString('fr-FR')} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3">
                {roomState.settings.readyMode === 'off' ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onSend({
                          type: 'start_game',
                          ...(roomState.totalQuestions === 3
                            ? { options: { testDemo3: true } }
                            : {}),
                        })
                      }
                      className="min-h-[52px] px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-base sm:text-lg font-extrabold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-5 h-5" />
                      <span>
                        {roomState.totalQuestions === 3
                          ? 'Relancer le Mode Test (3 questions)'
                          : 'Relancer la même partie'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (document.fullscreenElement) {
                          document.exitFullscreen?.().catch(() => {});
                        }
                        onSend({ type: 'restart_game' });
                      }}
                      className="min-h-[52px] px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-display text-base sm:text-lg font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Retour au salon (paramètres &amp; jeux)</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (document.fullscreenElement) {
                        document.exitFullscreen?.().catch(() => {});
                      }
                      onSend({ type: 'restart_game' });
                    }}
                    className="min-h-[52px] px-7 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-lg font-extrabold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span>Retour au salon (rejouer / paramètres &amp; jeux)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => soundEngine.playWinner()}
                  className="min-h-[52px] px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sm font-semibold text-amber-300 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Son Winner</span>
                </button>
                {roomState.players.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => soundEngine.playLoser()}
                    className="min-h-[52px] px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sm font-semibold text-rose-300 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Son Loser</span>
                  </button>
                )}
              </div>

              {roomState.podiumQuestions && roomState.podiumQuestions.length > 0 && (
                <PodiumReviewSection
                  questions={roomState.podiumQuestions}
                  isHostView
                />
              )}
            </div>
          )}
        </main>

        <footer className="border-t border-slate-800/60 py-3 px-4 text-center text-xs text-slate-400">
          Oufti BarakQuiz by Doudou
        </footer>

        <ModeRulesModal
          open={rulesModalOpen}
          onClose={() => setRulesModalOpen(false)}
          initialGame={activeGame}
        />

        <CastTvModal
          open={castModalOpen}
          onClose={() => setCastModalOpen(false)}
          roomCode={roomState.roomCode}
          cloudMode={cloudMode}
        />

        <HostControlDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          roomState={roomState}
          onSend={onSend}
          muted={muted}
          onToggleMute={onToggleMute}
        />
      </div>
    );
  }

  // ==========================================================
  // LOBBY MODE (Configuration + QR Code + Players)
  // ==========================================================
  return (
    <div
      className={`min-h-screen ${activeTheme.pageBgClass} text-slate-100 flex flex-col transition-colors duration-300`}
      style={activeTheme.backdropStyle}
    >
      <header
        className={`border-b ${activeTheme.headerBorderClass} ${activeTheme.headerBgClass} backdrop-blur-md sticky top-0 z-30 transition-colors`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onBrowseHome ?? onLeave}
              title="Retour au menu principal (table toujours connectée)"
              aria-label="Retour au menu principal"
              className="flex items-center gap-2 sm:gap-3 min-w-0 cursor-pointer group"
            >
              <img
                src="./src/assets/images/oufti_barakquiz_icon_1796339376591.jpg"
                alt="Oufti BarakQuiz"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-xl object-cover border border-slate-700/80 group-hover:border-amber-400/70 transition-colors shrink-0"
              />
              <span className="font-display text-base sm:text-xl font-extrabold text-white transition-colors truncate">
                Oufti BarakQuiz
              </span>
            </button>
            <span className="text-slate-600 shrink-0" aria-hidden="true">
              ·
            </span>
            <span
              className={`font-mono text-xs sm:text-sm font-bold ${activeTheme.accentTextClass} tabular-nums whitespace-nowrap shrink-0`}
            >
              Table {roomState.roomCode}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <PWAInstallButton compactOnMobile />
            {onBrowseHome && (
              <button
                type="button"
                onClick={onBrowseHome}
                className={`min-h-[40px] sm:min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs sm:text-sm font-semibold ${activeTheme.accentMutedTextClass} transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
              >
                Accueil
              </button>
            )}
            <button
              type="button"
              onClick={() => setCastModalOpen(true)}
              className={`min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold ${activeTheme.accentSoftClass} inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
              title="Projeter l’écran principal sur une TV (Cast / Miracast / lien TV)"
            >
              <Tv className={`w-4 h-4 ${activeTheme.accentTextClass}`} />
              <span className="hidden sm:inline">Projeter TV</span>
            </button>
            <button
              type="button"
              onClick={() => setRulesModalOpen(true)}
              className="min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Règles des 11 jeux"
            >
              <HelpCircle className={`w-4 h-4 ${activeTheme.accentTextClass}`} />
              <span className="hidden sm:inline">Règles</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sm text-slate-300 inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={muted ? 'Activer le son' : 'Couper le son'}
            >
              {muted ? (
                <>
                  <VolumeX className="w-4 h-4 text-slate-400" />
                  <span className="hidden sm:inline">Son coupé</span>
                </>
              ) : (
                <>
                  <Volume2 className={`w-4 h-4 ${activeTheme.accentTextClass}`} />
                  <span className="hidden sm:inline">Son actif</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-xs sm:text-sm font-bold text-amber-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Ouvrir le volet de régie (spectateurs, bruitages, soirée)"
            >
              <SlidersHorizontal className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Régie</span>
            </button>

            <button
              type="button"
              onClick={onLeave}
              className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="hidden sm:inline">Fermer la table</span>
              <span className="sm:hidden">Fermer</span>
            </button>
          </div>
        </div>
      </header>

      <FloatingReactions reactions={reactions} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 px-4 py-3 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-sm flex items-center justify-between gap-3"
          >
            <span>{errorMessage}</span>
            {onClearError && (
              <button
                type="button"
                onClick={onClearError}
                className="p-1 rounded-lg hover:bg-rose-900/60 text-rose-200 cursor-pointer shrink-0"
                aria-label="Fermer le message"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: QR Code + Players around the table */}
          <div className="lg:col-span-6 space-y-6">
            <QrJoinCard roomCode={roomState.roomCode} cloudMode={cloudMode} />

            <div className={`border ${activeTheme.surfaceClass} rounded-2xl p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                  <Users className={`w-5 h-5 ${activeTheme.accentTextClass}`} />
                  <span>Joueurs autour de la table</span>
                </h2>
                <div className="flex items-center gap-3">
                  {roomState.settings.teamMode && roomState.players.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onSend({ type: 'balance_teams' })}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 cursor-pointer"
                    >
                      Équilibrer les équipes
                    </button>
                  )}
                  <span className="font-mono text-sm font-bold text-slate-300 tabular-nums">
                    {activePlayers.length}{' '}
                    {activePlayers.length <= 1 ? 'joueur' : 'joueurs'}
                    {spectatorPlayersCount > 0 ? ` · ${spectatorPlayersCount} spect.` : ''}
                    {roomState.settings.readyMode !== 'off' && connectedPlayers.length > 0
                      ? ` · ${readyPlayersCount}/${connectedPlayers.length} prêts`
                      : ''}
                  </span>
                </div>
              </div>

              {roomState.players.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-slate-800 rounded-xl">
                  <p className="text-slate-300 font-medium">
                    Personne n’est encore assis à la table.
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    Scannez le QR code ou tapez le code{' '}
                    <span className="font-mono text-amber-400 font-bold">
                      {roomState.roomCode}
                    </span>{' '}
                    sur vos téléphones.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {roomState.players.map((p) => {
                    const team = getTeamMeta(p);
                    const isSpec = Boolean(p.spectator);
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between gap-2.5 px-3.5 py-3 rounded-xl border ${
                          isSpec
                            ? 'bg-slate-950/40 border-sky-500/35'
                            : 'bg-slate-950/70 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <PlayerAvatar avatar={p.avatar} alt={p.name} size="md" />
                          <div className="min-w-0">
                            <p className="font-semibold text-white truncate">{p.name}</p>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              {isSpec && (
                                <span className="text-sky-300 font-semibold">Spectateur</span>
                              )}
                              {team && !isSpec && (
                                <span style={{ color: team.accentColor }} className="font-medium">
                                  {team.emoji} {team.name}
                                </span>
                              )}
                              {!isSpec && roomState.settings.readyMode !== 'off' && p.connected && (
                                <span
                                  className={
                                    p.ready ? 'text-emerald-400 font-semibold' : 'text-slate-500'
                                  }
                                >
                                  {p.ready ? 'Prêt' : 'En attente'}
                                </span>
                              )}
                              {!p.connected && (
                                <span className="text-rose-400">Déconnecté</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onSend({
                                type: 'set_player_spectator',
                                playerId: p.id,
                                spectator: !isSpec,
                              })
                            }
                            aria-pressed={isSpec}
                            title={
                              isSpec
                                ? 'Réintégrer comme joueur actif'
                                : 'Passer en mode spectateur (absent)'
                            }
                            className={`min-w-[34px] min-h-[34px] px-2 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                              isSpec
                                ? 'bg-sky-500/20 text-sky-200 hover:bg-sky-500/30'
                                : 'text-slate-400 hover:text-sky-300 hover:bg-slate-800'
                            }`}
                          >
                            {isSpec ? (
                              <UserCheck className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSend({ type: 'kick_player', playerId: p.id })}
                            className="min-w-[34px] min-h-[34px] rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
                            aria-label={`Retirer ${p.name}`}
                            title={`Retirer ${p.name}`}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {hasSessionScores && (
              <div className={`border ${activeTheme.surfaceClass} rounded-2xl p-5 space-y-3.5`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span>Classement de la soirée</span>
                    </h2>
                    <p className="text-xs text-slate-400 tabular-nums">
                      {roomState.sessionGamesPlayed ?? 0}{' '}
                      {(roomState.sessionGamesPlayed ?? 0) <= 1 ? 'partie jouée' : 'parties jouées'} sur cette table
                    </p>
                  </div>

                  {!confirmResetLobby ? (
                    <button
                      type="button"
                      onClick={() => setConfirmResetLobby(true)}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500/50 text-xs font-bold text-rose-200 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset soirée</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onSend({ type: 'reset_session_scores' });
                          setConfirmResetLobby(false);
                        }}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                      >
                        Confirmer 0
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetLobby(false)}
                        className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {sessionRankedPlayers.slice(0, 6).map((p, idx) => (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl border ${
                        idx === 0 && (p.sessionScore ?? 0) > 0
                          ? 'bg-amber-400/15 border-amber-400/45 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-xs font-extrabold text-amber-400 w-5 tabular-nums">
                          {idx + 1}.
                        </span>
                        <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                        <span className="text-sm font-semibold truncate">{p.name}</span>
                      </div>
                      <span className="font-mono text-sm font-extrabold text-amber-300 tabular-nums shrink-0">
                        {(p.sessionScore ?? 0).toLocaleString('fr-FR')} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Game Tabs Switcher + Game Config + Launch Fullscreen */}
          <div className="lg:col-span-6 space-y-6">
            <div className={`border ${activeTheme.surfaceClass} rounded-2xl p-5 space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-white">
                  Jeu de la table (sans déconnecter les joueurs)
                </h2>
                <span className={`text-xs ${activeTheme.accentTextClass} font-mono font-bold`}>
                  Table {roomState.roomCode}
                </span>
              </div>
              <GameTabsBar
                compact
                selectedGame={activeGame}
                activeTableGame={activeGame}
                onSelectGame={(g) => onSend({ type: 'switch_game', game: g })}
              />
            </div>

            {activeGame === 'mouton' && (
              <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono font-bold text-emerald-400">
                      Mouton Mouton · Paramètres &amp; Variables
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                      🐑 Mouton Baraki
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRulesModalOpen(true)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Règles</span>
                  </button>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Chaque joueur écrit en secret sur son téléphone la réponse la plus évidente.
                  Tu peux fusionner les réponses proches avant le verdict !
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Manches max
                    </span>
                    <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[5, 8, 10, 12].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => updatePartyConfig({ moutonRounds: r })}
                          className={`min-h-[38px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            partyCfg.moutonRounds === r
                              ? 'bg-emerald-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Score objectif (victoire)
                    </span>
                    <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[3, 5, 7, 10].map((pts) => (
                        <button
                          key={pts}
                          type="button"
                          onClick={() => updatePartyConfig({ moutonTargetScore: pts })}
                          className={`min-h-[38px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            partyCfg.moutonTargetScore === pts
                              ? 'bg-emerald-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {pts} pts
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-400 mb-2">
                    Chrono d’écriture par question
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {[
                      { v: 0, label: 'Sans' },
                      { v: 20, label: '20s' },
                      { v: 30, label: '30s' },
                      { v: 45, label: '45s' },
                      { v: 60, label: '1 min' },
                      { v: 90, label: '1min30' },
                    ].map((opt) => (
                      <button
                        key={opt.v}
                        type="button"
                        onClick={() => updatePartyConfig({ moutonTimerSec: opt.v })}
                        className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                          partyCfg.moutonTimerSec === opt.v
                            ? 'bg-emerald-400 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const selectedMoutonThemes =
                    partyCfg.moutonThemes && partyCfg.moutonThemes.length > 0
                      ? partyCfg.moutonThemes
                      : partyCfg.moutonTheme && partyCfg.moutonTheme !== 'mix'
                        ? partyCfg.moutonTheme.split(',').map((t) => t.trim()).filter(Boolean)
                        : [];
                  const selectedPoolCount = getMoutonPromptsByTheme(selectedMoutonThemes).length;
                  const toggleMoutonTheme = (themeId: string) => {
                    const exists = selectedMoutonThemes.includes(themeId);
                    const next = exists
                      ? selectedMoutonThemes.filter((id) => id !== themeId)
                      : [...selectedMoutonThemes, themeId];
                    updatePartyConfig({
                      moutonThemes: next,
                      moutonTheme: next.length > 0 ? next.join(',') : 'mix',
                    });
                  };
                  return (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-400">
                          Catégories de thèmes (plusieurs possibles)
                        </span>
                        <span className="text-[11px] font-mono font-bold text-emerald-300 tabular-nums">
                          {selectedMoutonThemes.length === 0
                            ? `Tout mélangé · ${MOUTON_PROMPTS.length} thèmes`
                            : `${selectedPoolCount} thèmes · ${selectedMoutonThemes.length} catégorie${selectedMoutonThemes.length > 1 ? 's' : ''}`}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updatePartyConfig({
                              moutonThemes: MOUTON_THEME_CATEGORIES.map((c) => c.id),
                              moutonTheme: MOUTON_THEME_CATEGORIES.map((c) => c.id).join(','),
                            })
                          }
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 text-xs font-bold text-emerald-200 cursor-pointer whitespace-nowrap"
                        >
                          Tout sélectionner
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updatePartyConfig({
                              moutonThemes: [],
                              moutonTheme: 'mix',
                            })
                          }
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer whitespace-nowrap"
                        >
                          Tout désélectionner
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updatePartyConfig({
                              moutonThemes: [],
                              moutonTheme: 'mix',
                            })
                          }
                          className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                            selectedMoutonThemes.length === 0
                              ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                              : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-200'
                          }`}
                        >
                          <Shuffle className="w-3.5 h-3.5" />
                          <span>Tout mélanger ({MOUTON_PROMPTS.length})</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {MOUTON_THEME_CATEGORIES.map((tg) => {
                          const active = selectedMoutonThemes.includes(tg.id);
                          const count = getMoutonPromptsByTheme(tg.id).length;
                          return (
                            <button
                              key={tg.id}
                              type="button"
                              onClick={() => toggleMoutonTheme(tg.id)}
                              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                active
                                  ? 'bg-emerald-500/20 border-emerald-400 text-white'
                                  : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              <div className="min-w-0">
                                <span className="block text-xs font-bold truncate">
                                  {tg.label}
                                </span>
                                <span className="block text-[11px] text-slate-400 tabular-nums">
                                  {count} questions
                                </span>
                              </div>
                              <span
                                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                                  active
                                    ? 'bg-emerald-400 text-slate-950'
                                    : 'bg-slate-800 text-transparent'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      updatePartyConfig({
                        moutonBlackSheepEnabled: !partyCfg.moutonBlackSheepEnabled,
                      })
                    }
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <span className="text-slate-200">🖤 Mouton Noir (bloque victoire)</span>
                    <span
                      className={
                        partyCfg.moutonBlackSheepEnabled ? 'text-emerald-300 font-bold' : 'text-slate-500'
                      }
                    >
                      {partyCfg.moutonBlackSheepEnabled ? 'Oui' : 'Non'}
                    </span>
                  </button>

                  {partyCfg.moutonBlackSheepEnabled && (
                    <button
                      type="button"
                      onClick={() =>
                        updatePartyConfig({
                          moutonBlackSheepPenalty:
                            partyCfg.moutonBlackSheepPenalty === -1 ? 0 : -1,
                        })
                      }
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                    >
                      <span className="text-slate-200">Pénalité Mouton Noir</span>
                      <span className="text-amber-300 font-bold">
                        {partyCfg.moutonBlackSheepPenalty === -1 ? '-1 pt' : '0 pt (bloque)'}
                      </span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={roomState.players.length < 2}
                  onClick={handleStartGame}
                  className="w-full min-h-[54px] px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span>
                    {roomState.players.length < 2
                      ? 'Attends au moins 2 joueurs'
                      : 'Lancer Mouton Baraki'}
                  </span>
                </button>
              </div>
            )}

            {activeGame === 'codenames' && (
              <div className="bg-slate-900 border border-sky-500/40 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono font-bold text-sky-400">
                      Code Name · Équipes &amp; Variables
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                      🕵️ Code Barak
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openCbGuide('walkthrough')}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/60 text-xs font-extrabold text-sky-100 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 text-sky-300" />
                      <span>Partie explicative</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRulesModalOpen(true)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-sky-300" />
                      <span>Règles</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSend({ type: 'codenames_balance_teams' })}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-sky-300 cursor-pointer"
                    >
                      Équilibrer auto
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-300">
                  Attribue l’équipe (Rouge ou Bleue) et le Maître-Espion (🕶️) de chaque joueur, puis ajuste les règles de manche.
                </p>

                {roomState.players.length > 0 && (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {roomState.players.map((p) => {
                      const team = p.partyTeam ?? 'red';
                      const isSpy = p.partyRole === 'spymaster';
                      return (
                        <div
                          key={p.id}
                          className="rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <PlayerAvatar avatar={p.avatar} alt={p.name} size="xs" />
                            <span className="font-bold text-white truncate">{p.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                onSend({
                                  type: 'codenames_assign_player',
                                  playerId: p.id,
                                  team: 'red',
                                })
                              }
                              className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                                team === 'red'
                                  ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              🔴 Rouge
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onSend({
                                  type: 'codenames_assign_player',
                                  playerId: p.id,
                                  team: 'blue',
                                })
                              }
                              className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                                team === 'blue'
                                  ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              🔵 Bleu
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onSend({
                                  type: 'codenames_assign_player',
                                  playerId: p.id,
                                  team,
                                  role: isSpy ? 'agent' : 'spymaster',
                                })
                              }
                              className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                                isSpy
                                  ? 'bg-amber-400/25 border-amber-400 text-amber-200'
                                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                              }`}
                            >
                              {isSpy ? '🕶️ Espion' : '🕵️ Agent'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-3 pt-2 border-t border-slate-800/80">
                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Chrono par tour (Indice ou Déduction)
                    </span>
                    <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[
                        { v: 0, label: 'Sans' },
                        { v: 45, label: '45s' },
                        { v: 60, label: '1 min' },
                        { v: 90, label: '1min30' },
                        { v: 120, label: '2 min' },
                      ].map((opt) => (
                        <button
                          key={opt.v}
                          type="button"
                          onClick={() => updatePartyConfig({ codenamesTurnTimerSec: opt.v })}
                          className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            partyCfg.codenamesTurnTimerSec === opt.v
                              ? 'bg-sky-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updatePartyConfig({
                          codenamesBonusGuess: !partyCfg.codenamesBonusGuess,
                        })
                      }
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                    >
                      <span className="text-slate-200">Essai bonus (+1)</span>
                      <span className={partyCfg.codenamesBonusGuess ? 'text-sky-300 font-bold' : 'text-slate-500'}>
                        {partyCfg.codenamesBonusGuess ? 'Oui (N+1)' : 'Strict (N)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updatePartyConfig({
                          codenamesAllowZeroClue: !partyCfg.codenamesAllowZeroClue,
                        })
                      }
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                    >
                      <span className="text-slate-200">Indice « 0 » illimité</span>
                      <span className={partyCfg.codenamesAllowZeroClue ? 'text-sky-300 font-bold' : 'text-slate-500'}>
                        {partyCfg.codenamesAllowZeroClue ? 'Autorisé' : 'Désactivé'}
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updatePartyConfig({
                        codenamesAssassinMode:
                          partyCfg.codenamesAssassinMode === 'instant_loss'
                            ? 'penalty_2'
                            : 'instant_loss',
                      })
                    }
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <span className="text-slate-200">💀 Effet de la carte Assassin</span>
                    <span className="text-amber-300 font-bold">
                      {partyCfg.codenamesAssassinMode === 'instant_loss'
                        ? 'Défaite immédiate'
                        : 'Fin de tour (-2 pts/malus)'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={roomState.players.length < 2}
                  onClick={handleStartGame}
                  className="w-full min-h-[54px] px-6 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span>
                    {roomState.players.length < 2
                      ? 'Attends au moins 2 joueurs'
                      : 'Lancer Code Barak'}
                  </span>
                </button>
              </div>
            )}

            {activeGame === 'loup_garou' && (() => {
              const previewN = Math.max(3, roomState.players.length);
              const lgRec = getRecommendedLgComposition(previewN);
              const isAutoBalance = partyCfg.lgAutoBalance !== false;
              const isWolfyMode = partyCfg.lgFastWolfyMode !== false;

              return (
              <div className="bg-[#1F0F19]/95 border border-rose-500/40 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono font-bold text-rose-400">
                      Loup-Garou · Mode Wolfy Rapide ou Rituel Bips
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                      🐺 Les Loups-Garous de Barakiville
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openLgGuide('walkthrough')}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/60 text-xs font-extrabold text-rose-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 text-rose-300" />
                      <span>Partie explicative</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openLgGuide('balance')}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-xs font-extrabold text-amber-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>📊 Conseils &amp; Priorités</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openLgGuide('roles', 'loup')}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Users className="w-3.5 h-3.5 text-rose-300" />
                      <span>10 rôles</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRulesModalOpen(true)}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-rose-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Règles</span>
                    </button>
                  </div>
                </div>

                {/* Night Mode Selector: Wolfy Rapide (table-friendly simultaneous) vs Rituel Bips */}
                <div className="space-y-2">
                  <span className="block text-xs font-medium text-slate-400">
                    Style de nuit autour de la table
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => updatePartyConfig({ lgFastWolfyMode: true })}
                      className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        isWolfyMode
                          ? 'bg-rose-500/20 border-rose-400 text-white'
                          : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <p className="text-xs font-extrabold flex items-center justify-between gap-2">
                        <span>⚡ Mode Wolfy Rapide (Recommandé)</span>
                        {isWolfyMode && <Check className="w-4 h-4 text-rose-300 shrink-0" />}
                      </p>
                      <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                        Nuit simultanée sur téléphones voilés (yeux ouverts autour de la table, zéro temps mort).
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => updatePartyConfig({ lgFastWolfyMode: false })}
                      className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        !isWolfyMode
                          ? 'bg-indigo-500/20 border-indigo-400 text-white'
                          : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <p className="text-xs font-extrabold flex items-center justify-between gap-2">
                        <span>🎙️ Rituel Bips (Yeux fermés)</span>
                        {!isWolfyMode && <Check className="w-4 h-4 text-indigo-300 shrink-0" />}
                      </p>
                      <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                        Veillée classique guidée à la voix avec les 3 bips rôle par rôle.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Recommended Composition Box + Auto-Balance */}
                <div className="rounded-xl bg-slate-950/85 border border-rose-500/35 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-xs font-extrabold text-rose-200">
                        Conseil pour {previewN} joueurs : {lgRec.summary}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Classés par ordre de priorité (#1 à #8) · {isAutoBalance ? 'Équilibrage auto actif' : 'Réglage manuel'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updatePartyConfig({
                            lgAutoBalance: true,
                            lgWolfCount: 0,
                            lgRoles: lgRec.roles,
                          })
                        }
                        className={`min-h-[34px] px-3 py-1 rounded-lg border text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                          isAutoBalance
                            ? 'bg-rose-500 border-rose-400 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-rose-200'
                        }`}
                      >
                        🎯 Équilibre auto
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updatePartyConfig({
                            lgAutoBalance: false,
                            lgRoles: {
                              voyante: true,
                              sorciere: true,
                              chasseur: true,
                              cupidon: true,
                              salvateur: true,
                              corbeau: true,
                              ancien: true,
                              petite_fille: true,
                            },
                          })
                        }
                        className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-200 cursor-pointer whitespace-nowrap"
                      >
                        Tout activer
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updatePartyConfig({
                            lgAutoBalance: false,
                            lgRoles: {
                              voyante: false,
                              sorciere: false,
                              chasseur: false,
                              cupidon: false,
                              salvateur: false,
                              corbeau: false,
                              ancien: false,
                              petite_fille: false,
                            },
                          })
                        }
                        className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-400 hover:text-white cursor-pointer whitespace-nowrap"
                      >
                        Tout couper
                      </button>
                    </div>
                  </div>
                </div>

                {/* 8 Toggleable Oufti Special Roles ordered by priority */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-400">
                      Rôles spéciaux actifs (ordre de priorité · touche « ? » pour détailler)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openLgGuide('roles', 'loup')}
                        className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-rose-200 cursor-pointer"
                      >
                        🐺 Baraki-Garou ?
                      </button>
                      <button
                        type="button"
                        onClick={() => openLgGuide('roles', 'villageois')}
                        className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-sky-200 cursor-pointer"
                      >
                        🍺 Villageois ?
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {LG_ROLE_PRIORITY_ORDER.map((item) => {
                      const enabled = Boolean(partyCfg.lgRoles[item.key]);
                      return (
                        <div
                          key={item.key}
                          className={`min-h-[46px] rounded-xl border flex items-stretch overflow-hidden ${
                            enabled
                              ? 'bg-rose-500/15 border-rose-400/60 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-500'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => updateLgRoles({ [item.key]: !enabled }, true)}
                            className="flex-1 px-3 py-2 text-left text-xs font-bold flex items-center justify-between gap-2 min-w-0 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <span className="block truncate">
                                <span className="font-mono text-rose-300 mr-1.5">#{item.priority}</span>
                                {item.label}
                              </span>
                              <span className="block text-[10px] font-normal text-slate-400">
                                Dès {item.minPlayersRecommended} joueurs
                              </span>
                            </div>
                            <span className="shrink-0">{enabled ? 'Oui' : 'Non'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openLgGuide('roles', item.key)}
                            aria-label={`Expliquer le rôle ${item.label}`}
                            title={`Expliquer ${item.label}`}
                            className="px-2.5 border-l border-slate-800/80 hover:bg-slate-800/70 text-slate-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Wolf count + Vote System + Phase Timer */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-medium text-slate-400">
                        Nombre de Baraki-Garous
                      </span>
                      <span className="text-[11px] font-bold text-rose-300">
                        Conseillé ({previewN} j.) : {lgRec.wolfCount}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[
                        { v: 0, label: 'Auto' },
                        { v: 1, label: '1' },
                        { v: 2, label: '2' },
                        { v: 3, label: '3' },
                        { v: 4, label: '4' },
                      ].map((opt) => (
                        <button
                          key={opt.v}
                          type="button"
                          onClick={() =>
                            updatePartyConfig({
                              lgWolfCount: opt.v,
                              ...(opt.v > 0 ? { lgAutoBalance: false } : {}),
                            })
                          }
                          className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            partyCfg.lgWolfCount === opt.v
                              ? 'bg-rose-500 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Chrono par phase (nuit / vote)
                    </span>
                    <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[
                        { v: 0, label: 'Sans' },
                        { v: 30, label: '30s' },
                        { v: 45, label: '45s' },
                        { v: 60, label: '1 min' },
                        { v: 90, label: '1min30' },
                      ].map((opt) => (
                        <button
                          key={opt.v}
                          type="button"
                          onClick={() => updatePartyConfig({ lgPhaseTimerSec: opt.v })}
                          className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            partyCfg.lgPhaseTimerSec === opt.v
                              ? 'bg-rose-500 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-400 mb-2">
                    Système de vote du village
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {(
                      [
                        { id: 'secret_runoff', label: 'Bulletin secret + 2e tour' },
                        { id: 'secret_direct', label: 'Secret (1 tour)' },
                        { id: 'public_live', label: 'Public en direct' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updatePartyConfig({ lgVoteSystem: opt.id })}
                        className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                          partyCfg.lgVoteSystem === opt.id
                            ? 'bg-rose-500 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updatePartyConfig({
                        lgRevealRoleOnDeath: !partyCfg.lgRevealRoleOnDeath,
                      })
                    }
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <span className="text-slate-200">Révéler le rôle des morts</span>
                    <span className={partyCfg.lgRevealRoleOnDeath ? 'text-rose-300 font-bold' : 'text-slate-500'}>
                      {partyCfg.lgRevealRoleOnDeath ? 'Oui' : 'Caché'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updatePartyConfig({
                        lgWitchCanSelfHeal: !partyCfg.lgWitchCanSelfHeal,
                      })
                    }
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <span className="text-slate-200">Pharmacien : s’auto-sauver</span>
                    <span className={partyCfg.lgWitchCanSelfHeal ? 'text-rose-300 font-bold' : 'text-slate-500'}>
                      {partyCfg.lgWitchCanSelfHeal ? 'Oui' : 'Non'}
                    </span>
                  </button>
                </div>

                {/* Night Eyes-Closed Ritual Config (shown only in Rituel Bips mode) */}
                {!isWolfyMode && (
                  <div className="rounded-xl bg-slate-950/80 border border-indigo-500/35 p-3.5 space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        updatePartyConfig({ lgRitualEnabled: !partyCfg.lgRitualEnabled })
                      }
                      className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div>
                        <p className="text-xs font-extrabold text-indigo-200">
                          🔊 Rituel écran central (Yeux fermés + Compte à rebours + 3 Bips)
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {partyCfg.lgRitualEnabled
                            ? 'Énoncé 2e Bip → Bip 1 (fermer) → Bip 2 (validation téléphone) → Bip 3 (rouvrir & lire prochain rôle)'
                            : 'Désactivé : mode discret yeux ouverts (carnet de soupçons pour tous)'}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${
                          partyCfg.lgRitualEnabled
                            ? 'bg-indigo-500/25 text-indigo-200'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {partyCfg.lgRitualEnabled ? 'Activé' : 'Yeux ouverts'}
                      </span>
                    </button>

                    {partyCfg.lgRitualEnabled && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
                        <div>
                          <span className="block text-[11px] text-slate-400 mb-1">
                            Lecture avant Bip 1 (1er énoncé)
                          </span>
                          <div className="grid grid-cols-3 gap-1">
                            {[5, 7, 10].map((sec) => (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => updatePartyConfig({ lgCloseCountdownSec: sec })}
                                className={`min-h-[32px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                                  (partyCfg.lgCloseCountdownSec ?? 7) === sec
                                    ? 'bg-indigo-400 text-slate-950'
                                    : 'bg-slate-900 text-slate-400 hover:text-white'
                                }`}
                              >
                                {sec}s
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="block text-[11px] text-slate-400 mb-1">
                            Pause yeux fermés avant Bip 2
                          </span>
                          <div className="grid grid-cols-3 gap-1">
                            {[5, 10, 15].map((sec) => (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => updatePartyConfig({ lgCloseWaitSec: sec })}
                                className={`min-h-[32px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                                  (partyCfg.lgCloseWaitSec ?? 10) === sec
                                    ? 'bg-indigo-400 text-slate-950'
                                    : 'bg-slate-900 text-slate-400 hover:text-white'
                                }`}
                              >
                                {sec}s
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="block text-[11px] text-slate-400 mb-1">
                            Attente après rôle avant Bip 3
                          </span>
                          <div className="grid grid-cols-3 gap-1">
                            {[3, 5, 8].map((sec) => (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => updatePartyConfig({ lgRecloseWaitSec: sec })}
                                className={`min-h-[32px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                                  (partyCfg.lgRecloseWaitSec ?? 5) === sec
                                    ? 'bg-indigo-400 text-slate-950'
                                    : 'bg-slate-900 text-slate-400 hover:text-white'
                                }`}
                              >
                                {sec}s
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-end">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.unlock();
                              soundEngine.playNightWolfWake();
                            }}
                            className="w-full min-h-[34px] px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-amber-400/45 text-[11px] font-bold text-amber-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>Tester bip &amp; cri du loup 🐺🦆</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            updatePartyConfig({
                              lgReopenBetweenRoles: !partyCfg.lgReopenBetweenRoles,
                            })
                          }
                          className="sm:col-span-2 min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-[11px] font-semibold cursor-pointer"
                        >
                          <span className="text-slate-300">
                            3e Bip : rouvrir les yeux entre chaque rôle (2e énoncé)
                          </span>
                          <span
                            className={
                              partyCfg.lgReopenBetweenRoles
                                ? 'text-indigo-300 font-bold'
                                : 'text-slate-500'
                            }
                          >
                            {partyCfg.lgReopenBetweenRoles ? 'Oui' : 'Direct'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  disabled={roomState.players.length < 2}
                  onClick={handleStartGame}
                  className="w-full min-h-[54px] px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span>
                    {roomState.players.length < 2
                      ? 'Attends au moins 2 joueurs'
                      : isWolfyMode
                        ? 'Distribuer les rôles (Wolfy Rapide)'
                        : 'Distribuer les rôles secrets'}
                  </span>
                </button>
              </div>
              );
            })()}

            {activeGame === 'qui_suis_je' && (
              <div className="bg-slate-900 border border-violet-500/40 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono font-bold text-violet-400">
                      Qui Suis-Je ? · Paramètres &amp; Post-It Front
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                      🎭 Post-It Barak
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRulesModalOpen(true)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-violet-300 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Règles</span>
                  </button>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Chacun voit les personnages de <strong className="text-white">tous les autres</strong> sauf le sien, pose une question à son tour, marque +1 pt et tire un nouveau mot dès qu’il trouve !
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Score objectif (victoire)
                    </span>
                    <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[3, 5, 7, 10].map((pts) => (
                        <button
                          key={pts}
                          type="button"
                          onClick={() => updatePartyConfig({ qsTargetScore: pts })}
                          className={`min-h-[38px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            partyCfg.qsTargetScore === pts
                              ? 'bg-violet-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {pts} pts
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Limite de tours
                    </span>
                    <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[
                        { v: 0, label: 'Illimité' },
                        { v: 10, label: '10' },
                        { v: 20, label: '20' },
                        { v: 30, label: '30' },
                      ].map((opt) => (
                        <button
                          key={opt.v}
                          type="button"
                          onClick={() => updatePartyConfig({ qsMaxRounds: opt.v })}
                          className={`min-h-[38px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            partyCfg.qsMaxRounds === opt.v
                              ? 'bg-violet-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-400 mb-2">
                    Chrono par question
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {[
                      { v: 0, label: 'Sans' },
                      { v: 20, label: '20s' },
                      { v: 30, label: '30s' },
                      { v: 45, label: '45s' },
                      { v: 60, label: '1 min' },
                      { v: 90, label: '1min30' },
                    ].map((opt) => (
                      <button
                        key={opt.v}
                        type="button"
                        onClick={() => updatePartyConfig({ qsTurnTimerSec: opt.v })}
                        className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                          partyCfg.qsTurnTimerSec === opt.v
                            ? 'bg-violet-400 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const qsChoices = QS_CATEGORY_GROUPS.filter((c) => c.id !== 'mix');
                  const selectedQs =
                    partyCfg.qsCategories && partyCfg.qsCategories.length > 0
                      ? partyCfg.qsCategories
                      : partyCfg.qsCategory && partyCfg.qsCategory !== 'mix'
                        ? partyCfg.qsCategory.split(',').map((t) => t.trim()).filter(Boolean)
                        : [];
                  const toggleQsCat = (catId: string) => {
                    const exists = selectedQs.includes(catId);
                    const next = exists
                      ? selectedQs.filter((id) => id !== catId)
                      : [...selectedQs, catId];
                    updatePartyConfig({
                      qsCategories: next,
                      qsCategory: next.length > 0 ? next.join(',') : 'mix',
                    });
                  };
                  return (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-400">
                          Catégories de personnages (plusieurs possibles)
                        </span>
                        <span className="text-[11px] font-mono font-bold text-purple-300">
                          {selectedQs.length === 0
                            ? 'Tout mélangé'
                            : `${selectedQs.length} sélectionnée${selectedQs.length > 1 ? 's' : ''}`}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updatePartyConfig({
                              qsCategories: qsChoices.map((c) => c.id),
                              qsCategory: qsChoices.map((c) => c.id).join(','),
                            })
                          }
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/50 text-xs font-bold text-purple-200 cursor-pointer whitespace-nowrap"
                        >
                          Tout sélectionner
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updatePartyConfig({
                              qsCategories: [],
                              qsCategory: 'mix',
                            })
                          }
                          className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer whitespace-nowrap"
                        >
                          Tout désélectionner
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {qsChoices.map((cat) => {
                          const active = selectedQs.includes(cat.id);
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => toggleQsCat(cat.id)}
                              className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer ${
                                active
                                  ? 'bg-purple-500/20 border-purple-400 text-purple-100'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              <span className="truncate">{cat.label}</span>
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                                  active
                                    ? 'bg-purple-400 text-slate-950'
                                    : 'bg-slate-800 text-transparent'
                                }`}
                              >
                                <Check className="w-3 h-3" />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <button
                  type="button"
                  onClick={() =>
                    updatePartyConfig({
                      qsAllowSelfNextTurn: !partyCfg.qsAllowSelfNextTurn,
                    })
                  }
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                >
                  <span className="text-slate-200">
                    Autoriser le joueur actif à passer au tour suivant depuis son téléphone
                  </span>
                  <span
                    className={
                      partyCfg.qsAllowSelfNextTurn ? 'text-violet-300 font-bold' : 'text-slate-500'
                    }
                  >
                    {partyCfg.qsAllowSelfNextTurn ? 'Oui' : 'Écran central'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={roomState.players.length < 2}
                  onClick={handleStartGame}
                  className="w-full min-h-[54px] px-6 py-3 rounded-xl bg-violet-400 hover:bg-violet-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span>
                    {roomState.players.length < 2
                      ? 'Attends au moins 2 joueurs'
                      : 'Distribuer les personnages'}
                  </span>
                </button>
              </div>
            )}

            {activeGame === 'imposteur' && (() => {
              const previewN = Math.max(3, roomState.players.length);
              const recImp = getRecommendedImposteurSetup(previewN);
              const effectiveMode =
                partyCfg.imposteurMode ??
                (partyCfg.imposteurMrWhite ? 'mix' : 'impostor_only');
              const curMin = partyCfg.imposteurMinCount ?? partyCfg.imposteurCount ?? 0;
              const curMax = partyCfg.imposteurMaxCount ?? partyCfg.imposteurCount ?? 0;
              const countPresets = [
                { label: 'Auto', min: 0, max: 0 },
                { label: '1', min: 1, max: 1 },
                { label: '2', min: 2, max: 2 },
                { label: '3', min: 3, max: 3 },
                { label: '1 ou 2', min: 1, max: 2 },
                { label: '2 ou 3', min: 2, max: 3 },
                { label: '3 ou 4', min: 3, max: 4 },
              ];
              const impThemesList = IMPOSTEUR_THEMES.filter((t) => t.id !== 'mix');
              const selectedImpThemes =
                partyCfg.imposteurThemes && partyCfg.imposteurThemes.length > 0
                  ? partyCfg.imposteurThemes
                  : partyCfg.imposteurTheme && partyCfg.imposteurTheme !== 'mix'
                    ? partyCfg.imposteurTheme.split(',').map((t) => t.trim()).filter(Boolean)
                    : [];
              const toggleImpTheme = (themeId: string) => {
                const exists = selectedImpThemes.includes(themeId);
                const next = exists
                  ? selectedImpThemes.filter((id) => id !== themeId)
                  : [...selectedImpThemes, themeId];
                updatePartyConfig({
                  imposteurThemes: next,
                  imposteurTheme: next.length > 0 ? next.join(',') : 'mix',
                });
              };
              const preview = getImposteurBalanceLimits(
                previewN,
                curMin,
                effectiveMode !== 'impostor_only',
                curMax,
                effectiveMode
              );

              return (
              <div className="bg-[#0A1F22]/95 border border-teal-500/40 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono font-bold text-teal-300">
                      Undercover &amp; Mr. White · Paramètres avancés
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                      🕵️‍♂️ L’Imposteur (Barak)
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRulesModalOpen(true)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-teal-300 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Règles</span>
                  </button>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  Choisis un mix classique, uniquement des Imposteurs, ou 100 % Mr. White (aucun mot secret !), avec un nombre fixe ou une fourchette aléatoire (ex. « 2 ou 3 »).
                </p>

                {/* Role Mode Selector */}
                <div>
                  <span className="block text-xs font-medium text-slate-400 mb-2">
                    Type d’intrus autour de la table
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {(
                      [
                        { id: 'mix', label: '🕵️ + ❓ Mix (Imposteur + Mr. White)' },
                        { id: 'impostor_only', label: '🕵️ Que des Imposteurs' },
                        { id: 'mr_white_only', label: '❓ Que des Mr. White' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          updatePartyConfig({
                            imposteurMode: m.id,
                            imposteurMrWhite: m.id !== 'impostor_only',
                          })
                        }
                        className={`min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          effectiveMode === m.id
                            ? 'bg-teal-400 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Count Advice + Exact / Range Selector */}
                <div className="rounded-xl bg-slate-950/85 border border-teal-500/35 p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold text-teal-200">
                        Conseil pour {previewN} joueurs : {recImp.label}
                      </p>
                      <p className="text-[11px] text-slate-400">{recImp.hint}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updatePartyConfig({
                          imposteurCount: recImp.minIntruders,
                          imposteurMinCount: recImp.minIntruders,
                          imposteurMaxCount: recImp.maxIntruders,
                        })
                      }
                      className="min-h-[34px] px-3 py-1 rounded-lg bg-teal-400/20 hover:bg-teal-400/30 border border-teal-400/50 text-xs font-bold text-teal-200 cursor-pointer whitespace-nowrap"
                    >
                      Appliquer conseil ({recImp.label})
                    </button>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Nombre d’intrus (fixe ou fourchette aléatoire)
                    </span>
                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                      {countPresets.map((opt) => {
                        const active = curMin === opt.min && curMax === opt.max;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() =>
                              updatePartyConfig({
                                imposteurCount: opt.min,
                                imposteurMinCount: opt.min,
                                imposteurMaxCount: opt.max,
                              })
                            }
                            className={`min-h-[36px] px-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-teal-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Manches pour gagner
                    </span>
                    <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[1, 2, 3, 5].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updatePartyConfig({ imposteurRoundsToWin: m })}
                          className={`min-h-[38px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            partyCfg.imposteurRoundsToWin === m
                              ? 'bg-teal-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {m} {m === 1 ? 'manche' : 'manches'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Chrono de discussion &amp; vote
                    </span>
                    <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[
                        { v: 0, label: 'Sans' },
                        { v: 45, label: '45s' },
                        { v: 60, label: '1 min' },
                        { v: 90, label: '1min30' },
                        { v: 120, label: '2 min' },
                      ].map((opt) => (
                        <button
                          key={opt.v}
                          type="button"
                          onClick={() => updatePartyConfig({ imposteurVoteTimerSec: opt.v })}
                          className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            partyCfg.imposteurVoteTimerSec === opt.v
                              ? 'bg-teal-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Multi-select themes with Select All / Deselect All */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-400">
                      Thématiques des mots (plusieurs possibles)
                    </span>
                    <span className="text-[11px] font-mono font-bold text-teal-300">
                      {selectedImpThemes.length === 0
                        ? 'Tout mélangé (380+ paires)'
                        : `${selectedImpThemes.length} catégorie${selectedImpThemes.length > 1 ? 's' : ''}`}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updatePartyConfig({
                          imposteurThemes: impThemesList.map((t) => t.id),
                          imposteurTheme: impThemesList.map((t) => t.id).join(','),
                        })
                      }
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/50 text-xs font-bold text-teal-200 cursor-pointer whitespace-nowrap"
                    >
                      Tout sélectionner
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updatePartyConfig({
                          imposteurThemes: [],
                          imposteurTheme: 'mix',
                        })
                      }
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer whitespace-nowrap"
                    >
                      Tout désélectionner
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {impThemesList.map((th) => {
                      const active = selectedImpThemes.includes(th.id);
                      return (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => toggleImpTheme(th.id)}
                          className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer ${
                            active
                              ? 'bg-teal-500/20 border-teal-400 text-teal-100'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <span className="truncate">{th.label}</span>
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-teal-400 text-slate-950'
                                : 'bg-slate-800 text-transparent'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updatePartyConfig({ imposteurKnowsRole: !partyCfg.imposteurKnowsRole })
                    }
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <span className="text-slate-200">Révéler son rôle au joueur</span>
                    <span className={partyCfg.imposteurKnowsRole ? 'text-teal-300 font-bold' : 'text-slate-500'}>
                      {partyCfg.imposteurKnowsRole ? 'Oui' : 'Secret'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updatePartyConfig({
                        imposteurClueMode:
                          partyCfg.imposteurClueMode === 'written' ? 'oral' : 'written',
                      })
                    }
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <span className="text-slate-200">Indices</span>
                    <span className="text-teal-300 font-bold">
                      {partyCfg.imposteurClueMode === 'written' ? 'Écrits' : 'À l’oral'}
                    </span>
                  </button>
                </div>

                <div className="px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-teal-500/30 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Répartition pour <strong className="text-white">{previewN} j.</strong> :{' '}
                    <strong className="text-emerald-300">{preview.civilCount} Civils</strong> ·{' '}
                    {preview.impCount > 0 && (
                      <strong className="text-teal-300">
                        {preview.impCount} Imposteur{preview.impCount > 1 ? 's' : ''}
                      </strong>
                    )}
                    {preview.impCount > 0 && preview.mrWhiteCount > 0 ? ' · ' : ''}
                    {preview.mrWhiteCount > 0 && (
                      <strong className="text-amber-300">
                        {preview.mrWhiteCount} Mr. White
                      </strong>
                    )}
                    {preview.minTotalIntruders < preview.maxConfiguredIntruders && (
                      <span className="text-slate-400">
                        {' '}
                        (aléatoire {preview.minTotalIntruders} à {preview.maxConfiguredIntruders} intrus)
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Min. 2 Civils · Intrus ≤ Civils − 1
                  </span>
                </div>

                <button
                  type="button"
                  disabled={roomState.players.length < 3}
                  onClick={handleStartGame}
                  className="w-full min-h-[54px] px-6 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span>
                    {roomState.players.length < 3
                      ? 'Attends au moins 3 joueurs'
                      : 'Distribuer les mots secrets'}
                  </span>
                </button>
              </div>
              );
            })()}

            {/* TIME BOMB (Barak'Boom) */}
            {activeGame === 'time_bomb' && (() => {
              const previewN = Math.max(4, Math.min(12, roomState.players.length || 4));
              const rec = getTimeBombRecommendedSetup(previewN);
              const bombCount: 1 | 2 = partyCfg.tbBombCount === 2 ? 2 : 1;
              const isAutoMoriarty = !partyCfg.tbMoriartyMin || partyCfg.tbMoriartyMin <= 0;
              const activeMin = isAutoMoriarty
                ? rec.moriartyMin
                : Math.min(previewN - 1, Math.max(1, partyCfg.tbMoriartyMin ?? rec.moriartyMin));
              const activeMax = isAutoMoriarty
                ? rec.moriartyMax
                : Math.min(previewN - 1, Math.max(activeMin, partyCfg.tbMoriartyMax ?? activeMin));
              const sherlockMin = Math.max(1, previewN - activeMax);
              const sherlockMax = Math.max(1, previewN - activeMin);
              const moriartyLabel =
                activeMin === activeMax
                  ? `${activeMin} Moriarty`
                  : `${activeMin} ou ${activeMax} Moriarty`;
              const sherlockLabel =
                sherlockMin === sherlockMax
                  ? `${sherlockMin} Sherlock`
                  : `${sherlockMin} ou ${sherlockMax} Sherlock`;

              const tbPresets: Array<{ label: string; min: number; max: number }> = [
                { label: 'Auto (Conseillé)', min: 0, max: 0 },
                { label: '1 méchant', min: 1, max: 1 },
                { label: '1 ou 2', min: 1, max: 2 },
                { label: '2 méchants', min: 2, max: 2 },
                { label: '2 ou 3', min: 2, max: 3 },
                { label: '3 méchants', min: 3, max: 3 },
                { label: '3 ou 4', min: 3, max: 4 },
                { label: '4 méchants', min: 4, max: 4 },
                { label: '4 ou 5', min: 4, max: 5 },
                { label: '5 méchants', min: 5, max: 5 },
              ];

              return (
                <div className="bg-[#210E10]/95 border border-red-500/40 rounded-2xl p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono font-bold text-red-400">
                        Time Bomb · 4 à 12 joueurs · 1 ou 2 bombes · Ballottage possible
                      </p>
                      <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                        💣 Time Bomb Barak
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRulesModalOpen(true)}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-red-300 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Règles</span>
                    </button>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    Chacun lit son camp derrière un voile secret puis regarde sa main avant qu’elle se recache face cachée. En mode ballottage (ex. 2 ou 3, 3 ou 4 méchants), la table connaît l’ordre de grandeur sans certitude absolue !
                  </p>

                  {/* Bomb count + Recommended Banner */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="block text-xs font-medium text-slate-400 mb-2">
                        Nombre de bombes dans le paquet
                      </span>
                      <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                        {([1, 2] as const).map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => updatePartyConfig({ tbBombCount: b })}
                            className={`min-h-[40px] px-2 rounded-lg text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
                              bombCount === b
                                ? 'bg-red-500 text-white'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            <span>{b === 1 ? '💣 1 Bombe' : '💣💣 2 Bombes'}</span>
                            {rec.recommendedBombs === b && (
                              <span
                                className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                                  bombCount === b
                                    ? 'bg-slate-950/35 text-white'
                                    : 'bg-red-500/20 text-red-300'
                                }`}
                              >
                                Conseil
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-slate-400 mb-2">
                        Chrono par tour de coupe
                      </span>
                      <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                        {[
                          { v: 0, label: 'Sans' },
                          { v: 30, label: '30s' },
                          { v: 45, label: '45s' },
                          { v: 60, label: '1 min' },
                          { v: 90, label: '1min30' },
                        ].map((opt) => (
                          <button
                            key={opt.v}
                            type="button"
                            onClick={() => updatePartyConfig({ tbTimerSec: opt.v })}
                            className={`min-h-[40px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                              (partyCfg.tbTimerSec ?? 0) === opt.v
                                ? 'bg-red-500 text-white'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Sherlock vs Moriarty manual + ballottage configurator */}
                  <div className="rounded-xl bg-slate-950/85 border border-red-500/35 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-white">
                          Répartition Gentils / Méchants ({previewN} joueurs)
                        </p>
                        <p className="text-[11px] text-slate-400">{rec.note}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTbTableModalOpen(true)}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Table2 className="w-3.5 h-3.5 text-red-400" />
                          <span>Tableau conseillé</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updatePartyConfig({
                              tbBombCount: rec.recommendedBombs,
                              tbMoriartyMin: 0,
                              tbMoriartyMax: 0,
                            })
                          }
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-400/50 text-xs font-bold text-red-200 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Appliquer conseil ({previewN} j.)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                      {tbPresets.map((preset) => {
                        const disabled = preset.min >= previewN;
                        const active =
                          preset.min === 0
                            ? isAutoMoriarty
                            : !isAutoMoriarty &&
                              activeMin === preset.min &&
                              activeMax === preset.max;
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            disabled={disabled}
                            onClick={() =>
                              updatePartyConfig({
                                tbMoriartyMin: preset.min,
                                tbMoriartyMax: preset.max,
                              })
                            }
                            className={`min-h-[38px] px-2 rounded-lg border text-xs font-bold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                              active
                                ? 'bg-red-500 border-red-400 text-white'
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="px-3 py-2 rounded-lg bg-slate-900/90 border border-slate-800 text-xs flex flex-wrap items-center justify-between gap-2">
                      <span>
                        Annonce à table :{' '}
                        <strong className="text-sky-300">{sherlockLabel}</strong> ·{' '}
                        <strong className="text-red-300">{moriartyLabel}</strong> ·{' '}
                        <strong className="text-amber-300">
                          {bombCount} Bombe{bombCount > 1 ? 's' : ''}
                        </strong>
                      </span>
                      <span className="text-[11px] text-slate-400">
                        4 manches max · 5 → 4 → 3 → 2 cartes
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={roomState.players.length < 3}
                    onClick={handleStartGame}
                    className="w-full min-h-[54px] px-6 py-3 rounded-xl bg-red-500 hover:bg-red-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Maximize2 className="w-5 h-5" />
                    <span>
                      {roomState.players.length < 3
                        ? 'Attends au moins 3 joueurs (4–12 recommandé)'
                        : 'Distribuer les rôles secrets'}
                    </span>
                  </button>
                </div>
              );
            })()}

            {/* GARTIC PHONE (Gartic Barak) */}
            {activeGame === 'gartic_phone' && (
              <div className="bg-[#230F21]/95 border border-pink-500/40 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono font-bold text-pink-400">
                      Gartic Phone · Téléphone arabe dessiné
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                      📞 Gartic Barak
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRulesModalOpen(true)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-pink-300 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Règles</span>
                  </button>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  Chacun invente une phrase absurde, le voisin la dessine au doigt, le suivant devine le dessin, et on projette tout l’album à la TV !
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Temps d’écriture &amp; devinette
                    </span>
                    <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[
                        { v: 0, label: 'Sans' },
                        { v: 30, label: '30s' },
                        { v: 45, label: '45s' },
                        { v: 60, label: '1 min' },
                        { v: 90, label: '1min30' },
                      ].map((opt) => (
                        <button
                          key={opt.v}
                          type="button"
                          onClick={() => updatePartyConfig({ gpWriteSec: opt.v })}
                          className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            (partyCfg.gpWriteSec ?? 60) === opt.v
                              ? 'bg-pink-500 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Temps de dessin
                    </span>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[
                        { v: 0, label: 'Sans' },
                        { v: 45, label: '45s' },
                        { v: 60, label: '1 min' },
                        { v: 75, label: '75s' },
                        { v: 90, label: '1min30' },
                        { v: 120, label: '2 min' },
                      ].map((opt) => (
                        <button
                          key={opt.v}
                          type="button"
                          onClick={() => updatePartyConfig({ gpDrawSec: opt.v })}
                          className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            (partyCfg.gpDrawSec ?? 75) === opt.v
                              ? 'bg-pink-500 text-white'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={roomState.players.length < 2}
                  onClick={handleStartGame}
                  className="w-full min-h-[54px] px-6 py-3 rounded-xl bg-pink-500 hover:bg-pink-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span>
                    {roomState.players.length < 2
                      ? 'Attends au moins 2 joueurs'
                      : 'Lancer Gartic Barak'}
                  </span>
                </button>
              </div>
            )}

            {/* FAKE ARTIST GOES TO NEW YORK */}
            {activeGame === 'fake_artist' && (() => {
              const faCategories = Array.from(new Set(FAKE_ARTIST_WORDS.map((w) => w.category)));
              const selectedFaCats =
                partyCfg.faCategories && partyCfg.faCategories.length > 0
                  ? partyCfg.faCategories
                  : partyCfg.faCategory && partyCfg.faCategory !== 'mix'
                    ? partyCfg.faCategory.split(',').map((t) => t.trim()).filter(Boolean)
                    : [];
              const selectedWordCount =
                selectedFaCats.length === 0
                  ? FAKE_ARTIST_WORDS.length
                  : FAKE_ARTIST_WORDS.filter((w) => selectedFaCats.includes(w.category)).length;
              const toggleFaCat = (cat: string) => {
                const exists = selectedFaCats.includes(cat);
                const next = exists
                  ? selectedFaCats.filter((c) => c !== cat)
                  : [...selectedFaCats, cat];
                updatePartyConfig({
                  faCategories: next,
                  faCategory: next.length > 0 ? next.join(',') : 'mix',
                });
              };
              return (
                <div className="bg-[#21160B]/95 border border-orange-500/40 rounded-2xl p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono font-bold text-orange-400">
                        Fake Artist Goes to New York · 1 trait par tour
                      </p>
                      <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                        🎨 Le Faux Artiste à Barakiville
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRulesModalOpen(true)}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-orange-300 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Règles</span>
                    </button>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    Tous les Artistes reçoivent le mot secret sauf le Faux Artiste qui n’a que la catégorie ! Chacun ajoute 1 seul trait continu sur la toile commune puis on vote pour démasquer l’imposteur.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="block text-xs font-medium text-slate-400 mb-2">
                        Tours de traits
                      </span>
                      <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                        {[1, 2, 3].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => updatePartyConfig({ faRounds: r })}
                            className={`min-h-[38px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                              (partyCfg.faRounds ?? 2) === r
                                ? 'bg-orange-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {r} {r === 1 ? 'tour' : 'tours'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-slate-400 mb-2">
                        Chrono par trait
                      </span>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                        {[
                          { v: 0, label: 'Sans' },
                          { v: 15, label: '15s' },
                          { v: 30, label: '30s' },
                          { v: 45, label: '45s' },
                          { v: 60, label: '1 min' },
                          { v: 90, label: '1min30' },
                        ].map((opt) => (
                          <button
                            key={opt.v}
                            type="button"
                            onClick={() => updatePartyConfig({ faStrokeTimerSec: opt.v })}
                            className={`min-h-[38px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                              (partyCfg.faStrokeTimerSec ?? 0) === opt.v
                                ? 'bg-orange-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Multi-select Fake Artist categories with Select All / Deselect All */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-400">
                        Catégories de mots à dessiner (plusieurs possibles)
                      </span>
                      <span className="text-[11px] font-mono font-bold text-orange-300 tabular-nums">
                        {selectedFaCats.length === 0
                          ? `Tout mélangé · ${FAKE_ARTIST_WORDS.length} mots`
                          : `${selectedWordCount} mots · ${selectedFaCats.length} catégorie${selectedFaCats.length > 1 ? 's' : ''}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updatePartyConfig({
                            faCategories: faCategories,
                            faCategory: faCategories.join(','),
                          })
                        }
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 border border-orange-400/50 text-xs font-bold text-orange-200 cursor-pointer whitespace-nowrap"
                      >
                        Tout sélectionner
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updatePartyConfig({
                            faCategories: [],
                            faCategory: 'mix',
                          })
                        }
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer whitespace-nowrap"
                      >
                        Tout désélectionner
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {faCategories.map((cat) => {
                        const active = selectedFaCats.includes(cat);
                        const countInCat = FAKE_ARTIST_WORDS.filter((w) => w.category === cat).length;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleFaCat(cat)}
                            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer ${
                              active
                                ? 'bg-orange-500/20 border-orange-400 text-orange-200'
                                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            <span className="truncate">{cat}</span>
                            <span className="text-[10px] font-mono text-slate-400 shrink-0 tabular-nums">
                              {countInCat}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={roomState.players.length < 3}
                    onClick={handleStartGame}
                    className="w-full min-h-[54px] px-6 py-3 rounded-xl bg-orange-400 hover:bg-orange-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Maximize2 className="w-5 h-5" />
                    <span>
                      {roomState.players.length < 3
                        ? 'Attends au moins 3 joueurs'
                        : 'Lancer Faux Artiste'}
                    </span>
                  </button>
                </div>
              );
            })()}

            {/* JACKBOX (BarakBox · Quiplash) */}
            {activeGame === 'jackbox' && (
              <div className="bg-[#121533]/95 border border-indigo-500/40 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono font-bold text-indigo-300">
                      Jackbox Party Pack · Duels de punchlines Quiplash
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                      📺 BarakBox (Quiplash Belge)
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRulesModalOpen(true)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-indigo-300 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Règles</span>
                  </button>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  Chaque joueur répond à des situations belges absurdes en secret. Les réponses s’affrontent en duels 1 contre 1 anonymes devant la table qui vote pour la plus drôle !
                </p>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-400 mb-2">
                      Manches
                    </span>
                    <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                      {[1, 2, 3].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => updatePartyConfig({ jbRounds: r })}
                          className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                            (partyCfg.jbRounds ?? 2) === r
                              ? 'bg-indigo-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {r} {r === 1 ? 'manche' : 'manches'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="block text-xs font-medium text-slate-400 mb-2">
                        Chrono écriture
                      </span>
                      <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                        {[
                          { v: 0, label: 'Sans' },
                          { v: 30, label: '30s' },
                          { v: 45, label: '45s' },
                          { v: 60, label: '1 min' },
                          { v: 90, label: '1min30' },
                        ].map((opt) => (
                          <button
                            key={opt.v}
                            type="button"
                            onClick={() => updatePartyConfig({ jbWriteSec: opt.v })}
                            className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                              (partyCfg.jbWriteSec ?? 60) === opt.v
                                ? 'bg-indigo-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-slate-400 mb-2">
                        Chrono vote duel
                      </span>
                      <div className="grid grid-cols-5 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                        {[
                          { v: 0, label: 'Sans' },
                          { v: 20, label: '20s' },
                          { v: 30, label: '30s' },
                          { v: 60, label: '1 min' },
                          { v: 90, label: '1min30' },
                        ].map((opt) => (
                          <button
                            key={opt.v}
                            type="button"
                            onClick={() => updatePartyConfig({ jbVoteSec: opt.v })}
                            className={`min-h-[36px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                              (partyCfg.jbVoteSec ?? 30) === opt.v
                                ? 'bg-indigo-400 text-slate-950'
                                : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={roomState.players.length < 2}
                  onClick={handleStartGame}
                  className="w-full min-h-[54px] px-6 py-3 rounded-xl bg-indigo-400 hover:bg-indigo-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span>
                    {roomState.players.length < 2
                      ? 'Attends au moins 2 joueurs'
                      : 'Lancer BarakBox'}
                  </span>
                </button>
              </div>
            )}

            {/* BLOOKET (Barak'Quest · Course aux Coffres) */}
            {activeGame === 'blooket' && (
              <div className="bg-[#1E180A]/95 border border-yellow-500/40 rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono font-bold text-yellow-300">
                      Blooket Gold Quest · Rapidité &amp; Coffres pirates
                    </p>
                    <h2 className="font-display text-2xl font-extrabold text-white mt-1">
                      🏴‍☠️ Barak’Quest (Course aux Coffres)
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRulesModalOpen(true)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-yellow-300 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Règles</span>
                  </button>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  Chacun enchaîne les questions à son propre rythme sur son téléphone ! Chaque bonne réponse ouvre 3 coffres mystères : +Or, ×2, vol de 25 % ou échange complet de score avec le leader !
                </p>

                <div>
                  <span className="block text-xs font-medium text-slate-400 mb-2">
                    Durée de la course aux coffres
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {[
                      { sec: 0, label: 'Sans' },
                      { sec: 60, label: '1 min' },
                      { sec: 90, label: '1min30' },
                      { sec: 120, label: '2 min' },
                      { sec: 180, label: '3 min' },
                      { sec: 300, label: '5 min' },
                    ].map((opt) => (
                      <button
                        key={opt.sec}
                        type="button"
                        onClick={() => updatePartyConfig({ bkDurationSec: opt.sec })}
                        className={`min-h-[38px] rounded-lg text-xs font-mono font-bold cursor-pointer ${
                          (partyCfg.bkDurationSec ?? 180) === opt.sec
                            ? 'bg-yellow-400 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Multi-select Quiz categories for Blooket with Select All / Deselect All */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-400">
                      Catégories de questions ({roomState.settings.categories.length === 0 ? 'Toutes' : roomState.settings.categories.length} sélectionnée{roomState.settings.categories.length > 1 ? 's' : ''})
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => applyMixPreset(CATEGORIES_META.map((c) => c.id))}
                        className="min-h-[34px] px-3 py-1 rounded-lg bg-yellow-500/15 hover:bg-yellow-500/25 border border-yellow-400/50 text-xs font-bold text-yellow-200 cursor-pointer whitespace-nowrap"
                      >
                        Tout sélectionner
                      </button>
                      <button
                        type="button"
                        onClick={() => applyMixPreset([])}
                        className="min-h-[34px] px-3 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer whitespace-nowrap"
                      >
                        Tout désélectionner
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
                    {CATEGORIES_META.map((cat) => {
                      const active = roomState.settings.categories.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategory(cat.id)}
                          className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer ${
                            active
                              ? 'bg-yellow-500/20 border-yellow-400 text-white'
                              : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <span className="truncate">{cat.shortLabel}</span>
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                              active
                                ? 'bg-yellow-400 text-slate-950'
                                : 'bg-slate-800 text-transparent'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={roomState.players.length < 1}
                  onClick={handleStartGame}
                  className="w-full min-h-[54px] px-6 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span>
                    {roomState.players.length < 1
                      ? 'Attends au moins 1 joueur'
                      : 'Lancer Barak’Quest'}
                  </span>
                </button>
              </div>
            )}

            {activeGame === 'quiz' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    Mix de catégories & réglages
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                    {catalog
                      ? `${availablePoolCount.toLocaleString('fr-FR')} questions dans ce mélange · zéro répétition sur 3 000 questions`
                      : 'Chargement du catalogue · zéro répétition sur 3 000 questions'}
                  </p>
                </div>
              </div>

              {/* Saved Host Presets */}
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Présets favoris de l’hôte</span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={presetNameInput}
                    onChange={(e) => setPresetNameInput(e.target.value)}
                    placeholder="Nom du preset (ex. Apéro 20Q)"
                    maxLength={40}
                    className="flex-1 min-w-[160px] h-9 px-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSavePreset}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    Sauvegarder réglages
                  </button>
                </div>
                {presets.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {presets.map((preset) => (
                      <div
                        key={preset.id}
                        className="inline-flex items-center rounded-lg bg-slate-900 border border-slate-700 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => handleApplyPreset(preset)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-amber-300 hover:bg-slate-800 cursor-pointer"
                          title="Appliquer ce preset à la table"
                        >
                          {preset.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePreset(preset.id)}
                          aria-label={`Supprimer ${preset.name}`}
                          className="px-2 py-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 border-l border-slate-800 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Mix Presets */}
              <div>
                <span className="block text-xs font-medium text-slate-400 mb-2">
                  Mélanges rapides
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => applyMixPreset(CATEGORIES_META.map((c) => c.id))}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5 cursor-pointer tabular-nums"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>
                      Tout mélanger
                      {totalCatalogCount > 0
                        ? ` (${totalCatalogCount.toLocaleString('fr-FR')})`
                        : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyMixPreset([
                        'beauf',
                        'apero',
                        'musique',
                        'replique_culte',
                        'pop_culture',
                      ])
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    Beauf, Apéro, Musique & Répliques
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyMixPreset(['culture_g', 'insolite', 'histoire_geo', 'sport_jeux'])
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    Culture G, Insolite & Sport
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyMixPreset([
                        'questions_wtf',
                        'blagues_tonton',
                        'faits_insolites',
                        'insolite',
                      ])
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-200 cursor-pointer"
                  >
                    Questions WTF, Blagues & Faits divers
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyMixPreset(['disney', 'pop_culture', 'musique', 'replique_culte'])
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-sky-300 cursor-pointer"
                  >
                    Disney, Ciné &amp; Musique
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyMixPreset(['lois_belges', 'histoire_geo', 'faits_insolites', 'apero'])
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-300 cursor-pointer"
                  >
                    100 % Belgique &amp; Lois belges
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyMixPreset(['science_fiction', 'mythes_legendes', 'culture_g', 'pop_culture'])
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-indigo-300 cursor-pointer"
                  >
                    SF, Planètes &amp; Mythes
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyMixPreset(['trucs_fille', 'trucs_mec', 'blagues_tonton', 'questions_wtf'])
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-pink-300 cursor-pointer"
                  >
                    Filles vs Mecs &amp; Blagues
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyMixPreset([
                        'harry_potter',
                        'disney',
                        'science_fiction',
                        'mythes_legendes',
                      ])
                    }
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-purple-300 cursor-pointer"
                  >
                    Harry Potter, Disney &amp; SF
                  </button>
                </div>
              </div>

              {/* Category Toggles with Select All / Deselect All */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">
                  Catégories ({roomState.settings.categories.length === 0 ? 'Toutes (mix complet)' : `${roomState.settings.categories.length} / ${CATEGORIES_META.length}`})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applyMixPreset(CATEGORIES_META.map((c) => c.id))}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-xs font-bold text-amber-200 cursor-pointer whitespace-nowrap"
                  >
                    Tout sélectionner
                  </button>
                  <button
                    type="button"
                    onClick={() => applyMixPreset([])}
                    className="min-h-[34px] px-3 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer whitespace-nowrap"
                  >
                    Tout désélectionner
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CATEGORIES_META.map((cat) => {
                  const active = roomState.settings.categories.includes(cat.id);
                  const count = catalog?.byCategory?.[cat.id] ?? 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-800 border-amber-400/70 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-sm font-medium truncate">
                          {cat.shortLabel}
                        </span>
                        <span className="block text-[11px] text-slate-400 tabular-nums">
                          {count > 0
                            ? `${count.toLocaleString('fr-FR')} questions`
                            : 'Chargement...'}
                        </span>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-800 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Difficulty Level Mix */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-slate-400">
                    Niveau des questions
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {
                      DIFFICULTY_OPTIONS.find(
                        (opt) => opt.id === (roomState.settings.difficulty ?? 'mix')
                      )?.hint
                    }
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                  {DIFFICULTY_OPTIONS.map((opt) => {
                    const active = (roomState.settings.difficulty ?? 'mix') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onSend({
                            type: 'update_settings',
                            settings: { difficulty: opt.id },
                          })
                        }
                        className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question Count & Timer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-slate-400">
                      Nombre de questions
                    </span>
                    <button
                      type="button"
                      disabled={activePlayers.length === 0 || !allReady}
                      onClick={handleStartTestDemo}
                      title="Lancer directement la démo 3 questions (1 Pari · 1 Subsidiaire · 1 Vrai/Faux)"
                      className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 disabled:bg-slate-900 disabled:text-slate-500 border border-sky-400/40 disabled:border-slate-800 text-[11px] font-bold text-sky-300 inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <FlaskConical className="w-3 h-3" />
                      <span>Mode Test (3Q)</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-6 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {[10, 15, 20, 30, 50, 100].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() =>
                          onSend({
                            type: 'update_settings',
                            settings: { questionCount: cnt },
                          })
                        }
                        className={`min-h-[38px] rounded-lg text-xs font-mono font-bold tabular-nums transition-colors cursor-pointer ${
                          roomState.settings.questionCount === cnt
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
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {[
                      { sec: 0, label: 'Sans' },
                      { sec: 15, label: '15s' },
                      { sec: 20, label: '20s' },
                      { sec: 30, label: '30s' },
                      { sec: 45, label: '45s' },
                      { sec: 60, label: '1 min' },
                      { sec: 90, label: '1min30' },
                    ].map(({ sec, label }) => (
                      <button
                        key={sec}
                        type="button"
                        title={sec === 0 ? 'Sans limite de temps' : `${sec} secondes`}
                        onClick={() =>
                          onSend({
                            type: 'update_settings',
                            settings: { timePerQuestion: sec },
                          })
                        }
                        className={`min-h-[38px] px-1.5 rounded-lg text-xs font-mono font-bold tabular-nums transition-colors cursor-pointer ${
                          roomState.settings.timePerQuestion === sec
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

              {/* Mode Équipes, Mode Prêt & Système de points */}
              <div className="space-y-4 pt-2 border-t border-slate-800">
                {/* Team Mode + Rules Popup Trigger */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-400">
                        Mode de jeu
                      </span>
                      <button
                        type="button"
                        onClick={() => setRulesModalOpen(true)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-[11px] font-semibold text-amber-300 cursor-pointer"
                        aria-label="Voir les règles du mode et le comptage des points"
                        title="Règles des modes & comptage des points"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Règles & points</span>
                      </button>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {roomState.settings.teamMode
                        ? `${roomState.settings.teamCount} équipes autour de la table`
                        : 'Chacun pour soi'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    <button
                      type="button"
                      onClick={() =>
                        onSend({
                          type: 'update_settings',
                          settings: { teamMode: false },
                        })
                      }
                      className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        !roomState.settings.teamMode
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Solo
                    </button>
                    {([2, 3, 4] as const).map((cnt) => {
                      const active =
                        roomState.settings.teamMode &&
                        roomState.settings.teamCount === cnt;
                      return (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() =>
                            onSend({
                              type: 'update_settings',
                              settings: { teamMode: true, teamCount: cnt },
                            })
                          }
                          className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {cnt} équipes
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Special Game Modes */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-slate-400 block">
                        Modes spéciaux (cumulables)
                      </span>
                      <span className="text-[11px] text-emerald-300/90">
                        70 à 80 % des questions restent en règles de base (~20–30 % de manches spéciales)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRulesModalOpen(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 hover:text-amber-300 cursor-pointer shrink-0"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Voir le détail</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onSend({
                            type: 'update_settings',
                            settings: {
                              betModeEnabled: !roomState.settings.betModeEnabled,
                            },
                          })
                        }
                        className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-200">
                            Mode Pari : Quitte ou Double
                          </p>
                          <p className="text-xs text-slate-400">
                            Catégorie + thème annoncés avant la question (sans difficulté)
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                            roomState.settings.betModeEnabled
                              ? 'bg-amber-400/20 text-amber-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {roomState.settings.betModeEnabled ? 'Activé' : 'Non'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRulesModalOpen(true)}
                        className="w-10 h-11 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-amber-300 flex items-center justify-center shrink-0 cursor-pointer"
                        aria-label="Règles du mode Pari Quitte ou Double"
                      >
                        <HelpCircle className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onSend({
                            type: 'update_settings',
                            settings: {
                              suddenDeathEnabled: !roomState.settings.suddenDeathEnabled,
                            },
                          })
                        }
                        className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-200">
                            Mode Mort Subite (Dernier survivant)
                          </p>
                          <p className="text-xs text-slate-400">
                            Une erreur élimine — repêchage si tout le monde se trompe
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                            roomState.settings.suddenDeathEnabled
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {roomState.settings.suddenDeathEnabled ? 'Activé' : 'Non'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRulesModalOpen(true)}
                        className="w-10 h-11 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-amber-300 flex items-center justify-center shrink-0 cursor-pointer"
                        aria-label="Règles du mode Mort Subite"
                      >
                        <HelpCircle className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onSend({
                            type: 'update_settings',
                            settings: {
                              subsidiaryEnabled: !roomState.settings.subsidiaryEnabled,
                            },
                          })
                        }
                        className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-200">
                            Questions Subsidiaires (Pot à partager)
                          </p>
                          <p className="text-xs text-slate-400">
                            Erreur -2 500 pts · Passer -250 pts · Pot partagé entre les gagnants
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                            roomState.settings.subsidiaryEnabled
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {roomState.settings.subsidiaryEnabled ? 'Activé' : 'Non'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRulesModalOpen(true)}
                        className="w-10 h-11 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-amber-300 flex items-center justify-center shrink-0 cursor-pointer"
                        aria-label="Règles des Questions Subsidiaires"
                      >
                        <HelpCircle className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onSend({
                            type: 'update_settings',
                            settings: {
                              jokersEnabled: !roomState.settings.jokersEnabled,
                            },
                          })
                        }
                        className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-slate-200">
                            Jokers individuels (50/50 & Bouclier)
                          </p>
                          <p className="text-xs text-slate-400">
                            1× 50/50 et 1× Bouclier par joueur sur toute la partie
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                            roomState.settings.jokersEnabled
                              ? 'bg-sky-500/20 text-sky-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {roomState.settings.jokersEnabled ? 'Activé' : 'Non'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRulesModalOpen(true)}
                        className="w-10 h-11 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-400 hover:text-amber-300 flex items-center justify-center shrink-0 cursor-pointer"
                        aria-label="Règles des Jokers individuels"
                      >
                        <HelpCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Ready Mode */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-slate-400">
                      Mode « Prêt » des joueurs
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {
                        READY_MODE_OPTIONS.find(
                          (o) => o.id === (roomState.settings.readyMode ?? 'off')
                        )?.hint
                      }
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {READY_MODE_OPTIONS.map((opt) => {
                      const active = (roomState.settings.readyMode ?? 'off') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onSend({
                              type: 'update_settings',
                              settings: { readyMode: opt.id },
                            })
                          }
                          className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Scoring Mode */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-slate-400">
                        Système de points
                      </span>
                      <button
                        type="button"
                        onClick={() => setRulesModalOpen(true)}
                        className="text-slate-400 hover:text-amber-300 cursor-pointer"
                        aria-label="Détail du comptage des points"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {(roomState.settings.scoringMode ?? 'apero_speed') === 'apero_speed'
                        ? '1er +1000 · 2e +750 · Bon +500 · Dernier 0 · Erreur -500'
                        : 'Classique 500–1000 pts selon vitesse'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {([
                      { id: 'apero_speed', label: 'Barème Apéro (1000/750/500/0/-500)' },
                      { id: 'classic', label: 'Classique Kahoot (500–1000)' },
                    ] as Array<{ id: ScoringMode; label: string }>).map((opt) => {
                      const active =
                        (roomState.settings.scoringMode ?? 'apero_speed') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onSend({
                              type: 'update_settings',
                              settings: { scoringMode: opt.id },
                            })
                          }
                          className={`min-h-[38px] px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-amber-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onSend({
                      type: 'update_settings',
                      settings: {
                        streakBonusEnabled: !roomState.settings.streakBonusEnabled,
                      },
                    })
                  }
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      Bonus série (3 bonnes réponses de suite)
                    </p>
                    <p className="text-xs text-slate-400">
                      Ajoute +250 pts (ou bonus série Classique) dès 3 bonnes réponses d’affilée
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                      roomState.settings.streakBonusEnabled
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {roomState.settings.streakBonusEnabled ? 'Activé' : 'Non'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSend({
                      type: 'update_settings',
                      settings: {
                        partyGagesEnabled: !roomState.settings.partyGagesEnabled,
                      },
                    })
                  }
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      Gages d’apéro sur les erreurs
                    </p>
                    <p className="text-xs text-slate-400">
                      Affiche un petit défi de table à chaque révélation si quelqu’un s’est trompé
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                      roomState.settings.partyGagesEnabled
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {roomState.settings.partyGagesEnabled ? 'Activé' : 'Non'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSend({
                      type: 'update_settings',
                      settings: {
                        doublePointsLastRound: !roomState.settings.doublePointsLastRound,
                      },
                    })
                  }
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      Dernière question points doublés (x2)
                    </p>
                    <p className="text-xs text-slate-400">
                      Double les points positifs de la toute dernière manche
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                      roomState.settings.doublePointsLastRound
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {roomState.settings.doublePointsLastRound ? 'Oui' : 'Non'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSend({
                      type: 'update_settings',
                      settings: {
                        showIntermediateLeaderboard:
                          !roomState.settings.showIntermediateLeaderboard,
                      },
                    })
                  }
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      Scores personnels uniquement (pendant la partie)
                    </p>
                    <p className="text-xs text-slate-400">
                      Chacun voit seulement ses propres points sur son téléphone jusqu’au podium final
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                      !roomState.settings.showIntermediateLeaderboard
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {!roomState.settings.showIntermediateLeaderboard ? 'Activé' : 'Public'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSend({
                      type: 'update_settings',
                      settings: {
                        autoAdvance: !roomState.settings.autoAdvance,
                      },
                    })
                  }
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      Enchaînement automatique après la réponse
                    </p>
                    <p className="text-xs text-slate-400">
                      Affiche la bonne réponse {roomState.settings.revealDurationSec}s puis passe à la suite
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                      roomState.settings.autoAdvance
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {roomState.settings.autoAdvance ? 'Oui' : 'Manuel'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onSend({
                      type: 'update_settings',
                      settings: {
                        showQuestionsOnPhones:
                          !roomState.settings.showQuestionsOnPhones,
                      },
                    })
                  }
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      Afficher les questions sur les téléphones
                    </p>
                    <p className="text-xs text-slate-400">
                      Pratique si tout le monde ne regarde pas le grand écran
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 ${
                      roomState.settings.showQuestionsOnPhones
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {roomState.settings.showQuestionsOnPhones ? 'Oui' : 'Non'}
                  </span>
                </button>
              </div>

              {/* Custom inside-joke questions */}
              <div className="pt-2 border-t border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Questions privées de la table ({roomState.customQuestionsCount})
                    </p>
                    <p className="text-xs text-slate-400">
                      Ajoutez, importez ou exportez vos dossiers sur vos potes
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {roomState.customQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={handleExportQuestions}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        title="Exporter les questions privées en JSON"
                      >
                        <Download className="w-3.5 h-3.5 text-amber-300" />
                        <span>Exporter</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setShowImportBox((v) => !v);
                        setImportFeedback(null);
                      }}
                      className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-sky-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{showImportBox ? 'Fermer import' : 'Importer'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCustomForm((v) => !v)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{showCustomForm ? 'Fermer' : 'Ajouter'}</span>
                    </button>
                  </div>
                </div>

                {showImportBox && (
                  <div className="mt-3 bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] text-slate-400">
                        Collez du JSON ou une ligne par question :{' '}
                        <code className="text-slate-200">Question | A | B | C | D | 1</code>
                      </p>
                      <label className="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-sky-300 inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>Fichier .json / .txt</span>
                        <input
                          type="file"
                          accept=".json,.txt,application/json,text/plain"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            file.text().then((content) => {
                              handleImportQuestions(content);
                            }).catch(() => {});
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                    <textarea
                      rows={4}
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      placeholder="Qui a renversé la Cara ? | Lucas | Thomas | Julie | Personne | 2"
                      className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none font-mono"
                    />
                    {importFeedback && (
                      <p className="text-xs font-semibold text-amber-300">{importFeedback}</p>
                    )}
                    <button
                      type="button"
                      onClick={() => handleImportQuestions(importText)}
                      disabled={!importText.trim()}
                      className="w-full min-h-[38px] rounded-lg bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      Importer ces questions
                    </button>
                  </div>
                )}

                {roomState.customQuestions.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {roomState.customQuestions.map((cq) => (
                      <div
                        key={cq.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                      >
                        <span className="text-slate-200 truncate">{cq.prompt}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onSend({
                              type: 'remove_custom_question',
                              questionId: cq.id,
                            })
                          }
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer shrink-0"
                          aria-label="Supprimer cette question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {showCustomForm && (
                  <form
                    onSubmit={handleAddCustomQuestion}
                    className="mt-4 space-y-3 bg-slate-950 border border-slate-800 rounded-xl p-4"
                  >
                    <input
                      type="text"
                      placeholder="Ex. En quelle année Kévin a perdu ses clés au camping ?"
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        2 à 4 propositions (laisse C et D vides pour du Vrai/Faux ou binaire)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomOpts(['Vrai', 'Faux', '', '']);
                          if (customCorrect > 1) setCustomCorrect(0);
                        }}
                        className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-amber-300 shrink-0 cursor-pointer"
                      >
                        Pré-remplir Vrai / Faux
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[0, 1, 2, 3].map((idx) => (
                        <div key={idx} className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setCustomCorrect(idx as 0 | 1 | 2 | 3)}
                            className={`w-8 h-9 rounded-lg text-xs font-bold shrink-0 cursor-pointer ${
                              customCorrect === idx
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                            title="Marquer comme bonne réponse"
                          >
                            {ANSWER_THEMES[idx].letter}
                          </button>
                          <input
                            type="text"
                            placeholder={
                              idx < 2
                                ? `Réponse ${ANSWER_THEMES[idx].letter}`
                                : `Réponse ${ANSWER_THEMES[idx].letter} (optionnel)`
                            }
                            value={customOpts[idx]}
                            onChange={(e) => {
                              const next = [...customOpts] as [
                                string,
                                string,
                                string,
                                string,
                              ];
                              next[idx] = e.target.value;
                              setCustomOpts(next);
                            }}
                            className="w-full h-9 px-2.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                    <input
                      type="text"
                      placeholder="Commentaire drôle à l’annonce (optionnel)"
                      value={customPunchline}
                      onChange={(e) => setCustomPunchline(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="w-full min-h-[40px] rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      Enregistrer la question privée
                    </button>
                  </form>
                )}
              </div>

              {/* Quick 3-Question Demo Test Mode + Launch Fullscreen CTA */}
              <div className="space-y-3">
                <div className="rounded-2xl bg-sky-950/35 border border-sky-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-sky-200 flex items-center gap-2">
                      <FlaskConical className="w-4 h-4 text-sky-400 shrink-0" />
                      <span>Mode Test · Démo système (3 questions)</span>
                    </p>
                    <p className="text-xs text-slate-300">
                      1. Pari (Quitte ou Double) · 2. Pot commun subsidiaire · 3. Vrai / Faux
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={activePlayers.length === 0 || !allReady}
                    onClick={handleStartTestDemo}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                  >
                    <FlaskConical className="w-4 h-4" />
                    <span>Lancer le Mode Test (3Q)</span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={
                    activePlayers.length === 0 ||
                    !allReady ||
                    (catalog !== null && availablePoolCount === 0)
                  }
                  onClick={handleStartGame}
                  className="w-full min-h-[56px] px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-display text-lg font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-5 h-5" />
                  <span>
                    {activePlayers.length === 0
                      ? 'Attends au moins 1 joueur actif'
                      : !allReady
                        ? `En attente des joueurs prêts (${readyPlayersCount}/${connectedPlayers.length})`
                        : 'Lancer la partie en plein écran'}
                  </span>
                </button>
              </div>
            </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800/80 py-4 px-4 text-center text-xs text-slate-400">
        Oufti BarakQuiz by Doudou
      </footer>

      <ModeRulesModal
        open={rulesModalOpen}
        onClose={() => setRulesModalOpen(false)}
        initialGame={activeGame}
      />

      <LoupGarouGuideModal
        open={lgGuideOpen}
        onClose={() => setLgGuideOpen(false)}
        initialTab={lgGuideTab}
        initialRole={lgGuideRole}
        playerCount={roomState.players.length}
      />

      <CodeBarakGuideModal
        open={cbGuideOpen}
        onClose={() => setCbGuideOpen(false)}
        initialTab={cbGuideTab}
      />

      <CastTvModal
        open={castModalOpen}
        onClose={() => setCastModalOpen(false)}
        roomCode={roomState.roomCode}
        cloudMode={cloudMode}
      />

      {tbTableModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setTbTableModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="tb-table-modal-title"
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#210E10] border border-red-500/45 rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-red-500/25 pb-3.5">
              <div>
                <h2
                  id="tb-table-modal-title"
                  className="font-display text-xl font-extrabold text-white"
                >
                  💣 Répartition conseillée — Time Bomb
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Équilibre conseillé selon le nombre de joueurs (4 à 12)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTbTableModalOpen(false)}
                aria-label="Fermer"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-red-500/30 bg-slate-950/90">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-red-500/30 bg-red-500/10 text-xs font-mono uppercase tracking-wider text-slate-300">
                    <th className="py-3 px-3 sm:px-4 font-bold">Nbr de joueurs</th>
                    <th className="py-3 px-3 sm:px-4 font-bold text-sky-300">Gentils</th>
                    <th className="py-3 px-3 sm:px-4 font-bold text-red-300">Méchants</th>
                    <th className="py-3 px-3 sm:px-4 font-bold text-amber-300">Bombes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {[4, 5, 6, 7, 8, 9, 10, 11, 12].map((count) => {
                    const rowRec = getTimeBombRecommendedSetup(count);
                    const gentilsTxt =
                      rowRec.sherlockMin === rowRec.sherlockMax
                        ? `${rowRec.sherlockMin}`
                        : `${rowRec.sherlockMin} ou ${rowRec.sherlockMax}`;
                    const mechantsTxt =
                      rowRec.moriartyMin === rowRec.moriartyMax
                        ? `${rowRec.moriartyMin}`
                        : `${rowRec.moriartyMin} ou ${rowRec.moriartyMax}`;
                    const isCurrent = roomState.players.length === count;

                    return (
                      <tr
                        key={count}
                        className={
                          isCurrent
                            ? 'bg-red-500/20 text-white font-bold'
                            : 'text-slate-200 hover:bg-slate-900/70'
                        }
                      >
                        <td className="py-2.5 px-3 sm:px-4 font-mono tabular-nums whitespace-nowrap">
                          {count} joueurs
                          {isCurrent ? ' (actuel)' : ''}
                        </td>
                        <td className="py-2.5 px-3 sm:px-4 font-mono font-bold text-sky-300 tabular-nums whitespace-nowrap">
                          {gentilsTxt}
                        </td>
                        <td className="py-2.5 px-3 sm:px-4 font-mono font-bold text-red-300 tabular-nums whitespace-nowrap">
                          {mechantsTxt}
                        </td>
                        <td className="py-2.5 px-3 sm:px-4 font-mono font-bold text-amber-300 tabular-nums whitespace-nowrap">
                          {rowRec.recommendedBombs === 2 ? '💣💣 2' : '💣 1'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Lorsque deux valeurs apparaissent (ex. 2 ou 3), une carte rôle reste cachée de côté pour créer le ballottage. À partir de 9 joueurs, 2 bombes sont conseillées.
            </p>
          </div>
        </div>
      )}

      <HostControlDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        roomState={roomState}
        onSend={onSend}
        muted={muted}
        onToggleMute={onToggleMute}
      />
    </div>
  );
}
