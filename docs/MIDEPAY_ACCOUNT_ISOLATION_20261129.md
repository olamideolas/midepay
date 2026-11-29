# Account isolation review — 29 November 2026

Delayed dashboard responses could overwrite a different account's balance, repopulate a signed-out screen, replace a newer refresh, or turn a newer success into an error. Four deterministic tests reproduced these failures before the fix.

The frontend now checks the account, session generation and request sequence before applying asynchronous results. Logout invalidates pending readers immediately. Verified-login completion and startup restoration stop when their session generation changes. Cards, savings, payroll and notification readers have their own guards. Executive-role results are tied to the requesting account and cannot populate another account's cache. Startup restoration requires an authoritative owned wallet instead of generating an account number on read failure.

Validation: 11 deterministic race cases pass; 10 related suites pass (dashboard loading, wallet session, logout, OTP handlers, password recovery, browser SDK, Paystack client, controlled payout, operator payment review and sanitized staging preparation). The preview test initially lacked its required disposable output directory; rerunning with that directory passed all nine cases. JavaScript syntax and whitespace checks pass. The race suite is included in financial-safety CI.

Scope: frontend rendering/session completion, with synthetic deferred responses. This does not prove browser-to-browser session revocation, cancel in-flight backend mutations, or make the product production ready. No hosted database changes, live payments or production deployment are part of this increment. Monitoring delivery and other previously recorded launch blockers remain outstanding.
