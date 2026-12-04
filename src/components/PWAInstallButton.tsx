import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Laptop,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import { usePWAInstall, type InstallDeviceKind } from '../lib/usePWAInstall';

interface PWAInstallButtonProps {
  compactOnMobile?: boolean;
  variant?: 'header' | 'banner' | 'button';
}

const DEVICE_TABS: Array<{
  id: InstallDeviceKind;
  label: string;
}> = [
  { id: 'ios', label: 'iPhone / iPad' },
  { id: 'android', label: 'Android / Tablette' },
  { id: 'desktop', label: 'PC / Mac' },
];

export function PWAInstallButton({
  compactOnMobile = false,
  variant = 'header',
}: PWAInstallButtonProps) {
  const {
    isInstallable,
    isInstalled,
    deviceKind,
    isTablet,
    browserHint,
    install,
  } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<InstallDeviceKind>(deviceKind);

  useEffect(() => {
    setActiveTab(deviceKind);
  }, [deviceKind]);

  // Automatically hide completely when already running as an installed app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setActiveTab(deviceKind);
    setShowGuide(true);
  };

  const deviceBadgeText =
    deviceKind === 'ios'
      ? isTablet
        ? 'Compatible iPadOS (Safari)'
        : 'Compatible iPhone (Safari)'
      : deviceKind === 'android'
        ? isTablet
          ? 'Installation directe Tablette Android'
          : 'Installation directe Android'
        : 'Installation directe PC / Mac';

  return (
    <>
      {variant === 'banner' ? (
        <div className="bg-gradient-to-r from-emerald-500/15 via-amber-400/15 to-emerald-500/15 border-2 border-emerald-400/60 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg shadow-emerald-950/30">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <img
              src="./src/assets/images/oufti_barakquiz_icon_1796339376591.jpg"
              alt="Icône Oufti BarakQuiz"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-2xl object-cover border border-emerald-400/60 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-mono font-bold text-emerald-300">
                {deviceBadgeText} · Plein écran sans barre d’adresse
              </p>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-white mt-0.5">
                Installer l’application sur cet appareil
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Prévue pour iPhone, iPad, smartphone &amp; tablette Android, et PC.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClick}
            className="min-h-[48px] px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-md shadow-emerald-500/20"
            aria-label="Installer l’application Oufti BarakQuiz"
          >
            <Download className="w-5 h-5 shrink-0" />
            <span>
              {isInstallable ? 'Installer maintenant' : 'Installer l’appli'}
            </span>
          </button>
        </div>
      ) : variant === 'button' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/70 text-emerald-200 font-display text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          aria-label="Installer l’application Oufti BarakQuiz"
        >
          <Download className="w-4 h-4 shrink-0 text-emerald-300" />
          <span>Installer l’appli sur cet appareil</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm shadow-emerald-500/30"
          aria-label="Installer l’application Oufti BarakQuiz"
          title="Installer l’appli (iPhone, Android, Tablette, PC)"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className={compactOnMobile ? 'hidden sm:inline' : ''}>
            Installer l’appli
          </span>
          {compactOnMobile && <span className="sm:hidden">Installer</span>}
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div
            className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="./src/assets/images/oufti_barakquiz_icon_1796339376591.jpg"
                  alt="Icône Oufti BarakQuiz"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-700 shrink-0"
                />
                <div>
                  <h2
                    id="pwa-install-title"
                    className="font-display text-lg sm:text-xl font-extrabold text-white"
                  >
                    Installer Oufti BarakQuiz
                  </h2>
                  <p className="text-xs text-slate-400">
                    Icône sur l’écran d’accueil · iPhone, iPad, Android, Tablette &amp; PC
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center shrink-0 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInstallable && (
              <button
                type="button"
                onClick={async () => {
                  const ok = await install();
                  if (ok) setShowGuide(false);
                }}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-5 h-5" />
                <span>Lancer l’installation directe en 1 clic</span>
              </button>
            )}

            {browserHint === 'inapp' && (
              <div className="px-3.5 py-3 rounded-xl bg-amber-950/60 border border-amber-500/50 text-xs text-amber-200 leading-relaxed">
                <strong>Tu es dans un navigateur intégré</strong> (WhatsApp, Messenger,
                Instagram…) : touche le menu <strong>•••</strong> puis choisis{' '}
                <strong>Ouvrir dans Safari</strong> (iPhone/iPad) ou{' '}
                <strong>Ouvrir dans Chrome</strong> (Android) pour pouvoir installer l’appli.
              </div>
            )}

            {/* Interactive Device Tabs */}
            <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {DEVICE_TABS.map((tab) => {
                const active = activeTab === tab.id;
                const Icon =
                  tab.id === 'ios'
                    ? Smartphone
                    : tab.id === 'android'
                      ? Tablet
                      : Laptop;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === 'ios' && (
              <div className="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 text-sm text-slate-200 space-y-3">
                <p className="font-bold text-amber-300">
                  Sur iPhone &amp; iPad (obligatoirement avec Safari) :
                </p>
                <ol className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Touche l’icône{' '}
                      <Share className="w-4 h-4 text-amber-400 inline mx-0.5" />{' '}
                      <strong className="text-white">Partager</strong> dans la barre
                      du navigateur Safari (en bas sur iPhone, en haut sur iPad).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Fais défiler la liste et touche{' '}
                      <PlusSquare className="w-4 h-4 text-emerald-400 inline mx-0.5" />{' '}
                      <strong className="text-white">Sur l’écran d’accueil</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Confirme en touchant{' '}
                      <strong className="text-white">Ajouter</strong> en haut à droite.
                    </span>
                  </li>
                </ol>
              </div>
            )}

            {activeTab === 'android' && (
              <div className="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 text-sm text-slate-200 space-y-3">
                <p className="font-bold text-emerald-300">
                  Sur Smartphone &amp; Tablette Android (Chrome, Edge, Samsung Internet) :
                </p>
                <ol className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-400/20 text-emerald-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Ouvre le menu{' '}
                      <MoreVertical className="w-4 h-4 text-emerald-300 inline mx-0.5" />{' '}
                      en haut à droite (ou les 3 barres sur Samsung Internet).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-400/20 text-emerald-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Touche{' '}
                      <strong className="text-white">Installer l’application</strong> ou{' '}
                      <strong className="text-white">Ajouter à l’écran d’accueil</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-400/20 text-emerald-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Valide <strong className="text-white">Installer</strong> : l’appli
                      apparaît avec les autres applis en plein écran.
                    </span>
                  </li>
                </ol>
              </div>
            )}

            {activeTab === 'desktop' && (
              <div className="bg-slate-950/75 border border-slate-800 rounded-2xl p-4 text-sm text-slate-200 space-y-3">
                <p className="font-bold text-sky-300">
                  Sur PC Windows / Mac / Linux (Chrome ou Microsoft Edge) :
                </p>
                <ol className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-sky-400/20 text-sky-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Regarde tout à droite dans la barre d’adresse et clique sur
                      l’icône <strong className="text-white">Installer</strong>{' '}
                      (écran avec flèche).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-sky-400/20 text-sky-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Ou ouvre le menu <strong className="text-white">⋮ / •••</strong> →{' '}
                      <strong className="text-white">Applications</strong> →{' '}
                      <strong className="text-white">Installer Oufti BarakQuiz</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-sky-400/20 text-sky-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Une fois installée, l’appli s’ouvre dans sa propre fenêtre dédiée
                      sur le Bureau ou la barre des tâches.
                    </span>
                  </li>
                </ol>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-slate-400 px-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Ce bouton disparaît automatiquement dès que tu lances l’appli installée.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-sm font-extrabold cursor-pointer"
            >
              Compris !
            </button>
          </div>
        </div>
      )}
    </>
  );
}
