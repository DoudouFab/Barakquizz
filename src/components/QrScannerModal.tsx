import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, X } from 'lucide-react';

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  onDetected: (roomCode: string, mode?: 'cloud' | 'ws') => void;
}

function extractQrTarget(
  raw: string
): { roomCode: string; mode?: 'cloud' | 'ws' } | null {
  const trimmed = raw.trim();
  if (/^\d{4,6}$/.test(trimmed)) {
    return { roomCode: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    const param = parsed.searchParams.get('room');
    if (param && /^\d{4,6}$/.test(param.trim())) {
      const modeParam = parsed.searchParams.get('mode');
      const mode =
        modeParam === 'cloud' || modeParam === 'ws' ? modeParam : undefined;
      return { roomCode: param.trim(), mode };
    }
  } catch {
    // Fallback regex if URL constructor fails
  }
  const match = trimmed.match(/[?&]room=(\d{4,6})/);
  if (!match) return null;
  const modeMatch = trimmed.match(/[?&]mode=(cloud|ws)(?:&|$)/);
  const mode =
    modeMatch && (modeMatch[1] === 'cloud' || modeMatch[1] === 'ws')
      ? modeMatch[1]
      : undefined;
  return { roomCode: match[1], mode };
}

export function QrScannerModal({ open, onClose, onDetected }: QrScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    let stopped = false;
    let rafId = 0;
    let stream: MediaStream | null = null;
    setCameraError(null);

    const stopStream = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
        stream = null;
      }
    };

    const scanFrame = () => {
      if (stopped) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
        const w = video.videoWidth;
        const h = video.videoHeight;
        if (w > 0 && h > 0) {
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(video, 0, 0, w, h);
            const imageData = ctx.getImageData(0, 0, w, h);
            const decoded = jsQR(imageData.data, w, h, {
              inversionAttempts: 'dontInvert',
            });
            if (decoded?.data) {
              const target = extractQrTarget(decoded.data);
              if (target) {
                stopStream();
                onDetected(target.roomCode, target.mode);
                return;
              }
            }
          }
        }
      }
      rafId = requestAnimationFrame(scanFrame);
    };

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Caméra indisponible dans ce navigateur. Utilise directement la caméra de ton téléphone ou tape le code à 4 chiffres.'
      );
      return;
    }

    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      .then((mediaStream) => {
        if (stopped) {
          mediaStream.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch(() => {});
          rafId = requestAnimationFrame(scanFrame);
        }
      })
      .catch(() => {
        if (!stopped) {
          setCameraError(
            'Accès caméra refusé ou indisponible. Scanne avec l’appareil photo du téléphone ou saisis le code à 4 chiffres.'
          );
        }
      });

    return () => {
      stopped = true;
      stopStream();
    };
  }, [open, onDetected]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scanner le QR code de la table"
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2 text-white font-display font-bold">
            <Camera className="w-5 h-5 text-amber-400" />
            <span>Scanner le QR code</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
            aria-label="Fermer le scanner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {cameraError ? (
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-6 text-center space-y-3">
              <p className="text-sm text-slate-300 leading-relaxed">{cameraError}</p>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm cursor-pointer"
              >
                Taper le code manuellement
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-black border border-slate-800">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-8 border-2 border-amber-400/80 rounded-2xl" />
              </div>
              <canvas ref={canvasRef} className="hidden" />
              <p className="text-xs text-slate-400 text-center">
                Vise le QR code affiché sur l’écran principal pour remplir automatiquement le code de la table.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
