import { buildApp } from "./app.js";
import { loadConfig } from "./config.js";

// Nothing is caught here on purpose. If the settings are wrong or the port is taken, Node.js prints the
// error and exits with a failure code, so a bad deploy is noticed straight away.
const config = loadConfig(process.env);
const app = buildApp(config);

await app.listen({ host: config.HOST, port: config.PORT });
