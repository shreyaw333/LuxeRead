/**
 * The "intelligence" in LuxeRead: turning raw engagement events and
 * subscription state into two numbers editors and retention teams
 * actually act on -- an engagement score and a churn risk tier.
 *
 * This is intentionally a transparent, rule-based model rather than a
 * black box. Retention teams need to be able to explain to a subscriber
 * (or a VP) why someone got flagged, so every input here is traceable
 * back to a specific behavior: opens, reads, shares, support tickets,
 * and recency.
 */

export interface EngagementInput {
  eventCount: number;
  totalDurationSeconds: number;
  lastEventAt: Date | null;
  hasActiveSubscription: boolean;
  autoRenewEnabled: boolean;
}

export type ChurnRisk = "low" | "watch" | "high";

const DAY_MS = 1000 * 60 * 60 * 24;

/**
 * Engagement score on a 0-100 scale. Frequency and depth (time spent)
 * both count, but we cap each component so a single binge session
 * can't fake a healthy long-term reader.
 */
export function computeEngagementScore(input: EngagementInput): number {
  const frequencyPoints = Math.min(input.eventCount * 3, 55);
  const depthMinutes = input.totalDurationSeconds / 60;
  const depthPoints = Math.min(depthMinutes / 4, 30);

  let recencyPoints = 0;
  if (input.lastEventAt) {
    const daysSinceLastEvent = (Date.now() - input.lastEventAt.getTime()) / DAY_MS;
    if (daysSinceLastEvent <= 7) recencyPoints = 15;
    else if (daysSinceLastEvent <= 30) recencyPoints = 9;
    else if (daysSinceLastEvent <= 90) recencyPoints = 3;
  }

  const score = frequencyPoints + depthPoints + recencyPoints;
  return Math.round(Math.max(0, Math.min(100, score)));
}

/**
 * Churn risk leans on recency and subscription mechanics more than raw
 * volume, since a lapsing auto-renew or a 90-day silence predicts churn
 * far better than "reads fewer articles than average."
 */
export function computeChurnRisk(input: EngagementInput, engagementScore: number): ChurnRisk {
  if (!input.hasActiveSubscription) return "high";

  const daysSinceLastEvent = input.lastEventAt
    ? (Date.now() - input.lastEventAt.getTime()) / DAY_MS
    : Infinity;

  if (!input.autoRenewEnabled && daysSinceLastEvent > 30) return "high";
  if (daysSinceLastEvent > 90) return "high";
  if (daysSinceLastEvent > 30 || engagementScore < 35) return "watch";
  return "low";
}

/** Lifetime value: what a subscriber has actually paid across every subscription to date. */
export function sumLifetimeValueCents(pricesPaidCents: number[]): number {
  return pricesPaidCents.reduce((total, price) => total + price, 0);
}
