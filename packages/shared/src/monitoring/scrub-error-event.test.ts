import { describe, expect, it } from "vitest";

import { redactSecrets, scrubErrorEvent } from "./scrub-error-event.js";

const sdk = { settings: { infer_ip: "never" } };

describe("scrubErrorEvent", () => {
  it("tells Sentry not to store the IP address, and keeps its other settings", () => {
    const scrubbed = scrubErrorEvent({ sdk: { name: "sentry", settings: { infer_ip: "auto" } } });

    expect(scrubbed).toEqual({ sdk: { name: "sentry", ...sdk } });
  });

  it("drops every field that is not allowed, including ones we have never heard of", () => {
    const scrubbed = scrubErrorEvent({
      event_id: "1",
      tags: { requestId: "req_1" },
      user: { ip_address: "203.0.113.7" },
      breadcrumbs: [{ message: "typed something" }],
      extra: { list: "private" },
      server_name: "alans-pc",
      transaction: "/shared/secret-link",
      addedByFutureVersion: "surprise",
    });

    expect(scrubbed).toEqual({ sdk, event_id: "1", tags: { requestId: "req_1" } });
  });

  it("keeps the browser name but no other request data", () => {
    const scrubbed = scrubErrorEvent({
      request: {
        url: "https://example.com/shared/secret-link",
        cookies: { session: "abc" },
        headers: { "User-Agent": "Firefox", Referer: "https://example.com/private" },
      },
    });

    expect(scrubbed).toEqual({ sdk, request: { headers: { "User-Agent": "Firefox" } } });
  });

  it("keeps only technical contexts", () => {
    const contexts = { os: { name: "Windows" }, device: { name: "alans-pc" }, state: { list: [] } };

    expect(scrubErrorEvent({ contexts })).toEqual({ sdk, contexts: { os: { name: "Windows" } } });
  });

  it("removes secrets from messages and variables from the stack trace", () => {
    const frame = { filename: "app.js", lineno: 3, vars: { password: "hunter2" } };
    const event = {
      message: "token=abc",
      exception: {
        values: [
          { type: "Error", value: "No user sam@example.com", stacktrace: { frames: [frame] } },
        ],
      },
    };

    expect(scrubErrorEvent(event)).toEqual({
      sdk,
      message: "token=[removed]",
      exception: {
        values: [
          {
            type: "Error",
            value: "No user [removed]",
            stacktrace: { frames: [{ filename: "app.js", lineno: 3 }] },
          },
        ],
      },
    });
  });
});

describe("file names in the stack trace", () => {
  it.each([
    ["https://example.com/shared/secret-link", "[page]"],
    [
      "https://example.com/_next/static/chunks/app.js",
      "https://example.com/_next/static/chunks/app.js",
    ],
    ["/srv/api/dist/app.js", "/srv/api/dist/app.js"],
  ])("reports %s as %s", (filename, expected) => {
    const event = { exception: { values: [{ stacktrace: { frames: [{ filename }] } }] } };

    expect(scrubErrorEvent(event).exception.values[0]?.stacktrace.frames).toEqual([
      { filename: expected },
    ]);
  });
});

describe("redactSecrets", () => {
  it.each([
    [
      "Cannot reach postgres://app:hunter2@db:5432/x",
      "Cannot reach postgres://[removed]@db:5432/x",
    ],
    ["Email sam.o+x@mail.example.com is taken", "Email [removed] is taken"],
    ["Authorization: Bearer abc.def-1", "Authorization: [removed]"],
    ["Bad token eyJhbGci.eyJzdWIi.c2ln", "Bad token [removed]"],
    ['{"password": "hunter2", "a": 1}', '{"password": "[removed]", "a": 1}'],
    ["/reset?access_token=abc&next=1", "/reset?access_token=[removed]&next=1"],
    ["Cookie: a=1; session=2", "Cookie: [removed]"],
  ])("cleans %j", (text, expected) => {
    expect(redactSecrets(text)).toBe(expected);
  });

  it("leaves ordinary messages alone", () => {
    const text = "Cannot read properties of undefined (reading 'points') at app.ts:12";

    expect(redactSecrets(text)).toBe(text);
  });
});
