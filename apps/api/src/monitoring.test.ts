import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import { errorResponseSchema } from "@listmarch/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildApp } from "./app.js";
import { captureError, startMonitoring, stopMonitoring } from "./monitoring.js";

/** Reads a report without its source code lines, because here those are the lines of this test. */
function readReport(report: string | undefined): string {
  const event: unknown = JSON.parse(report?.split("\n")[2] ?? "null");

  return JSON.stringify(event, (key, value: unknown) =>
    ["pre_context", "context_line", "post_context"].includes(key) ? undefined : value,
  );
}

describe("startMonitoring", () => {
  it("stays off without a DSN", () => {
    expect(startMonitoring({ SENTRY_DSN: undefined, SENTRY_ENVIRONMENT: "test" })).toBe(false);
    expect(() => {
      captureError(new Error("ignored"));
    }).not.toThrow();
  });

  it("refuses a DSN that Sentry cannot use", () => {
    const config = { SENTRY_DSN: "https://example.com", SENTRY_ENVIRONMENT: "test" };

    expect(() => startMonitoring(config)).toThrow("SENTRY_DSN");
  });
});

// Uses the real Sentry package with a stand-in server, to check exactly what would leave the machine.
describe("error reports", () => {
  const reports: string[] = [];
  let sentry: Server;
  let requestId: string;

  beforeAll(async () => {
    sentry = createServer((request, response) => {
      let body = "";
      request.on("data", (chunk: Buffer) => (body += chunk.toString()));
      request.on("end", () => {
        reports.push(body);
        response.end("{}");
      });
    });
    await new Promise<void>((resolve) => sentry.listen(0, "127.0.0.1", resolve));
    const { port } = sentry.address() as AddressInfo;
    startMonitoring({ SENTRY_DSN: `http://key@127.0.0.1:${port}/1`, SENTRY_ENVIRONMENT: "test" });

    const app = buildApp({ LOG_LEVEL: "silent", ENABLE_ERROR_TEST: true });
    app.post("/lists/:id", () => {
      const localSecret = "local-variable";
      throw new Error(`Could not save for sam@example.com ${localSecret.length}`);
    });
    const response = await app.inject({
      method: "POST",
      url: "/lists/private-id?search=private-query",
      headers: { cookie: "session=private-cookie", "x-custom": "private-header" },
      payload: { list: "private-body" },
    });
    requestId = errorResponseSchema.parse(response.json()).error.requestId;
    await app.inject("/unknown-address");
    await app.close();
    await stopMonitoring();
  });

  afterAll(() => {
    sentry.close();
  });

  it("sends one report for the bug and none for the user's mistake", () => {
    expect(reports).toHaveLength(1);
  });

  it("includes what we need to find the cause", () => {
    expect(reports[0]).toContain("Could not save for");
    expect(reports[0]).toContain("monitoring.test");
    expect(reports[0]).toContain(`"requestId":"${requestId}"`);
    expect(reports[0]).toContain('"route":"/lists/:id"');
    expect(reports[0]).toContain('"environment":"test"');
  });

  it("includes nothing private", () => {
    const report = readReport(reports[0]);

    expect(report).toContain("Could not save for [removed]");
    expect(report).not.toMatch(/private-|local-variable/);
    expect(report).not.toMatch(/"(user|breadcrumbs|server_name|vars)":/);
    expect(report).toContain('"infer_ip":"never"');
  });
});
