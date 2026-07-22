import { faker } from "@faker-js/faker";
import { pool } from "./db.js";

/**
 * Seeds a believable fake dataset: a handful of magazine titles across
 * a few brand families, a batch of subscribers, one or two subscriptions
 * each, and a trail of engagement events with realistic gaps so the
 * churn model actually has something interesting to disagree about.
 *
 * Titles below are invented for this demo, not real publications.
 */

const MAGAZINES = [
  { title: "Maison Quarterly", brandFamily: "Maison Media", category: "Design & Interiors", coverPriceCents: 1200, annualPriceCents: 8900, launchYear: 2011, isDigitalOnly: false },
  { title: "Ledger & Loom", brandFamily: "Maison Media", category: "Craft & Textile", coverPriceCents: 1400, annualPriceCents: 9900, launchYear: 2016, isDigitalOnly: false },
  { title: "Cadence", brandFamily: "Cadence Group", category: "Fashion", coverPriceCents: 1500, annualPriceCents: 11900, launchYear: 2004, isDigitalOnly: false },
  { title: "Cadence Noir", brandFamily: "Cadence Group", category: "Fashion", coverPriceCents: 1800, annualPriceCents: 15900, launchYear: 2019, isDigitalOnly: true },
  { title: "Lumière", brandFamily: "Atelier Press", category: "Beauty & Culture", coverPriceCents: 1100, annualPriceCents: 7900, launchYear: 2009, isDigitalOnly: false },
  { title: "The Standing Order", brandFamily: "Atelier Press", category: "Business of Fashion", coverPriceCents: 1600, annualPriceCents: 12900, launchYear: 2014, isDigitalOnly: false },
  { title: "Field Notes Weekly", brandFamily: "Northfield Media", category: "Travel & Lifestyle", coverPriceCents: 900, annualPriceCents: 6900, launchYear: 2018, isDigitalOnly: true },
  { title: "Northfield Review", brandFamily: "Northfield Media", category: "Culture & Criticism", coverPriceCents: 1300, annualPriceCents: 9900, launchYear: 2001, isDigitalOnly: false },
];

const TIERS = ["digital", "print", "all_access", "patron"] as const;
const EVENT_TYPES = ["issue_opened", "article_read", "shared", "app_session", "support_ticket"] as const;

function randomDateBetween(start: Date, end: Date): Date {
  return faker.date.between({ from: start, to: end });
}

function toSqlDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function toSqlDateTime(d: Date): string {
  return d.toISOString().slice(0, 19).replace("T", " ");
}

async function seed() {
  console.log("Seeding LuxeRead database...");

  await pool.query("SET FOREIGN_KEY_CHECKS = 0");
  await pool.query("TRUNCATE TABLE engagement_events");
  await pool.query("TRUNCATE TABLE subscriptions");
  await pool.query("TRUNCATE TABLE subscribers");
  await pool.query("TRUNCATE TABLE magazines");
  await pool.query("SET FOREIGN_KEY_CHECKS = 1");

  const magazineIds: number[] = [];
  for (const mag of MAGAZINES) {
    const [result] = await pool.query<any>(
      `INSERT INTO magazines (title, brand_family, category, cover_price_cents, annual_price_cents, launch_year, is_digital_only)
       VALUES (:title, :brandFamily, :category, :coverPriceCents, :annualPriceCents, :launchYear, :isDigitalOnly)`,
      mag
    );
    magazineIds.push(result.insertId);
  }
  console.log(`Inserted ${magazineIds.length} magazines.`);

  const SUBSCRIBER_COUNT = 400;
  const subscriberIds: number[] = [];

  for (let i = 0; i < SUBSCRIBER_COUNT; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const joinedAt = randomDateBetween(new Date("2019-01-01"), new Date());
    const tier = faker.helpers.arrayElement(TIERS);

    const [result] = await pool.query<any>(
      `INSERT INTO subscribers (first_name, last_name, email, city, country, joined_at, tier)
       VALUES (:firstName, :lastName, :email, :city, :country, :joinedAt, :tier)`,
      {
        firstName,
        lastName,
        email: faker.internet.email({ firstName, lastName }).toLowerCase(),
        city: faker.location.city(),
        country: faker.location.country(),
        joinedAt: toSqlDate(joinedAt),
        tier,
      }
    );
    subscriberIds.push(result.insertId);

    // Each subscriber holds one or two subscriptions across different titles.
    const subscriptionCount = faker.number.int({ min: 1, max: 2 });
    const chosenMagazines = faker.helpers.arrayElements(magazineIds, subscriptionCount);

    for (const magazineId of chosenMagazines) {
      const startedAt = randomDateBetween(joinedAt, new Date());
      const renewsAt = faker.date.future({ years: 1, refDate: startedAt });
      // Weight toward active, since a healthy subscription business is
      // mostly active subscribers -- lapsed/cancelled are the minority
      // the churn model needs to catch, not the majority state.
      const status = faker.helpers.weightedArrayElement([
        { value: "active", weight: 6 },
        { value: "paused", weight: 1 },
        { value: "lapsed", weight: 2 },
        { value: "cancelled", weight: 1 },
      ]);

      const magazine = MAGAZINES[magazineIds.indexOf(magazineId)];

      await pool.query(
        `INSERT INTO subscriptions (subscriber_id, magazine_id, status, started_at, renews_at, auto_renew, price_paid_cents)
         VALUES (:subscriberId, :magazineId, :status, :startedAt, :renewsAt, :autoRenew, :pricePaidCents)`,
        {
          subscriberId: result.insertId,
          magazineId,
          status,
          startedAt: toSqlDate(startedAt),
          renewsAt: toSqlDate(renewsAt),
          autoRenew: faker.datatype.boolean({ probability: 0.7 }),
          pricePaidCents: magazine.annualPriceCents,
        }
      );

      // Engagement trails off for lapsed/cancelled subscribers and stays
      // lively for active ones, so the churn model has real signal to find.
      const eventBudget =
        status === "active"
          ? faker.number.int({ min: 8, max: 40 })
          : faker.number.int({ min: 0, max: 6 });

      const eventWindowEnd = status === "active" ? new Date() : faker.date.recent({ days: 120 });

      for (let e = 0; e < eventBudget; e++) {
        const occurredAt = randomDateBetween(startedAt, eventWindowEnd);
        await pool.query(
          `INSERT INTO engagement_events (subscriber_id, magazine_id, event_type, occurred_at, duration_seconds)
           VALUES (:subscriberId, :magazineId, :eventType, :occurredAt, :durationSeconds)`,
          {
            subscriberId: result.insertId,
            magazineId,
            eventType: faker.helpers.arrayElement(EVENT_TYPES),
            occurredAt: toSqlDateTime(occurredAt),
            durationSeconds: faker.number.int({ min: 30, max: 900 }),
          }
        );
      }
    }

    if ((i + 1) % 50 === 0) {
      console.log(`  ...${i + 1}/${SUBSCRIBER_COUNT} subscribers seeded`);
    }
  }

  console.log(`Done. Seeded ${subscriberIds.length} subscribers with subscriptions and engagement history.`);
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
