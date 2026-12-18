# Automated UI tests for Long's scope

The Long-only Playwright suite covers login, registration, and the guest
checkout restriction assigned to Nguyễn Lương Hoàng Long. It runs against Expo
Web with placeholder Firebase settings and Firebase Emulator mode enabled. The
tests verify that invalid input sends no Auth request and a guest cannot create
an order.

From `app/` run:

```sh
npm ci
npx playwright install chromium
npm run test:ui:long
```

The suite uses Page Objects in `pages/`; the HTML report is written to
`docs/step7/playwright-report/`. CI uploads that report as an artifact.
