import { faker } from "@faker-js/faker";

/**
 * Generates a demo dataset shaped exactly like the GraphQL API's
 * response. This exists purely so the UI has something honest to show
 * when a reviewer opens the deployed frontend without also standing up
 * the MySQL-backed API. The hooks in src/hooks/ only reach for this
 * after a real network request has actually failed, never before.
 */

faker.seed(42);

const TIERS = ["digital", "print", "all_access", "patron"] as const;
const CHURN_RISKS = ["low", "watch", "high"] as const;

const BRAND_FAMILIES = ["Maison Media", "Cadence Group", "Atelier Press", "Northfield Media"];

const MAGAZINE_TITLES = [
  { title: "Maison Quarterly", brandFamily: "Maison Media", category: "Design & Interiors" },
  { title: "Ledger & Loom", brandFamily: "Maison Media", category: "Craft & Textile" },
  { title: "Cadence", brandFamily: "Cadence Group", category: "Fashion" },
  { title: "Cadence Noir", brandFamily: "Cadence Group", category: "Fashion" },
  { title: "Lumière", brandFamily: "Atelier Press", category: "Beauty & Culture" },
  { title: "The Standing Order", brandFamily: "Atelier Press", category: "Business of Fashion" },
  { title: "Field Notes Weekly", brandFamily: "Northfield Media", category: "Travel & Lifestyle" },
  { title: "Northfield Review", brandFamily: "Northfield Media", category: "Culture & Criticism" },
];

export function generateMockMagazines() {
  return MAGAZINE_TITLES.map((m, i) => ({
    id: String(i + 1),
    title: m.title,
    brandFamily: m.brandFamily,
    category: m.category,
    coverPriceCents: faker.number.int({ min: 900, max: 1800 }),
    annualPriceCents: faker.number.int({ min: 6900, max: 15900 }),
    launchYear: faker.number.int({ min: 2001, max: 2020 }),
    isDigitalOnly: faker.datatype.boolean({ probability: 0.3 }),
    activeSubscriberCount: faker.number.int({ min: 120, max: 4200 }),
  }));
}

export function generateMockDashboardMetrics() {
  const totalSubscribers = 8342;
  const activeSubscriptions = 6710;
  return {
    totalSubscribers,
    activeSubscriptions,
    monthlyRecurringRevenueCents: 41_820_00,
    averageEngagementScore: 58.4,
    atRiskSubscriberCount: 612,
    tierBreakdown: TIERS.map((tier) => ({
      tier,
      count: faker.number.int({ min: 900, max: 2600 }),
    })),
    revenueByBrand: BRAND_FAMILIES.map((brandFamily) => ({
      brandFamily,
      revenueCents: faker.number.int({ min: 4_000_00, max: 18_000_00 }),
      activeSubscriptions: faker.number.int({ min: 400, max: 2200 }),
    })),
  };
}

export function generateMockSubscribers(count = 25) {
  return Array.from({ length: count }, (_, i) => {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    return {
      id: String(i + 1),
      firstName,
      lastName,
      email: faker.internet.email({ firstName, lastName }).toLowerCase(),
      city: faker.location.city(),
      country: faker.location.country(),
      joinedAt: faker.date.past({ years: 4 }).toISOString().slice(0, 10),
      tier: faker.helpers.arrayElement(TIERS),
      engagementScore: faker.number.int({ min: 4, max: 98 }),
      churnRisk: faker.helpers.weightedArrayElement([
        { value: CHURN_RISKS[0], weight: 6 },
        { value: CHURN_RISKS[1], weight: 3 },
        { value: CHURN_RISKS[2], weight: 2 },
      ]),
      lifetimeValueCents: faker.number.int({ min: 4900, max: 89900 }),
      subscriptions: faker.helpers.arrayElements(MAGAZINE_TITLES, { min: 1, max: 2 }).map((m, j) => ({
        id: `${i}-${j}`,
        status: faker.helpers.arrayElement(["active", "paused", "lapsed", "cancelled"]),
        magazine: { title: m.title },
      })),
    };
  });
}
