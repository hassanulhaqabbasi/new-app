# SafeReels MVP (Working Code)

This repository now contains a runnable MVP for a **parent-controlled reels app** with:

- `services/api`: backend service with pairing, reel import, approval, feed ordering, and daily limit logic.
- `apps/parent-mobile`: Expo React Native app to create parent/child and import + approve Instagram reel URLs.
- `apps/child-mobile`: Expo React Native app with an Instagram-like single-item reel viewer and swipe-next behavior.

## Monorepo Structure

- `apps/parent-mobile`
- `apps/child-mobile`
- `services/api`

## Implemented Features

### Parent side
- Create parent account (`/auth/signup`).
- Create child profile + pairing code (`/pairing/create`).
- Import Instagram reel URL (`/reels/import`).
- Approve reel for child (`/reels/:id/approve`).

### Child side
- Load feed (`/child/feed`).
- New reels prioritized first (`approvedAt DESC`).
- Older reels shuffled with low-repeat preference.
- Watch tracking (`/child/watch-event`) marks reel as seen after >=70% watch.
- Free tier limit of 5 reels/day enforced unless premium is active.

### Subscription model
- Stub checkout endpoint (`/subscription/checkout`) to activate premium.
- Status endpoint (`/subscription/status`).

## Run Instructions

### 1) Install dependencies
```bash
npm install
```

### 2) Start API
```bash
npm run dev:api
```

API runs on `http://localhost:4000`.

Useful first check:
```bash
curl http://localhost:4000/health
```

### 3) Start Parent app
```bash
npm run start:parent
```

### 4) Start Child app
```bash
npm run start:child
```

## Seed Data

`GET /health` returns seeded IDs for quick testing:
- Seed parent
- Seed child
- Seed reel already approved for the child

## Notes for Production

This is MVP scaffold code. For production rollout to iOS/Android stores:
- Replace in-memory store with PostgreSQL + Redis.
- Add auth/session hardening.
- Add iOS Share Extension + Android Share Intent integration.
- Add Apple/Google billing SDK verification.
- Implement COPPA/GDPR-K compliant consent and data retention policies.
