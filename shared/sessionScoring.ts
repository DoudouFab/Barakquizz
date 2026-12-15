import type {
  GamePhase,
  ImposteurRoleId,
  LoupGarouRoleId,
  PartyGameId,
  PartyPublicState,
  Player,
  Question,
  RoomSettings,
} from './types';

export function isRoomAtFinalPodium(
  phase: GamePhase,
  partyState?: PartyPublicState | null
): boolean {
  if (phase === 'PODIUM') return true;
  if (phase !== 'PARTY_ACTIVE' || !partyState) return false;
  switch (partyState.game) {
    case 'mouton':
      return partyState.mouton.stage === 'PODIUM';
    case 'codenames':
      return partyState.codenames.stage === 'PODIUM';
    case 'loup_garou':
      return partyState.loupGarou.stage === 'PODIUM';
    case 'qui_suis_je':
      return partyState.quiSuisJe.stage === 'PODIUM';
    case 'imposteur':
      return partyState.imposteur.stage === 'PODIUM';
    case 'time_bomb':
      return partyState.timeBomb.stage === 'PODIUM';
    case 'gartic_phone':
      return partyState.garticPhone.stage === 'PODIUM';
    case 'fake_artist':
      return partyState.fakeArtist.stage === 'PODIUM';
    case 'jackbox':
      return partyState.jackbox.stage === 'PODIUM';
    case 'blooket':
      return partyState.blooket.stage === 'PODIUM';
  }
}

export interface SessionBonusPlayerInput {
  id: string;
  score: number;
  spectator?: boolean;
  eliminated?: boolean;
  eliminatedAtQuestion?: number | null;
  partyTeam?: 'red' | 'blue' | null;
}

export interface SessionBonusContext {
  activeGame: PartyGameId;
  settings?: Partial<RoomSettings>;
  players: SessionBonusPlayerInput[];
  partyState?: PartyPublicState | null;
  lgRoles?: Record<string, LoupGarouRoleId> | null;
  lgLovers?: [string, string] | null;
  impRoles?: Record<string, ImposteurRoleId> | null;
  tbRoles?: Record<string, 'sherlock' | 'moriarty'> | null;
}

/**
 * Computes cumulative soirée bonus points awarded to each player when a game reaches PODIUM.
 * Returns a map of playerId -> points to add to `sessionScore`.
 */
export function computeSessionPodiumBonuses(
  ctx: SessionBonusContext
): Record<string, number> {
  const bonuses: Record<string, number> = {};
  const activePlayers = ctx.players.filter((p) => !p.spectator);
  if (activePlayers.length === 0) return bonuses;

  const awardTopRanked = (ordered: SessionBonusPlayerInput[]) => {
    if (ordered.length === 0) return;
    const podiumPoints = [3, 2, 1];
    let currentRank = 0;
    for (let i = 0; i < ordered.length; i++) {
      if (i > 0 && ordered[i].score < ordered[i - 1].score) {
        currentRank = i;
      }
      if (currentRank < podiumPoints.length) {
        bonuses[ordered[i].id] = podiumPoints[currentRank];
      }
    }
  };

  if (ctx.activeGame === 'quiz') {
    const sorted = [...activePlayers].sort((a, b) => {
      if (ctx.settings?.suddenDeathEnabled) {
        const aElim = Boolean(a.eliminated);
        const bElim = Boolean(b.eliminated);
        if (aElim !== bElim) return aElim ? 1 : -1;
        const aRound = a.eliminatedAtQuestion ?? 999999;
        const bRound = b.eliminatedAtQuestion ?? 999999;
        if (aRound !== bRound) return bRound - aRound;
      }
      return b.score - a.score;
    });
    // For sudden death, survivors share top rank if tied on score, otherwise normal top-3
    if (ctx.settings?.suddenDeathEnabled) {
      const podiumPoints = [3, 2, 1];
      sorted.slice(0, 3).forEach((p, idx) => {
        bonuses[p.id] = podiumPoints[idx];
      });
    } else {
      awardTopRanked(sorted);
    }
    return bonuses;
  }

  const ps = ctx.partyState;
  if (!ps) return bonuses;

  if (ps.game === 'mouton') {
    const winners = new Set(ps.mouton.winnerIds);
    const ordered = [...activePlayers].sort((a, b) => b.score - a.score);
    if (winners.size > 0) {
      for (const p of activePlayers) {
        if (winners.has(p.id)) {
          bonuses[p.id] = 3;
        }
      }
      const runnersUp = ordered.filter((p) => !winners.has(p.id) && p.id !== ps.mouton.blackSheepPlayerId);
      if (runnersUp[0]) bonuses[runnersUp[0].id] = 2;
      if (runnersUp[1]) bonuses[runnersUp[1].id] = 1;
    } else {
      awardTopRanked(ordered);
    }
    return bonuses;
  }

  if (ps.game === 'codenames') {
    const winTeam = ps.codenames.winnerTeam;
    if (winTeam) {
      for (const p of activePlayers) {
        if (p.partyTeam === winTeam) {
          bonuses[p.id] = 3;
        }
      }
    }
    return bonuses;
  }

  if (ps.game === 'loup_garou') {
    const side = ps.loupGarou.winnerSide;
    if (!side) return bonuses;
    for (const p of activePlayers) {
      const role = ctx.lgRoles?.[p.id];
      const isLover = Boolean(ctx.lgLovers && (ctx.lgLovers[0] === p.id || ctx.lgLovers[1] === p.id));
      if (side === 'amoureux' && isLover) {
        bonuses[p.id] = 3;
      } else if (side === 'loups' && role === 'loup') {
        bonuses[p.id] = 3;
      } else if (side === 'village' && role && role !== 'loup') {
        bonuses[p.id] = 3;
      } else if (side === 'egalite') {
        bonuses[p.id] = 1;
      }
    }
    return bonuses;
  }

  if (ps.game === 'imposteur') {
    const side = ps.imposteur.winnerSide;
    if (!side) return bonuses;
    for (const p of activePlayers) {
      const role = ctx.impRoles?.[p.id] ?? 'civil';
      if (side === 'civils' && role === 'civil') {
        bonuses[p.id] = 3;
      } else if (side === 'imposteurs' && role === 'imposteur') {
        bonuses[p.id] = 3;
      } else if (side === 'mr_white' && role === 'mr_white') {
        bonuses[p.id] = 3;
      }
    }
    return bonuses;
  }

  if (ps.game === 'time_bomb') {
    const side = ps.timeBomb.winnerSide;
    if (!side) return bonuses;
    for (const p of activePlayers) {
      const role = ctx.tbRoles?.[p.id];
      if (role === side) {
        bonuses[p.id] = 3;
      }
    }
    return bonuses;
  }

  if (ps.game === 'gartic_phone') {
    for (const p of activePlayers) {
      bonuses[p.id] = 2;
    }
    return bonuses;
  }

  if (ps.game === 'fake_artist') {
    const ordered = [...activePlayers].sort((a, b) => b.score - a.score);
    const maxScore = ordered[0]?.score ?? 0;
    if (maxScore > 0) {
      awardTopRanked(ordered);
    } else if (ps.fakeArtist.winnerSide) {
      for (const p of ps.fakeArtist.players) {
        if (activePlayers.some((ap) => ap.id === p.id)) {
          const isFake = Boolean(p.revealedFake || p.id === ps.fakeArtist.pendingFakeId);
          if (
            (ps.fakeArtist.winnerSide === 'fake' && isFake) ||
            (ps.fakeArtist.winnerSide === 'artists' && !isFake)
          ) {
            bonuses[p.id] = 3;
          }
        }
      }
    }
    return bonuses;
  }

  if (ps.game === 'qui_suis_je' || ps.game === 'jackbox' || ps.game === 'blooket') {
    const ordered = [...activePlayers].sort((a, b) => b.score - a.score);
    awardTopRanked(ordered);
    return bonuses;
  }

  return bonuses;
}

export function sortPlayersBySessionScore<T extends Pick<Player, 'id' | 'name' | 'sessionScore' | 'score'>>(
  players: T[]
): T[] {
  return [...players].sort((a, b) => {
    const diff = (b.sessionScore ?? 0) - (a.sessionScore ?? 0);
    if (diff !== 0) return diff;
    const gameDiff = (b.score ?? 0) - (a.score ?? 0);
    if (gameDiff !== 0) return gameDiff;
    return a.name.localeCompare(b.name, 'fr');
  });
}

export interface ImportedQuestionDraft {
  prompt: string;
  options: string[];
  correctIndex: 0 | 1 | 2 | 3;
  punchline: string;
}

export interface QuestionImportResult {
  questions: ImportedQuestionDraft[];
  errors: string[];
}

/**
 * Parses either JSON arrays/objects or pipe-delimited plain text lines:
 * Format text: Question | RepA | RepB | [RepC] | [RepD] | Bonne(1-4) | [Punchline]
 */
export function parseImportedCustomQuestions(rawInput: string): QuestionImportResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { questions: [], errors: ['Aucun contenu à importer.'] };
  }

  const questions: ImportedQuestionDraft[] = [];
  const errors: string[] = [];

  const normalizeRecord = (item: Record<string, unknown>, label: string) => {
    const prompt = String(item.prompt ?? item.question ?? '').trim().slice(0, 220);
    const rawOpts = Array.isArray(item.options) ? item.options : [];
    const options = rawOpts
      .map((o) => String(o ?? '').trim().slice(0, 100))
      .filter(Boolean)
      .slice(0, 4);
    const rawCorrect = Number(item.correctIndex ?? 0);
    const correctIndex =
      Number.isInteger(rawCorrect) && rawCorrect >= 0 && rawCorrect < options.length
        ? (rawCorrect as 0 | 1 | 2 | 3)
        : 0;
    const punchline = String(item.punchline ?? item.explication ?? '').trim().slice(0, 220);

    if (!prompt || options.length < 2) {
      errors.push(`${label} ignorée (énoncé ou 2+ réponses manquantes).`);
      return;
    }
    questions.push({ prompt, options, correctIndex, punchline });
  };

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      const list = Array.isArray(parsed)
        ? parsed
        : parsed &&
            typeof parsed === 'object' &&
            Array.isArray((parsed as { questions?: unknown[] }).questions)
          ? (parsed as { questions: unknown[] }).questions
          : parsed && typeof parsed === 'object'
            ? [parsed]
            : null;
      if (!list) {
        return { questions: [], errors: ['Format JSON non reconnu.'] };
      }
      list.forEach((entry, idx) => {
        if (!entry || typeof entry !== 'object') {
          errors.push(`Entrée #${idx + 1} invalide.`);
          return;
        }
        normalizeRecord(entry as Record<string, unknown>, `Question #${idx + 1}`);
      });
      return { questions, errors };
    } catch {
      return { questions: [], errors: ['JSON invalide : vérifie les virgules et guillemets.'] };
    }
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  lines.forEach((line, idx) => {
    const parts = line.split('|').map((p) => p.trim());
    if (parts.length < 3) {
      errors.push(`Ligne ${idx + 1} ignorée (utilise « Question | Rép1 | Rép2 | ... »).`);
      return;
    }
    const prompt = parts[0].slice(0, 220);
    // Support: Question | A | B | [C] | [D] | 1-4 | [Punchline]
    let correctIndex: 0 | 1 | 2 | 3 = 0;
    let punchline = '';
    const candidateOptions: string[] = [];
    for (let i = 1; i < parts.length; i++) {
      const val = parts[i];
      if (
        candidateOptions.length >= 2 &&
        /^[1-4]$/.test(val) &&
        i >= 3
      ) {
        const parsedIdx = Number(val) - 1;
        if (parsedIdx >= 0 && parsedIdx < candidateOptions.length) {
          correctIndex = parsedIdx as 0 | 1 | 2 | 3;
        }
        if (i + 1 < parts.length) {
          punchline = parts.slice(i + 1).join(' | ').trim().slice(0, 220);
        }
        break;
      }
      if (candidateOptions.length < 4 && val) {
        candidateOptions.push(val.slice(0, 100));
      }
    }
    if (!prompt || candidateOptions.length < 2) {
      errors.push(`Ligne ${idx + 1} ignorée (2 réponses minimum requises).`);
      return;
    }
    questions.push({
      prompt,
      options: candidateOptions,
      correctIndex,
      punchline,
    });
  });

  return { questions, errors };
}

export function serializeCustomQuestionsForExport(questions: Question[]): string {
  return JSON.stringify(
    questions.map((q) => ({
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      punchline: q.punchline || '',
    })),
    null,
    2
  );
}
