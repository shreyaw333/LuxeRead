export const typeDefs = `#graphql
  enum SubscriptionStatus {
    active
    paused
    lapsed
    cancelled
  }

  enum SubscriberTier {
    digital
    print
    all_access
    patron
  }

  enum ChurnRisk {
    low
    watch
    high
  }

  type Magazine {
    id: ID!
    title: String!
    brandFamily: String!
    category: String!
    coverPriceCents: Int!
    annualPriceCents: Int!
    launchYear: Int!
    isDigitalOnly: Boolean!
    activeSubscriberCount: Int!
  }

  type Subscription {
    id: ID!
    magazine: Magazine!
    status: SubscriptionStatus!
    startedAt: String!
    renewsAt: String!
    autoRenew: Boolean!
    pricePaidCents: Int!
  }

  type Subscriber {
    id: ID!
    firstName: String!
    lastName: String!
    email: String!
    city: String!
    country: String!
    joinedAt: String!
    tier: SubscriberTier!
    subscriptions: [Subscription!]!
    engagementScore: Int!
    churnRisk: ChurnRisk!
    lifetimeValueCents: Int!
  }

  type TierBreakdown {
    tier: SubscriberTier!
    count: Int!
  }

  type BrandRevenue {
    brandFamily: String!
    revenueCents: Int!
    activeSubscriptions: Int!
  }

  type DashboardMetrics {
    totalSubscribers: Int!
    activeSubscriptions: Int!
    monthlyRecurringRevenueCents: Int!
    averageEngagementScore: Float!
    atRiskSubscriberCount: Int!
    tierBreakdown: [TierBreakdown!]!
    revenueByBrand: [BrandRevenue!]!
  }

  input SubscriberFilter {
    tier: SubscriberTier
    churnRisk: ChurnRisk
    country: String
    search: String
  }

  type Query {
    dashboardMetrics: DashboardMetrics!
    magazines: [Magazine!]!
    magazine(id: ID!): Magazine
    subscribers(filter: SubscriberFilter, limit: Int = 25, offset: Int = 0): [Subscriber!]!
    subscriberCount(filter: SubscriberFilter): Int!
    subscriber(id: ID!): Subscriber
  }

  input CreateSubscriberInput {
    firstName: String!
    lastName: String!
    email: String!
    city: String!
    country: String!
    tier: SubscriberTier = digital
  }

  type Mutation {
    createSubscriber(input: CreateSubscriberInput!): Subscriber!
    updateSubscriptionStatus(subscriptionId: ID!, status: SubscriptionStatus!): Subscription!
  }
`;
