# Security Specification — Oufti BarakQuiz Firestore Rules

## 1. Data Invariants
1. **Verified Authentication Gate**: All writes and private reads require `request.auth != null && request.auth.token.email_verified == true`.
2. **No Answer Leakage**: `rooms/{roomCode}` only ever stores `currentQuestion` (without `correctIndex`). Full `gameQuestions` containing `correctIndex` are stored exclusively in `rooms/{roomCode}/hostSecrets/{secretId}`, readable and writable only by `hostUid`.
3. **Host Authority**: Only the creator (`hostUid == request.auth.uid`) can mutate room phases, settings, `standings`, `revealStats`, or close/delete the room.
4. **Master Gate on Subcollections**: Every subcollection (`hostSecrets`, `players`, `reactions`) verifies `exists(/databases/$(database)/documents/rooms/$(roomCode))` and binds `roomHostUid` to the parent room's `hostUid`.
5. **Player Isolation**: Players can only create/update their own `/rooms/{roomCode}/players/{playerId}` document where `playerId == request.auth.uid`, and can NEVER self-modify `score`, `streak`, `lastPointsEarned`, `lastAnswerCorrect`, `eliminated`, `joker5050Remaining`, or `jokerShieldRemaining`.
6. **Terminal State Lock**: Once `rooms/{roomCode}.closed == true`, no subsequent updates are permitted.
7. **Strict Query Enforcement**: Every `allow list` rule evaluates `resource.data` (`hostUid == request.auth.uid`, or `roomHostUid == request.auth.uid || uid == request.auth.uid`) with zero `get()`/`exists()` calls inside `allow list`.
8. **Temporal Integrity**: `createdAt == request.time` on creation (and immutable thereafter); `updatedAt == request.time` on creation and every update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Room Create**: `request.auth == null` attempting `create` on `/rooms/4827`. -> `PERMISSION_DENIED`
2. **Unverified Email Spoof**: `request.auth.token.email_verified == false` attempting `create` on `/rooms/4827`. -> `PERMISSION_DENIED`
3. **Host Identity Spoofing**: User `uid_attacker` creating `/rooms/4827` with `hostUid: "uid_victim"`. -> `PERMISSION_DENIED`
4. **Shadow Ghost Field Injection**: Host adding `{ isAdmin: true }` to `/rooms/4827` (blocked by `keys().hasOnly(...)`). -> `PERMISSION_DENIED`
5. **Path ID Poisoning**: Creating `/rooms/abc$invalid_123456` (blocked by `isValidRoomCode` / `isValidId`). -> `PERMISSION_DENIED`
6. **Score Self-Tampering (Tier 2 Breach)**: Player `uid_player` updating `score: 999999` on `/rooms/4827/players/uid_player`. -> `PERMISSION_DENIED`
7. **Host Secret Snoop**: Player `uid_player` attempting `get` or `list` on `/rooms/4827/hostSecrets/state`. -> `PERMISSION_DENIED`
8. **Other Player Impersonation**: Player `uid_attacker` attempting to `create` or `update` `/rooms/4827/players/uid_victim`. -> `PERMISSION_DENIED`
9. **Orphaned Subcollection Write**: Player attempting to write `/rooms/9999/players/uid_player` when `/rooms/9999` does not exist. -> `PERMISSION_DENIED`
10. **Blanket Room List Scraping**: Authenticated user running `list` query on `/rooms` without `where('hostUid', '==', uid)`. -> `PERMISSION_DENIED`
11. **Terminal State Mutation**: Host attempting to update `/rooms/4827` after `closed == true`. -> `PERMISSION_DENIED`
12. **Timestamp Forgery / Oversized Payload**: Client passing custom `createdAt` instead of `request.time`, or >45KB `avatar` string. -> `PERMISSION_DENIED`
