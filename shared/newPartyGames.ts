import type {
  BlooketChestChoice,
  BlooketPublicState,
  ClientMessage,
  FakeArtistPublicState,
  FakeArtistStroke,
  GarticPhonePublicState,
  JackboxMatchupPublic,
  JackboxPublicState,
  PartyConfig,
  PublicQuestion,
  Question,
  TimeBombCardType,
  TimeBombPublicState,
  TimeBombRoleId,
} from './types';
import {
  EXTRA_FAKE_ARTIST_WORDS,
  EXTRA_GARTIC_STARTERS,
  EXTRA_JACKBOX_PROMPTS,
} from './banks/newGamesCatalogs';

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normWord(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface NewGamePlayerInput {
  id: string;
  name: string;
  avatar: string;
}

// =========================================================================
// 1. TIME BOMB (Barak'Boom)
// =========================================================================

export const TIME_BOMB_ROLES_META: Record<
  TimeBombRoleId,
  { id: TimeBombRoleId; name: string; emoji: string; description: string; badgeClass: string }
> = {
  sherlock: {
    id: 'sherlock',
    name: 'Équipe Sherlock (Démineur)',
    emoji: '🕵️',
    description:
      'Trouvez et coupez TOUS les Fils Verts de Désamorçage (autant que de joueurs autour de la table) avant la fin des 4 manches, sans faire exploser la Bombe !',
    badgeClass: 'text-sky-300 border-sky-500/60 bg-sky-950/50',
  },
  moriarty: {
    id: 'moriarty',
    name: 'Équipe Moriarty (Poseur de Bombe)',
    emoji: '💣',
    description:
      'Bluffez pour pousser les autres à couper la Bombe noire 💣 (victoire immédiate !) ou ralentissez les coupes pour épuiser les 4 manches.',
    badgeClass: 'text-rose-300 border-rose-500/60 bg-rose-950/50',
  },
};

export interface TimeBombSecrets {
  roles: Record<string, TimeBombRoleId>;
  hands: Record<string, TimeBombCardType[]>;
  revealedByPlayer: Record<string, boolean[]>;
  roleAcked: Record<string, boolean>;
  handAcked: Record<string, boolean>;
  turnTimerSec?: number;
  publicState: TimeBombPublicState;
}

export function getTimeBombRecommendedSetup(playerCount: number): {
  moriartyMin: number;
  moriartyMax: number;
  sherlockMin: number;
  sherlockMax: number;
  recommendedBombs: 1 | 2;
  note: string;
} {
  const n = Math.max(3, Math.min(12, playerCount));
  let moriartyMin = 1;
  let moriartyMax = 1;
  let note = '';

  if (n <= 3) {
    moriartyMin = 1;
    moriartyMax = 1;
    note = 'Format réduit : 1 Moriarty contre 2 Sherlock.';
  } else if (n === 4) {
    moriartyMin = 1;
    moriartyMax = 2;
    note = 'Règle officielle à 4 j. : 1 carte rôle cachée de côté → 1 ou 2 méchants !';
  } else if (n === 5) {
    moriartyMin = 2;
    moriartyMax = 2;
    note = '5 j. : exactement 2 méchants contre 3 Sherlock.';
  } else if (n === 6) {
    moriartyMin = 2;
    moriartyMax = 2;
    note = '6 j. : exactement 2 méchants contre 4 Sherlock.';
  } else if (n === 7) {
    moriartyMin = 2;
    moriartyMax = 3;
    note = 'Règle officielle à 7 j. : 1 carte rôle de côté → 2 ou 3 méchants !';
  } else if (n === 8) {
    moriartyMin = 3;
    moriartyMax = 3;
    note = '8 j. : exactement 3 méchants contre 5 Sherlock.';
  } else if (n === 9) {
    moriartyMin = 3;
    moriartyMax = 4;
    note = 'Grande tablée (9 j.) : ballottage 3 ou 4 méchants, 2 bombes conseillées.';
  } else if (n === 10) {
    moriartyMin = 3;
    moriartyMax = 4;
    note = 'Grande tablée (10 j.) : ballottage 3 ou 4 méchants, 2 bombes conseillées.';
  } else if (n === 11) {
    moriartyMin = 4;
    moriartyMax = 5;
    note = 'Méga tablée (11 j.) : ballottage 4 ou 5 méchants, 2 bombes conseillées.';
  } else {
    moriartyMin = 4;
    moriartyMax = 5;
    note = 'Méga tablée (12 j.) : ballottage 4 ou 5 méchants, 2 bombes conseillées.';
  }

  return {
    moriartyMin,
    moriartyMax,
    sherlockMin: Math.max(1, n - moriartyMax),
    sherlockMax: Math.max(1, n - moriartyMin),
    recommendedBombs: n >= 9 ? 2 : 1,
    note,
  };
}

export function getTimeBombTeamCounts(playerCount: number): {
  sherlock: number;
  moriarty: number;
} {
  const rec = getTimeBombRecommendedSetup(playerCount);
  const m = Math.round((rec.moriartyMin + rec.moriartyMax) / 2);
  return { sherlock: Math.max(1, playerCount - m), moriarty: m };
}

function buildTimeBombDeck(
  playerCount: number,
  cardsPerPlayer: number,
  defuseFound: number,
  bombExploded: boolean,
  bombCount: 1 | 2
): TimeBombCardType[] {
  const totalSlots = playerCount * cardsPerPlayer;
  const remainingDefuse = Math.max(0, playerCount - defuseFound);
  const deck: TimeBombCardType[] = [
    ...Array<TimeBombCardType>(Math.min(remainingDefuse, totalSlots)).fill('defuse'),
  ];
  if (!bombExploded) {
    for (let b = 0; b < bombCount; b++) {
      if (deck.length < totalSlots) {
        deck.push('bomb');
      }
    }
  }
  while (deck.length < totalSlots) {
    deck.push('neutral');
  }
  return shuffleArr(deck);
}

function dealHandsIntoSecrets(secrets: TimeBombSecrets, cardsPerPlayer: number): void {
  const n = secrets.publicState.players.length;
  const deck = buildTimeBombDeck(
    n,
    cardsPerPlayer,
    secrets.publicState.defuseFound,
    secrets.publicState.bombExploded,
    secrets.publicState.bombCount
  );
  let cursor = 0;
  for (const p of secrets.publicState.players) {
    const hand = shuffleArr(deck.slice(cursor, cursor + cardsPerPlayer));
    cursor += cardsPerPlayer;
    secrets.hands[p.id] = hand;
    secrets.revealedByPlayer[p.id] = hand.map(() => false);
    secrets.handAcked[p.id] = false;
    p.handAcked = false;
    p.slots = hand.map((_, idx) => ({
      index: idx,
      revealed: false,
      cardType: null,
    }));
  }
  secrets.publicState.cardsPerPlayer = cardsPerPlayer;
  secrets.publicState.cutsDoneThisRound = 0;
  secrets.publicState.cutsPerRound = n;
  secrets.publicState.lastPairKey = null;
  secrets.publicState.pairPingPongCount = 0;
  secrets.publicState.lastCutResult = null;
}

export const MAX_TIME_BOMB_PING_PONG = 3;

function timeBombPairKey(a: string, b: string): string {
  return a < b ? `${a}::${b}` : `${b}::${a}`;
}

export function getTimeBombBlockedTargetId(st: TimeBombPublicState): string | null {
  if (st.stage !== 'CUTTING' || !st.activeCutterId) return null;
  if (!st.lastPairKey || (st.pairPingPongCount ?? 0) < MAX_TIME_BOMB_PING_PONG) return null;
  const parts = st.lastPairKey.split('::');
  if (parts.length !== 2) return null;
  const [p1, p2] = parts;
  const otherId =
    st.activeCutterId === p1 ? p2 : st.activeCutterId === p2 ? p1 : null;
  if (!otherId) return null;
  const hasAlternative = st.players.some(
    (p) =>
      p.id !== st.activeCutterId &&
      p.id !== otherId &&
      p.slots.some((s) => !s.revealed)
  );
  return hasAlternative ? otherId : null;
}

export function initTimeBomb(
  players: NewGamePlayerInput[],
  cfg?: Partial<PartyConfig>
): TimeBombSecrets {
  const n = Math.max(3, players.length);
  const rec = getTimeBombRecommendedSetup(n);
  const maxAllowedMoriarty = Math.max(1, n - 1);
  const rawMin = cfg?.tbMoriartyMin && cfg.tbMoriartyMin > 0 ? cfg.tbMoriartyMin : rec.moriartyMin;
  const rawMax = cfg?.tbMoriartyMax && cfg.tbMoriartyMax > 0 ? cfg.tbMoriartyMax : rec.moriartyMax;
  const moriartyMin = Math.min(maxAllowedMoriarty, Math.max(1, Math.min(rawMin, rawMax)));
  const moriartyMax = Math.min(maxAllowedMoriarty, Math.max(moriartyMin, Math.max(rawMin, rawMax)));

  const actualMoriarty =
    moriartyMin + Math.floor(Math.random() * (moriartyMax - moriartyMin + 1));
  const actualSherlock = Math.max(1, n - actualMoriarty);
  const bombCount: 1 | 2 = cfg?.tbBombCount === 2 ? 2 : 1;

  const roleDeck: TimeBombRoleId[] = shuffleArr([
    ...Array<TimeBombRoleId>(actualSherlock).fill('sherlock'),
    ...Array<TimeBombRoleId>(actualMoriarty).fill('moriarty'),
  ]);
  const roles: Record<string, TimeBombRoleId> = {};
  const roleAcked: Record<string, boolean> = {};
  const handAcked: Record<string, boolean> = {};
  const hands: Record<string, TimeBombCardType[]> = {};
  const revealedByPlayer: Record<string, boolean[]> = {};

  players.forEach((p, idx) => {
    roles[p.id] = roleDeck[idx] ?? 'sherlock';
    roleAcked[p.id] = false;
    handAcked[p.id] = false;
    hands[p.id] = [];
    revealedByPlayer[p.id] = [];
  });

  const starter = players[Math.floor(Math.random() * players.length)]?.id ?? null;

  const publicState: TimeBombPublicState = {
    stage: 'ROLE_REVEAL',
    roundNumber: 1,
    maxRounds: 4,
    cardsPerPlayer: 5,
    cutsDoneThisRound: 0,
    cutsPerRound: players.length,
    defuseFound: 0,
    defuseTotal: players.length,
    bombCount,
    moriartyRangeMin: moriartyMin,
    moriartyRangeMax: moriartyMax,
    bombExploded: false,
    activeCutterId: starter,
    lastPairKey: null,
    pairPingPongCount: 0,
    players: players.map((p) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      roleAcked: false,
      handAcked: false,
      slots: [],
      revealedRole: null,
    })),
    lastCutEvent: null,
    lastCutResult: null,
    winnerSide: null,
    winReason: null,
    stageEndsAt: null,
  };

  return {
    roles,
    hands,
    revealedByPlayer,
    roleAcked,
    handAcked,
    turnTimerSec: cfg?.tbTimerSec ?? 0,
    publicState,
  };
}

export function pickTimeBombTimeoutCut(
  secrets: TimeBombSecrets
): { targetPlayerId: string; cardIndex: number } | null {
  const st = secrets.publicState;
  if (st.stage !== 'CUTTING') return null;
  const blockedId = getTimeBombBlockedTargetId(st);
  const candidates: Array<{ targetPlayerId: string; cardIndex: number }> = [];
  for (const p of st.players) {
    if (p.id === st.activeCutterId || (blockedId && p.id === blockedId)) continue;
    for (const slot of p.slots) {
      if (!slot.revealed) {
        candidates.push({ targetPlayerId: p.id, cardIndex: slot.index });
      }
    }
  }
  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)] ?? null;
}

export function applyTimeBombAction(
  secrets: TimeBombSecrets,
  actorId: string | null,
  isHost: boolean,
  msg: ClientMessage,
  cfg?: Partial<PartyConfig>,
  connectedPlayerIds?: Set<string>
): { changed: boolean; winnerScores?: Record<string, number> } {
  const st = secrets.publicState;
  const turnSec = cfg?.tbTimerSec ?? secrets.turnTimerSec ?? 0;
  const isActive = (pid: string) =>
    !connectedPlayerIds || connectedPlayerIds.size === 0 || connectedPlayerIds.has(pid);

  if (msg.type === 'tb_ack_role' && actorId && st.stage === 'ROLE_REVEAL') {
    secrets.roleAcked[actorId] = true;
    const pp = st.players.find((p) => p.id === actorId);
    if (pp) pp.roleAcked = true;
    const connectedTargets = st.players.filter((p) => isActive(p.id));
    const targets = connectedTargets.length > 0 ? connectedTargets : st.players;
    if (targets.length > 0 && targets.every((p) => p.roleAcked)) {
      dealHandsIntoSecrets(secrets, 5);
      st.stage = 'DEAL_PEEK';
      st.lastCutEvent =
        'Manche 1/4 : tous les joueurs ont vu leur rôle ! Regarde discrètement tes 5 cartes avant qu’elles ne se recachent.';
    }
    return { changed: true };
  }

  if (msg.type === 'tb_deal_round' && isHost) {
    if (st.stage === 'ROLE_REVEAL') {
      dealHandsIntoSecrets(secrets, 5);
      st.stage = 'DEAL_PEEK';
      st.lastCutEvent = 'Manche 1/4 : regarde discrètement tes 5 cartes sur ton téléphone avant qu’elles ne se recachent !';
      return { changed: true };
    }
    if (st.stage === 'ROUND_END') {
      const nextRound = st.roundNumber + 1;
      if (nextRound > st.maxRounds) {
        st.stage = 'PODIUM';
        st.stageEndsAt = null;
        st.winnerSide = 'moriarty';
        st.winReason = 'Les 4 manches sont écoulées sans avoir coupé tous les Fils Verts ! Équipe Moriarty gagne.';
        for (const p of st.players) p.revealedRole = secrets.roles[p.id] ?? 'sherlock';
        return { changed: true, winnerScores: buildTbScores(secrets, 'moriarty') };
      }
      st.roundNumber = nextRound;
      const cardsCount = Math.max(2, 6 - nextRound);
      dealHandsIntoSecrets(secrets, cardsCount);
      st.stage = 'DEAL_PEEK';
      st.stageEndsAt = null;
      st.lastCutEvent = `Manche ${nextRound}/4 : nouvelles cartes distribuées (${cardsCount} par joueur) !`;
      return { changed: true };
    }
  }

  if (msg.type === 'tb_ack_hand' && actorId && st.stage === 'DEAL_PEEK') {
    // Re-shuffle player's face-down order once they finish peeking so positions stay unknown!
    if (!secrets.handAcked[actorId]) {
      secrets.hands[actorId] = shuffleArr(secrets.hands[actorId] ?? []);
      secrets.handAcked[actorId] = true;
      const pp = st.players.find((p) => p.id === actorId);
      if (pp) pp.handAcked = true;
    }
    const connectedTargets = st.players.filter((p) => isActive(p.id));
    const targets = connectedTargets.length > 0 ? connectedTargets : st.players;
    if (targets.length > 0 && targets.every((p) => p.handAcked)) {
      st.stage = 'CUTTING';
      st.stageEndsAt = turnSec > 0 ? Date.now() + turnSec * 1000 : null;
      const cutter = st.players.find((p) => p.id === st.activeCutterId);
      st.lastCutEvent = `✂️ ${cutter?.name ?? 'Le joueur actif'} tient la Pince : clique chez un autre joueur et coupe un fil !`;
    }
    return { changed: true };
  }

  if (msg.type === 'tb_start_cuts' && isHost && st.stage === 'DEAL_PEEK') {
    for (const p of st.players) {
      if (!secrets.handAcked[p.id]) {
        secrets.hands[p.id] = shuffleArr(secrets.hands[p.id] ?? []);
        secrets.handAcked[p.id] = true;
        p.handAcked = true;
      }
    }
    st.stage = 'CUTTING';
    st.stageEndsAt = turnSec > 0 ? Date.now() + turnSec * 1000 : null;
    const cutter = st.players.find((p) => p.id === st.activeCutterId);
    st.lastCutEvent = `✂️ ${cutter?.name ?? 'Le joueur actif'} tient la Pince : choisis chez qui couper !`;
    return { changed: true };
  }

  if (msg.type === 'tb_cut_card' && st.stage === 'CUTTING') {
    if (!isHost && actorId !== st.activeCutterId) return { changed: false };
    if (msg.targetPlayerId === st.activeCutterId) return { changed: false };
    const blockedTargetId = getTimeBombBlockedTargetId(st);
    if (blockedTargetId && msg.targetPlayerId === blockedTargetId) return { changed: false };
    const targetPlayer = st.players.find((p) => p.id === msg.targetPlayerId);
    if (!targetPlayer) return { changed: false };
    const targetHand = secrets.hands[targetPlayer.id] ?? [];
    const targetRev = secrets.revealedByPlayer[targetPlayer.id] ?? [];
    if (msg.cardIndex < 0 || msg.cardIndex >= targetHand.length) return { changed: false };
    if (targetRev[msg.cardIndex]) return { changed: false };

    const cardType = targetHand[msg.cardIndex];
    targetRev[msg.cardIndex] = true;
    targetPlayer.slots[msg.cardIndex] = {
      index: msg.cardIndex,
      revealed: true,
      cardType,
    };

    const cutterId = st.activeCutterId ?? actorId ?? '';
    const cutterName =
      st.players.find((p) => p.id === st.activeCutterId)?.name ?? 'Un joueur';
    const pairKey = cutterId ? timeBombPairKey(cutterId, targetPlayer.id) : null;
    if (pairKey) {
      if (st.lastPairKey === pairKey) {
        st.pairPingPongCount = (st.pairPingPongCount ?? 1) + 1;
      } else {
        st.lastPairKey = pairKey;
        st.pairPingPongCount = 1;
      }
    }
    st.lastCutResult = {
      cutterId,
      cutterName,
      targetId: targetPlayer.id,
      targetName: targetPlayer.name,
      cardType,
      cardIndex: msg.cardIndex,
    };
    st.cutsDoneThisRound += 1;
    st.activeCutterId = targetPlayer.id;

    if (cardType === 'bomb') {
      st.bombExploded = true;
      st.stage = 'PODIUM';
      st.stageEndsAt = null;
      st.winnerSide = 'moriarty';
      st.lastCutEvent = `💥 BOUM ! ${cutterName} a coupé la BOMBE chez ${targetPlayer.name} !`;
      st.winReason = `${cutterName} a fait sauter la Bombe cachée chez ${targetPlayer.name} ! Victoire de Moriarty.`;
      for (const p of st.players) p.revealedRole = secrets.roles[p.id] ?? 'sherlock';
      return { changed: true, winnerScores: buildTbScores(secrets, 'moriarty') };
    }

    if (cardType === 'defuse') {
      st.defuseFound += 1;
      st.lastCutEvent = `🟩 Fil Vert coupé chez ${targetPlayer.name} ! (${st.defuseFound}/${st.defuseTotal})`;
      if (st.defuseFound >= st.defuseTotal) {
        st.stage = 'PODIUM';
        st.stageEndsAt = null;
        st.winnerSide = 'sherlock';
        st.winReason = `Tous les ${st.defuseTotal} Fils Verts ont été coupés à temps ! Victoire des Démineurs.`;
        for (const p of st.players) p.revealedRole = secrets.roles[p.id] ?? 'sherlock';
        return { changed: true, winnerScores: buildTbScores(secrets, 'sherlock') };
      }
    } else {
      st.lastCutEvent = `⬜ Fil Neutre coupé chez ${targetPlayer.name}. ${targetPlayer.name} prend la Pince ✂️ !`;
    }

    if (st.cutsDoneThisRound >= st.cutsPerRound) {
      if (st.roundNumber >= st.maxRounds) {
        st.stage = 'PODIUM';
        st.stageEndsAt = null;
        st.winnerSide = 'moriarty';
        st.winReason = `Fin de la 4e manche : il manquait encore ${st.defuseTotal - st.defuseFound} Fil(s) Vert(s). Victoire de Moriarty !`;
        for (const p of st.players) p.revealedRole = secrets.roles[p.id] ?? 'sherlock';
        return { changed: true, winnerScores: buildTbScores(secrets, 'moriarty') };
      }
      st.stage = 'ROUND_END';
      st.stageEndsAt = null;
      st.lastCutEvent += ` · Fin de manche ${st.roundNumber}/4 : distribuez les nouvelles cartes depuis l’écran central !`;
    } else {
      const nextBlockedId = getTimeBombBlockedTargetId(st);
      if (nextBlockedId) {
        const nextBlockedName = st.players.find((p) => p.id === nextBlockedId)?.name ?? 'ce joueur';
        st.lastCutEvent += ` (⛔ max 3 aller-retours : ${targetPlayer.name} ne peut pas recouper chez ${nextBlockedName})`;
      }
      st.stageEndsAt = turnSec > 0 ? Date.now() + turnSec * 1000 : null;
    }
    return { changed: true };
  }

  return { changed: false };
}

function buildTbScores(
  secrets: TimeBombSecrets,
  winner: 'sherlock' | 'moriarty'
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of secrets.publicState.players) {
    out[p.id] = secrets.roles[p.id] === winner ? 1000 : 0;
  }
  return out;
}

export function projectTimeBombPrivate(
  secrets: TimeBombSecrets,
  playerId: string
): {
  tbMyRole: TimeBombRoleId;
  tbMyHandCounts: { defuse: number; bomb: number; neutral: number } | null;
  tbMyHandCards: TimeBombCardType[] | null;
} {
  const hand = secrets.hands[playerId] ?? [];
  const counts =
    hand.length > 0
      ? {
          defuse: hand.filter((c) => c === 'defuse').length,
          bomb: hand.filter((c) => c === 'bomb').length,
          neutral: hand.filter((c) => c === 'neutral').length,
        }
      : null;
  const typeOrder: Record<TimeBombCardType, number> = {
    defuse: 0,
    bomb: 1,
    neutral: 2,
  };
  const sortedPreview =
    hand.length > 0
      ? [...hand].sort((a, b) => typeOrder[a] - typeOrder[b])
      : null;
  return {
    tbMyRole: secrets.roles[playerId] ?? 'sherlock',
    tbMyHandCounts: counts,
    tbMyHandCards: sortedPreview,
  };
}

// =========================================================================
// 2. GARTIC PHONE (Gartic Barak)
// =========================================================================

export const GARTIC_IDEA_STARTERS = [
  'Tonton Marcel qui danse sur le toit d’une friterie',
  'Un Diable Rouge qui commande 12 mitraillettes andalouse',
  'Un pigeon liégeois qui vole une gaufre géante',
  'Le Manneken-Pis en combi de ski à Baraque de Fraiture',
  'Un tracteur tuné avec des néons roses devant le Colruyt',
  'Une vache ardennaise qui boit une Chouffe à la paille',
  'Mamie Josiane qui gagne un tournoi de catch en pantoufles',
  'Un extra-terrestre perdu dans les embouteillages de Namur',
  ...EXTRA_GARTIC_STARTERS,
];

export interface GarticPhoneSecrets {
  playerOrder: string[];
  submissions: Record<string, string>; // current step submission per actorId
  publicState: GarticPhonePublicState;
}

export function initGarticPhone(
  players: NewGamePlayerInput[],
  cfg: PartyConfig
): GarticPhoneSecrets {
  const order = shuffleArr(players.map((p) => p.id));
  const totalSteps = players.length >= 3 ? 3 : 2; // Write -> Draw -> Guess (or Write -> Draw for 2p)
  const writeSec = cfg.gpWriteSec ?? 60;
  const chains = order.map((pid) => {
    const p = players.find((x) => x.id === pid)!;
    return {
      ownerId: p.id,
      ownerName: p.name,
      ownerAvatar: p.avatar,
      steps: [],
    };
  });

  return {
    playerOrder: order,
    submissions: {},
    publicState: {
      stage: 'WRITING',
      roundStep: 0,
      totalSteps,
      submittedPlayerIds: [],
      players: players.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar })),
      revealChainIdx: 0,
      revealStepIdx: 0,
      chains,
      stageEndsAt: writeSec > 0 ? Date.now() + writeSec * 1000 : null,
    },
  };
}

function getChainIndexForActor(order: string[], actorId: string, step: number): number {
  const idx = order.indexOf(actorId);
  if (idx < 0) return 0;
  return (idx + step) % order.length;
}

function finalizeGarticStep(secrets: GarticPhoneSecrets, cfg: PartyConfig): void {
  const st = secrets.publicState;
  const step = st.roundStep;
  const stepType: 'text' | 'drawing' = step % 2 === 0 ? 'text' : 'drawing';

  for (const actorId of secrets.playerOrder) {
    const chainIdx = getChainIndexForActor(secrets.playerOrder, actorId, step);
    const p = st.players.find((x) => x.id === actorId);
    const raw = secrets.submissions[actorId];
    const fallback =
      stepType === 'text'
        ? GARTIC_IDEA_STARTERS[chainIdx % GARTIC_IDEA_STARTERS.length]
        : '';
    st.chains[chainIdx]?.steps.push({
      stepIndex: step,
      type: stepType,
      authorId: actorId,
      authorName: p?.name ?? 'Joueur',
      authorAvatar: p?.avatar ?? '🍺',
      content: raw ?? fallback,
    });
  }

  secrets.submissions = {};
  st.submittedPlayerIds = [];
  const nextStep = step + 1;
  if (nextStep >= st.totalSteps) {
    st.stage = 'REVEAL';
    st.revealChainIdx = 0;
    st.revealStepIdx = 0;
    st.stageEndsAt = null;
    return;
  }
  st.roundStep = nextStep;
  if (nextStep % 2 === 1) {
    const drawSec = cfg.gpDrawSec ?? 75;
    st.stage = 'DRAWING';
    st.stageEndsAt = drawSec > 0 ? Date.now() + drawSec * 1000 : null;
  } else {
    const writeSec = cfg.gpWriteSec ?? 60;
    st.stage = 'GUESSING';
    st.stageEndsAt = writeSec > 0 ? Date.now() + writeSec * 1000 : null;
  }
}

export function applyGarticPhoneAction(
  secrets: GarticPhoneSecrets,
  actorId: string | null,
  isHost: boolean,
  cfg: PartyConfig,
  msg: ClientMessage,
  connectedPlayerIds?: Set<string>
): boolean {
  const st = secrets.publicState;
  const connectedOrder =
    connectedPlayerIds && connectedPlayerIds.size > 0
      ? secrets.playerOrder.filter((id) => connectedPlayerIds.has(id))
      : [];
  const requiredOrder = connectedOrder.length > 0 ? connectedOrder : secrets.playerOrder;

  if (
    msg.type === 'gp_submit_write' &&
    actorId &&
    st.stage === 'WRITING'
  ) {
    const clean = String(msg.text || '').trim().slice(0, 120);
    if (!clean) return false;
    secrets.submissions[actorId] = clean;
    if (!st.submittedPlayerIds.includes(actorId)) {
      st.submittedPlayerIds.push(actorId);
    }
    if (requiredOrder.every((id) => st.submittedPlayerIds.includes(id))) {
      finalizeGarticStep(secrets, cfg);
    }
    return true;
  }

  if (
    msg.type === 'gp_submit_draw' &&
    actorId &&
    st.stage === 'DRAWING'
  ) {
    const url = String(msg.dataUrl || '').trim();
    if (!url.startsWith('data:image/')) return false;
    secrets.submissions[actorId] = url.slice(0, 50000);
    if (!st.submittedPlayerIds.includes(actorId)) {
      st.submittedPlayerIds.push(actorId);
    }
    if (requiredOrder.every((id) => st.submittedPlayerIds.includes(id))) {
      finalizeGarticStep(secrets, cfg);
    }
    return true;
  }

  if (
    msg.type === 'gp_submit_guess' &&
    actorId &&
    st.stage === 'GUESSING'
  ) {
    const clean = String(msg.text || '').trim().slice(0, 120);
    if (!clean) return false;
    secrets.submissions[actorId] = clean;
    if (!st.submittedPlayerIds.includes(actorId)) {
      st.submittedPlayerIds.push(actorId);
    }
    if (requiredOrder.every((id) => st.submittedPlayerIds.includes(id))) {
      finalizeGarticStep(secrets, cfg);
    }
    return true;
  }

  if (msg.type === 'gp_advance_stage' && isHost) {
    if (st.stage === 'WRITING' || st.stage === 'DRAWING' || st.stage === 'GUESSING') {
      finalizeGarticStep(secrets, cfg);
      return true;
    }
    if (st.stage === 'REVEAL') {
      st.stage = 'PODIUM';
      return true;
    }
  }

  if (msg.type === 'gp_reveal_nav' && isHost && st.stage === 'REVEAL') {
    const maxChain = Math.max(0, st.chains.length - 1);
    const nextChain = Math.max(0, Math.min(maxChain, Math.round(msg.chainIdx)));
    const maxStep = Math.max(0, (st.chains[nextChain]?.steps.length ?? 1) - 1);
    const nextStep = Math.max(0, Math.min(maxStep, Math.round(msg.stepIdx)));
    st.revealChainIdx = nextChain;
    st.revealStepIdx = nextStep;
    return true;
  }

  return false;
}

export function projectGarticPhonePrivate(
  secrets: GarticPhoneSecrets,
  playerId: string
): {
  gpMyPromptToDraw: string | null;
  gpMyDrawingToGuess: string | null;
  gpMySubmitted: boolean;
} {
  const st = secrets.publicState;
  const submitted = st.submittedPlayerIds.includes(playerId);
  if (st.stage === 'DRAWING') {
    const chainIdx = getChainIndexForActor(secrets.playerOrder, playerId, st.roundStep);
    const prev = st.chains[chainIdx]?.steps[st.roundStep - 1];
    return {
      gpMyPromptToDraw: prev?.type === 'text' ? prev.content : 'Dessin libre !',
      gpMyDrawingToGuess: null,
      gpMySubmitted: submitted,
    };
  }
  if (st.stage === 'GUESSING') {
    const chainIdx = getChainIndexForActor(secrets.playerOrder, playerId, st.roundStep);
    const prev = st.chains[chainIdx]?.steps[st.roundStep - 1];
    return {
      gpMyPromptToDraw: null,
      gpMyDrawingToGuess: prev?.type === 'drawing' ? prev.content : '',
      gpMySubmitted: submitted,
    };
  }
  return {
    gpMyPromptToDraw: null,
    gpMyDrawingToGuess: null,
    gpMySubmitted: submitted,
  };
}

// =========================================================================
// 3. FAKE ARTIST GOES TO NEW YORK (Le Faux Artiste à Barakiville)
// =========================================================================

export const FAKE_ARTIST_COLORS = [
  '#EF4444', // Red
  '#38BDF8', // Sky
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#A855F7', // Purple
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#84CC16', // Lime
  '#E11D48', // Rose
  '#6366F1', // Indigo
  '#FACC15', // Yellow
];

export const FAKE_ARTIST_WORDS: Array<{ category: string; word: string }> = [
  { category: 'Nourriture & Friterie', word: 'Cornet de frites' },
  { category: 'Nourriture & Friterie', word: 'Gaufre de Liège' },
  { category: 'Nourriture & Friterie', word: 'Chope de bière' },
  { category: 'Nourriture & Friterie', word: 'Pizza' },
  { category: 'Nourriture & Friterie', word: 'Croissant' },
  { category: 'Animaux', word: 'Girafe' },
  { category: 'Animaux', word: 'Pieuvre' },
  { category: 'Animaux', word: 'Flamant rose' },
  { category: 'Animaux', word: 'Escargot' },
  { category: 'Animaux', word: 'Kangourou' },
  { category: 'Objets du quotidien', word: 'Parapluie' },
  { category: 'Objets du quotidien', word: 'Brosse à dents' },
  { category: 'Objets du quotidien', word: 'Lunettes de soleil' },
  { category: 'Objets du quotidien', word: 'Tondeuse à gazon' },
  { category: 'Objets du quotidien', word: 'Aspirateur' },
  { category: 'Lieux & Monuments', word: 'Atomium' },
  { category: 'Lieux & Monuments', word: 'Tour Eiffel' },
  { category: 'Lieux & Monuments', word: 'Château fort' },
  { category: 'Lieux & Monuments', word: 'Phare' },
  { category: 'Sport & Loisirs', word: 'Vélo' },
  { category: 'Sport & Loisirs', word: 'Guitares électriques' },
  { category: 'Sport & Loisirs', word: 'Ski' },
  { category: 'Sport & Loisirs', word: 'Trottinette' },
  { category: 'Ciné & Pop', word: 'Dark Vador' },
  { category: 'Ciné & Pop', word: 'Pikachu' },
  { category: 'Ciné & Pop', word: 'Spider-Man' },
  { category: 'Ciné & Pop', word: 'Pirate' },
  ...EXTRA_FAKE_ARTIST_WORDS,
];

export interface FakeArtistSecrets {
  fakeId: string;
  secretWord: string;
  votes: Record<string, string>;
  turnIdx: number;
  publicState: FakeArtistPublicState;
}

export function initFakeArtist(
  players: NewGamePlayerInput[],
  cfg: PartyConfig
): FakeArtistSecrets {
  const rawCats =
    cfg.faCategories && cfg.faCategories.length > 0
      ? cfg.faCategories
      : cfg.faCategory && cfg.faCategory !== 'mix'
        ? cfg.faCategory.split(',').map((t) => t.trim()).filter(Boolean)
        : [];
  const activeCats = rawCats.filter((t) => t !== 'mix');
  const pool =
    activeCats.length > 0
      ? FAKE_ARTIST_WORDS.filter((w) => activeCats.includes(w.category))
      : FAKE_ARTIST_WORDS;
  const effectivePool = pool.length > 0 ? pool : FAKE_ARTIST_WORDS;
  const picked = effectivePool[Math.floor(Math.random() * effectivePool.length)];
  const order = shuffleArr(players.map((p) => p.id));
  const fakeId = order[Math.floor(Math.random() * order.length)] ?? players[0]?.id ?? '';
  const maxRounds = cfg.faRounds ?? 2;

  return {
    fakeId,
    secretWord: picked.word,
    votes: {},
    turnIdx: 0,
    publicState: {
      stage: 'ROLE_REVEAL',
      category: picked.category,
      secretWordOnPodium: null,
      roundNumber: 1,
      maxRounds,
      turnOrder: order,
      activeDrawerId: order[0] ?? null,
      strokes: [],
      players: players.map((p, idx) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        color: FAKE_ARTIST_COLORS[idx % FAKE_ARTIST_COLORS.length],
        roleAcked: false,
        hasVoted: false,
        score: 0,
        revealedFake: false,
      })),
      pendingFakeId: null,
      voteCounts: null,
      winnerSide: null,
      winReason: null,
      stageEndsAt: null,
    },
  };
}

export function applyFakeArtistAction(
  secrets: FakeArtistSecrets,
  actorId: string | null,
  isHost: boolean,
  cfg: PartyConfig,
  msg: ClientMessage,
  connectedPlayerIds?: Set<string>
): { changed: boolean; winnerScores?: Record<string, number> } {
  const st = secrets.publicState;
  const isActive = (pid: string) =>
    !connectedPlayerIds || connectedPlayerIds.size === 0 || connectedPlayerIds.has(pid);

  if (msg.type === 'fa_ack_role' && actorId && st.stage === 'ROLE_REVEAL') {
    const pp = st.players.find((p) => p.id === actorId);
    if (pp) pp.roleAcked = true;
    const connectedTargets = st.players.filter((p) => isActive(p.id));
    const targets = connectedTargets.length > 0 ? connectedTargets : st.players;
    if (targets.length > 0 && targets.every((p) => p.roleAcked)) {
      st.stage = 'DRAWING';
      secrets.turnIdx = 0;
      st.activeDrawerId = st.turnOrder[0] ?? null;
      const sec = cfg.faStrokeTimerSec ?? 0;
      st.stageEndsAt = sec > 0 ? Date.now() + sec * 1000 : null;
    }
    return { changed: true };
  }

  if (msg.type === 'fa_start_drawing' && isHost && st.stage === 'ROLE_REVEAL') {
    for (const p of st.players) p.roleAcked = true;
    st.stage = 'DRAWING';
    secrets.turnIdx = 0;
    st.activeDrawerId = st.turnOrder[0] ?? null;
    const sec = cfg.faStrokeTimerSec ?? 0;
    st.stageEndsAt = sec > 0 ? Date.now() + sec * 1000 : null;
    return { changed: true };
  }

  if (msg.type === 'fa_submit_stroke' && st.stage === 'DRAWING') {
    if (!isHost && actorId !== st.activeDrawerId) return { changed: false };
    const drawer = st.players.find((p) => p.id === st.activeDrawerId);
    if (!drawer) return { changed: false };
    const cleanPoints = (msg.points ?? [])
      .slice(0, 60)
      .map((pt) => ({
        x: Math.max(0, Math.min(1000, Math.round(Number(pt.x) || 0))),
        y: Math.max(0, Math.min(1000, Math.round(Number(pt.y) || 0))),
      }));
    if (cleanPoints.length >= 2) {
      const stroke: FakeArtistStroke = {
        playerId: drawer.id,
        playerName: drawer.name,
        color: drawer.color,
        points: cleanPoints,
      };
      st.strokes.push(stroke);
    }

    secrets.turnIdx += 1;
    if (secrets.turnIdx >= st.turnOrder.length) {
      if (st.roundNumber >= st.maxRounds) {
        st.stage = 'VOTING';
        st.activeDrawerId = null;
        st.stageEndsAt = null;
        return { changed: true };
      }
      st.roundNumber += 1;
      secrets.turnIdx = 0;
    }
    st.activeDrawerId = st.turnOrder[secrets.turnIdx] ?? null;
    const sec = cfg.faStrokeTimerSec ?? 0;
    st.stageEndsAt = sec > 0 ? Date.now() + sec * 1000 : null;
    return { changed: true };
  }

  if (msg.type === 'fa_vote' && actorId && st.stage === 'VOTING') {
    if (!st.players.some((p) => p.id === msg.targetId)) return { changed: false };
    secrets.votes[actorId] = msg.targetId;
    const pp = st.players.find((p) => p.id === actorId);
    if (pp) pp.hasVoted = true;
    const connectedTargets = st.players.filter((p) => isActive(p.id));
    const targets = connectedTargets.length > 0 ? connectedTargets : st.players;
    if (targets.length > 0 && targets.every((p) => p.hasVoted)) {
      return resolveFakeArtistVote(secrets);
    }
    return { changed: true };
  }

  if (msg.type === 'fa_resolve_vote' && isHost && st.stage === 'VOTING') {
    return resolveFakeArtistVote(secrets);
  }

  if (msg.type === 'fa_fake_guess' && st.stage === 'LAST_CHANCE') {
    if (!isHost && actorId !== secrets.fakeId) return { changed: false };
    const guessNorm = normWord(msg.word);
    const targetNorm = normWord(secrets.secretWord);
    const isHit =
      guessNorm.length >= 2 &&
      (guessNorm === targetNorm ||
        targetNorm.includes(guessNorm) ||
        guessNorm.includes(targetNorm));
    st.secretWordOnPodium = secrets.secretWord;
    for (const p of st.players) {
      p.revealedFake = p.id === secrets.fakeId;
    }
    st.stage = 'PODIUM';
    if (isHit) {
      st.winnerSide = 'fake';
      st.winReason = `Démasqué, le Faux Artiste a deviné « ${secrets.secretWord} » et vole la victoire !`;
      return { changed: true, winnerScores: buildFakeScores(secrets, 'fake') };
    }
    st.winnerSide = 'artists';
    st.winReason = `Faux Artiste démasqué et raté (« ${msg.word} » au lieu de « ${secrets.secretWord} ») ! Les Artistes gagnent.`;
    return { changed: true, winnerScores: buildFakeScores(secrets, 'artists') };
  }

  return { changed: false };
}

function resolveFakeArtistVote(secrets: FakeArtistSecrets): {
  changed: boolean;
  winnerScores?: Record<string, number>;
} {
  const st = secrets.publicState;
  const counts: Record<string, number> = {};
  for (const p of st.players) counts[p.id] = 0;
  for (const target of Object.values(secrets.votes)) {
    if (target in counts) counts[target] += 1;
  }
  st.voteCounts = counts;
  let maxVotes = 0;
  let leaders: string[] = [];
  for (const [pid, cnt] of Object.entries(counts)) {
    if (cnt > maxVotes) {
      maxVotes = cnt;
      leaders = [pid];
    } else if (cnt === maxVotes && cnt > 0) {
      leaders.push(pid);
    }
  }
  const caught = leaders.length === 1 && leaders[0] === secrets.fakeId;
  if (caught) {
    st.pendingFakeId = secrets.fakeId;
    st.stage = 'LAST_CHANCE';
    return { changed: true };
  }
  st.secretWordOnPodium = secrets.secretWord;
  for (const p of st.players) {
    p.revealedFake = p.id === secrets.fakeId;
  }
  st.stage = 'PODIUM';
  st.winnerSide = 'fake';
  const fakeName = st.players.find((p) => p.id === secrets.fakeId)?.name ?? 'Le Faux Artiste';
  st.winReason = `${fakeName} a échappé au vote du tribunal ! Le Faux Artiste remporte la manche.`;
  return { changed: true, winnerScores: buildFakeScores(secrets, 'fake') };
}

function buildFakeScores(
  secrets: FakeArtistSecrets,
  winner: 'artists' | 'fake'
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of secrets.publicState.players) {
    const isFake = p.id === secrets.fakeId;
    const won = winner === 'fake' ? isFake : !isFake;
    p.score = won ? 1000 : 0;
    out[p.id] = p.score;
  }
  return out;
}

export function projectFakeArtistPrivate(
  secrets: FakeArtistSecrets,
  playerId: string
): { faMyIsFake: boolean; faMyWord: string | null } {
  const isFake = playerId === secrets.fakeId;
  return {
    faMyIsFake: isFake,
    faMyWord: isFake ? null : secrets.secretWord,
  };
}

// =========================================================================
// 4. JACKBOX (BarakBox · Quiplash Belge)
// =========================================================================

export const JACKBOX_PROMPTS_BANK: string[] = [
  'Le pire truc à hurler à la caisse du Colruyt : « ______ »',
  'La vraie raison pour laquelle le métro de Charleroi est toujours en retard : ______',
  'Le parfum de frite interdit par la Convention de Genève : ______',
  'Un slogan honnête pour un camping de la côte belge : « ______ »',
  'Ce que Tonton Marcel cache vraiment dans sa remorque : ______',
  'Le nom d’un groupe de rock fondé par trois piliers de comptoir : ______',
  'La pire excuse pour annuler un apéro entre potes : « ______ »',
  'Ce qu’on retrouve au fond de la Meuse au bout de 100 ans : ______',
  'Le super-pouvoir le plus inutile à Bruxelles : ______',
  'Le titre de l’autobiographie du gars qui a inventé la mitraillette : « ______ »',
  'La phrase que personne n’a jamais prononcée devant un baraqui à frites : « ______ »',
  'Le cadeau de mariage le plus gênant de Wallonie : ______',
  'Ce que fait le Manneken-Pis quand personne ne le regarde : ______',
  'Le nouveau goût secret des gaufres liégeoises : ______',
  'La pire sonnerie de téléphone pendant un enterrement : ______',
  'Un nom terrible pour une bière d’abbaye : ______',
  'La première chose qu’un Belge vérifie sur Mars : ______',
  'Ce que murmurent les vaches ardennaises la nuit : « ______ »',
  'La règle secrète du code de la route belge : ______',
  'Le pire endroit pour tomber en panne sèche avec sa Golf GTI : ______',
  'Le seul aliment que tu peux balancer à un mariage sans aller en prison : ______',
  'Ce qui est écrit en tout petit au dos d’un ticket de caisse Action : ______',
  'Le titre d’un film belge qui ferait zéro entrée au cinéma : « ______ »',
  {
    prompt: 'La vraie cause de la pluie en juillet à Blankenberge : ______',
  }['prompt'],
  ...EXTRA_JACKBOX_PROMPTS,
];

export interface JackboxSecrets {
  usedPrompts: string[];
  playerPrompts: Record<string, Array<{ matchupId: string; prompt: string }>>;
  submittedAnswers: Record<string, Record<string, string>>; // playerId -> { matchupId -> text }
  votes: Record<string, string>; // voterId -> targetPlayerId for activeMatchup
  publicState: JackboxPublicState;
}

function setupJackboxRound(
  secrets: JackboxSecrets,
  roundNumber: number,
  cfg: PartyConfig
): void {
  const st = secrets.publicState;
  const players = st.players;
  const n = players.length;
  const order = shuffleArr(players.map((p) => p.id));

  // Build N matchups so every player answers 2 prompts (when N >= 3), paired 1v1!
  const available = shuffleArr(
    JACKBOX_PROMPTS_BANK.filter((p) => !secrets.usedPrompts.includes(p))
  );
  const promptPool =
    available.length >= n ? available : shuffleArr([...JACKBOX_PROMPTS_BANK]);

  const matchups: JackboxMatchupPublic[] = [];
  const playerPrompts: Record<string, Array<{ matchupId: string; prompt: string }>> = {};
  for (const p of players) playerPrompts[p.id] = [];

  for (let i = 0; i < n; i++) {
    const p1 = order[i];
    const p2 = order[(i + 1) % n];
    const prompt = promptPool[i % promptPool.length];
    secrets.usedPrompts.push(prompt);
    const id = `jb-r${roundNumber}-m${i}`;
    matchups.push({
      id,
      prompt,
      answers: [
        { playerId: p1, text: '', voterIds: [], pointsAwarded: 0 },
        { playerId: p2, text: '', voterIds: [], pointsAwarded: 0 },
      ],
    });
    playerPrompts[p1].push({ matchupId: id, prompt });
    playerPrompts[p2].push({ matchupId: id, prompt });
  }

  secrets.playerPrompts = playerPrompts;
  secrets.submittedAnswers = {};
  secrets.votes = {};
  st.roundNumber = roundNumber;
  st.stage = 'WRITING';
  st.submittedPlayerIds = [];
  st.matchups = matchups;
  st.activeMatchupIdx = 0;
  st.votedPlayerIds = [];
  const writeSec = cfg.jbWriteSec ?? 60;
  st.stageEndsAt = writeSec > 0 ? Date.now() + writeSec * 1000 : null;
}

export function initJackbox(
  players: NewGamePlayerInput[],
  cfg: PartyConfig
): JackboxSecrets {
  const secrets: JackboxSecrets = {
    usedPrompts: [],
    playerPrompts: {},
    submittedAnswers: {},
    votes: {},
    publicState: {
      stage: 'WRITING',
      roundNumber: 1,
      totalRounds: cfg.jbRounds ?? 2,
      submittedPlayerIds: [],
      matchups: [],
      activeMatchupIdx: 0,
      votedPlayerIds: [],
      players: players.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: 0,
      })),
      winnerIds: [],
      stageEndsAt: null,
    },
  };
  setupJackboxRound(secrets, 1, cfg);
  return secrets;
}

function lockJackboxWriting(secrets: JackboxSecrets, cfg: PartyConfig): void {
  const st = secrets.publicState;
  for (const m of st.matchups) {
    for (const ans of m.answers) {
      const text = secrets.submittedAnswers[ans.playerId]?.[m.id]?.trim();
      ans.text = text || '(Silence gêné au comptoir 🍺)';
    }
  }
  st.stage = 'VOTING';
  st.activeMatchupIdx = 0;
  st.votedPlayerIds = [];
  secrets.votes = {};
  const voteSec = cfg.jbVoteSec ?? 30;
  st.stageEndsAt = voteSec > 0 ? Date.now() + voteSec * 1000 : null;
}

function resolveJackboxMatchup(secrets: JackboxSecrets): void {
  const st = secrets.publicState;
  const matchup = st.matchups[st.activeMatchupIdx];
  if (!matchup) return;
  const mult = st.roundNumber >= st.totalRounds && st.totalRounds > 1 ? 2 : 1;

  for (const ans of matchup.answers) {
    ans.voterIds = [];
    ans.playerName = st.players.find((p) => p.id === ans.playerId)?.name ?? 'Joueur';
  }
  for (const [voterId, targetPlayerId] of Object.entries(secrets.votes)) {
    const targetAns = matchup.answers.find((a) => a.playerId === targetPlayerId);
    if (targetAns) targetAns.voterIds.push(voterId);
  }
  const totalVotes = matchup.answers.reduce((sum, a) => sum + a.voterIds.length, 0);
  for (const ans of matchup.answers) {
    let pts = ans.voterIds.length * 100 * mult;
    if (totalVotes >= 2 && ans.voterIds.length === totalVotes) {
      pts += 250 * mult; // Quiplash unanimity bonus
    }
    ans.pointsAwarded = pts;
    const p = st.players.find((x) => x.id === ans.playerId);
    if (p) p.score += pts;
  }
  st.stage = 'MATCHUP_REVEAL';
  st.stageEndsAt = null;
}

export function applyJackboxAction(
  secrets: JackboxSecrets,
  actorId: string | null,
  isHost: boolean,
  cfg: PartyConfig,
  msg: ClientMessage,
  connectedPlayerIds?: Set<string>
): { changed: boolean; finalScores?: Record<string, number> } {
  const st = secrets.publicState;
  const isActive = (pid: string) =>
    !connectedPlayerIds || connectedPlayerIds.size === 0 || connectedPlayerIds.has(pid);

  if (msg.type === 'jb_submit_answers' && actorId && st.stage === 'WRITING') {
    const map: Record<string, string> = {};
    for (const entry of msg.answers ?? []) {
      const clean = String(entry.text || '').trim().slice(0, 90);
      if (clean) map[entry.matchupId] = clean;
    }
    secrets.submittedAnswers[actorId] = map;
    if (!st.submittedPlayerIds.includes(actorId)) {
      st.submittedPlayerIds.push(actorId);
    }
    const connectedPlayers = st.players.filter((p) => isActive(p.id));
    const targets = connectedPlayers.length > 0 ? connectedPlayers : st.players;
    if (targets.length > 0 && targets.every((p) => st.submittedPlayerIds.includes(p.id))) {
      lockJackboxWriting(secrets, cfg);
    }
    return { changed: true };
  }

  if (msg.type === 'jb_start_voting' && isHost && st.stage === 'WRITING') {
    lockJackboxWriting(secrets, cfg);
    return { changed: true };
  }

  if (msg.type === 'jb_vote' && actorId && st.stage === 'VOTING') {
    const matchup = st.matchups[st.activeMatchupIdx];
    if (!matchup || msg.matchupId !== matchup.id) return { changed: false };
    const isCompetitor = matchup.answers.some((a) => a.playerId === actorId);
    if (isCompetitor && st.players.length > 2) return { changed: false };
    if (!matchup.answers.some((a) => a.playerId === msg.targetPlayerId)) {
      return { changed: false };
    }
    secrets.votes[actorId] = msg.targetPlayerId;
    if (!st.votedPlayerIds.includes(actorId)) {
      st.votedPlayerIds.push(actorId);
    }
    const eligibleVoters = st.players.filter(
      (p) => st.players.length <= 2 || !matchup.answers.some((a) => a.playerId === p.id)
    );
    const activeEligible = eligibleVoters.filter((p) => isActive(p.id));
    const voterTargets = activeEligible.length > 0 ? activeEligible : eligibleVoters;
    if (
      voterTargets.length > 0 &&
      voterTargets.every((p) => st.votedPlayerIds.includes(p.id))
    ) {
      resolveJackboxMatchup(secrets);
    }
    return { changed: true };
  }

  if (msg.type === 'jb_next_step' && isHost) {
    if (st.stage === 'VOTING') {
      resolveJackboxMatchup(secrets);
      return { changed: true };
    }
    if (st.stage === 'MATCHUP_REVEAL') {
      const nextIdx = st.activeMatchupIdx + 1;
      if (nextIdx < st.matchups.length) {
        st.activeMatchupIdx = nextIdx;
        st.stage = 'VOTING';
        st.votedPlayerIds = [];
        secrets.votes = {};
        const voteSec = cfg.jbVoteSec ?? 30;
        st.stageEndsAt = voteSec > 0 ? Date.now() + voteSec * 1000 : null;
        return { changed: true };
      }
      if (st.roundNumber < st.totalRounds) {
        setupJackboxRound(secrets, st.roundNumber + 1, cfg);
        return { changed: true };
      }
      st.stage = 'PODIUM';
      const maxScore = Math.max(...st.players.map((p) => p.score), 0);
      st.winnerIds = st.players.filter((p) => p.score === maxScore).map((p) => p.id);
      const finalScores: Record<string, number> = {};
      for (const p of st.players) finalScores[p.id] = p.score;
      return { changed: true, finalScores };
    }
  }

  return { changed: false };
}

export function projectJackboxPrivate(
  secrets: JackboxSecrets,
  playerId: string
): {
  jbMyPrompts: Array<{ matchupId: string; prompt: string }>;
  jbMySubmitted: boolean;
  jbMyVotedMatchup: boolean;
} {
  const st = secrets.publicState;
  return {
    jbMyPrompts: secrets.playerPrompts[playerId] ?? [],
    jbMySubmitted: st.submittedPlayerIds.includes(playerId),
    jbMyVotedMatchup: st.votedPlayerIds.includes(playerId),
  };
}

// =========================================================================
// 5. BLOOKET (Barak'Quest · Course aux Coffres)
// =========================================================================

export interface BlooketPlayerProgress {
  qCursor: number;
  chestPending: boolean;
  chestChoices: BlooketChestChoice[];
  targetPending: 'steal_25' | 'swap_leader' | null;
  lastResult: string | null;
}

export interface BlooketSecrets {
  questions: Question[];
  byPlayer: Record<string, BlooketPlayerProgress>;
  publicState: BlooketPublicState;
}

function buildChestTriplet(): BlooketChestChoice[] {
  const pool: Array<Omit<BlooketChestChoice, 'index'>> = shuffleArr([
    { label: '+150 Or', effect: 'gold_150', emoji: '🪙' },
    { label: '+350 Or', effect: 'gold_350', emoji: '💰' },
    { label: '×2 Trésor !', effect: 'double_gold', emoji: '⚡' },
    { label: 'Voler 25 %', effect: 'steal_25', emoji: '🏴‍☠️' },
    { label: 'Échanger score !', effect: 'swap_leader', emoji: '🔄' },
    { label: '-10 % Piège', effect: 'trap_minus_10', emoji: '💣' },
  ]);
  return pool.slice(0, 3).map((item, index) => ({ ...item, index }));
}

export function initBlooket(
  players: NewGamePlayerInput[],
  questions: Question[],
  durationSec = 180
): BlooketSecrets {
  const now = Date.now();
  const byPlayer: Record<string, BlooketPlayerProgress> = {};
  for (const p of players) {
    byPlayer[p.id] = {
      qCursor: 0,
      chestPending: false,
      chestChoices: [],
      targetPending: null,
      lastResult: null,
    };
  }
  return {
    questions: shuffleArr(questions),
    byPlayer,
    publicState: {
      stage: 'PLAYING',
      startedAt: now,
      endsAt: durationSec > 0 ? now + durationSec * 1000 : null,
      durationSec,
      totalQuestionsAnswered: 0,
      players: players.map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        score: 100,
        correctCount: 0,
        streak: 0,
        lastChestEvent: null,
      })),
      feedEvents: ['🏴‍☠️ La Course aux Coffres démarre ! Réponds vite et pille tes potes !'],
      winnerIds: [],
    },
  };
}

export function applyBlooketAction(
  secrets: BlooketSecrets,
  actorId: string | null,
  isHost: boolean,
  msg: ClientMessage
): { changed: boolean; finalScores?: Record<string, number> } {
  const st = secrets.publicState;

  if (msg.type === 'bk_finish_game' && isHost && st.stage === 'PLAYING') {
    st.stage = 'PODIUM';
    const maxScore = Math.max(...st.players.map((p) => p.score), 0);
    st.winnerIds = st.players.filter((p) => p.score === maxScore).map((p) => p.id);
    const finalScores: Record<string, number> = {};
    for (const p of st.players) finalScores[p.id] = p.score;
    return { changed: true, finalScores };
  }

  if (st.stage !== 'PLAYING' || !actorId) return { changed: false };
  const prog = secrets.byPlayer[actorId];
  const pubPlayer = st.players.find((p) => p.id === actorId);
  if (!prog || !pubPlayer) return { changed: false };

  if (msg.type === 'bk_answer') {
    if (prog.chestPending || prog.targetPending) return { changed: false };
    const q = secrets.questions[prog.qCursor % secrets.questions.length];
    if (!q) return { changed: false };
    st.totalQuestionsAnswered += 1;
    if (msg.answerIndex === q.correctIndex) {
      pubPlayer.correctCount += 1;
      pubPlayer.streak += 1;
      prog.chestPending = true;
      prog.chestChoices = buildChestTriplet();
      prog.lastResult = '✅ Bonne réponse ! Choisis 1 coffre mystère !';
    } else {
      pubPlayer.streak = 0;
      prog.qCursor += 1;
      prog.lastResult = `❌ Raté ! Réponse : ${q.options[q.correctIndex]}`;
    }
    return { changed: true };
  }

  if (msg.type === 'bk_pick_chest') {
    if (!prog.chestPending) return { changed: false };
    const chosen = prog.chestChoices[msg.chestIndex] ?? prog.chestChoices[0];
    prog.chestPending = false;
    prog.chestChoices = [];
    if (!chosen) {
      prog.qCursor += 1;
      return { changed: true };
    }

    const otherPlayers = st.players.filter((p) => p.id !== actorId);
    if ((chosen.effect === 'steal_25' || chosen.effect === 'swap_leader') && otherPlayers.length > 0) {
      prog.targetPending = chosen.effect;
      prog.lastResult = `${chosen.emoji} ${chosen.label} — Choisis quel joueur viser !`;
      return { changed: true };
    }

    if (chosen.effect === 'gold_150') {
      pubPlayer.score += 150;
      prog.lastResult = '🪙 +150 Or !';
    } else if (chosen.effect === 'gold_350') {
      pubPlayer.score += 350;
      prog.lastResult = '💰 +350 Or !';
    } else if (chosen.effect === 'double_gold') {
      pubPlayer.score = Math.max(200, pubPlayer.score * 2);
      prog.lastResult = '⚡ Score doublé (×2) !';
    } else {
      pubPlayer.score = Math.max(0, Math.round(pubPlayer.score * 0.9));
      prog.lastResult = '💣 Coffre piégé (-10 % d’or) !';
    }
    pubPlayer.lastChestEvent = prog.lastResult;
    st.feedEvents = [`${pubPlayer.name} : ${prog.lastResult}`, ...st.feedEvents].slice(0, 8);
    prog.qCursor += 1;
    return { changed: true };
  }

  if (msg.type === 'bk_pick_target') {
    if (!prog.targetPending) return { changed: false };
    const target = st.players.find((p) => p.id === msg.targetPlayerId && p.id !== actorId);
    const effect = prog.targetPending;
    prog.targetPending = null;
    prog.qCursor += 1;
    if (!target) return { changed: true };

    if (effect === 'steal_25') {
      const stolen = Math.max(50, Math.round(target.score * 0.25));
      target.score = Math.max(0, target.score - stolen);
      pubPlayer.score += stolen;
      const ev = `🏴‍☠️ ${pubPlayer.name} vole ${stolen} Or à ${target.name} !`;
      prog.lastResult = ev;
      pubPlayer.lastChestEvent = ev;
      st.feedEvents = [ev, ...st.feedEvents].slice(0, 8);
    } else {
      const myScore = pubPlayer.score;
      pubPlayer.score = target.score;
      target.score = myScore;
      const ev = `🔄 ${pubPlayer.name} ÉCHANGE tout son score avec ${target.name} !`;
      prog.lastResult = ev;
      pubPlayer.lastChestEvent = ev;
      st.feedEvents = [ev, ...st.feedEvents].slice(0, 8);
    }
    return { changed: true };
  }

  return { changed: false };
}

export function projectBlooketPrivate(
  secrets: BlooketSecrets,
  playerId: string
): {
  bkMyQuestion: PublicQuestion | null;
  bkMyQuestionIndex: number;
  bkMyChestPending: boolean;
  bkMyTargetPending: 'steal_25' | 'swap_leader' | null;
  bkMyLastResult: string | null;
} {
  const prog = secrets.byPlayer[playerId];
  if (!prog || secrets.publicState.stage !== 'PLAYING') {
    return {
      bkMyQuestion: null,
      bkMyQuestionIndex: 0,
      bkMyChestPending: false,
      bkMyTargetPending: null,
      bkMyLastResult: prog?.lastResult ?? null,
    };
  }
  const q = secrets.questions[prog.qCursor % secrets.questions.length] ?? null;
  return {
    bkMyQuestion: q
      ? {
          id: q.id,
          category: q.category,
          theme: q.theme ?? 'BarakQuest',
          difficulty: q.difficulty,
          prompt: q.prompt,
          options: q.options,
        }
      : null,
    bkMyQuestionIndex: prog.qCursor,
    bkMyChestPending: prog.chestPending,
    bkMyTargetPending: prog.targetPending,
    bkMyLastResult: prog.lastResult,
  };
}
