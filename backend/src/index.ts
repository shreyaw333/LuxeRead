import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import dotenv from "dotenv";
import { typeDefs } from "./schema.js";
import { resolvers } from "./resolvers.js";
import { pingDatabase } from "./db.js";

dotenv.config();

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

const port = Number(process.env.PORT ?? 4000);

async function main() {
  const dbHealthy = await pingDatabase();
  if (!dbHealthy) {
    console.warn(
      "Could not reach MySQL. Start it first (see docker-compose.yml) and run `npm run seed`."
    );
  }

  const { url } = await startStandaloneServer(server, {
    listen: { port },
  });

  console.log(`LuxeRead GraphQL API ready at ${url}`);
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
