# Real app screens for the iPhone

The owner wants ad viewers to see the UI they will install, so the iPhone shows screenshots of his current Flutter app, never drawn mock screens.

1. The app is in `/root/askvi-private/askvi-app` (do not commit or push anything there; it may have the owner's uncommitted work).
2. Write a temporary `test/zz_video_shots_test.dart` that imports `loadFonts`, `shot`, `shotKey`, `dir` from `shots_test.dart`, sets `t.view.physicalSize = const Size(390, 781) * 2` and `devicePixelRatio = 2` (the iPhone screen below the status bar), pumps `AskViApp` in `RepaintBoundary(key: shotKey)`, calls `signInDemo(t)`, then for each route does `GoRouter.of(...).go(route)` and `shot(t, 'v<route with / as ->')`.
3. Run: `SHOTS=1 SHOT_DIR=<reel>/media/app-shots nice -n 10 flutter test test/zz_video_shots_test.dart`, then delete the test file.
4. Useful routes: `/company/add`, `/company/documents`, `/company/compliance`, `/more/alerts`, `/books`, `/books/invoices`, `/books/payroll`, `/home/notifications`; `v-home` is taken right after sign-in.
5. The screens show the app's demo company (Al Noor Trading LLC). The app has its own tab bar, so the engine hides its drawn one for `shot:` views.
