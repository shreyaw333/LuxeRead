# LuxeRead - Frontend

React + TypeScript client for the LuxeRead subscription intelligence
platform. Built like an editorial product rather than a generic admin
dashboard, since the pitch is a tool for magazine publishers.

## Stack

- React 19 + TypeScript, Vite
- Apollo Client (GraphQL)
- Recharts for data visualization
- Framer Motion for the churn-risk "stamp" animation and page transitions
- lucide-react for icons
- React Router

## Setup

```bash
npm install
cp .env.example .env   # points at the backend; defaults to localhost:4000
npm run dev
```

Runs at http://localhost:5173. If the backend from the other folder
isn't running, the app falls back to a locally generated demo dataset
automatically, so the UI is never empty; a small note in the corner of
each page shows whether you're looking at live or demo data.

## Design notes

The visual direction leans into the subject matter rather than a
default SaaS look: an ink-black "uncoated stock" background, a
parchment surface for content panels, a serif masthead (Fraunces) for
headlines, and a monospace face for every number, like a print-run
spec sheet. Churn risk renders as an actual ink-stamp animation
("STEADY" / "WATCH" / "AT RISK") instead of a plain colored badge.

## Structure

```
src/
  components/     Masthead, Panel, ChurnStamp, charts, table, cards
  pages/            DashboardPage, SubscribersPage, MagazinesPage
  graphql/          Apollo Client + query documents
  hooks/            useDashboardMetrics, useSubscribers, useMagazines
  mock/             Faker-based fallback dataset
  lib/              Formatting helpers
```

## Build

```bash
npm run build
```
