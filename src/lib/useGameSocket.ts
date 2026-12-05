import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ClientMessage,
  PartyGameId,
  ReactionEvent,
  RoomPublicState,
  ServerMessage,
} from '../../shared/types';

export type SessionRole = 'none' | 'host' | 'player';

interface SavedHostSession {
  role: 'host';
  roomCode: string;
  hostToken: string;
}

interface SavedPlayerSession {
  role: 'player';
  roomCode: string;
  playerId: string;
  playerToken: string;
}

type SavedSession = SavedHostSession | SavedPlayerSession;

const STORAGE_KEY = 'aperoquiz_session_v1';

function saveSession(session: SavedSession | null) {
  try {
    if (!session) {
      sessionStorage.removeItem(STORAGE_KEY);
    } else {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors in private mode
  }
}

function loadSession(): SavedSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedSession;
  } catch {
    return null;
  }
}

export function useGameSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const manualExitRef = useRef(false);

  const [connected, setConnected] = useState(false);
  const [serverUnreachable, setServerUnreachable] = useState(false);
  const failedAttemptsRef = useRef(0);
  const [role, setRole] = useState<SessionRole>('none');
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [roomState, setRoomState] = useState<RoomPublicState | null>(null);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reactions, setReactions] = useState<ReactionEvent[]>([]);

  const sendMessage = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }, []);

  const connect = useCallback(() => {
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      failedAttemptsRef.current = 0;
      setServerUnreachable(false);
      setConnected(true);
      setErrorMessage(null);

      // Attempt auto-reconnect to existing table session
      const saved = loadSession();
      if (saved && !manualExitRef.current) {
        if (saved.role === 'host') {
          ws.send(
            JSON.stringify({
              type: 'reconnect_host',
              roomCode: saved.roomCode,
              hostToken: saved.hostToken,
            } satisfies ClientMessage)
          );
          setRole('host');
        } else if (saved.role === 'player') {
          ws.send(
            JSON.stringify({
              type: 'reconnect_player',
              roomCode: saved.roomCode,
              playerToken: saved.playerToken,
            } satisfies ClientMessage)
          );
          setRole('player');
          setPlayerId(saved.playerId);
        }
      }
    };

    ws.onmessage = (event) => {
      let data: ServerMessage;
      try {
        data = JSON.parse(event.data) as ServerMessage;
      } catch {
        return;
      }

      if (data.type === 'room_created') {
        manualExitRef.current = false;
        setRole('host');
        setPlayerId(null);
        setRoomState(data.state);
        setServerOffsetMs(data.state.serverNow - Date.now());
        setErrorMessage(null);
        saveSession({
          role: 'host',
          roomCode: data.roomCode,
          hostToken: data.hostToken,
        });
        return;
      }

      if (data.type === 'joined_room') {
        manualExitRef.current = false;
        setRole('player');
        setPlayerId(data.playerId);
        setRoomState(data.state);
        setServerOffsetMs(data.state.serverNow - Date.now());
        setErrorMessage(null);
        saveSession({
          role: 'player',
          roomCode: data.roomCode,
          playerId: data.playerId,
          playerToken: data.playerToken,
        });
        return;
      }

      if (data.type === 'room_state') {
        setRoomState(data.state);
        setServerOffsetMs(data.state.serverNow - Date.now());
        return;
      }

      if (data.type === 'reaction') {
        setReactions((prev) => [...prev.slice(-10), data.reaction]);
        window.setTimeout(() => {
          setReactions((prev) => prev.filter((r) => r.id !== data.reaction.id));
        }, 2900);
        return;
      }

      if (data.type === 'kicked') {
        saveSession(null);
        setRole('none');
        setPlayerId(null);
        setRoomState(null);
        setErrorMessage(data.reason);
        return;
      }

      if (data.type === 'error') {
        setErrorMessage(data.message);
        // If reconnect failed, clear stale session
        if (
          data.message.includes('introuvable') ||
          data.message.includes('n’existe plus') ||
          data.message.includes('expirée')
        ) {
          saveSession(null);
          setRole('none');
          setPlayerId(null);
          setRoomState(null);
        }
      }
    };

    ws.onclose = () => {
      setConnected(false);
      wsRef.current = null;
      failedAttemptsRef.current += 1;
      const isStaticHost =
        typeof window !== 'undefined' &&
        window.location.hostname.endsWith('github.io');
      if (isStaticHost || failedAttemptsRef.current >= 2) {
        setServerUnreachable(true);
      }
      if (!manualExitRef.current && !isStaticHost) {
        reconnectTimerRef.current = window.setTimeout(() => {
          connect();
        }, 1200);
      }
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  const createRoom = useCallback(
    (game?: PartyGameId) => {
      manualExitRef.current = false;
      setErrorMessage(null);
      sendMessage({ type: 'create_room', game });
    },
    [sendMessage]
  );

  const joinRoom = useCallback(
    (roomCode: string, name: string, avatar: string) => {
      manualExitRef.current = false;
      setErrorMessage(null);
      sendMessage({ type: 'join_room', roomCode, name, avatar });
    },
    [sendMessage]
  );

  const leaveTable = useCallback(() => {
    manualExitRef.current = true;
    saveSession(null);
    setRole('none');
    setPlayerId(null);
    setRoomState(null);
    setErrorMessage(null);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    window.setTimeout(() => {
      manualExitRef.current = false;
      connect();
    }, 100);
  }, [connect]);

  const clearError = useCallback(() => setErrorMessage(null), []);

  return {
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
  };
}
