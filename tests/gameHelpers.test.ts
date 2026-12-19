import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyGarticPhoneAction,
  applyTimeBombAction,
  initGarticPhone,
  initTimeBomb,
} from '../shared/newPartyGames';
import { normalizePartyConfig } from '../shared/partyData';
import {
  computeSessionPodiumBonuses,
  isRoomAtFinalPodium,
  parseImportedCustomQuestions,
  serializeCustomQuestionsForExport,
  sortPlayersBySessionScore,
} from '../shared/sessionScoring';
import {
  isTrueFalseQuestion,
  selectTestDemoQuestions,
} from '../shared/questionEngine';
import { TEST_DEMO_SPECIAL_SCHEDULE } from '../shared/specialRounds';
import type { Question } from '../shared/types';

test('computeSessionPodiumBonuses awards top-3 for quiz and excludes spectators', () => {
  const bonuses = computeSessionPodiumBonuses({
    activeGame: 'quiz',
    players: [
      { id: 'spec', score: 99999, spectator: true },
      { id: 'p1', score: 4200 },
      { id: 'p2', score: 3100 },
      { id: 'p3', score: 3100 },
      { id: 'p4', score: 1000 },
    ],
  });

  assert.equal(bonuses.spec, undefined);
  assert.equal(bonuses.p1, 3);
  assert.equal(bonuses.p2, 2);
  assert.equal(bonuses.p3, 2);
  assert.equal(bonuses.p4, undefined);
});

test('computeSessionPodiumBonuses handles Loup-Garou amoureux, village, loups and egalite', () => {
  const basePlayers = [
    { id: 'a', score: 0 },
    { id: 'b', score: 0 },
    { id: 'c', score: 0 },
  ];
  const roles = { a: 'loup' as const, b: 'voyante' as const, c: 'villageois' as const };
  const lgCommon = {
    stage: 'PODIUM' as const,
    nightNumber: 2,
    players: [],
    enabledRoles: {
      voyante: true,
      sorciere: false,
      chasseur: false,
      cupidon: true,
    },
    dawnEvents: [],
    dayVoteResult: null,
    pendingHunterId: null,
    witchHealAvailable: false,
    witchPoisonAvailable: false,
    stageEndsAt: null,
  };

  const loversWin = computeSessionPodiumBonuses({
    activeGame: 'loup_garou',
    players: basePlayers,
    lgRoles: roles,
    lgLovers: ['a', 'b'],
    partyState: {
      game: 'loup_garou',
      loupGarou: {
        ...lgCommon,
        winnerSide: 'amoureux',
        winReason: 'Amoureux survivants',
      },
    },
  });
  assert.deepEqual(loversWin, { a: 3, b: 3 });

  const wolvesWin = computeSessionPodiumBonuses({
    activeGame: 'loup_garou',
    players: basePlayers,
    lgRoles: roles,
    lgLovers: null,
    partyState: {
      game: 'loup_garou',
      loupGarou: {
        ...lgCommon,
        winnerSide: 'loups',
        winReason: 'Loups majoritaires',
      },
    },
  });
  assert.deepEqual(wolvesWin, { a: 3 });

  const drawResult = computeSessionPodiumBonuses({
    activeGame: 'loup_garou',
    players: basePlayers,
    lgRoles: roles,
    partyState: {
      game: 'loup_garou',
      loupGarou: {
        ...lgCommon,
        winnerSide: 'egalite',
        winReason: 'Aucun survivant',
      },
    },
  });
  assert.deepEqual(drawResult, { a: 1, b: 1, c: 1 });
});

test('computeSessionPodiumBonuses handles Imposteur civils, imposteurs and mr_white', () => {
  const players = [
    { id: 'c1', score: 0 },
    { id: 'imp1', score: 0 },
    { id: 'mw1', score: 0 },
  ];
  const impRoles = {
    c1: 'civil' as const,
    imp1: 'imposteur' as const,
    mw1: 'mr_white' as const,
  };

  const mrWhiteWin = computeSessionPodiumBonuses({
    activeGame: 'imposteur',
    players,
    impRoles,
    partyState: {
      game: 'imposteur',
      imposteur: {
        stage: 'PODIUM',
        matchRound: 1,
        roundsToWin: 1,
        clueRoundNumber: 1,
        clueMode: 'oral',
        theme: 'Cuisine',
        turnOrder: ['c1', 'imp1', 'mw1'],
        activePlayerId: null,
        clues: [],
        players: [],
        voteRound: 1,
        voteRunoffIds: null,
        voteBreakdown: null,
        voteResult: null,
        voteSummary: null,
        pendingMrWhiteId: null,
        mrWhiteGuessResult: null,
        villageWordOnPodium: 'Frite',
        imposteurWordOnPodium: 'Purée',
        winnerSide: 'mr_white',
        winReason: 'Mot deviné',
        stageEndsAt: null,
      },
    },
  });
  assert.deepEqual(mrWhiteWin, { mw1: 3 });
});

test('sortPlayersBySessionScore orders by sessionScore desc then game score desc then name', () => {
  const sorted = sortPlayersBySessionScore([
    { id: '1', name: 'Zoé', sessionScore: 3, score: 100 },
    { id: '2', name: 'Alice', sessionScore: 3, score: 100 },
    { id: '3', name: 'Marc', sessionScore: 6, score: 50 },
  ]);
  assert.deepEqual(
    sorted.map((p) => p.id),
    ['3', '2', '1']
  );
});

test('isRoomAtFinalPodium detects quiz and party podiums only', () => {
  assert.equal(isRoomAtFinalPodium('PODIUM', null), true);
  assert.equal(isRoomAtFinalPodium('LOBBY', null), false);
  assert.equal(
    isRoomAtFinalPodium('PARTY_ACTIVE', {
      game: 'time_bomb',
      timeBomb: {
        stage: 'PODIUM',
        roundNumber: 4,
        maxRounds: 4,
        cardsPerPlayer: 2,
        cutsDoneThisRound: 0,
        cutsPerRound: 4,
        defuseFound: 4,
        defuseTotal: 4,
        bombCount: 1,
        moriartyRangeMin: 1,
        moriartyRangeMax: 2,
        bombExploded: false,
        activeCutterId: null,
        players: [],
        lastCutEvent: null,
        winnerSide: 'sherlock',
        winReason: 'Désamorcée',
        stageEndsAt: null,
      },
    }),
    true
  );
});

test('parseImportedCustomQuestions & serializeCustomQuestionsForExport round-trip JSON and pipe text', () => {
  const pipeResult = parseImportedCustomQuestions(
    [
      'Qui paie la Cara ? | Lucas | Thomas | Julie | Personne | 3 | C’est toujours Julie.',
      'Est-ce un test ? | Vrai | Faux | 1',
      'Ligne invalide sans pipe',
    ].join('\n')
  );

  assert.equal(pipeResult.questions.length, 2);
  assert.equal(pipeResult.errors.length, 1);
  assert.equal(pipeResult.questions[0].correctIndex, 2);
  assert.equal(pipeResult.questions[0].punchline, 'C’est toujours Julie.');
  assert.deepEqual(pipeResult.questions[1].options, ['Vrai', 'Faux']);
  assert.equal(pipeResult.questions[1].correctIndex, 0);

  const exported = serializeCustomQuestionsForExport(
    pipeResult.questions.map((q, idx): Question => ({
      id: `q-${idx}`,
      category: 'beauf',
      difficulty: 'moyen',
      theme: 'Table',
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      punchline: q.punchline,
    }))
  );
  const reimported = parseImportedCustomQuestions(exported);
  assert.equal(reimported.questions.length, 2);
  assert.equal(reimported.errors.length, 0);
  assert.equal(reimported.questions[0].prompt, 'Qui paie la Cara ?');
});

test('applyTimeBombAction & applyGarticPhoneAction respect connectedPlayerIds without blocking absent players', () => {
  const players = [
    { id: 'p1', name: 'A', avatar: '😀' },
    { id: 'p2', name: 'B', avatar: '😎' },
    { id: 'p3', name: 'C', avatar: '🦊' },
    { id: 'p4', name: 'D', avatar: '🍺' },
  ];
  const cfg = normalizePartyConfig(undefined);

  // Time Bomb: only p1, p2, p3 connected (p4 absent) -> 3 acks advance ROLE_REVEAL to DEAL_PEEK
  const tb = initTimeBomb(players, cfg);
  const connected = new Set(['p1', 'p2', 'p3']);
  applyTimeBombAction(tb, 'p1', false, { type: 'tb_ack_role' }, cfg, connected);
  applyTimeBombAction(tb, 'p2', false, { type: 'tb_ack_role' }, cfg, connected);
  assert.equal(tb.publicState.stage, 'ROLE_REVEAL');
  applyTimeBombAction(tb, 'p3', false, { type: 'tb_ack_role' }, cfg, connected);
  assert.equal(tb.publicState.stage, 'DEAL_PEEK');

  // Gartic Phone: 3 active submissions advance step when p4 is excluded from connected set
  const gp = initGarticPhone(players, cfg);
  applyGarticPhoneAction(gp, 'p1', false, cfg, { type: 'gp_submit_write', text: 'Frite' }, connected);
  applyGarticPhoneAction(gp, 'p2', false, cfg, { type: 'gp_submit_write', text: 'Bière' }, connected);
  assert.equal(gp.publicState.stage, 'WRITING');
  applyGarticPhoneAction(gp, 'p3', false, cfg, { type: 'gp_submit_write', text: 'Baraki' }, connected);
  assert.notEqual(gp.publicState.stage, 'WRITING');
});

test('selectTestDemoQuestions returns 3 distinct questions matching bet, subsidiary, and Vrai/Faux', () => {
  assert.deepEqual(TEST_DEMO_SPECIAL_SCHEDULE, ['bet', 'subsidiary', 'normal']);

  const allPicked = selectTestDemoQuestions(['culture_g', 'disney'], [], [], 'mix');
  assert.equal(allPicked.length, 3);
  assert.equal(new Set(allPicked.map((q) => q.id)).size, 3);
  assert.equal(allPicked[0].options.length, 4);
  assert.equal(allPicked[1].options.length, 4);
  assert.equal(isTrueFalseQuestion(allPicked[2]), true);

  // Even when a restricted category has no Vrai/Faux questions, Q3 still picks a Vrai/Faux fallback
  const fallbackPicked = selectTestDemoQuestions(['beauf'], [], [], 'difficile');
  assert.equal(fallbackPicked.length, 3);
  assert.equal(new Set(fallbackPicked.map((q) => q.id)).size, 3);
  assert.equal(isTrueFalseQuestion(fallbackPicked[2]), true);
});

