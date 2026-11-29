# MidePay Android demo — 29 November 2026

Android is the first mobile target selected by the owner. Capacitor 8.6.3 packages the current screens as local Android assets; the app does not load the Vercel site through a server URL. The app label is MidePay Demo, application ID com.midepay.demo, version 0.1.0-demo. iPhone is a later target, requiring its own build/signing and device acceptance.

## Build and scope

- npm run android:sync builds the allowlisted staging bundle and syncs Android. No production target or secret key is accepted. mobile/staging.config.json contains the same public publishable key required by the public staging frontend, not a server secret.
- Payments, payout checkout and general financial mutations remain disabled. The controlled payout harness and server/deployment files are excluded from the native bundle.
- Native assets use https://localhost, a restrictive bundled CSP and no service worker. Android disables cleartext traffic, mixed content and app backup. Only INTERNET permission is requested. The existing MidePay icon is reused.
- The email verifier permits this exact native origin only when running against the approved staging project. Existing configured web origins remain; other project targets get no native-origin addition. OTP ownership, rate limiting and server email-proof checks are unchanged.
- The GitHub Build Android demo workflow creates a debug-signed test APK and runs Java unit tests and Android lint. It does not publish to Google Play, install on a device or build a production-signed release. Test APK artifacts expire after seven days.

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
