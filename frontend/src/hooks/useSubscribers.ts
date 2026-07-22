import { useQuery } from "@apollo/client";
import { SUBSCRIBERS } from "../graphql/queries";
import { generateMockSubscribers } from "../mock/mockData";

export interface SubscriberFilter {
  tier?: string;
  churnRisk?: string;
  search?: string;
}

export function useSubscribers(filter: SubscriberFilter, limit = 25, offset = 0) {
  const cleanFilter = Object.fromEntries(
    Object.entries(filter).filter(([, v]) => v !== undefined && v !== "")
  );

  const { data, loading, error } = useQuery(SUBSCRIBERS, {
    variables: { filter: Object.keys(cleanFilter).length ? cleanFilter : undefined, limit, offset },
    fetchPolicy: "cache-and-network",
  });

  if (data?.subscribers) {
    return {
      subscribers: data.subscribers,
      total: data.subscriberCount ?? data.subscribers.length,
      loading: false,
      isLive: true,
    };
  }

  if (error && !loading) {
    const mock = generateMockSubscribers(60).filter((s) => {
      if (filter.tier && s.tier !== filter.tier) return false;
      if (filter.churnRisk && s.churnRisk !== filter.churnRisk) return false;
      if (filter.search) {
        const q = filter.search.toLowerCase();
        const full = `${s.firstName} ${s.lastName} ${s.email}`.toLowerCase();
        if (!full.includes(q)) return false;
      }
      return true;
    });
    return {
      subscribers: mock.slice(offset, offset + limit),
      total: mock.length,
      loading: false,
      isLive: false,
    };
  }

  return { subscribers: [], total: 0, loading: true, isLive: false };
}
