import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";

const httpLink = new HttpLink({
  uri: (import.meta as any).env?.VITE_GRAPHQL_URI || "http://localhost:4000/",
});

const cache = new InMemoryCache({
  typePolicies: {
    Skatepark: { keyFields: ["_id"] },
    Comment: { keyFields: ["_id"] },
    User: { keyFields: ["_id"] },
  },
});

export const apollo = new ApolloClient({ link: httpLink, cache });
