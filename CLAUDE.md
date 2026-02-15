# CLAUDE.md

## Project Overview

Daily Hater is a full-stack SMS motivational messaging service. Users sign up via a web app and receive personalized, tough-love motivational messages based on their goals. Messages are generated using Claude and delivered via Twilio.

## Tech Stack

- **Backend:** Node.js + Express (CommonJS modules, `"use strict"`)
- **Frontend:** React 18 + TypeScript
- **Database:** MongoDB Atlas (Mongoose ODM)
- **External Services:** Twilio (SMS), Anthropic Claude (message generation), Voyage AI (embeddings)
- **Infrastructure:** GCP Cloud Run (backend), Vercel (frontend), GCP Cloud Functions (scheduled sending)

## Project Structure

```
backend/           # Express API server
  controllers/     # Business logic (user mgmt, insult generation, categories)
  models/          # Mongoose schemas (user, conversation, message)
  index.js         # Server entry point
  routes.js        # API route definitions

frontend/          # React/TypeScript web app
  src/components/  # Reusable components (Navbar, Footer, MessageBubble)
  src/pages/       # Page components (Home, About, Terms, OptOut)
  src/core/api.ts  # API client with useMutation hook
  src/types/       # TypeScript interfaces

scripts/           # Python utility and automation scripts
  dailySending/    # GCP Cloud Function for scheduled SMS delivery
```

## Build & Run

### Backend

```bash
cd backend
npm install
npm start          # or: nodemon server
# Runs on http://localhost:3001
```

### Frontend

```bash
cd frontend
yarn install
npm start          # Runs on http://localhost:3000
npm run build      # Production build
npm test           # Run tests
```

### Environment Variables

**Backend** (`.env` file):
- `ATLAS_URI` — MongoDB Atlas connection string
- `CLAUDE_API_KEY` — Anthropic API key
- `VOYAGE_API_KEY` — Voyage AI API key
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`

**Frontend**:
- `REACT_APP_PUBLIC_API_URL` — Backend API endpoint
- `REACT_APP_STAGE` — `"dev"` or `"prod"`

## Linting & Formatting

- Frontend uses ESLint extending `react-app` and `react-app/jest` (configured in `frontend/package.json`)
- TypeScript strict mode is enabled in `frontend/tsconfig.json`
- No Prettier or backend linting configured

## Code Conventions

- Backend uses CommonJS (`require`/`module.exports`) with `"use strict"` in all files
- Backend controller parameters use `a` prefix (e.g., `aUser`, `aGoals`)
- Frontend uses functional components with React hooks (`useState`, `useCallback`, `useMemo`)
- Frontend state management via Recoil
- Frontend routing via React Router v6
- Frontend UI built with Material-UI (MUI)
- API calls use a custom `useMutation` hook in `src/core/api.ts`
