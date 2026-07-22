# LuxeRead — Backend

GraphQL API for a magazine subscription intelligence platform. Apollo
Server + TypeScript + MySQL, with a rule-based churn risk and
engagement scoring model.

## Stack

- Apollo Server 5 (GraphQL)
- TypeScript, Node.js (ESM)
- MySQL 8, via `mysql2`
- Faker-generated seed data
- Docker Compose for local MySQL + API

## Setup

```bash
npm install
cp .env.example .env
```

### Option A — Docker (recommended, spins up MySQL for you)

```bash
docker compose up -d mysql
npm run seed      # populates ~400 fake subscribers + engagement history
npm run dev        # http://localhost:4000/graphql
```

### Option B — your own local MySQL

1. Create the schema: run `sql/schema.sql` against your MySQL instance.
2. Update `.env` with your connection details.
3. `npm run seed` then `npm run dev`.

## Project layout

```
src/
  db.ts            MySQL connection pool
  schema.ts         GraphQL type definitions
  resolvers.ts       Query/Mutation/field resolvers
  intelligence.ts    Churn risk + engagement scoring logic
  types.ts           MySQL row types
  seed.ts            Faker-based seed script
  index.ts            Apollo Server entry point
sql/schema.sql        DDL: magazines, subscribers, subscriptions, engagement_events
docker-compose.yml     Local MySQL + API
```

## How the scoring works

`intelligence.ts` computes two derived fields per subscriber, both
deliberately transparent rather than a black-box model, since a
retention team needs to be able to explain a flag:

- **engagementScore** (0-100): weighted from event frequency, time
  spent, and recency of last activity.
- **churnRisk** (`low` / `watch` / `high`): driven mainly by days since
  last engagement and whether auto-renew is on, since those two
  signals predict churn far better than raw activity volume alone.

## Example query

```graphql
query {
  dashboardMetrics {
    totalSubscribers
    activeSubscriptions
    monthlyRecurringRevenueCents
    atRiskSubscriberCount
  }
  subscribers(filter: { churnRisk: high }, limit: 5) {
    firstName
    lastName
    engagementScore
    churnRisk
  }
}
```

## Next up

Frontend (React + TypeScript + Apollo Client) is being built separately
and will point at `VITE_GRAPHQL_URL` — defaults to
`http://localhost:4000/graphql`.
