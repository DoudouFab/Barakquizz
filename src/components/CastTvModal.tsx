import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Cast,
  Check,
  Copy,
  ExternalLink,
  Laptop,
  Smartphone,
  Tv,
  X,
} from 'lucide-react';

interface PresentationRequestInstance {
  start: () => Promise<unknown>;
}

type PresentationRequestCtor = new (urls: string[]) => PresentationRequestInstance;

function getPresentationRequestCtor(): PresentationRequestCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { PresentationRequest?: PresentationRequestCtor };
  return typeof w.PresentationRequest === 'function' ? w.PresentationRequest : null;
}

interface CastTvModalProps {
  open: boolean;
  onClose: () => void;
  roomCode: string;
  cloudMode?: boolean;
}

export function CastTvModal({
  open,
  onClose,
  roomCode,
  cloudMode = false,
}: CastTvModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [castState, setCastState] = useState<'idle' | 'launching' | 'active' | 'error'>('idle');
  const [castMessage, setCastMessage] = useState<string | null>(null);

  const querySuffix = cloudMode ? `?tv=${roomCode}&mode=cloud` : `?tv=${roomCode}`;
  const tvUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}${querySuffix}`
      : `./${querySuffix}`;

  const presentationSupported = Boolean(getPresentationRequestCtor());

  useEffect(() => {
    if (!open) return;
    setCastState('idle');
    setCastMessage(null);
    let active = true;
    QRCode.toDataURL(tvUrl, {
      width: 280,
      margin: 2,
      color: {
        dark: '#0B1120',
        light: '#F8FAFC',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open, tvUrl]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(tvUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleBrowserCast = async () => {
    const Ctor = getPresentationRequestCtor();
    if (!Ctor) {
      setCastState('error');
      setCastMessage(
        'Ce navigateur ne supporte pas le Cast direct. Utilise Smart View / Miracast / AirPlay ou ouvre le lien ?tv sur la TV.'
      );
      return;
    }

    setCastState('launching');
    setCastMessage(null);
    try {
      const req = new Ctor([tvUrl]);
      await req.start();
      setCastState('active');
      setCastMessage(
        'Écran TV envoyé ! Ton téléphone continue de piloter la partie normalement.'
      );
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      const msg = err instanceof Error ? err.message : '';
      setCastState('error');
      if (name === 'AbortError' || name === 'NotAllowedError') {
        setCastMessage(
          'Sélection annulée ou bloquée dans cette fenêtre intégrée. Utilise Chrome « ⋮ → Caster », Smart View / Miracast ou ouvre le lien TV ci-dessous.'
        );
      } else if (name === 'NotFoundError') {
        setCastMessage(
          'Aucun téléviseur compatible Chromecast / Android TV détecté sur le même Wi-Fi. Pour Miracast, utilise le raccourci système ci-dessous.'
        );
      } else {
        setCastMessage(
          msg ||
            'Impossible de lancer le Cast navigateur directement ici. Utilise le lien TV ou Miracast ci-dessous.'
        );
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Projeter l’écran principal vers une TV"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl p-5 sm:p-7 space-y-5 shadow-2xl my-auto"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-400/50 text-amber-300 flex items-center justify-center shrink-0">
              <Tv className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                Projeter vers la TV · Table {roomCode}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Garde ton téléphone ou PC comme télécommande et affiche la vue TV plein écran.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 1. Native Browser Cast (Chromecast / Google TV / Android TV) */}
        <div className="rounded-2xl bg-slate-950/90 border border-amber-400/40 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-white flex items-center gap-2">
                <Cast className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Cast navigateur direct (Chromecast / Google TV)</span>
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Envoie uniquement l’affichage TV sans afficher tes boutons animateur.
              </p>
            </div>

            <button
              type="button"
              onClick={handleBrowserCast}
              disabled={castState === 'launching'}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Cast className="w-4 h-4" />
              <span>
                {castState === 'launching'
                  ? 'Recherche TV...'
                  : presentationSupported
                    ? 'Caster sur la TV'
                    : 'Tester le Cast'}
              </span>
            </button>
          </div>

          {castMessage && (
            <p
              className={`text-xs rounded-xl px-3 py-2 border ${
                castState === 'active'
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                  : 'bg-amber-950/50 border-amber-500/40 text-amber-200'
              }`}
            >
              {castMessage}
            </p>
          )}
        </div>

        {/* 2. Synchronized TV URL + QR Code */}
        <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-4 flex flex-col sm:flex-row items-center gap-4">
          {qrDataUrl && (
            <div className="bg-slate-50 rounded-xl p-2 w-28 h-28 shrink-0 flex items-center justify-center">
              <img
                src={qrDataUrl}
                alt={`QR Code Écran TV table ${roomCode}`}
                className="w-full h-full object-contain"
              />
            </div>
          )}

          <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
            <div>
              <h3 className="font-display text-base font-bold text-white">
                Ouvrir directement sur le navigateur de la TV (ou PC HDMI)
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Scanne ce QR ou ouvre ce lien sur la Smart TV / PlayStation / Xbox / PC branché en HDMI : l’écran reste 100 % synchronisé en lecture seule.
              </p>
            </div>

            <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-amber-300 truncate select-all">
              {tvUrl}
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Lien TV copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                    <span>Copier le lien TV</span>
                  </>
                )}
              </button>

              <a
                href={tvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Ouvrir la vue TV (nouvel onglet)</span>
              </a>
            </div>
          </div>
        </div>

        {/* 3. Miracast / Smart View / AirPlay honest OS shortcut guide */}
        <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 space-y-2.5">
          <p className="text-xs font-bold text-slate-200 flex items-center gap-2">
            <Laptop className="w-4 h-4 text-sky-400 shrink-0" />
            <span>
              Miracast, Smart View &amp; AirPlay (miroir d’écran du téléphone / PC)
            </span>
          </p>
          <p className="text-xs text-slate-400 leading-relaxed">
            Les navigateurs web ne peuvent pas déclencher directement Miracast (contrôle système de l’appareil). Pour dupliquer ton écran sur une TV Samsung, LG, Sony ou box TV :
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200">
              <strong className="text-amber-300 inline-flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5" /> Android / Samsung :
              </strong>{' '}
              Glisse vers le bas → touche <strong>Smart View</strong> ou <strong>Diffuser</strong>, puis mets le jeu en plein écran.
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200">
              <strong className="text-sky-300">Windows (Miracast) :</strong> Appuie sur{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[11px]">
                Win + K
              </kbd>{' '}
              pour connecter ta TV sans fil.
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200">
              <strong className="text-emerald-300">iPhone / Mac :</strong> Centre de contrôle →{' '}
              <strong>Recopie de l’écran (AirPlay)</strong>.
            </div>
            <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200">
              <strong className="text-rose-300">Chrome PC / Android :</strong> Menu{' '}
              <strong>⋮ → Enregistrer et partager → Caster l’onglet</strong>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
