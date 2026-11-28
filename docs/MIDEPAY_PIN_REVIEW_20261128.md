# PIN lockout review and repair — 28 November 2026

**Staging only; not production approval.** The owner reported registering an account during this work. Registration, identity and PIN onboarding for that new account were not independently verified. No owner PIN, OTP or password was requested, read or changed; no money was sent. Production Supabase was neither accessed nor changed.

Owner-assisted follow-up: the owner explicitly confirmed email verification, PIN setup and dashboard access for the new account. This is owner-reported acceptance, not an independent identity/KYC or hosted PIN-transaction verification.

## Verified issue

The shared `_verify_pin_and_audit` function initialized a timestamptz variable from `TIMEZONE('utc', NOW())`, which returns a timestamp without time zone. Assigning it back to timestamptz interprets that wall-clock value in the caller's current time zone. A caller-selected zone could therefore shift the instant used to create/check a 15-minute PIN lock.

An isolated test of the unpatched migration chain first locked a synthetic account after five wrong PIN entries. A correct PIN remained blocked in UTC, but immediately succeeded under Pacific/Honolulu, without waiting for lock expiry. This is a reproduced local SQL defect, not a hosted attack against an account. PostgREST supports caller time-zone preferences, so the default UTC setting alone is not a sufficient defense; the actual hosted HTTP exploitation path was not exercised. See [PostgREST time-zone preference](https://docs.postgrest.org/en/stable/references/api/preferences.html#timezone) and [PostgreSQL date/time interpretation](https://www.postgresql.org/docs/current/datatype-datetime.html).

## Repair

`20261128235431_pin_lockout_timezone.sql` sets function-local `TimeZone=UTC` on the existing shared helper. It preserves the function identity, owner, execution permissions, search path, locking, PIN hashing, strike counter and audit behavior. The setting applies during function entry/body execution and restores the caller's zone afterward. There are no profile, PIN or balance row updates in this migration.

The application chain now contains **30 migrations**. Hosted staging additionally retains its two separately tracked monitor-infrastructure history entries. The local repair filename was aligned to the actual hosted migration version; no migration-history row was rewritten. The application migration validator expects all 30 application files.

## Actual results

| Verification | Result |
|---|---|
| Full selected CI/local suite set | 34/34 suites passed on the new application chain |
| Dedicated PIN security suite | 14/14 groups passed, including an unpatched positive control |
| Native PostgreSQL 15.15 suite with backup drill | 24/24 groups passed; server stopped, exit 0 |
| Concurrent PIN test | 20 requests: 4 INVALID_PIN, 16 PIN_LOCKED; stored strikes exactly 5 |
| Correct PIN after concurrent lock | Rejected in all four native test zones |
| Local backup restore | 34 tables/catalogs matched; restored access denial and ledger check passed |
| Hosted helper config | Existing search path retained plus TimeZone=UTC |
| Hosted helper ACL | Unchanged: postgres and service_role execute only |
| Hosted active locks / payout dispatch | 0 / false before and after repair |

[GitHub financial safety run 46203962317](https://github.com/olamideolas/midepay/actions/runs/46203962317) completed successfully for code commit `665b2ab`, including its native PostgreSQL step and the migration/authorization/payment regressions. This is independent hosted CI evidence in addition to the local runs above; it does not represent a production deployment.

Dedicated regressions cover five-strike persistence, actual 15-minute lock duration, correct and wrong PIN rejection plus rotation blocking under UTC, Honolulu, Los Angeles, Lagos, Kolkata and Kiritimati; lock creation in non-UTC zones; expiry and strike reset; bcrypt cost/salt format; unreadable PIN-hash columns; required current PIN for rotation; frozen-account denial; missing-session denial; unchanged ACLs; restored caller time zone; and absence of PIN values in audit metadata. Synthetic lock expiry is advanced by fixture data rather than sleeping for 15 minutes. This does not test a hosted PIN reset against the owner's account.

Evidence: Codex workspace `work/pin-security-20261128/results.json` and per-suite logs; native directory `work/pin-native-20261128/midepay-isolated-pg-MMVCGA` with `pin-lockout-evidence.json`, `backup-restore-evidence.json` and server shutdown log. The earlier throwaway probe initially failed to import Windows filesystem paths as ESM URLs; after fixing that fixture import it reproduced the bypass. No database change was made in response to that import error.

The full-suite runner initially reused older local workspace log names under `session-hardening-20261125`; the new 34-suite results/logs were copied into the dated PIN directory above. Do not treat those reused workspace filenames as untouched November 25 evidence. The original November 25 machine-readable summary remains committed in `docs/MIDEPAY_SESSION_REGRESSION_RESULTS_20261125.json`.

## Hosted verification and remaining risks

Staging migration history records `20261128235431`, name `pin_lockout_timezone`. Before/after catalog checks confirmed the function-local setting and unchanged permissions. No live PIN verification, PIN strike or profile mutation was submitted. No frontend deployment was needed for this database-only repair.

Security advisors still show 14 informational no-policy findings, 1 anonymous and 37 authenticated privileged-function warnings, and 1 disabled leaked-password-protection warning. These are unchanged, not resolved by this repair. [Privileged-function guidance](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable), [password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).

The result covers this shared PIN helper, not every date/time calculation in the project. Wider time-zone review, request-level abuse controls, hosted session/PIN failure exercises, new-account onboarding and multi-device recovery evidence remain open. A 4-digit PIN still depends on server rate limits, session authorization, hashed-secret access controls and lockout integrity. Production/provider/compliance and the other documented launch blockers remain outstanding.
