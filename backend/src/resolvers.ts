import type { RowDataPacket } from "mysql2";
import { pool } from "./db.js";
import { computeChurnRisk, computeEngagementScore, sumLifetimeValueCents } from "./intelligence.js";
import type {
  EngagementSummaryRow,
  MagazineRow,
  SubscriberRow,
  SubscriptionRow,
} from "./types.js";

function toMagazine(row: MagazineRow, activeSubscriberCount = 0) {
  return {
    id: row.id,
    title: row.title,
    brandFamily: row.brand_family,
    category: row.category,
    coverPriceCents: row.cover_price_cents,
    annualPriceCents: row.annual_price_cents,
    launchYear: row.launch_year,
    isDigitalOnly: Boolean(row.is_digital_only),
    activeSubscriberCount,
  };
}

async function getEngagementSummary(subscriberId: number): Promise<EngagementSummaryRow> {
  const [rows] = await pool.query<EngagementSummaryRow[]>(
    `SELECT
       :subscriberId AS subscriber_id,
       COUNT(*) AS event_count,
       MAX(occurred_at) AS last_event_at,
       COALESCE(SUM(duration_seconds), 0) AS total_duration_seconds
     FROM engagement_events
     WHERE subscriber_id = :subscriberId`,
    { subscriberId }
  );
  return rows[0];
}

async function buildSubscriberResolverFields(subscriberRow: SubscriberRow) {
  const [subscriptionRows] = await pool.query<SubscriptionRow[]>(
    `SELECT * FROM subscriptions WHERE subscriber_id = :subscriberId`,
    { subscriberId: subscriberRow.id }
  );

  const summary = await getEngagementSummary(subscriberRow.id);
  const hasActiveSubscription = subscriptionRows.some((s) => s.status === "active");
  const autoRenewEnabled = subscriptionRows.some((s) => s.status === "active" && s.auto_renew);

  const engagementInput = {
    eventCount: summary.event_count,
    totalDurationSeconds: summary.total_duration_seconds,
    lastEventAt: summary.last_event_at ? new Date(summary.last_event_at) : null,
    hasActiveSubscription,
    autoRenewEnabled,
  };

  const engagementScore = computeEngagementScore(engagementInput);
  const churnRisk = computeChurnRisk(engagementInput, engagementScore);
  const lifetimeValueCents = sumLifetimeValueCents(subscriptionRows.map((s) => s.price_paid_cents));

  return { subscriptionRows, engagementScore, churnRisk, lifetimeValueCents };
}

function toSubscriber(row: SubscriberRow) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    city: row.city,
    country: row.country,
    joinedAt: row.joined_at,
    tier: row.tier,
    // subscriptions / engagementScore / churnRisk / lifetimeValueCents are
    // resolved lazily below so list queries only pay the cost when a
    // client actually asks for those fields.
    __row: row,
  };
}

export const resolvers = {
  Subscriber: {
    subscriptions: async (parent: { __row: SubscriberRow }) => {
      const { subscriptionRows } = await buildSubscriberResolverFields(parent.__row);
      const magazineIds = [...new Set(subscriptionRows.map((s) => s.magazine_id))];
      const magazinesById = new Map<number, MagazineRow>();
      if (magazineIds.length > 0) {
        const [magRows] = await pool.query<MagazineRow[]>(
          `SELECT * FROM magazines WHERE id IN (?)`,
          [magazineIds]
        );
        magRows.forEach((m) => magazinesById.set(m.id, m));
      }
      return subscriptionRows.map((s) => ({
        id: s.id,
        status: s.status,
        startedAt: s.started_at,
        renewsAt: s.renews_at,
        autoRenew: Boolean(s.auto_renew),
        pricePaidCents: s.price_paid_cents,
        magazine: toMagazine(magazinesById.get(s.magazine_id)!),
      }));
    },
    engagementScore: async (parent: { __row: SubscriberRow }) => {
      const { engagementScore } = await buildSubscriberResolverFields(parent.__row);
      return engagementScore;
    },
    churnRisk: async (parent: { __row: SubscriberRow }) => {
      const { churnRisk } = await buildSubscriberResolverFields(parent.__row);
      return churnRisk;
    },
    lifetimeValueCents: async (parent: { __row: SubscriberRow }) => {
      const { lifetimeValueCents } = await buildSubscriberResolverFields(parent.__row);
      return lifetimeValueCents;
    },
  },

  Query: {
    dashboardMetrics: async () => {
      const [[{ totalSubscribers }]] = await pool.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS totalSubscribers FROM subscribers`
      );
      const [[{ activeSubscriptions }]] = await pool.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS activeSubscriptions FROM subscriptions WHERE status = 'active'`
      );
      const [[{ mrrCents }]] = await pool.query<RowDataPacket[]>(
        `SELECT COALESCE(SUM(price_paid_cents), 0) / 12 AS mrrCents
         FROM subscriptions WHERE status = 'active'`
      );
      const [tierRows] = await pool.query<RowDataPacket[]>(
        `SELECT tier, COUNT(*) AS count FROM subscribers GROUP BY tier`
      );
      const [brandRows] = await pool.query<RowDataPacket[]>(
        `SELECT m.brand_family AS brandFamily,
                COALESCE(SUM(s.price_paid_cents), 0) AS revenueCents,
                COUNT(*) AS activeSubscriptions
         FROM subscriptions s
         JOIN magazines m ON m.id = s.magazine_id
         WHERE s.status = 'active'
         GROUP BY m.brand_family
         ORDER BY revenueCents DESC`
      );

      // Engagement score and churn risk aren't stored columns, so the
      // dashboard-wide averages are computed by sampling every
      // subscriber's derived score. Fine at this dataset size; a
      // production version would materialize these into a nightly
      // rollup table instead of recomputing per request.
      const [subscriberRows] = await pool.query<SubscriberRow[]>(`SELECT * FROM subscribers`);
      let scoreSum = 0;
      let atRiskCount = 0;
      for (const row of subscriberRows) {
        const { engagementScore, churnRisk } = await buildSubscriberResolverFields(row);
        scoreSum += engagementScore;
        if (churnRisk === "high") atRiskCount += 1;
      }
      const averageEngagementScore = subscriberRows.length
        ? scoreSum / subscriberRows.length
        : 0;

      return {
        totalSubscribers,
        activeSubscriptions,
        monthlyRecurringRevenueCents: Math.round(mrrCents),
        averageEngagementScore: Math.round(averageEngagementScore * 10) / 10,
        atRiskSubscriberCount: atRiskCount,
        tierBreakdown: tierRows.map((r) => ({ tier: r.tier, count: r.count })),
        revenueByBrand: brandRows.map((r) => ({
          brandFamily: r.brandFamily,
          revenueCents: r.revenueCents,
          activeSubscriptions: r.activeSubscriptions,
        })),
      };
    },

    magazines: async () => {
      const [rows] = await pool.query<MagazineRow[]>(
        `SELECT m.*, COUNT(s.id) AS active_count
         FROM magazines m
         LEFT JOIN subscriptions s ON s.magazine_id = m.id AND s.status = 'active'
         GROUP BY m.id
         ORDER BY m.title`
      );
      return rows.map((r: any) => toMagazine(r, r.active_count));
    },

    magazine: async (_: unknown, args: { id: string }) => {
      const [rows] = await pool.query<MagazineRow[]>(
        `SELECT * FROM magazines WHERE id = :id`,
        { id: args.id }
      );
      return rows[0] ? toMagazine(rows[0]) : null;
    },

    subscribers: async (
      _: unknown,
      args: { filter?: { tier?: string; churnRisk?: string; country?: string; search?: string }; limit: number; offset: number }
    ) => {
      const clauses: string[] = [];
      const params: Record<string, unknown> = {};

      if (args.filter?.tier) {
        clauses.push("tier = :tier");
        params.tier = args.filter.tier;
      }
      if (args.filter?.country) {
        clauses.push("country = :country");
        params.country = args.filter.country;
      }
      if (args.filter?.search) {
        clauses.push("(first_name LIKE :search OR last_name LIKE :search OR email LIKE :search)");
        params.search = `%${args.filter.search}%`;
      }

      const whereClause = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      const [rows] = await pool.query<SubscriberRow[]>(
        `SELECT * FROM subscribers ${whereClause} ORDER BY joined_at DESC LIMIT :limit OFFSET :offset`,
        { ...params, limit: args.limit, offset: args.offset }
      );

      // churnRisk is a derived field, so when a client filters by it we
      // compute in application code after the base query rather than
      // pushing the whole scoring model into SQL.
      let subscribers = rows.map(toSubscriber);
      if (args.filter?.churnRisk) {
        const withRisk = await Promise.all(
          subscribers.map(async (s) => ({
            s,
            risk: await buildSubscriberResolverFields((s as any).__row).then((f) => f.churnRisk),
          }))
        );
        subscribers = withRisk.filter((w) => w.risk === args.filter?.churnRisk).map((w) => w.s);
      }

      return subscribers;
    },

    subscriberCount: async (
      _: unknown,
      args: { filter?: { tier?: string; country?: string; search?: string } }
    ) => {
      const clauses: string[] = [];
      const params: Record<string, unknown> = {};
      if (args.filter?.tier) {
        clauses.push("tier = :tier");
        params.tier = args.filter.tier;
      }
      if (args.filter?.country) {
        clauses.push("country = :country");
        params.country = args.filter.country;
      }
      if (args.filter?.search) {
        clauses.push("(first_name LIKE :search OR last_name LIKE :search OR email LIKE :search)");
        params.search = `%${args.filter.search}%`;
      }
      const whereClause = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS total FROM subscribers ${whereClause}`,
        params as Record<string, string>
      );
      return rows[0].total;
    },

    subscriber: async (_: unknown, args: { id: string }) => {
      const [rows] = await pool.query<SubscriberRow[]>(
        `SELECT * FROM subscribers WHERE id = :id`,
        { id: args.id }
      );
      return rows[0] ? toSubscriber(rows[0]) : null;
    },
  },

  Mutation: {
    createSubscriber: async (
      _: unknown,
      args: { input: { firstName: string; lastName: string; email: string; city: string; country: string; tier: string } }
    ) => {
      const { firstName, lastName, email, city, country, tier } = args.input;
      const [result] = await pool.query<any>(
        `INSERT INTO subscribers (first_name, last_name, email, city, country, joined_at, tier)
         VALUES (:firstName, :lastName, :email, :city, :country, CURDATE(), :tier)`,
        { firstName, lastName, email, city, country, tier }
      );
      const [rows] = await pool.query<SubscriberRow[]>(
        `SELECT * FROM subscribers WHERE id = :id`,
        { id: result.insertId }
      );
      return toSubscriber(rows[0]);
    },

    updateSubscriptionStatus: async (
      _: unknown,
      args: { subscriptionId: string; status: string }
    ) => {
      await pool.query(
        `UPDATE subscriptions SET status = :status WHERE id = :id`,
        { status: args.status, id: args.subscriptionId }
      );
      const [rows] = await pool.query<SubscriptionRow[]>(
        `SELECT * FROM subscriptions WHERE id = :id`,
        { id: args.subscriptionId }
      );
      const sub = rows[0];
      const [magRows] = await pool.query<MagazineRow[]>(
        `SELECT * FROM magazines WHERE id = :id`,
        { id: sub.magazine_id }
      );
      return {
        id: sub.id,
        status: sub.status,
        startedAt: sub.started_at,
        renewsAt: sub.renews_at,
        autoRenew: Boolean(sub.auto_renew),
        pricePaidCents: sub.price_paid_cents,
        magazine: toMagazine(magRows[0]),
      };
    },
  },
};
