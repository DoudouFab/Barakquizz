import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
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
          if (!ws.connected && ws.serverUnreachable) {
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
          } else if (!ws.connected && ws.serverUnreachable) {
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
