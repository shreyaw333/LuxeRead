import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

// Points at the LuxeRead API by default. Override with VITE_GRAPHQL_URL
// when the backend runs somewhere other than localhost, e.g. behind
// the CloudFront distribution in front of the EKS-hosted service.
const uri = import.meta.env.VITE_GRAPHQL_URL ?? "http://localhost:4000/graphql";

export const apolloClient = new ApolloClient({
  link: new HttpLink({ uri }),
  cache: new InMemoryCache({
    typePolicies: {
      Subscriber: { keyFields: ["id"] },
      Magazine: { keyFields: ["id"] },
    },
  }),
});
