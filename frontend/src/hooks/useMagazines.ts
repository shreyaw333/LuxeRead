import { useQuery } from "@apollo/client";
import { MAGAZINES } from "../graphql/queries";
import { generateMockMagazines } from "../mock/mockData";

export function useMagazines() {
  const { data, loading, error } = useQuery(MAGAZINES, {
    fetchPolicy: "cache-and-network",
  });

  if (data?.magazines) {
    return { magazines: data.magazines, loading: false, isLive: true };
  }

  if (error && !loading) {
    return { magazines: generateMockMagazines(), loading: false, isLive: false };
  }

  return { magazines: [], loading: true, isLive: false };
}
