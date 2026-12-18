const path = require('node:path');
const { createRequire } = require('node:module');

const repoRoot = path.resolve(__dirname, '../..');
const appRequire = createRequire(path.join(repoRoot, 'app/package.json'));
const { defineConfig } = appRequire('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname,
  testMatch: ['auth-workflows.spec.cjs'],
  fullyParallel: false,
  reporter: [['list'], ['html', { outputFolder: path.join(repoRoot, 'docs/step7/playwright-report'), open: 'never' }]],
  outputDir: path.join(repoRoot, 'docs/step7/playwright-results'),
  use: {
    baseURL: 'http://127.0.0.1:8081',
    browserName: 'chromium',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npx expo start --web --port 8081',
    cwd: path.resolve(repoRoot, 'app'),
    url: 'http://127.0.0.1:8081/login',
    // Reuse Expo when one is already running locally; CI starts a fresh server.
    reuseExistingServer: true,
    timeout: 180_000,
    env: {
      ...process.env,
      CI: '1',
      EXPO_NO_TELEMETRY: '1',
      EXPO_PUBLIC_USE_FIREBASE_EMULATOR: 'true',
      EXPO_PUBLIC_FIREBASE_API_KEY: 'fake-playwright-api-key',
      EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: 'demo-teliet-test.firebaseapp.com',
      EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'demo-teliet-test',
      EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: 'demo-teliet-test.firebasestorage.app',
      EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '000000000000',
      EXPO_PUBLIC_FIREBASE_APP_ID: '1:000000000000:web:playwright-test',
      EXPO_PUBLIC_FIREBASE_EMULATOR_HOST: '127.0.0.1',
    },
  },
});
