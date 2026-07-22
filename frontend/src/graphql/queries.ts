import { gql } from "@apollo/client";

export const DASHBOARD_METRICS = gql`
  query DashboardMetrics {
    dashboardMetrics {
      totalSubscribers
      activeSubscriptions
      monthlyRecurringRevenueCents
      averageEngagementScore
      atRiskSubscriberCount
      tierBreakdown {
        tier
        count
      }
      revenueByBrand {
        brandFamily
        revenueCents
        activeSubscriptions
      }
    }
  }
`;

export const MAGAZINES = gql`
  query Magazines {
    magazines {
      id
      title
      brandFamily
      category
      coverPriceCents
      annualPriceCents
      launchYear
      isDigitalOnly
      activeSubscriberCount
    }
  }
`;

export const SUBSCRIBERS = gql`
  query Subscribers($filter: SubscriberFilter, $limit: Int, $offset: Int) {
    subscribers(filter: $filter, limit: $limit, offset: $offset) {
      id
      firstName
      lastName
      email
      city
      country
      joinedAt
      tier
      engagementScore
      churnRisk
      lifetimeValueCents
      subscriptions {
        id
        status
        magazine {
          title
        }
      }
    }
    subscriberCount(filter: $filter)
  }
`;
