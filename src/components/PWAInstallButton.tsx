import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';

interface PWAInstallButtonProps {
  compactOnMobile?: boolean;
}

export function PWAInstallButton({
  compactOnMobile = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-400/50 text-xs sm:text-sm font-semibold text-amber-300 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        aria-label="Installer l’application Oufti BarakQuiz"
        title="Installer l’application"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className={compactOnMobile ? 'hidden sm:inline' : ''}>
          Installer l’appli
        </span>
        {compactOnMobile && <span className="sm:hidden">Installer</span>}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div
            className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 space-y-4 shadow-2xl"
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
                    className="font-display text-lg font-extrabold text-white"
                  >
                    Installer Oufti BarakQuiz
                  </h2>
                  <p className="text-xs text-slate-400">
                    Icône directe sur ton écran d’accueil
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

            {isIOS ? (
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 text-sm text-slate-200 space-y-2">
                <p className="font-semibold text-amber-300">
                  Sur iPhone / iPad (Safari) :
                </p>
                <p className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
                  <span>1. Touche le bouton</span>
                  <Share className="w-4 h-4 text-amber-400 inline shrink-0" />
                  <strong>Partager</strong>
                  <span>en bas de Safari.</span>
                </p>
                <p className="text-xs sm:text-sm text-slate-300">
                  2. Fais défiler et touche{' '}
                  <strong className="text-white">Sur l’écran d’accueil</strong>.
                </p>
              </div>
            ) : (
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 text-sm text-slate-200 space-y-2">
                <p className="font-semibold text-amber-300">
                  Sur Android, Chrome ou Edge :
                </p>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Si la fenêtre d’installation ne s’est pas ouverte
                  automatiquement, ouvre l’application dans ton navigateur
                  (hors aperçu intégré), puis ouvre le menu{' '}
                  <strong className="text-white">⋮</strong> ou l’icône{' '}
                  <strong className="text-white">Installer</strong> dans la barre
                  d’adresse.
                </p>
              </div>
            )}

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
