# Security Specification — BAUST Cover Studio Firestore Rules

## 1. Data Invariants
1. `/site_stats/global` is the only allowed document in `/site_stats/{statId}`. `totalVisits` can only initialize at `1` and increment strictly by `+1` per transaction, with `updatedAt == request.time`.
2. `/presence/{sessionId}` stores only non-PII ephemeral presence data (`sessionId`, `label`, `department`, `active`, `createdAt`, `lastSeen`).
3. All `sessionId` and `statId` path variables must pass `isValidId()`, and `createdAt` is immutable after creation.
4. `presence` list queries are bounded (`request.query.limit != null && request.query.limit <= 50`) and must query `lastSeen` records (`resource.data.lastSeen is timestamp && resource.data.active is bool`).

## 2. Adversarial Payloads Checked
- **Shadow Update**: Adding `isAdmin: true` or ghost keys to `/site_stats/global` or `/presence/{id}` -> rejected by `hasOnly(...)`.
- **Counter Tampering**: Setting `totalVisits` to `999999` or decrementing -> rejected by `totalVisits == existing().totalVisits + 1`.
- **ID Poisoning**: Overlong or special-character document IDs -> rejected by `isValidId()`.
- **String/Payload Poisoning**: Oversized `label` (> 40 chars) or `department` (> 12 chars) -> rejected by `.size()` checks.
- **Timestamp Forgery**: Client-supplied past/future timestamps -> rejected by `== request.time`.
- **Immortal Field Mutation**: Modifying `createdAt` or `sessionId` during update -> rejected by immutability checks.
- **Unbounded Scraping**: Listing `/presence` without a `limit <= 50` -> rejected by `allow list`.
- **Unauthorized Deletion**: Deleting `/site_stats/global` or `/presence/{id}` -> rejected by `allow delete: if false`.
