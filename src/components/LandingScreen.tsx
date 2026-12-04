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
  QrCode,
  RotateCcw,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AVATAR_CHOICES,
  CATEGORIES_META,
  TEAMS_META,
  type CatalogSummary,
  type CategoryId,
} from '../../shared/types';
import type { TransportMode } from '../App';
import { soundEngine } from '../lib/sound';
import { ModeRulesModal } from './ModeRulesModal';
import { compressSelfieImage, isPhotoAvatar, PlayerAvatar } from './PlayerAvatar';
import { PWAInstallButton } from './PWAInstallButton';
import { QrScannerModal } from './QrScannerModal';

interface LandingScreenProps {
  initialRoomCode?: string;
  connected: boolean;
  wsConnected?: boolean;
  serverUnreachable?: boolean;
  transportMode?: TransportMode;
  onChangeTransport?: (mode: TransportMode) => void;
  firebaseUser?: User | null;
  authReady?: boolean;
  authLoading?: boolean;
  onSignInGoogle?: () => void;
  errorMessage: string | null;
  muted: boolean;
  onToggleMute: () => void;
  onCreateRoom: () => void;
  onJoinRoom: (roomCode: string, name: string, avatar: string) => void;
  onPlayLocal?: () => void;
  onClearError: () => void;
}

type CategoryFilterGroup = 'all' | 'ambiance' | 'savoir' | 'culture';
type ScalePreviewScenario = 'normal' | 'quitte_double' | 'last_x2' | 'subsidiaire';

const HUMOUR_CATEGORIES: CategoryId[] = [
  'beauf',
  'apero',
  'blagues_tonton',
  'questions_wtf',
  'humour_noir',
  'insolite',
  'trucs_fille',
  'trucs_mec',
];
const SAVOIR_CATEGORIES: CategoryId[] = ['culture_g', 'lois_belges', 'faits_insolites', 'histoire_geo', 'mythes_legendes'];
const POP_CATEGORIES: CategoryId[] = ['pop_culture', 'science_fiction', 'disney', 'musique', 'sport_jeux', 'replique_culte'];

const HERO_IMG_URL = './src/assets/images/hero_barakquiz_wtf_1796375608115.jpg';
const MODE_QUITTE_IMG_URL = './src/assets/images/mode_quitte_double_1796375608103.jpg';
const MODE_MORT_IMG_URL = './src/assets/images/mode_mort_subite_1796375608795.jpg';
const MODE_POT_IMG_URL = './src/assets/images/mode_subsidiaire_pot_1796375608652.jpg';

const SCALE_PREVIEW_ROWS: Record<
  ScalePreviewScenario,
  {
    subtitle: string;
    rows: Array<{ label: string; value: string; toneClass: string }>;
  }
> = {
  normal: {
    subtitle: 'Barème Apéro standard · 1er à 4e bon + pénalité d’erreur',
    rows: [
      { label: '1er à répondre juste', value: '+1 000 pts', toneClass: 'text-emerald-400' },
      { label: '2e à répondre juste', value: '+750 pts', toneClass: 'text-amber-300' },
      { label: 'Autres bonnes réponses', value: '+500 pts', toneClass: 'text-white' },
      { label: 'Dernier bon (dès 3 bons)', value: '0 pt', toneClass: 'text-slate-400' },
      { label: 'Mauvaise réponse', value: '-500 pts', toneClass: 'text-rose-400' },
    ],
  },
  quitte_double: {
    subtitle: 'Pari Quitte ou Double activé avant la question (x2 sur gains et erreur)',
    rows: [
      { label: '1er juste avec pari x2', value: '+2 000 pts', toneClass: 'text-emerald-400' },
      { label: '2e juste avec pari x2', value: '+1 500 pts', toneClass: 'text-amber-300' },
      { label: 'Bon (3e+) avec pari x2', value: '+1 000 pts', toneClass: 'text-white' },
      { label: 'Bonus série (3+ d’affilée)', value: '+500 pts', toneClass: 'text-sky-300' },
      { label: 'Erreur ou temps écoulé', value: '-1 000 pts', toneClass: 'text-rose-400' },
    ],
  },
  last_x2: {
    subtitle: 'Dernière question de la partie · Tous les points positifs sont doublés',
    rows: [
      { label: '1er juste au final', value: '+2 000 pts', toneClass: 'text-emerald-400' },
      { label: '2e juste au final', value: '+1 500 pts', toneClass: 'text-amber-300' },
      { label: 'Autres bonnes réponses', value: '+1 000 pts', toneClass: 'text-white' },
      { label: 'Série 3+ au final', value: '+500 pts', toneClass: 'text-sky-300' },
      { label: 'Erreur (non doublée)', value: '-500 pts', toneClass: 'text-rose-400' },
    ],
  },
  subsidiaire: {
    subtitle: 'Manche spéciale à pot commun · Le plus rapide rafle le reste si non divisible',
    rows: [
      { label: 'Mauvaise réponse (va au pot)', value: '-2 500 pts', toneClass: 'text-rose-400' },
      { label: 'Passer sans jouer (va au pot)', value: '-250 pts', toneClass: 'text-amber-300' },
      { label: 'Partage du pot (gagnants)', value: '100 % du pot', toneClass: 'text-emerald-400' },
      { label: 'Bouclier activé à temps', value: '0 pt perdu', toneClass: 'text-sky-300' },
      { label: 'Mort Subite en passant', value: 'Protégé', toneClass: 'text-slate-200' },
    ],
  },
};

function KermesseBuntingDivider() {
  const colors = ['#F59E0B', '#EF4444', '#10B981', '#FBBF24', '#38BDF8', '#EF4444'];
  return (
    <div className="w-full overflow-hidden h-5 select-none pointer-events-none" aria-hidden="true">
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <line x1="0" y1="1" x2="1200" y2="1" stroke="#334155" strokeWidth="2" />
        {Array.from({ length: 30 }).map((_, i) => {
          const x = i * 40;
          const color = colors[i % colors.length];
          return (
            <polygon
              key={i}
              points={`${x + 2},2 ${x + 38},2 ${x + 20},22`}
              fill={color}
              opacity="0.72"
            />
          );
        })}
      </svg>
    </div>
  );
}

export function LandingScreen({
  initialRoomCode = '',
  connected,
  wsConnected = false,
  serverUnreachable = false,
  transportMode = 'ws',
  onChangeTransport,
  firebaseUser = null,
  authReady = false,
  authLoading = false,
  onSignInGoogle,
  errorMessage,
  muted,
  onToggleMute,
  onCreateRoom,
  onJoinRoom,
  onPlayLocal,
  onClearError,
}: LandingScreenProps) {
  const [roomCode, setRoomCode] = useState(initialRoomCode);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string>(AVATAR_CHOICES[0]);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [quitteImgFailed, setQuitteImgFailed] = useState(false);
  const [mortImgFailed, setMortImgFailed] = useState(false);
  const [potImgFailed, setPotImgFailed] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [catFilter, setCatFilter] = useState<CategoryFilterGroup>('all');
  const [scaleScenario, setScaleScenario] = useState<ScalePreviewScenario>('normal');
  const [qrDetectedCode, setQrDetectedCode] = useState<string | null>(
    initialRoomCode || null
  );
  const [catalog, setCatalog] = useState<CatalogSummary | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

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
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClearError();
    onJoinRoom(roomCode.trim(), name.trim(), avatar);
  };

  const triggerPartyBlast = () => {
    soundEngine.unlock();
    soundEngine.playWinner();
    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.65 },
      colors: ['#F59E0B', '#EF4444', '#10B981', '#FBBF24', '#F8FAFC'],
    });
  };

  const totalQuestionsCount = catalog?.totalCount ?? null;

  const filteredCategories = CATEGORIES_META.filter((cat) => {
    if (catFilter === 'ambiance') return HUMOUR_CATEGORIES.includes(cat.id);
    if (catFilter === 'savoir') return SAVOIR_CATEGORIES.includes(cat.id);
    if (catFilter === 'culture') return POP_CATEGORIES.includes(cat.id);
    return true;
  });

  const activeScale = SCALE_PREVIEW_ROWS[scaleScenario];

  return (
    <div className="min-h-screen bg-[#0B1120] festoon-backdrop text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 clean non-overlapping zones */}
      <header className="border-b border-slate-800/80 bg-[#0B1120]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          <a
            href="./"
            onClick={(e) => {
              if (!window.location.search) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            title="Retour à l’accueil"
            className="flex items-center gap-2.5 min-w-0 font-display text-base sm:text-xl font-extrabold tracking-tight text-white hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            <img
              src="./src/assets/images/oufti_barakquiz_icon_1796339376591.jpg"
              alt="Oufti BarakQuiz"
              referrerPolicy="no-referrer"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover border border-slate-700/80 shrink-0"
            />
            <span>Oufti BarakQuiz</span>
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-300 shrink-0">
            <a
              href="#regles"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Comment jouer
            </a>
            <a
              href="#modes"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Modes WTF
            </a>
            <a
              href="#categories"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Catégories
            </a>
            <a
              href="#equipement"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Ambiance &amp; Équipes
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compactOnMobile />
            <button
              type="button"
              onClick={onCreateRoom}
              disabled={!connected}
              className="px-3.5 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] text-xs sm:text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="hidden sm:inline">Créer une table</span>
              <span className="sm:hidden">Créer</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SPLIT */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Column: Headline + Join/Host Card */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-amber-400 mb-3">
                  100 % frites, bières &amp; carabistouilles · Sans inscription · Direct au salon
                </p>
                <h1
                  className="font-display font-extrabold tracking-tight text-white leading-[1.05]"
                  style={{
                    fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)',
                    textWrap: 'balance',
                  }}
                >
                  Oufti ! Le quiz apéro qui met le bazar et la honte autour de la table
                </h1>
                <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                  Un grand écran au milieu, chaque pote dégaine son téléphone avec son selfie
                  ridicule et ça part dans tous les sens : blagues à Tonton, vrais faits divers
                  belges, Quitte ou Double, Mort Subite et jokers coups bas.
                </p>
              </div>

              {/* Join / Create Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="font-display text-xl font-bold text-white">
                    S’asseoir à une table
                  </h2>
                  <div className="flex items-center gap-2">
                    {wsConnected && onChangeTransport && (
                      <div className="inline-flex p-0.5 rounded-xl bg-slate-950 border border-slate-800">
                        <button
                          type="button"
                          onClick={() => onChangeTransport('ws')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            transportMode === 'ws'
                              ? 'bg-amber-400 text-slate-950'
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
                        : connected
                          ? 'Serveur en ligne'
                          : serverUnreachable
                            ? 'Cloud Firestore prêt'
                            : 'Connexion en cours...'}
                    </span>
                  </div>
                </div>

                {transportMode === 'cloud' && (
                  <div className="mb-4 px-3.5 py-3 rounded-xl bg-slate-950/90 border border-emerald-500/35 text-xs space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-emerald-300 font-semibold min-w-0">
                        <Cloud className="w-4 h-4 shrink-0" />
                        {firebaseUser ? (
                          <span className="truncate">
                            Connecté : {firebaseUser.displayName || firebaseUser.email}
                          </span>
                        ) : (
                          <span>
                            Multijoueur Cloud Firestore activé (connexion Google requise)
                          </span>
                        )}
                      </div>
                      {!firebaseUser && onSignInGoogle && (
                        <button
                          type="button"
                          disabled={!authReady || authLoading}
                          onClick={onSignInGoogle}
                          className="min-h-[34px] px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>{authLoading ? 'Connexion...' : 'Connexion Google'}</span>
                        </button>
                      )}
                    </div>

                    {onPlayLocal && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-slate-400">
                        <span>Pas envie de te connecter ?</span>
                        <button
                          type="button"
                          onClick={onPlayLocal}
                          className="text-amber-300 hover:text-amber-200 font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Jouer en Solo / Passe-passe sans compte</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {errorMessage && (
                  <div
                    role="alert"
                    className="mb-4 px-4 py-3 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-sm"
                  >
                    {errorMessage}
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
                          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 cursor-pointer whitespace-nowrap"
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
                        className="w-full h-12 px-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none font-mono text-lg font-bold tracking-widest text-amber-300 placeholder:text-slate-600 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm tabular-nums"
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
                        className="w-full h-12 px-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-base text-white placeholder:text-slate-500"
                      />
                    </div>
                  </div>

                  {/* Avatar Picker: Selfie OR Emoji Totem */}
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-amber-300 whitespace-nowrap cursor-pointer"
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
                      <div className="mb-2.5 flex items-center gap-3 p-2.5 rounded-xl bg-amber-400/10 border border-amber-400/40">
                        <PlayerAvatar avatar={avatar} alt="Ton selfie" size="lg" />
                        <div className="text-xs text-slate-200">
                          <p className="font-bold text-amber-300">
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
                                ? 'bg-amber-400 text-slate-950 scale-105 ring-2 ring-amber-300'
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
                      disabled={!connected || !roomCode.trim() || !name.trim()}
                      className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-white hover:bg-slate-100 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-base inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Rejoindre la table</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={onCreateRoom}
                      disabled={!connected}
                      className="min-h-[48px] px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold text-base inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Users className="w-4 h-4" />
                      <span>Héberger une table</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Right Column: Festive Hero Artwork + Quick Party Controls */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <div className="relative flex-1 w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 min-h-[320px] lg:min-h-full">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMG_URL}
                    alt="Cornet de frites belges avec lunettes de soleil levant une chope de bière devant des buzzers de quiz sous les guirlandes"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[320px] bg-gradient-to-br from-slate-900 via-[#151F38] to-amber-950/50 flex flex-col items-center justify-center p-8 text-center">
                    <Sparkles className="w-12 h-12 text-amber-400 mb-3" />
                    <p className="font-display text-2xl font-extrabold text-white">
                      Oufti BarakQuiz
                    </p>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-5 sm:p-6 space-y-3">
                  <p className="text-xs sm:text-sm font-semibold text-amber-300 tabular-nums">
                    {totalQuestionsCount
                      ? `${totalQuestionsCount.toLocaleString('fr-FR')} questions`
                      : '60 000+ questions'}{' '}
                    · {CATEGORIES_META.length} paquets · 0 répétition sur 3 000 questions
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={triggerPartyBlast}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <PartyPopper className="w-4 h-4" />
                      <span>Tester les confettis</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRulesModalOpen(true)}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                      <span>Règles &amp; barème</span>
                    </button>

                    <button
                      type="button"
                      onClick={onToggleMute}
                      className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      aria-label={muted ? 'Activer le son' : 'Couper le son'}
                    >
                      {muted ? (
                        <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                      )}
                      <span>{muted ? 'Muet' : 'Son'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <PWAInstallButton variant="banner" />
          </div>
        </section>

        <KermesseBuntingDivider />

        {/* SECTION 1: HOW IT WORKS + INTERACTIVE 500/1000 SCALE SIMULATOR */}
        <section id="regles" className="bg-slate-900/40 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono font-bold text-amber-400">
                  Mode d’emploi sans notice de montage
                </p>
                <h2
                  className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1"
                  style={{ textWrap: 'balance' }}
                >
                  Du salon calme au chaos total en 30 secondes
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setRulesModalOpen(true)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs sm:text-sm font-semibold text-amber-300 self-start md:self-auto whitespace-nowrap cursor-pointer"
              >
                Ouvrir le règlement complet
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2.5">
                <p className="text-xs font-mono font-bold text-amber-400">01 · Le grand écran</p>
                <h3 className="font-display text-xl font-extrabold text-white">
                  Ouvre le bar sur ta télé ou ton PC
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Un clic sur « Créer une table » génère ton code à 4 chiffres et ton QR code.
                  Tu doses la difficulté, le chrono, le nombre de questions et les modes dingues.
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2.5">
                <p className="text-xs font-mono font-bold text-amber-400">02 · Les téléphones</p>
                <h3 className="font-display text-xl font-extrabold text-white">
                  Selfie honteux ou totem bien belge
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Les joueurs rejoignent direct sur leur smartphone. Question et 4 gros boutons
                  géants tiennent toujours sur un seul écran super lisible, sans jamais scroller.
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2.5">
                <p className="text-xs font-mono font-bold text-amber-400">03 · La sentence</p>
                <h3 className="font-display text-xl font-extrabold text-white">
                  Rapidité récompensée, erreur punie
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Chacun garde son score en secret jusqu’au podium final — où le premier rafle la
                  fanfare et le dernier se prend le trombone de la tournée générale !
                </p>
              </div>
            </div>

            {/* Interactive 500/1000 Scale Explorer */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                    Le Barème Apéro à l’échelle 500 / 1 000 en un coup d’œil
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">{activeScale.subtitle}</p>
                </div>

                <div className="flex flex-wrap gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-xl shrink-0">
                  {(
                    [
                      { id: 'normal', label: 'Manche normale' },
                      { id: 'quitte_double', label: 'Quitte ou Double' },
                      { id: 'last_x2', label: 'Dernière x2' },
                      { id: 'subsidiaire', label: 'Subsidiaire' },
                    ] as Array<{ id: ScalePreviewScenario; label: string }>
                  ).map((tab) => {
                    const active = scaleScenario === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setScaleScenario(tab.id)}
                        className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {activeScale.rows.map((row) => (
                  <div
                    key={row.label}
                    className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-2"
                  >
                    <span className="text-xs text-slate-400 leading-snug">{row.label}</span>
                    <span className={`font-mono text-xl sm:text-2xl font-extrabold tabular-nums ${row.toneClass}`}>
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: THE 4 CRAZY WTF GAME MODES WITH CUSTOM ARTWORKS */}
        <section id="modes" className="border-t border-slate-800/80 py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-bold text-rose-400">
                Règles cumulables selon votre degré de folie
              </p>
              <h2
                className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1"
                style={{ textWrap: 'balance' }}
              >
                Les 4 modes qui font exploser la soirée
              </h2>
            </div>
            <p className="text-sm text-slate-400 max-w-md">
              Active un mode, deux modes ou les quatre en même temps dans le salon de l’animateur.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Mode 1: Quitte ou Double (Featured wide card) */}
            <button
              type="button"
              onClick={() => setRulesModalOpen(true)}
              className="lg:col-span-7 text-left rounded-3xl overflow-hidden border border-slate-800 hover:border-amber-400/60 bg-slate-900 flex flex-col md:flex-row transition-colors cursor-pointer group"
            >
              <div className="md:w-1/2 relative min-h-[220px] bg-slate-950 overflow-hidden">
                {!quitteImgFailed ? (
                  <img
                    src={MODE_QUITTE_IMG_URL}
                    alt="Dés dorés, buzzer rouge et couronne de fête pour le mode Quitte ou Double"
                    referrerPolicy="no-referrer"
                    onError={() => setQuitteImgFailed(true)}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl">🎲</div>
                )}
              </div>
              <div className="md:w-1/2 p-6 sm:p-7 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <p className="text-xs font-mono font-bold text-amber-400">
                    Pari à l’aveugle · Jusqu’à +2 000 pts
                  </p>
                  <h3 className="font-display text-2xl font-extrabold text-white">
                    Quitte ou Double
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Avant la question, tu vois uniquement la{' '}
                    <strong className="text-white">catégorie</strong> et le{' '}
                    <strong className="text-white">thème</strong> — jamais la difficulté ni le texte.
                    Tu doubles la mise ? Si tu as bon c’est jackpot x2, si tu te rates c’est -1 000 pts !
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-300 inline-flex items-center gap-1">
                  <span>Lire le barème du pari</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>

            {/* Mode 2: Mort Subite */}
            <button
              type="button"
              onClick={() => setRulesModalOpen(true)}
              className="lg:col-span-5 text-left rounded-3xl overflow-hidden border border-slate-800 hover:border-rose-400/60 bg-slate-900 flex flex-col transition-colors cursor-pointer group"
            >
              <div className="h-48 relative bg-slate-950 overflow-hidden">
                {!mortImgFailed ? (
                  <img
                    src={MODE_MORT_IMG_URL}
                    alt="Gong de kermesse et couronne paniquée devant une trappe de scène pour la Mort Subite"
                    referrerPolicy="no-referrer"
                    onError={() => setMortImgFailed(true)}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl">💀</div>
                )}
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-xs font-mono font-bold text-rose-400">
                    Dernier survivant · Repêchage collectif inclus
                  </p>
                  <h3 className="font-display text-2xl font-extrabold text-white">
                    Mort Subite
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Une erreur ou un chrono dépassé et hop, tu passes spectateur à balancer des
                    vannes. Si toute la table se trompe en même temps, tout le monde est sauvé !
                  </p>
                </div>
                <span className="text-xs font-bold text-rose-300 inline-flex items-center gap-1">
                  <span>Voir les règles de survie</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>

            {/* Mode 3: Questions Subsidiaires */}
            <button
              type="button"
              onClick={() => setRulesModalOpen(true)}
              className="lg:col-span-6 text-left rounded-3xl overflow-hidden border border-slate-800 hover:border-emerald-400/60 bg-slate-900 flex flex-col md:flex-row transition-colors cursor-pointer group"
            >
              <div className="md:w-5/12 relative min-h-[210px] bg-slate-950 overflow-hidden">
                {!potImgFailed ? (
                  <img
                    src={MODE_POT_IMG_URL}
                    alt="Chaudrons de taverne débordant de pièces d’or et capsules belges pour le pot à partager"
                    referrerPolicy="no-referrer"
                    onError={() => setPotImgFailed(true)}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl">🪙</div>
                )}
              </div>
              <div className="md:w-7/12 p-6 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <p className="text-xs font-mono font-bold text-emerald-400">
                    Pot commun · -2 500 pts ou Passer -250 pts
                  </p>
                  <h3 className="font-display text-2xl font-extrabold text-white">
                    Questions Subsidiaires
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Chaque erreur balance 2 500 pts dans le chaudron. Tu te dégonfles ? Passe pour
                    -250 pts. Les gagnants se partagent le pactole (les plus rapides prennent le surplus) !
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-300 inline-flex items-center gap-1">
                  <span>Voir la formule de partage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>

            {/* Mode 4: Jokers 50/50 & Bouclier */}
            <button
              type="button"
              onClick={() => setRulesModalOpen(true)}
              className="lg:col-span-6 text-left rounded-3xl overflow-hidden border border-slate-800 hover:border-sky-400/60 bg-slate-900 p-6 sm:p-7 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-mono font-bold text-sky-400">
                    1× 50/50 + 1× Bouclier par joueur
                  </p>
                  <h3 className="font-display text-2xl font-extrabold text-white">
                    Jokers individuels secrets
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed max-w-lg">
                    À utiliser en douce sur ton téléphone quand la question sent le piège :
                    le <strong className="text-sky-300">50/50</strong> rayera deux mauvaises réponses
                    sur ton écran, et le <strong className="text-emerald-300">Bouclier</strong> annule
                    n’importe quelle perte de points tout en te sauvant d’une élimination en Mort Subite !
                  </p>
                </div>

                {/* Custom crisp vector badge graphic */}
                <div className="w-24 h-24 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
                    <path
                      d="M40 10 L64 19 V39 C64 55 53 65 40 70 C27 65 16 55 16 39 V19 Z"
                      fill="#064E3B"
                      stroke="#34D399"
                      strokeWidth="3"
                    />
                    <text
                      x="40"
                      y="46"
                      textAnchor="middle"
                      fill="#F8FAFC"
                      fontSize="16"
                      fontWeight="800"
                      fontFamily="monospace"
                    >
                      50/50
                    </text>
                  </svg>
                </div>
              </div>
              <span className="text-xs font-bold text-sky-300 inline-flex items-center gap-1">
                <span>Comment activer les jokers</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </section>

        {/* SECTION 3: ALL 11 QUESTION PACKS WITH INTERACTIVE FILTER */}
        <section id="categories" className="border-t border-slate-800/80 bg-slate-900/35 py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-mono font-bold text-amber-400">
                  3 niveaux mélangés : facile, moyen, difficile
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1 tabular-nums">
                  {CATEGORIES_META.length} paquets ·{' '}
                  {totalQuestionsCount
                    ? `${totalQuestionsCount.toLocaleString('fr-FR')} questions`
                    : 'Catalogue complet prêt à jouer'}
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Mélange tout ou pioche seulement les thèmes qui mettent la table en feu.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-xl self-start">
                {(
                  [
                    { id: 'all', label: `Tout (${CATEGORIES_META.length})` },
                    { id: 'ambiance', label: 'Ambiance & Blagues' },
                    { id: 'savoir', label: 'Savoir, Lois & Mythes' },
                    { id: 'culture', label: 'Ciné, SF, Musique & Sport' },
                  ] as Array<{ id: CategoryFilterGroup; label: string }>
                ).map((tab) => {
                  const active = catFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCatFilter(tab.id)}
                      className={`px-3 py-2 min-h-[38px] rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredCategories.map((cat) => {
                const count = catalog?.byCategory?.[cat.id];
                return (
                  <div
                    key={cat.id}
                    className="rounded-2xl p-5 border bg-slate-900 border-slate-800 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                        <span
                          className="font-semibold"
                          style={{ color: cat.accentColor }}
                        >
                          {cat.shortLabel}
                        </span>
                        <span className="font-mono tabular-nums">
                          {count ? `${count.toLocaleString('fr-FR')} q.` : 'Prêt'}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-white mt-2">
                        {cat.label}
                      </h3>
                      <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: COMPLETE PARTY ARSENAL + SOUND CHECK */}
        <section id="equipement" className="border-t border-slate-800/80 py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-bold text-emerald-400">
                Tout est déjà inclus dès l’ouverture du salon
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white mt-1">
                L’arsenal complet d’une soirée mémorable
              </h2>
            </div>

            {/* Interactive Soundboard Test */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playWinner();
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-400/50 text-xs font-bold text-amber-300 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Tester son Winner</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playLoser();
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-rose-500/50 text-xs font-bold text-rose-300 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Tester trombone Loser</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2.5">
              <h3 className="font-display text-lg font-extrabold text-white">
                4 équipes belges ou chacun pour soi
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                En mode équipes, rejoins {TEAMS_META.map((t) => `${t.emoji} ${t.name}`).join(', ')}.
                L’animateur peut équilibrer les camps en un clic avant le coup d’envoi.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2.5">
              <h3 className="font-display text-lg font-extrabold text-white">
                Questions privées sur vos potes
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Glisse tes propres anecdotes et dossiers gênants sur les gens à table directement
                depuis le salon de l’animateur avant de démarrer.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2.5">
              <h3 className="font-display text-lg font-extrabold text-white">
                Gages &amp; réactions en direct
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Envoie des vannes volantes sur la télé entre deux manches, et laisse l’écran
                balancer un gage bien senti dès que quelqu’un se plante.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2.5">
              <h3 className="font-display text-lg font-extrabold text-white">
                Scores secrets jusqu’au bout
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Par défaut, personne ne connaît les points des autres pendant la partie : chacun
                voit uniquement son compteur personnel jusqu’à l’explosion du podium final.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2.5">
              <h3 className="font-display text-lg font-extrabold text-white">
                Lisibilité XXL sur 1 seul écran
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Même après trois bières, l’énoncé et les 4 énormes touches de couleur restent
                calés sur un seul écran de smartphone sans jamais devoir scroller.
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2.5">
              <h3 className="font-display text-lg font-extrabold text-white">
                Appli installable en 1 touche
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Installe Oufti BarakQuiz directement sur l’écran d’accueil de ton téléphone ou PC
                grâce au bouton d’installation intégré en haut de page.
              </p>
            </div>
          </div>

          {/* Final Festive CTA Strip */}
          <div className="bg-slate-900 border border-amber-400/40 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                Les verres sont pleins ? C’est l’heure du premier round.
              </h3>
              <p className="text-sm text-slate-300">
                Lance une nouvelle table en plein écran et laisse les potes scanner le QR code.
              </p>
            </div>
            <button
              type="button"
              onClick={onCreateRoom}
              disabled={!connected}
              className="min-h-[50px] px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-display text-base font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Lancer une nouvelle table</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <span>
            <strong className="text-slate-200 font-semibold">Oufti BarakQuiz by Doudou</strong>{' '}
            · Quiz multijoueur en direct autour de la table
          </span>
          <div className="flex items-center gap-5">
            <a href="#regles" className="hover:text-white transition-colors">
              Barème 500/1 000
            </a>
            <a href="#modes" className="hover:text-white transition-colors">
              Modes de jeu
            </a>
            <button
              type="button"
              onClick={() => setRulesModalOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Règlement complet
            </button>
          </div>
        </div>
      </footer>

      <QrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(detectedCode) => {
          setScannerOpen(false);
          setRoomCode(detectedCode);
          setQrDetectedCode(detectedCode);
          window.setTimeout(() => nameInputRef.current?.focus(), 60);
        }}
      />

      <ModeRulesModal
        open={rulesModalOpen}
        onClose={() => setRulesModalOpen(false)}
      />
    </div>
  );
}
