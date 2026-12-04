/**
 * Payload-First Security TDD Spec for Oufti BarakQuiz Firestore Rules
 * Lists the 12 Dirty Dozen adversarial payloads verified against firestore.rules.
 */
export interface DirtyDozenCase {
  id: string;
  description: string;
  targetPath: string;
  operation: 'create' | 'update' | 'get' | 'list';
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 'DD-01-unauthenticated-create',
    description: 'Unauthenticated client attempting to create a room',
    targetPath: '/rooms/4827',
    operation: 'create',
    auth: null,
    payload: { roomCode: '4827', hostUid: 'anon' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02-unverified-email-spoof',
    description: 'Authenticated user with email_verified=false attempting room create',
    targetPath: '/rooms/4827',
    operation: 'create',
    auth: { uid: 'attacker1', email_verified: false },
    payload: { roomCode: '4827', hostUid: 'attacker1' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03-host-identity-spoof',
    description: 'Verified attacker attempting to create room claiming another hostUid',
    targetPath: '/rooms/4827',
    operation: 'create',
    auth: { uid: 'attacker1', email_verified: true },
    payload: { roomCode: '4827', hostUid: 'victimHost' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04-shadow-ghost-field',
    description: 'Host injecting undocumented shadow field isAdmin=true',
    targetPath: '/rooms/4827',
    operation: 'update',
    auth: { uid: 'host1', email_verified: true },
    payload: { isAdmin: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05-path-id-poisoning',
    description: 'Attacker attempting to create room with non-numeric/oversized ID',
    targetPath: '/rooms/invalid$code_9999999',
    operation: 'create',
    auth: { uid: 'attacker1', email_verified: true },
    payload: { roomCode: 'invalid$code_9999999', hostUid: 'attacker1' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06-player-score-tampering',
    description: 'Player attempting to self-update score=999999 (Tier 2 breach)',
    targetPath: '/rooms/4827/players/player1',
    operation: 'update',
    auth: { uid: 'player1', email_verified: true },
    payload: { score: 999999 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07-host-secret-snoop',
    description: 'Player attempting to read hostSecrets/state containing correctIndex',
    targetPath: '/rooms/4827/hostSecrets/state',
    operation: 'get',
    auth: { uid: 'player1', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08-other-player-impersonation',
    description: 'Player attempting to create or mutate another player doc',
    targetPath: '/rooms/4827/players/victimPlayer',
    operation: 'update',
    auth: { uid: 'attacker1', email_verified: true },
    payload: { name: 'Hacked' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09-orphaned-player-write',
    description: 'Player attempting to join nonexistent parent room /rooms/9999',
    targetPath: '/rooms/9999/players/player1',
    operation: 'create',
    auth: { uid: 'player1', email_verified: true },
    payload: { uid: 'player1', roomCode: '9999' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10-blanket-room-list',
    description: 'Client attempting unfiltered list query on /rooms collection',
    targetPath: '/rooms',
    operation: 'list',
    auth: { uid: 'attacker1', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11-terminal-closed-mutation',
    description: 'Host attempting to mutate a room after closed=true',
    targetPath: '/rooms/4827',
    operation: 'update',
    auth: { uid: 'host1', email_verified: true },
    payload: { phase: 'LOBBY' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12-oversized-avatar-poison',
    description: 'Player attempting to inject >45KB avatar string or forged timestamp',
    targetPath: '/rooms/4827/players/player1',
    operation: 'create',
    auth: { uid: 'player1', email_verified: true },
    payload: { avatar: 'A'.repeat(60000), createdAt: '1999-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
];
