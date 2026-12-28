import { serve } from "@hono/node-server";
import { dbPath } from "@rascal/db";
import { app } from "./app";
import { logger } from "./logging";

const port = Number(process.env.PORT ?? 4000);

serve({ fetch: app.fetch, port }, (info) => {
  logger.info({ port: info.port, dbPath }, "Rascal API siap");
});
