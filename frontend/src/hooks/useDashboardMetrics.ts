import { useQuery } from "@apollo/client";
import { DASHBOARD_METRICS } from "../graphql/queries";
import { generateMockDashboardMetrics } from "../mock/mockData";

export function useDashboardMetrics() {
  const { data, loading, error } = useQuery(DASHBOARD_METRICS, {
    fetchPolicy: "cache-and-network",
  });

  if (data?.dashboardMetrics) {
    return { metrics: data.dashboardMetrics, loading: false, isLive: true };
  }

  if (error && !loading) {
    // The API isn't reachable from here. Fall back to a representative
    // demo dataset rather than showing a broken dashboard.
    return { metrics: generateMockDashboardMetrics(), loading: false, isLive: false };
  }

  return { metrics: null, loading: true, isLive: false };
}
