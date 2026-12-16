import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ClientMessage,
  PartyGameId,
  ReactionEvent,
  RoomPublicState,
  ServerMessage,
} from '../../shared/types';

export type SessionRole = 'none' | 'host' | 'player' | 'tv';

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

interface SavedTvSession {
  role: 'tv';
  roomCode: string;
}

type SavedSession = SavedHostSession | SavedPlayerSession | SavedTvSession;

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
  const connectTimeoutRef = useRef<number | null>(null);
  const manualExitRef = useRef(false);
  const pendingCreateGameRef = useRef<PartyGameId | undefined | null>(null);
  const pendingWatchTvCodeRef = useRef<string | null>(null);

  const [connected, setConnected] = useState(false);
  const [serverUnreachable, setServerUnreachable] = useState(false);
  const [creatingRoom, setCreatingRoom] = useState(false);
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
      return true;
    }
    return false;
  }, []);

  const connect = useCallback(() => {
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    const isStaticHost =
      typeof window !== 'undefined' &&
      window.location.hostname.endsWith('github.io');
    if (isStaticHost) {
      setServerUnreachable(true);
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    if (connectTimeoutRef.current !== null) {
      clearTimeout(connectTimeoutRef.current);
    }
    connectTimeoutRef.current = window.setTimeout(() => {
      if (wsRef.current === ws && ws.readyState === WebSocket.CONNECTING) {
        setServerUnreachable(true);
        try {
          ws.close();
        } catch {
          // Ignore close error on stalled socket
        }
      }
    }, 2500);

    ws.onopen = () => {
      if (connectTimeoutRef.current !== null) {
        clearTimeout(connectTimeoutRef.current);
        connectTimeoutRef.current = null;
      }
      failedAttemptsRef.current = 0;
      setServerUnreachable(false);
      setConnected(true);
      setErrorMessage(null);

      // Flush any queued room creation triggered while socket was still handshaking
      if (pendingCreateGameRef.current !== null) {
        const queuedGame = pendingCreateGameRef.current;
        pendingCreateGameRef.current = null;
        ws.send(
          JSON.stringify({
            type: 'create_room',
            game: queuedGame,
          } satisfies ClientMessage)
        );
        return;
      }

      if (pendingWatchTvCodeRef.current) {
        const queuedTvCode = pendingWatchTvCodeRef.current;
        pendingWatchTvCodeRef.current = null;
        ws.send(
          JSON.stringify({
            type: 'watch_tv',
            roomCode: queuedTvCode,
          } satisfies ClientMessage)
        );
        return;
      }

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
        } else if (saved.role === 'tv') {
          ws.send(
            JSON.stringify({
              type: 'watch_tv',
              roomCode: saved.roomCode,
            } satisfies ClientMessage)
          );
          setRole('tv');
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
        pendingCreateGameRef.current = null;
        setCreatingRoom(false);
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
        setCreatingRoom(false);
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

      if (data.type === 'tv_joined') {
        manualExitRef.current = false;
        pendingWatchTvCodeRef.current = null;
        setCreatingRoom(false);
        setRole('tv');
        setPlayerId(null);
        setRoomState(data.state);
        setServerOffsetMs(data.state.serverNow - Date.now());
        setErrorMessage(null);
        saveSession({
          role: 'tv',
          roomCode: data.roomCode,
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
        setCreatingRoom(false);
        pendingCreateGameRef.current = null;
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
      if (connectTimeoutRef.current !== null) {
        clearTimeout(connectTimeoutRef.current);
        connectTimeoutRef.current = null;
      }
      setConnected(false);
      wsRef.current = null;
      failedAttemptsRef.current += 1;
      if (failedAttemptsRef.current >= 1) {
        setServerUnreachable(true);
        if (pendingCreateGameRef.current !== null) {
          pendingCreateGameRef.current = null;
          setCreatingRoom(false);
        }
      }
      if (!manualExitRef.current) {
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
      if (connectTimeoutRef.current) {
        clearTimeout(connectTimeoutRef.current);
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
      if (sendMessage({ type: 'create_room', game })) {
        setCreatingRoom(true);
        return;
      }
      if (serverUnreachable) {
        setCreatingRoom(false);
        setErrorMessage(
          'Aucun serveur Node local détecté sur cette adresse (normal sur GitHub Pages). Utilise Cloud Firestore pour jouer à plusieurs téléphones, ou lance le mode Solo / Passe-passe.'
        );
        return;
      }
      // Queue room creation while socket connects (or trigger immediate reconnect)
      pendingCreateGameRef.current = game;
      setCreatingRoom(true);
      connect();
    },
    [connect, sendMessage, serverUnreachable]
  );

  const joinRoom = useCallback(
    (roomCode: string, name: string, avatar: string) => {
      manualExitRef.current = false;
      setErrorMessage(null);
      if (!sendMessage({ type: 'join_room', roomCode, name, avatar })) {
        setErrorMessage(
          'Connexion au serveur local en cours ou indisponible. Passe sur Cloud Firestore ou réessaie dans un instant.'
        );
        connect();
      }
    },
    [connect, sendMessage]
  );

  const watchTv = useCallback(
    (roomCode: string) => {
      const code = roomCode.trim().replace(/[^0-9]/g, '');
      if (!code) {
        setErrorMessage('Saisis un code de table valide.');
        return;
      }
      manualExitRef.current = false;
      setErrorMessage(null);
      if (sendMessage({ type: 'watch_tv', roomCode: code })) {
        return;
      }
      pendingWatchTvCodeRef.current = code;
      connect();
    },
    [connect, sendMessage]
  );

  const leaveTable = useCallback(() => {
    manualExitRef.current = true;
    pendingCreateGameRef.current = null;
    pendingWatchTvCodeRef.current = null;
    setCreatingRoom(false);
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
    creatingRoom,
    role,
    playerId,
    roomState,
    serverOffsetMs,
    errorMessage,
    reactions,
    createRoom,
    joinRoom,
    watchTv,
    leaveTable,
    sendMessage,
    clearError,
  };
}
