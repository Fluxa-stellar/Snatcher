# Token Snatcher

A playful arcade frontend built with Next.js, TypeScript, Tailwind CSS, and Lucide icons.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Available scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm start` — serve the production build
- `npm run lint` — lint the project
- `npm test` — run game scoring, combo, timer, and spawn system tests

## Current stage

The responsive landing page, dashboard, sign-in/register UI, playable Phaser free-play round, local player records, demo leaderboard, and local practice rewards are in place. Completed practice rounds update this browser's history, personal best, achievements, and non-redeemable practice-point total. Leaderboard opponents are sample data; rankings are not live. Authentication actions only redirect when `NEXT_PUBLIC_GOOGLE_AUTH_URL` is configured, wallet connection is not active, and ranked play/on-chain rewards are not connected.

Copy `.env.example` to `.env.local` to configure the frontend environment. Never put private keys or other secrets in `NEXT_PUBLIC_*` variables.
