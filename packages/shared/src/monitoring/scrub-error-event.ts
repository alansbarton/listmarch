type Stacktrace = { frames?: { filename?: string; vars?: unknown }[] };

/** The parts of a Sentry event we read or change. Written out here so this package needs no Sentry code. */
type ScrubbableEvent = {
  message?: string;
  exception?: { values?: { value?: string; stacktrace?: Stacktrace }[] };
  request?: { headers?: Record<string, string> };
  contexts?: Record<string, unknown>;
  sdk?: { settings?: { infer_ip?: "auto" | "never" } };
};

const ALLOWED_FIELDS = new Set([
  "type",
  "event_id",
  "timestamp",
  "level",
  "platform",
  "environment",
  "release",
  "message",
  "exception",
  "tags",
  "fingerprint",
  // Needed by Sentry itself.
  "sdk",
  "debug_meta",
  "sdkProcessingMetadata",
]);

const ALLOWED_CONTEXTS = ["runtime", "os", "browser"];

/**
 * Removes everything from an error report that we have not chosen to send.
 *
 * It keeps a list of what is allowed, not of what is forbidden, so new kinds of data that a Sentry update
 * starts to collect are dropped until someone allows them.
 */
export function scrubErrorEvent<Event extends object>(event: Event & ScrubbableEvent): Event {
  const allowed = Object.fromEntries(
    Object.entries(event).filter(([field]) => ALLOWED_FIELDS.has(field)),
  ) as Event & ScrubbableEvent;

  // Sentry can see the address a report comes from. This tells it not to add that to the report.
  allowed.sdk = { ...event.sdk, settings: { ...event.sdk?.settings, infer_ip: "never" } };

  if (event.message !== undefined) allowed.message = redactSecrets(event.message);

  if (event.exception?.values) {
    allowed.exception = {
      ...event.exception,
      values: event.exception.values.map((exception) => ({
        ...exception,
        ...(exception.value === undefined ? {} : { value: redactSecrets(exception.value) }),
        ...(exception.stacktrace ? { stacktrace: scrubStacktrace(exception.stacktrace) } : {}),
      })),
    };
  }

  const contexts = Object.entries(event.contexts ?? {}).filter(([name]) =>
    ALLOWED_CONTEXTS.includes(name),
  );
  if (contexts.length > 0) allowed.contexts = Object.fromEntries(contexts);

  // Sentry works out the browser from this header. The address and other headers are not sent.
  const userAgent = event.request?.headers?.["User-Agent"];
  if (userAgent !== undefined) allowed.request = { headers: { "User-Agent": userAgent } };

  return allowed;
}

function scrubStacktrace(stacktrace: Stacktrace): Stacktrace {
  if (!stacktrace.frames) return stacktrace;

  return {
    ...stacktrace,
    frames: stacktrace.frames.map((frame) => ({
      ...frame,
      vars: undefined,
      ...(frame.filename === undefined ? {} : { filename: removePageAddress(frame.filename) }),
    })),
  };
}

/** Code written inside a page is reported under the page's own address, which can hold a private link. */
function removePageAddress(filename: string): string {
  return /^https?:/.test(filename) && !/\.m?js$/.test(filename) ? "[page]" : filename;
}

const REMOVED = "[removed]";

/** Error messages are free text, so this catches common mistakes. It cannot recognise every secret. */
export function redactSecrets(text: string): string {
  return (
    text
      // The user name and password in addresses such as postgres://user:pass@host
      .replace(/(:\/\/)[^\s/@]{1,256}@/g, `$1${REMOVED}@`)
      .replace(/[^\s@<>"'()=:]{1,64}@[^\s@<>"'()/]{1,255}\.[a-z]{2,}/gi, REMOVED)
      .replace(/\b(cookie)(\s*[:=]\s*).+/gi, `$1$2${REMOVED}`)
      .replace(/\b(Bearer|Basic)\s+[\w.~+/=-]+/gi, REMOVED)
      .replace(/\beyJ[\w-]+\.[\w-]+\.[\w-]*/g, REMOVED)
      .replace(
        /(password|passwd|secret|token|api[_-]?key)("?\s*[:=]\s*"?)[^\s"',;&]+/gi,
        `$1$2${REMOVED}`,
      )
  );
}
