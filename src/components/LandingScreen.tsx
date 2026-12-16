import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  BookOpen,
  Camera,
  Cloud,
  LogIn,
  PartyPopper,
  Play,
  QrCode,
  RotateCcw,
  Sparkles,
  Tv,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PARTY_GAMES_META,
  type PartyGameThemeMeta,
} from '../../shared/partyData';
import {
  AVATAR_CHOICES,
  type CatalogSummary,
  type PartyGameId,
} from '../../shared/types';
import type { TransportMode } from '../App';
import { getGameTheme } from '../lib/gameThemes';
import { soundEngine } from '../lib/sound';
import { CodeBarakGuideModal, type CbGuideTab } from './CodeBarakGuideModal';
import { GameTabsBar } from './GameTabsBar';
import { LoupGarouGuideModal, type LgGuideTab } from './LoupGarouGuideModal';
import { ModeRulesModal } from './ModeRulesModal';
import { compressSelfieImage, isPhotoAvatar, PlayerAvatar } from './PlayerAvatar';
import { PWAInstallButton } from './PWAInstallButton';
import { QrScannerModal } from './QrScannerModal';

interface LandingScreenProps {
  initialRoomCode?: string;
  connected: boolean;
  wsConnected?: boolean;
  serverUnreachable?: boolean;
  creatingRoom?: boolean;
  transportMode?: TransportMode;
  onChangeTransport?: (mode: TransportMode) => void;
  firebaseUser?: User | null;
  authReady?: boolean;
  authLoading?: boolean;
  onSignInGoogle?: () => void;
  errorMessage: string | null;
  muted: boolean;
  onToggleMute: () => void;
  connectedTable?: {
    roomCode: string;
    role: 'host' | 'player' | 'tv';
    activeGame: PartyGameId;
    playerCount: number;
  } | null;
  onResumeTable?: () => void;
  onSwitchTableGame?: (game: PartyGameId) => void;
  onCreateRoom: (game?: PartyGameId) => void;
  onJoinRoom: (roomCode: string, name: string, avatar: string) => void;
  onWatchTv?: (roomCode: string) => void;
  onPlayLocal?: () => void;
  onClearError: () => void;
}

export function LandingScreen({
  initialRoomCode = '',
  connected,
  wsConnected = false,
  serverUnreachable = false,
  creatingRoom = false,
  transportMode = 'ws',
  onChangeTransport,
  firebaseUser = null,
  authReady = false,
  authLoading = false,
  onSignInGoogle,
  errorMessage,
  muted,
  onToggleMute,
  connectedTable = null,
  onResumeTable,
  onSwitchTableGame,
  onCreateRoom,
  onJoinRoom,
  onWatchTv,
  onPlayLocal,
  onClearError,
}: LandingScreenProps) {
  const [selectedGame, setSelectedGame] = useState<PartyGameId>(
    connectedTable?.activeGame ?? 'quiz'
  );
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string>(AVATAR_CHOICES[0]);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [rulesModalGame, setRulesModalGame] = useState<PartyGameId>('quiz');
  const [lgGuideOpen, setLgGuideOpen] = useState(false);
  const [lgGuideTab, setLgGuideTab] = useState<LgGuideTab>('walkthrough');
  const [cbGuideOpen, setCbGuideOpen] = useState(false);
  const [cbGuideTab, setCbGuideTab] = useState<CbGuideTab>('walkthrough');
  const [qrDetectedCode, setQrDetectedCode] = useState<string | null>(
    initialRoomCode || null
  );
  const [catalog, setCatalog] = useState<CatalogSummary | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const activeGameMeta: PartyGameThemeMeta =
    PARTY_GAMES_META.find((g) => g.id === selectedGame) ?? PARTY_GAMES_META[0];
  const activeTheme = getGameTheme(selectedGame);
  const liveTableGameMeta: PartyGameThemeMeta | null = connectedTable
    ? PARTY_GAMES_META.find((g) => g.id === connectedTable.activeGame) ?? null
    : null;

  useEffect(() => {
    setHeroImgFailed(false);
  }, [selectedGame]);

  useEffect(() => {
    if (initialRoomCode) {
      setRoomCode(initialRoomCode);
      setQrDetectedCode(initialRoomCode);
      nameInputRef.current?.focus();
    }
  }, [initialRoomCode]);

  useEffect(() => {
    let cancelled = false;
    fetch('./api/catalog')
      .then((res) => (res.ok ? (res.json() as Promise<CatalogSummary>) : null))
      .then(
        (data) =>
          data ??
          fetch('./catalog.json').then((r) =>
            r.ok ? (r.json() as Promise<CatalogSummary>) : null
          )
      )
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
  }, []);

  useEffect(() => {
    setHeroImgFailed(false);
  }, [selectedGame]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClearError();
    onJoinRoom(roomCode.trim(), name.trim(), avatar);
  };

  const openRulesFor = (gameId: PartyGameId) => {
    setRulesModalGame(gameId);
    setRulesModalOpen(true);
  };

  const openLgGuide = (tab: LgGuideTab = 'walkthrough') => {
    setLgGuideTab(tab);
    setLgGuideOpen(true);
  };

  const openCbGuide = (tab: CbGuideTab = 'walkthrough') => {
    setCbGuideTab(tab);
    setCbGuideOpen(true);
  };

  const triggerPartyBlast = () => {
    soundEngine.unlock();
    soundEngine.playWinner();
    try {
      confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.65 },
        colors: activeTheme.confettiColors,
      });
    } catch {
      // Ignore canvas/confetti failures
    }
  };

  const totalQuestionsCount = catalog?.totalCount ?? null;

  return (
    <div
      className={`min-h-screen ${activeTheme.pageBgClass} text-slate-100 flex flex-col transition-colors duration-300`}
      style={activeTheme.backdropStyle}
    >
      {/* Header */}
      <header
        className={`border-b ${activeTheme.headerBorderClass} ${activeTheme.headerBgClass} backdrop-blur-md sticky top-0 z-30 transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="./"
            onClick={(e) => {
              if (!window.location.search) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            title="Retour à l’accueil"
            className="flex items-center gap-2.5 min-w-0 font-display text-base sm:text-xl font-extrabold tracking-tight text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <img
              src="./src/assets/images/oufti_barakquiz_icon_1796339376591.jpg"
              alt="Oufti BarakQuiz"
              referrerPolicy="no-referrer"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-slate-700/80 shrink-0"
            />
            <span>Oufti BarakQuiz</span>
          </a>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openRulesFor(selectedGame)}
              className="hidden sm:inline-flex min-h-[40px] px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <BookOpen className={`w-3.5 h-3.5 ${activeTheme.accentTextClass}`} />
              <span>Règles</span>
            </button>
            <PWAInstallButton compactOnMobile />
            {connectedTable && onResumeTable ? (
              <button
                type="button"
                onClick={onResumeTable}
                className="px-3.5 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] text-xs sm:text-sm font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Table {connectedTable.roomCode}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onCreateRoom(selectedGame)}
                disabled={creatingRoom}
                className={`px-3.5 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] text-xs sm:text-sm font-bold disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${activeTheme.primaryBtnClass}`}
              >
                {creatingRoom ? (
                  <span>Création...</span>
                ) : (
                  <>
                    <span className="hidden sm:inline">Créer une table</span>
                    <span className="sm:hidden">Créer</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {connectedTable && onResumeTable && (
          <div className="rounded-2xl bg-slate-900/95 border border-emerald-500/45 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-slate-200">
              <strong className="text-emerald-300 font-bold">
                Table {connectedTable.roomCode} toujours connectée
              </strong>{' '}
              · {connectedTable.playerCount}{' '}
              {connectedTable.playerCount <= 1 ? 'joueur' : 'joueurs'} · Jeu actif :{' '}
              <strong className="text-white">
                {liveTableGameMeta?.shortTitle ?? 'BarakQuiz'}
              </strong>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {connectedTable.role === 'host' &&
                onSwitchTableGame &&
                connectedTable.activeGame !== selectedGame && (
                  <button
                    type="button"
                    onClick={() => onSwitchTableGame(selectedGame)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer ${activeGameMeta.primaryBtnClass}`}
                  >
                    Passer la table sur {activeGameMeta.shortTitle}
                  </button>
                )}
              <button
                type="button"
                onClick={onResumeTable}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold whitespace-nowrap cursor-pointer"
              >
                Reprendre la table {connectedTable.roomCode}
              </button>
            </div>
          </div>
        )}

        {/* 1. 4 GAME BUTTONS SELECTOR */}
        <section aria-label="Sélection du jeu" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Choisis ton jeu et connecte la table
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Une seule table partagée pour les 11 jeux — tout se pilote depuis l’écran central.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <Volume2 className={`w-3.5 h-3.5 ${activeTheme.accentTextClass}`} />
              )}
              <span>{muted ? 'Son coupé' : 'Son activé'}</span>
            </button>
          </div>

          <GameTabsBar
            selectedGame={selectedGame}
            onSelectGame={setSelectedGame}
            activeTableGame={connectedTable?.activeGame ?? null}
          />
        </section>

        {/* 2. TABLE CONNECTION + SELECTED GAME PREVIEW */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Connection Card */}
          <div className={`lg:col-span-7 border rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-colors duration-300 ${activeTheme.surfaceClass}`}>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="font-display text-xl font-bold text-white">
                  S’asseoir à une table
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  {onChangeTransport && (
                    <div className="inline-flex p-0.5 rounded-xl bg-slate-950 border border-slate-800">
                      <button
                        type="button"
                        onClick={() => onChangeTransport('ws')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          transportMode === 'ws'
                            ? activeTheme.primaryBtnClass
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Serveur local
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeTransport('cloud')}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          transportMode === 'cloud'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Cloud Firestore
                      </button>
                    </div>
                  )}
                  <span className="text-xs text-slate-400">
                    {transportMode === 'cloud'
                      ? authReady
                        ? 'Cloud Firestore en ligne'
                        : 'Initialisation Firestore...'
                      : wsConnected || connected
                        ? 'Serveur local en ligne'
                        : serverUnreachable
                          ? 'Serveur local indisponible'
                          : 'Connexion en cours...'}
                  </span>
                </div>
              </div>

              {transportMode === 'cloud' ? (
                <div className="mb-4 px-3.5 py-3 rounded-xl bg-slate-950/90 border border-emerald-500/35 text-xs space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-emerald-300 font-semibold min-w-0">
                      <Cloud className="w-4 h-4 shrink-0" />
                      {firebaseUser && !firebaseUser.isAnonymous ? (
                        <span className="truncate">
                          Connecté : {firebaseUser.displayName || firebaseUser.email}
                        </span>
                      ) : firebaseUser?.isAnonymous ? (
                        <span>
                          Mode invité sans compte actif — prêt à héberger ou rejoindre
                        </span>
                      ) : (
                        <span>
                          Cloud Firestore prêt · Connecte-toi avec Google (ou active Anonyme dans Firebase)
                        </span>
                      )}
                    </div>
                    {(!firebaseUser || firebaseUser.isAnonymous) && onSignInGoogle && (
                      <button
                        type="button"
                        disabled={!authReady || authLoading}
                        onClick={onSignInGoogle}
                        className="min-h-[34px] px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>
                          {authLoading ? 'Connexion...' : 'Se connecter avec Google'}
                        </span>
                      </button>
                    )}
                  </div>

                  {onPlayLocal && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-slate-400">
                      <span>Un seul téléphone ou hors-ligne ?</span>
                      <button
                        type="button"
                        onClick={onPlayLocal}
                        className="text-amber-300 hover:text-amber-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Jouer au Quiz Solo / Passe-passe sans réseau</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mb-4 px-3.5 py-3 rounded-xl bg-slate-950/90 border border-slate-800 text-xs space-y-2.5">
                  {serverUnreachable && !wsConnected ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-amber-200">
                      <span>
                        Serveur Node local non détecté ici (sur GitHub Pages ou sans serveur Node, utilise Cloud Firestore pour jouer à plusieurs téléphones).
                      </span>
                      {onChangeTransport && (
                        <button
                          type="button"
                          onClick={() => {
                            onClearError();
                            onChangeTransport('cloud');
                          }}
                          className="min-h-[32px] px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold whitespace-nowrap cursor-pointer"
                        >
                          Revenir sur Cloud Firestore
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="text-emerald-300 font-semibold">
                      Serveur local connecté — idéal en Wi-Fi sur un même serveur Node.
                    </div>
                  )}
                  {onPlayLocal && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-slate-400">
                      <span>Un seul téléphone ou hors-ligne ?</span>
                      <button
                        type="button"
                        onClick={onPlayLocal}
                        className="text-amber-300 hover:text-amber-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Jouer au Quiz Solo / Passe-passe sans réseau</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-4 px-4 py-3 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-sm space-y-2.5"
                >
                  <p>{errorMessage}</p>
                  {transportMode === 'cloud' &&
                    (errorMessage.toLowerCase().includes('anonyme') ||
                      errorMessage.toLowerCase().includes('google') ||
                      errorMessage.toLowerCase().includes('firestore')) && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {(!firebaseUser || firebaseUser.isAnonymous) && onSignInGoogle && (
                          <button
                            type="button"
                            disabled={!authReady || authLoading}
                            onClick={onSignInGoogle}
                            className="min-h-[34px] px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>
                              {authLoading ? 'Connexion...' : 'Se connecter avec Google'}
                            </span>
                          </button>
                        )}
                        {onChangeTransport && (!serverUnreachable || wsConnected) && (
                          <button
                            type="button"
                            onClick={() => {
                              onClearError();
                              onChangeTransport('ws');
                            }}
                            className="min-h-[34px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Passer sur Serveur local</span>
                          </button>
                        )}
                        {onPlayLocal && (
                          <button
                            type="button"
                            onClick={onPlayLocal}
                            className="min-h-[34px] px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Mode Solo / Passe-passe</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  {transportMode === 'ws' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {onChangeTransport && (
                        <button
                          type="button"
                          onClick={() => {
                            onClearError();
                            onChangeTransport('cloud');
                          }}
                          className="min-h-[34px] px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Passer sur Cloud Firestore</span>
                        </button>
                      )}
                      {onPlayLocal && (
                        <button
                          type="button"
                          onClick={onPlayLocal}
                          className="min-h-[34px] px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Mode Solo / Passe-passe</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {qrDetectedCode && roomCode === qrDetectedCode && (
                <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs font-medium">
                  Table <span className="font-mono font-bold">{qrDetectedCode}</span> scannée — choisis ton pseudo et ton portrait !
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="room-code-input"
                        className="text-xs font-medium text-slate-400"
                      >
                        Code à 4 chiffres
                      </label>
                      <button
                        type="button"
                        onClick={() => setScannerOpen(true)}
                        className={`inline-flex items-center gap-1 text-xs font-semibold hover:opacity-85 cursor-pointer whitespace-nowrap ${activeTheme.accentTextClass}`}
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Scanner QR</span>
                      </button>
                    </div>
                    <input
                      id="room-code-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="ex. 4827"
                      value={roomCode}
                      onChange={(e) => {
                        setQrDetectedCode(null);
                        setRoomCode(e.target.value.replace(/[^0-9]/g, ''));
                      }}
                      className={`w-full h-12 px-4 rounded-xl bg-slate-950 border border-slate-700 ${activeTheme.inputFocusClass} focus:outline-none font-mono text-lg font-bold tracking-widest ${activeTheme.accentMutedTextClass} placeholder:text-slate-600 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm tabular-nums`}
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <label
                      htmlFor="player-name-input"
                      className="block text-xs font-medium text-slate-400 mb-1.5"
                    >
                      Ton pseudo à la table
                    </label>
                    <input
                      ref={nameInputRef}
                      id="player-name-input"
                      type="text"
                      maxLength={18}
                      placeholder="Tonton Marcel, Dikkenek, Baraki..."
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full h-12 px-4 rounded-xl bg-slate-950 border border-slate-700 ${activeTheme.inputFocusClass} focus:outline-none text-base text-white placeholder:text-slate-500`}
                    />
                  </div>
                </div>

                {/* Avatar Picker */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-medium text-slate-400">
                      Ton avatar (selfie dossier ou émoji)
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/*"
                        capture="user"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          setAvatarError(null);
                          setProcessingPhoto(true);
                          try {
                            const compressed = await compressSelfieImage(file);
                            setAvatar(compressed);
                          } catch (err) {
                            setAvatarError(
                              err instanceof Error
                                ? err.message
                                : 'Impossible de charger cette photo.'
                            );
                          } finally {
                            setProcessingPhoto(false);
                          }
                        }}
                      />
                      <button
                        type="button"
                        disabled={processingPhoto}
                        onClick={() => photoInputRef.current?.click()}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold ${activeTheme.accentMutedTextClass} whitespace-nowrap cursor-pointer`}
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>
                          {processingPhoto
                            ? 'Préparation...'
                            : isPhotoAvatar(avatar)
                              ? 'Changer de selfie'
                              : 'Prendre un selfie'}
                        </span>
                      </button>
                      {isPhotoAvatar(avatar) && (
                        <button
                          type="button"
                          onClick={() => setAvatar(AVATAR_CHOICES[0])}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 whitespace-nowrap cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Remettre un émoji</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {avatarError && (
                    <p className="text-xs text-rose-400 mb-2">{avatarError}</p>
                  )}

                  {isPhotoAvatar(avatar) && (
                    <div className={`mb-2.5 flex items-center gap-3 p-2.5 rounded-xl border ${activeTheme.accentSoftClass}`}>
                      <PlayerAvatar avatar={avatar} alt="Ton selfie" size="lg" />
                      <div className="text-xs text-slate-200">
                        <p className={`font-bold ${activeTheme.accentMutedTextClass}`}>
                          Selfie prêt pour le grand écran !
                        </p>
                        <p className="text-slate-400 mt-0.5">
                          Touche n’importe quel émoji ci-dessous si tu préfères changer d’avis.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_CHOICES.map((choice) => {
                      const selected = avatar === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => {
                            setAvatarError(null);
                            setAvatar(choice);
                          }}
                          className={`w-11 h-11 rounded-xl text-xl flex items-center justify-center transition-transform cursor-pointer ${
                            selected
                              ? `${activeTheme.selectedTileClass} scale-105`
                              : 'bg-slate-800 hover:bg-slate-700'
                          }`}
                          aria-label={`Avatar ${choice}`}
                          aria-pressed={selected}
                        >
                          {choice}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={!roomCode.trim() || !name.trim() || creatingRoom}
                    className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-white hover:bg-slate-100 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-base inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Rejoindre la table</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {connectedTable ? (
                    connectedTable.role === 'host' &&
                    onSwitchTableGame &&
                    connectedTable.activeGame !== selectedGame ? (
                      <button
                        type="button"
                        onClick={() => onSwitchTableGame(selectedGame)}
                        className={`min-h-[48px] px-5 py-3 rounded-xl font-bold text-base inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${activeGameMeta.primaryBtnClass}`}
                      >
                        <Users className="w-4 h-4" />
                        <span>Passer sur {activeGameMeta.shortTitle}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onResumeTable}
                        className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-base inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Users className="w-4 h-4" />
                        <span>Reprendre la table {connectedTable.roomCode}</span>
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => onCreateRoom(selectedGame)}
                      disabled={creatingRoom}
                      className={`min-h-[48px] px-5 py-3 rounded-xl disabled:opacity-50 font-bold text-base inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${activeGameMeta.primaryBtnClass}`}
                    >
                      <Users className="w-4 h-4" />
                      <span>
                        {creatingRoom
                          ? 'Création de la table...'
                          : `Héberger ${activeGameMeta.shortTitle}`}
                      </span>
                    </button>
                  )}
                </div>

                {onWatchTv && (
                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80">
                    <span className="text-xs text-slate-400">
                      Tu branches ce navigateur sur une télé ou un vidéoprojecteur ?
                    </span>
                    <button
                      type="button"
                      disabled={!roomCode.trim() || creatingRoom}
                      onClick={() => {
                        onClearError();
                        onWatchTv(roomCode.trim());
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-45 border border-slate-700 text-xs font-bold text-sky-300 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Tv className="w-3.5 h-3.5" />
                      <span>Afficher cette table en Écran TV</span>
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Right: Selected Game Showcase */}
          <div
            className={`lg:col-span-5 rounded-2xl overflow-hidden border flex flex-col transition-colors duration-300 ${activeTheme.surfaceClass} ${activeTheme.cardBorderClass}`}
          >
            <div className="relative h-56 sm:h-64 bg-slate-950 overflow-hidden">
              {!heroImgFailed ? (
                <img
                  src={activeGameMeta.heroImage}
                  alt={activeGameMeta.heroAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#151F38] to-slate-950 flex flex-col items-center justify-center p-6 text-center">
                  <Sparkles
                    className="w-10 h-10 mb-2"
                    style={{ color: activeTheme.accentHex }}
                  />
                  <p className="font-display text-xl font-extrabold text-white">
                    {activeGameMeta.shortTitle}
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent p-4">
                <p
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: activeTheme.accentHex }}
                >
                  {selectedGame === 'quiz'
                    ? `${
                        totalQuestionsCount
                          ? `${totalQuestionsCount.toLocaleString('fr-FR')} questions`
                          : '65 000+ questions'
                      } · ${activeGameMeta.minPlayersLabel}`
                    : `${activeGameMeta.badgeText} · ${activeGameMeta.minPlayersLabel}`}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5 flex items-center gap-2">
                  <span aria-hidden="true">{activeTheme.glyph}</span>
                  <span>{activeGameMeta.shortTitle}</span>
                </h3>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <p className="text-sm text-slate-200 leading-relaxed">
                  {activeGameMeta.description}
                </p>
                <div className="space-y-1.5">
                  {activeGameMeta.highlights.map((hl) => (
                    <div
                      key={hl.title}
                      className={`rounded-xl border px-3 py-2 text-xs ${activeTheme.surfaceSubtleClass}`}
                    >
                      <strong className="text-white">{hl.title} :</strong>{' '}
                      <span className="text-slate-300">{hl.detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-1">
                {selectedGame === 'loup_garou' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => openLgGuide('walkthrough')}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/60 text-rose-100 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 text-rose-300" />
                      <span>Partie explicative</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openLgGuide('roles')}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-amber-300" />
                      <span>Expliquer les 10 rôles</span>
                    </button>
                  </div>
                )}

                {selectedGame === 'codenames' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => openCbGuide('walkthrough')}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/60 text-sky-100 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 text-sky-300" />
                      <span>Partie explicative</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openCbGuide('roles')}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-amber-300" />
                      <span>Rôles &amp; Cartes</span>
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openRulesFor(selectedGame)}
                    className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" style={{ color: activeGameMeta.accentHex }} />
                    <span>Règles de {activeGameMeta.shortTitle}</span>
                  </button>
                  <button
                    type="button"
                    onClick={triggerPartyBlast}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${activeGameMeta.primaryBtnClass}`}
                  >
                    <PartyPopper className="w-4 h-4" />
                    <span>Confettis</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CONCISE OVERVIEW OF ALL 11 GAMES AROUND THE TABLE */}
        <section id="jeux" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                Les 11 jeux disponibles autour de la table
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Change de jeu entre deux parties sans jamais déconnecter les joueurs.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PARTY_GAMES_META.map((g) => {
              const isSelected = g.id === selectedGame;
              const cardTheme = getGameTheme(g.id);
              return (
                <div
                  key={g.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                    isSelected
                      ? `${cardTheme.surfaceClass} ${cardTheme.cardBorderClass}`
                      : 'bg-slate-900/90 border-slate-800'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-xs font-bold inline-flex items-center gap-1.5"
                        style={{ color: cardTheme.accentHex }}
                      >
                        <span aria-hidden="true">{cardTheme.glyph}</span>
                        <span>{g.tabLabel}</span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {g.minPlayersLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-extrabold text-white">
                      {g.shortTitle}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {g.shortRule}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGame(g.id);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                        isSelected
                          ? cardTheme.primaryBtnClass
                          : 'bg-slate-800 hover:bg-slate-700 text-white'
                      }`}
                    >
                      {isSelected ? 'Sélectionné' : 'Choisir'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openRulesFor(g.id)}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                    >
                      Règles
                    </button>
                    {g.id === 'loup_garou' && (
                      <button
                        type="button"
                        onClick={() => openLgGuide('walkthrough')}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/50 text-xs font-bold text-rose-200 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        <span>Démo</span>
                      </button>
                    )}
                    {g.id === 'codenames' && (
                      <button
                        type="button"
                        onClick={() => openCbGuide('walkthrough')}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/50 text-xs font-bold text-sky-200 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        <span>Démo</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <PWAInstallButton variant="banner" />
      </main>

      <footer className="border-t border-slate-800/80 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            <strong className="text-slate-200 font-semibold">Oufti BarakQuiz by Doudou</strong>{' '}
            · 11 jeux apéro multijoueurs autour de la même table
          </span>
          <button
            type="button"
            onClick={() => openRulesFor(selectedGame)}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Règles officielles des 11 jeux
          </button>
        </div>
      </footer>

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(detectedCode, detectedMode) => {
          setScannerOpen(false);
          if (detectedMode) {
            onChangeTransport?.(detectedMode);
          }
          setRoomCode(detectedCode);
          setQrDetectedCode(detectedCode);
          window.setTimeout(() => nameInputRef.current?.focus(), 60);
        }}
      />

      <ModeRulesModal
        open={rulesModalOpen}
        onClose={() => setRulesModalOpen(false)}
        initialGame={rulesModalGame}
      />

      <LoupGarouGuideModal
        open={lgGuideOpen}
        onClose={() => setLgGuideOpen(false)}
        initialTab={lgGuideTab}
      />

      <CodeBarakGuideModal
        open={cbGuideOpen}
        onClose={() => setCbGuideOpen(false)}
        initialTab={cbGuideTab}
      />
    </div>
  );
}
