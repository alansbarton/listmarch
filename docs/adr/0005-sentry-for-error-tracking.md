# ADR-0005: Sentry for error tracking

- Status: accepted
- Date: 2026-12-25

## Context

We want to know something broke before a user reports it, and be able to trace the error from the user's
screen to the API log. See 07-error-handling-and-monitoring.md.

## Decision

- Sentry tracks unexpected errors in the web app and the API, and later in the mobile app.
- Events carry the request ID, which also appears in API logs and error responses.
- Emails, tokens, cookies and passwords are removed before an event is sent. Imported data is never sent.
- It is set up in Phase 0, so every feature is built with it.

## Alternatives considered

- **Logs only:** nothing extra to run, but browser errors are missed and someone has to go looking.
- **A self-hosted tracker:** full control of the data, but another service to run and keep available.
- **Adding it before launch:** less to do now, but errors would need retrofitting into existing features.

## Consequences

- Web and API errors appear in one place, with stack traces and release information.
- A third party handles some technical data about users, so the privacy notice must mention it.
- The removal of personal data needs its own tests.
- Free-plan limits need checking before launch.
