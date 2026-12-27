import { buildApp } from "./app.js";
import { loadConfig } from "./config.js";
import { startMonitoring } from "./monitoring.js";
import { handleShutdown } from "./shutdown.js";

// Nothing is caught here on purpose. If the settings are wrong or the port is taken, the error is
// reported and the process exits with a failure code, so a bad deploy is noticed straight away.
const config = loadConfig(process.env);
const isMonitoringOn = startMonitoring(config);
const app = buildApp(config);

handleShutdown(app);
if (!isMonitoringOn) app.log.warn("Error reporting is off because SENTRY_DSN is not set");

await app.listen({ host: config.HOST, port: config.PORT });
