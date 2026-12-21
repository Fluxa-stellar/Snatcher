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

## Current stage

The responsive landing page, dashboard preview, and sign-in/register UI are in place. Dashboard figures are sample data. Authentication actions only redirect when `NEXT_PUBLIC_GOOGLE_AUTH_URL` is configured; wallet connection and gameplay are not active yet. Leaderboard, rewards, and profile destinations remain previews.

Copy `.env.example` to `.env.local` to configure the frontend environment. Never put private keys or other secrets in `NEXT_PUBLIC_*` variables.
