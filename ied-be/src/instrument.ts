import * as Sentry from "@sentry/node";
import { ZodError } from "zod";
import { env } from "./utils/envVariables";
import { redactRequestBody, redactSensitiveData } from "./utils/sentryRedact";

const dsn = env.sentry.dsn;
const isProduction = env.nodeEnv === "production";

Sentry.init({
  dsn: dsn || undefined,
  enabled: Boolean(dsn),
  tracesSampleRate: isProduction ? 1.0 : 0.1,
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpBodies: [],
  },
  includeLocalVariables: false,
  serverName: env.serverName || "development",
  integrations: [
    // send console.log, console.warn, and console.error calls as logs to Sentry
    Sentry.consoleLoggingIntegration({ levels: ["log", "warn", "error"] }),
    // Captures where the error is thrown, before zodErrorHandler answers 400,
    // and counts an error without a status as a 500.
    Sentry.expressIntegration({
      shouldHandleError: (error) =>
        !(error instanceof ZodError) && Number(error.status ?? 500) >= 500,
    }),
  ],
  beforeSend(event) {
    if (event.request?.data) {
      event.request.data = redactRequestBody(event.request.data);
    }
    if (event.extra) {
      event.extra = redactSensitiveData(event.extra) as typeof event.extra;
    }
    return event;
  },
});
