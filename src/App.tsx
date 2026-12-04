import { useEffect, useMemo, useState } from 'react';
import { HostView } from './components/HostView';
import { LandingScreen } from './components/LandingScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PlayerView } from './components/PlayerView';
import { soundEngine } from './lib/sound';
import { useGameSocket } from './lib/useGameSocket';

export default function App() {
  const [muted, setMuted] = useState(false);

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

  const initialRoomCode = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') || '').replace(/[^0-9]/g, '').slice(0, 6);
  }, []);

  const {
    connected,
    serverUnreachable,
    role,
    playerId,
    roomState,
    serverOffsetMs,
    errorMessage,
    reactions,
    createRoom,
    joinRoom,
    leaveTable,
    sendMessage,
    clearError,
  } = useGameSocket();

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  };

  if (role === 'host' && roomState) {
    return (
      <>
        <HostView
          roomState={roomState}
          serverOffsetMs={serverOffsetMs}
          reactions={reactions}
          errorMessage={errorMessage}
          muted={muted}
          onToggleMute={handleToggleMute}
          onSend={sendMessage}
          onLeave={leaveTable}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (role === 'player' && roomState && playerId) {
    return (
      <>
        <PlayerView
          roomState={roomState}
          playerId={playerId}
          serverOffsetMs={serverOffsetMs}
          errorMessage={errorMessage}
          muted={muted}
          onToggleMute={handleToggleMute}
          onSend={sendMessage}
          onLeave={leaveTable}
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <>
      <LandingScreen
        initialRoomCode={initialRoomCode}
        connected={connected}
        serverUnreachable={serverUnreachable}
        errorMessage={errorMessage}
        muted={muted}
        onToggleMute={handleToggleMute}
        onCreateRoom={createRoom}
        onJoinRoom={joinRoom}
        onClearError={clearError}
      />
      <OfflineIndicator />
    </>
  );
}
