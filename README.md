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

The responsive landing page, dashboard preview, sign-in/register UI, and playable Phaser free-play round are in place. Dashboard figures are sample data; practice scores are saved locally in the current browser. Authentication actions only redirect when `NEXT_PUBLIC_GOOGLE_AUTH_URL` is configured, and wallet connection is not active. Ranked play, live leaderboards, and on-chain rewards are not connected.

Copy `.env.example` to `.env.local` to configure the frontend environment. Never put private keys or other secrets in `NEXT_PUBLIC_*` variables.
