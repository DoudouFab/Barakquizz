import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { HostView } from './components/HostView';
import { LandingScreen } from './components/LandingScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PlayerView } from './components/PlayerView';
import { soundEngine } from './lib/sound';
import { useFirestoreGame } from './lib/useFirestoreGame';
import { useGameSocket } from './lib/useGameSocket';

const LocalGameView = lazy(() =>
  import('./components/LocalGameView').then((m) => ({
    default: m.LocalGameView,
  }))
);

export type TransportMode = 'ws' | 'cloud';

export default function App() {
  const [muted, setMuted] = useState(false);
  const [localMode, setLocalMode] = useState(false);
  const [browsingHome, setBrowsingHome] = useState(false);

  const urlParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return { roomCode: '', forceCloud: false };
    }
    const params = new URLSearchParams(window.location.search);
    return {
      roomCode: (params.get('room') || '').replace(/[^0-9]/g, '').slice(0, 6),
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
  const sendActive = isCloud ? fs.sendMessage : ws.sendMessage;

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
      <>
        <HostView
          roomState={roomState}
          serverOffsetMs={serverOffsetMs}
          reactions={reactions}
          errorMessage={errorMessage}
          muted={muted}
          cloudMode={isCloud}
          onToggleMute={handleToggleMute}
          onSend={sendActive}
          onBrowseHome={() => setBrowsingHome(true)}
          onLeave={() => {
            setBrowsingHome(false);
            (isCloud ? fs.leaveTable : ws.leaveTable)();
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (!browsingHome && role === 'player' && roomState && playerId) {
    return (
      <>
        <PlayerView
          roomState={roomState}
          playerId={playerId}
          serverOffsetMs={serverOffsetMs}
          errorMessage={errorMessage}
          muted={muted}
          onToggleMute={handleToggleMute}
          onSend={sendActive}
          onBrowseHome={() => setBrowsingHome(true)}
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
        transportMode={activeTransport}
        onChangeTransport={(next) => setPreferredTransport(next)}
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
          (isCloud ? fs.createRoom : ws.createRoom)(game);
        }}
        onJoinRoom={(code, name, avatar) => {
          setBrowsingHome(false);
          (isCloud ? fs.joinRoom : ws.joinRoom)(code, name, avatar);
        }}
        onPlayLocal={() => setLocalMode(true)}
        onClearError={isCloud ? fs.clearError : ws.clearError}
      />
      <OfflineIndicator />
    </>
  );
}
