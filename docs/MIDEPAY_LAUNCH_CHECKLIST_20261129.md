# MidePay launch checklist — 29 November 2026

Verdict: NOT ready for real-money launch. No launch date is committed. This checklist separates local evidence from hosted acceptance and owner/provider dependencies. Production has not been accessed or changed.

The owner confirmed on 29 November that no domain, live-service approval, registered business or banking partner is available yet. Code completion cannot substitute for these requirements. The intended wallet model needs provider acceptance and qualified regulatory/compliance review before accepting or holding customer money.

| Workstream | Current evidence | Remaining acceptance / owner |
|---|---|---|
| Prototype cleanup | Removed embedded member/password/history/waitlist/beneficiary fixtures, generated recipient names, cached-password authentication, offline executive authorization, fake KYC upgrade and direct-credit UI path. Missing card data no longer creates PAN/CVV/expiry. | Cleaned staging was checked in the browser: the existing test balance/activity load; unissued cards show no sample expiry/limit and controls are disabled. Other local-development code remains in the service layer and is not a live issuer integration. |
| Authentication and PIN | Local OTP, recovery, active-session, logout and PIN lockout suites pass. Owner previously reported successful signup, email verification, PIN setup and password recovery. | Independent multi-device revocation, abuse and recovery exercises; enable leaked-password protection where supported. |
| Account isolation | 11 deferred-response race cases pass. | Updated staging dashboard reload passed. The deterministic account-switch cases are local tests; this does not cancel previously authorized backend operations. |
| Deposits | Local provider pipeline, amount boundaries, webhook signatures, reconciliation and duplicate tests pass. Owner previously observed a credited TEST payment with no duplicate. | Retain hosted payment/webhook/journal evidence for a fresh end-to-end acceptance run. No live deposit trial is authorized. |
| Transfers | Local atomicity, session and payout boundary suites pass. Submit now re-verifies the actual recipient and rejects stale input/account/bank results. | Controlled hosted TEST payout round trip remains incomplete (owner previously skipped it). Payout dispatch remains off. |
| Refunds and treasury | Local accounting/approval tests pass; insufficient funds must remain manual review. | Hosted lifecycle acceptance and independent second approver. Owner currently chose only one operator; adjustments stay off. |
| Monitoring | Read-only staging health: active scheduler, 15 successes / 0 failures in preceding 15 minutes, no overdue jobs, one review item. | GitHub-to-Edge token authentication and SMTP delivery/acknowledgment remain unverified. Match the private token in both secret stores; no connector secret setter is available. No keys are requested in chat. |
| Backups and recovery | Prior isolated synthetic dump/restore drill passed on 28 November. | Configure hosted retention, protected offsite coverage if needed, and restore into a separate environment; include Storage objects and external provider reconciliation. Do not restore over a live database as a test. |
| Provider acceptance | TEST checkout is available; source remains financially quarantined. | Owner must register the business as needed and obtain explicit provider approval for the intended live services. Possessing live keys alone is not acceptance. |
| Banking/KYC/AML | No live identity provider or banking partnership is established by this work. | Owner/provider/compliance review: account provisioning, safeguarding/settlement model, identity verification, limits, sanctions/AML process, disputes and record retention. No specific regulatory approval is claimed. |
| Domain and email | Staging address exists. Gmail is a staging workaround. | Owner must choose/buy a domain; then configure HTTPS, verified transactional sender, DNS authentication and delivery/recovery tests. No purchase or paid upgrade was made. |
| Operations | Payment Review and manual-review paths exist; one review item remains. | Named on-call owner, alert acknowledgment, incident drill, support/dispute process, realistic load/failure and accounting reconciliation acceptance. |
| Production release | Feature branch only; production untouched. | Separate reviewed production configuration/migration plan, independent security review, provider/compliance signoff, rollback plan, limited pilot and explicit owner release approval. |

## Evidence from this increment

- Full local workflow regression set: 36/36 suites passed, including five new launch-source cases and 11 account-isolation cases. Synthetic/mocked provider tests are not hosted payment acceptance.
- An initial E2E assertion expected a fictitious card prefix; updated it to require Unavailable. The new unknown-recipient test then exposed stale recipient reuse; fixed by re-verifying on submit. Both now pass.
- Fresh staging migration inventory: 32 recorded entries = 30 application migrations plus two separately tracked staging-monitor migrations. No new migration applied.
- Hosted security advisors remain: 14 INFO no-policy findings, one anonymous privileged function warning, 37 authenticated privileged-function warnings and disabled leaked-password protection. These are not a clean security certificate; intentionally gated endpoints must be reviewed rather than blindly disabled.
- Read-only hosted controls: payout dispatch false; refund adjustments false. No money-moving request was made.
- Local evidence is in the Codex workspace work/launch-review-final-20261129/results.json; detailed suite logs are alongside it. A final placeholder-label-only edit followed the bulk run and is checked by affected suites separately.

## Next owner steps

1. Decide the registered business and intended services; get provider/compliance confirmation for that model before planning a real-money pilot.
2. Choose a domain and complete purchase directly; do not purchase VPS or extra hosting just for this deployment.
3. Privately complete the monitoring secret setup in docs/MIDEPAY_STAGING_ALERT_SETUP.md, then run the no-email check before a delivery drill.
4. When ready, complete the hosted TEST payout and refund acceptance exercises with your own private PIN/MFA entry. A second independent approver is required before enabling dual-approved financial adjustments.

References: [Paystack transfer lifecycle](https://paystack.com/docs/transfers/single-transfers/), [Paystack test payments](https://paystack.com/docs/payments/test-payments/), [Supabase backup scope](https://supabase.com/docs/guides/platform/backups), [leaked-password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).

## Staging delivery

The earlier automatic upload rejection was resolved by removing the remaining named beneficiary fixtures and generated-recipient fallbacks from source, then rerunning artifact checks. The newly cleaned uploads were accepted. Main cleanup commit 589f4e1 passed GitHub run 46207152838. Follow-up card correction e895d4f is deployed as preview dpl_xx3Gg8aDnRvWDY6pey1xyCvU4vAo (target null), with stable staging alias https://midepay-staging-ola-f90f.vercel.app/. No production alias or database was changed.

Browser acceptance: existing NGN5000 test wallet balance and original Paystack funding activity loaded after reload. Empty cards show Not issued, Unavailable PAN/expiry/balance/limit, no issuer logo, and disabled create/reveal/copy/freeze/fund/limit controls. No login, PIN, transfer, refund or payment was submitted during browser checks. Affected runtime, launch-source, race and packaging suites pass after the card correction.

GitHub final-code run: https://github.com/olamideolas/midepay/actions/runs/46207428317. Completed successfully for e895d4f, including the independent native PostgreSQL concurrency/restore checks and the full regression set. This remains staging evidence, not production release approval.
