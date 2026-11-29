# MidePay Android demo — 29 November 2026

Android is the first mobile target selected by the owner. Capacitor 8.6.3 packages the current screens as local Android assets; the app does not load the Vercel site through a server URL. The app label is MidePay Demo, application ID com.midepay.demo, version 0.1.0-demo. iPhone is a later target, requiring its own build/signing and device acceptance.

## Build and scope

- npm run android:sync builds the allowlisted staging bundle and syncs Android. No production target or secret key is accepted. mobile/staging.config.json contains the same public publishable key required by the public staging frontend, not a server secret.
- Payments, payout checkout and general financial mutations remain disabled. The controlled payout harness and server/deployment files are excluded from the native bundle.
- Native assets use https://localhost, a restrictive bundled CSP and no service worker. Android disables cleartext traffic, mixed content and app backup. Only INTERNET permission is requested. The existing MidePay icon is reused.
- The email verifier permits this exact native origin only when running against the approved staging project. Existing configured web origins remain; other project targets get no native-origin addition. OTP ownership, rate limiting and server email-proof checks are unchanged.
- The GitHub Build Android demo workflow creates a debug-signed test APK and runs Android lint. It does not publish to Google Play, install on a device or build a production-signed release. Test APK artifacts expire after seven days.

Local prerequisites are incomplete: this PC has Java 8 and no detected Android SDK/Studio. Capacitor requires a modern JDK/SDK, so the APK is built by GitHub's isolated Android environment with Java 21. The Gradle wrapper distribution is pinned by the official SHA-256 checksum. CI and backend deployment results are recorded below after verification.

## Local developer commands

    npm ci --ignore-scripts --no-audit --no-fund
    npm run test:mobile
    node scripts/test_mobile_otp.mjs
    npm run android:sync
    npm run android:open

With Android Studio and its SDK installed, Android Studio can build the demo. Do not configure production credentials for this demo. Do not commit a signing keystore, local.properties or generated app assets.

## Device acceptance still required

A compiled APK is not a device-tested banking release. Before a demo distribution claim, install it on an Android test phone and verify cold start, offline behavior, keyboard/safe areas, back navigation, signup/email code/PIN, login/logout, session expiry and app restart. Keep passwords, OTPs and PINs private. Use staging accounts; no real funds or identity documents.

Browser-only print/download/share behavior needs Android device testing and may need a native implementation. Push notifications, biometrics, production-grade secure session storage, app links/payment callbacks, release signing, store listing and iOS are not implemented by this scaffold. Native checkout remains disabled until a verified native callback flow exists.

Business, provider approval, domain and launch blockers in MIDEPAY_LAUNCH_CHECKLIST_20261129.md continue to apply. No store submission, paid account or production release is authorized by this work.

## Verified build and delivery

Code b598313 passed GitHub Build Android demo run https://github.com/olamideolas/midepay/actions/runs/46279685190 (assembleDebug and lintDebug), and financial-safety run https://github.com/olamideolas/midepay/actions/runs/46279685031. Seven mobile bundle groups and the staging-origin/OTP checks pass locally and in CI. The runtime dependency audit reported zero known published vulnerabilities; this is not a complete native security audit.

Staging verify-email-otp version 15 is ACTIVE. Hosted checks: https://localhost preflight 204 with the exact allow-origin value; the existing stable web origin also 204; lookalike origin https://localhost.evil.invalid rejected 403; malformed native OTP rejected 400 before Auth work. No email, login, session, PIN, or money action was performed during these hosted checks. Production was untouched.

Artifact MidePay-Android-Demo (ID 15317766614) contains app-debug.apk. The downloaded ZIP matches GitHub SHA-256 4712f7950ca4081ece6cc476ec01d1a94fdc03d29618bd8c9cee368f717764d0. Extracted APK: 5,936,030 bytes; SHA-256 bb64e53c5c57c46c63ed7becb190974a3a74ed07b2152a9e9c13722abc3ace86. Local delivery copy: Codex workspace artifacts/MidePay-Demo.apk. Inspection of the actual APK confirmed the approved staging URL, financial RPCs false, test checkout false, no service worker and no controlled payout harness.

This APK is debug-signed for testing, not a Play Store release. CI's disposable debug signing key is not a managed update-signing strategy; later CI builds may require uninstall/reinstall, so use only a test account and do not rely on local app data being retained. The APK has not been installed on a physical Android device or emulator by the agent. Device launch, signup/OTP/PIN, native storage lifecycle and layout acceptance remain the next step for the owner. No App Store or Google Play submission was made.
