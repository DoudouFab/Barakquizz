import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { HostView } from './components/HostView';
import { LandingScreen } from './components/LandingScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PlayerView } from './components/PlayerView';
import { TvDisplayView } from './components/TvDisplayView';
import { soundEngine } from './lib/sound';
import { useFirestoreGame } from './lib/useFirestoreGame';
import { useGameSocket } from './lib/useGameSocket';
import type { PartyGameId } from '../shared/types';

const LocalGameView = lazy(() =>
  import('./components/LocalGameView').then((m) => ({
    default: m.LocalGameView,
  }))
);

export type TransportMode = 'ws' | 'cloud';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<
  { children: ReactNode; onResetHome?: () => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Erreur inattendue d’affichage.',
    };
  }

  componentDidCatch(error: unknown) {
    console.error('AppErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen bg-[#0B1120] text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-rose-500/40 p-6 text-center space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-white">
            Oups ! L’écran a rencontré un imprévu
          </h2>
          <p className="text-sm text-slate-300">
            Tu peux relancer l’affichage sans fermer ta table ou revenir à l’accueil.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-sm cursor-pointer"
            >
              Réessayer
            </button>
            {this.props.onResetHome && (
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  this.props.onResetHome?.();
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-sm cursor-pointer"
              >
                Retour au salon / accueil
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default function App() {
  const [muted, setMuted] = useState(false);
  const [localMode, setLocalMode] = useState(false);
  const [browsingHome, setBrowsingHome] = useState(false);
  const pendingAutoCloudGameRef = useRef<PartyGameId | undefined | null>(null);
  const autoTvJoinedRef = useRef(false);

  const urlParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return { roomCode: '', tvCode: '', forceCloud: false };
    }
    const params = new URLSearchParams(window.location.search);
    return {
      roomCode: (params.get('room') || '').replace(/[^0-9]/g, '').slice(0, 6),
      tvCode: (params.get('tv') || '').replace(/[^0-9]/g, '').slice(0, 6),
      forceCloud: params.get('mode') === 'cloud',
    };
  }, []);

  const [preferredTransport, setPreferredTransport] = useState<TransportMode | null>(
    urlParams.forceCloud ? 'cloud' : null
  );

  useEffect(() => {
    const unlockAudio = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  const ws = useGameSocket();
  const fs = useFirestoreGame();

  // Priority:
  // 1. Active session already running on WS or Firestore
  // 2. Explicit user toggle or ?mode=cloud
  // 3. Auto-switch to Cloud Firestore when Node WS server is unreachable (e.g. GitHub Pages)
  const activeTransport: TransportMode =
    fs.role !== 'none'
      ? 'cloud'
      : ws.role !== 'none'
        ? 'ws'
        : preferredTransport
          ? preferredTransport
          : !ws.connected && ws.serverUnreachable
            ? 'cloud'
            : 'ws';

  const isCloud = activeTransport === 'cloud';

  const role = isCloud ? fs.role : ws.role;
  const playerId = isCloud ? fs.playerId : ws.playerId;
  const roomState = isCloud ? fs.roomState : ws.roomState;
  const serverOffsetMs = isCloud ? fs.serverOffsetMs : ws.serverOffsetMs;
  const errorMessage = isCloud ? fs.errorMessage : ws.errorMessage;
  const reactions = isCloud ? fs.reactions : ws.reactions;
  const connected = isCloud ? fs.authReady : ws.connected;
  const creatingRoom = isCloud ? fs.creatingRoom : ws.creatingRoom;
  const sendActive = isCloud ? fs.sendMessage : ws.sendMessage;

  useEffect(() => {
    if (ws.role === 'host') {
      pendingAutoCloudGameRef.current = null;
    } else if (
      pendingAutoCloudGameRef.current !== null &&
      !ws.connected &&
      ws.serverUnreachable &&
      preferredTransport === null
    ) {
      const gameToCreate = pendingAutoCloudGameRef.current;
      pendingAutoCloudGameRef.current = null;
      void fs.createRoom(gameToCreate);
    }
  }, [ws.role, ws.connected, ws.serverUnreachable, preferredTransport, fs]);

  useEffect(() => {
    if (!urlParams.tvCode || autoTvJoinedRef.current) return;
    if (fs.role !== 'none' || ws.role !== 'none') {
      autoTvJoinedRef.current = true;
      return;
    }

    if (isCloud) {
      if (!fs.authReady) return;
      autoTvJoinedRef.current = true;
      void fs.watchTv(urlParams.tvCode);
      return;
    }

    if (ws.connected) {
      autoTvJoinedRef.current = true;
      ws.watchTv(urlParams.tvCode);
      return;
    }

    if (ws.serverUnreachable && fs.authReady && preferredTransport === null) {
      autoTvJoinedRef.current = true;
      setPreferredTransport('cloud');
      void fs.watchTv(urlParams.tvCode);
    }
  }, [
    urlParams.tvCode,
    isCloud,
    fs,
    ws,
    preferredTransport,
  ]);

  useEffect(() => {
    if (role === 'none' && browsingHome) {
      setBrowsingHome(false);
    }
  }, [role, browsingHome]);

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  };

  if (localMode) {
    return (
      <>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#0B1120] text-slate-200 flex items-center justify-center font-display text-lg font-bold">
              Préparation du mode local...
            </div>
          }
        >
          <LocalGameView
            muted={muted}
            onToggleMute={handleToggleMute}
            onExit={() => setLocalMode(false)}
          />
        </Suspense>
        <OfflineIndicator />
      </>
    );
  }

  if (!browsingHome && role === 'host' && roomState) {
    return (
      <AppErrorBoundary
        onResetHome={() => {
          sendActive({ type: 'restart_game' });
        }}
      >
        <HostView
          roomState={roomState}
          serverOffsetMs={serverOffsetMs}
          reactions={reactions}
          errorMessage={errorMessage}
          muted={muted}
          cloudMode={isCloud}
          onToggleMute={handleToggleMute}
          onSend={sendActive}
          onClearError={isCloud ? fs.clearError : ws.clearError}
          onBrowseHome={() => setBrowsingHome(true)}
          onLeave={() => {
            setBrowsingHome(false);
            (isCloud ? fs.leaveTable : ws.leaveTable)();
          }}
        />
        <OfflineIndicator />
      </AppErrorBoundary>
    );
  }

  if (!browsingHome && role === 'player' && roomState && playerId) {
    return (
      <AppErrorBoundary
        onResetHome={() => {
          setBrowsingHome(false);
          (isCloud ? fs.leaveTable : ws.leaveTable)();
        }}
      >
        <PlayerView
          roomState={roomState}
          playerId={playerId}
          serverOffsetMs={serverOffsetMs}
          errorMessage={errorMessage}
          muted={muted}
          onToggleMute={handleToggleMute}
          onSend={sendActive}
          onClearError={isCloud ? fs.clearError : ws.clearError}
          onBrowseHome={() => setBrowsingHome(true)}
          onLeave={() => {
            setBrowsingHome(false);
            (isCloud ? fs.leaveTable : ws.leaveTable)();
          }}
        />
        <OfflineIndicator />
      </AppErrorBoundary>
    );
  }

  if (!browsingHome && role === 'tv' && roomState) {
    return (
      <>
        <TvDisplayView
          roomState={roomState}
          serverOffsetMs={serverOffsetMs}
          reactions={reactions}
          muted={muted}
          cloudMode={isCloud}
          onToggleMute={handleToggleMute}
          onLeave={() => {
            setBrowsingHome(false);
            (isCloud ? fs.leaveTable : ws.leaveTable)();
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  const connectedTable =
    role !== 'none' && roomState
      ? {
          roomCode: roomState.roomCode,
          role,
          activeGame: roomState.activeGame ?? 'quiz',
          playerCount: roomState.players.length,
        }
      : null;

  return (
    <>
      <LandingScreen
        initialRoomCode={urlParams.roomCode}
        connected={connected}
        wsConnected={ws.connected}
        serverUnreachable={ws.serverUnreachable}
        creatingRoom={creatingRoom}
        transportMode={activeTransport}
        onChangeTransport={(next) => {
          pendingAutoCloudGameRef.current = null;
          setPreferredTransport(next);
        }}
        firebaseUser={fs.firebaseUser}
        authReady={fs.authReady}
        authLoading={fs.authLoading}
        onSignInGoogle={fs.signInGoogle}
        errorMessage={errorMessage}
        muted={muted}
        onToggleMute={handleToggleMute}
        connectedTable={connectedTable}
        onResumeTable={() => setBrowsingHome(false)}
        onSwitchTableGame={(game) => {
          sendActive({ type: 'switch_game', game });
          setBrowsingHome(false);
        }}
        onCreateRoom={(game) => {
          setBrowsingHome(false);
          if (isCloud) {
            void fs.createRoom(game);
            return;
          }
          if (!ws.connected && ws.serverUnreachable && preferredTransport === null) {
            setPreferredTransport('cloud');
            void fs.createRoom(game);
            return;
          }
          if (!ws.connected && preferredTransport === null) {
            pendingAutoCloudGameRef.current = game;
          }
          ws.createRoom(game);
        }}
        onJoinRoom={(code, name, avatar) => {
          setBrowsingHome(false);
          if (isCloud) {
            void fs.joinRoom(code, name, avatar);
          } else {
            ws.joinRoom(code, name, avatar);
          }
        }}
        onWatchTv={(code) => {
          setBrowsingHome(false);
          if (isCloud) {
            void fs.watchTv(code);
          } else if (!ws.connected && ws.serverUnreachable && preferredTransport === null) {
            setPreferredTransport('cloud');
            void fs.watchTv(code);
          } else {
            ws.watchTv(code);
          }
        }}
        onPlayLocal={() => setLocalMode(true)}
        onClearError={isCloud ? fs.clearError : ws.clearError}
      />
      <OfflineIndicator />
    </>
  );
}
