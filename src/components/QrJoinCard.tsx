import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Maximize2, X } from 'lucide-react';

export function QrJoinCard({
  roomCode,
  cloudMode = false,
}: {
  roomCode: string;
  cloudMode?: boolean;
}) {
  const [qrUrl, setQrUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [enlarged, setEnlarged] = useState(false);

  const querySuffix = cloudMode ? `?room=${roomCode}&mode=cloud` : `?room=${roomCode}`;
  const joinUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}${querySuffix}`
      : `./${querySuffix}`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(joinUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#0B1120',
        light: '#F8FAFC',
      },
    })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [joinUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <>
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
        <button
          type="button"
          onClick={() => qrUrl && setEnlarged(true)}
          className="group relative bg-slate-50 rounded-xl p-2.5 shrink-0 w-40 h-40 flex items-center justify-center cursor-pointer"
          title="Agrandir le QR code"
          aria-label="Agrandir le QR code"
        >
          {qrUrl ? (
            <>
              <img
                src={qrUrl}
                alt={`QR Code pour rejoindre la table ${roomCode}`}
                className="w-full h-full object-contain rounded-lg"
              />
              <span className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-lg bg-slate-900/80 text-white flex items-center justify-center opacity-80 group-hover:opacity-100">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </>
          ) : (
            <div className="text-xs text-slate-500 text-center">QR Code</div>
          )}
        </button>

        <div className="flex-1 min-w-0 text-center sm:text-left">
          <p className="text-xs font-medium text-slate-400">
            Connexion par QR code ou par code à 4 chiffres
          </p>
          <div className="font-mono text-5xl sm:text-6xl font-bold tracking-widest text-amber-400 tabular-nums mt-1">
            {roomCode}
          </div>
          <p className="text-sm text-slate-300 mt-2">
            Scannez le QR code (appareil photo ou bouton sur l’accueil) ou saisissez simplement le code <strong className="font-mono text-white">{roomCode}</strong>.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Lien copié</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-400" />
                  <span>Copier le lien</span>
                </>
              )}
            </button>

            {qrUrl && (
              <button
                type="button"
                onClick={() => setEnlarged(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4 text-amber-400" />
                <span>Agrandir QR</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {enlarged && qrUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`QR code géant table ${roomCode}`}
          onClick={() => setEnlarged(false)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-bold text-amber-400">
                Table {roomCode}
              </span>
              <button
                type="button"
                onClick={() => setEnlarged(false)}
                className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4">
              <img
                src={qrUrl}
                alt={`QR code table ${roomCode}`}
                className="w-full h-auto object-contain"
              />
            </div>
            <p className="font-mono text-4xl font-extrabold tracking-widest text-white tabular-nums">
              {roomCode}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
