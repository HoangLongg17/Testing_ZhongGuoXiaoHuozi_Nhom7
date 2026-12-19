// From repository root: node tests/order.cjs [whitebox|unit|api|all]
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const root = path.dirname(__dirname);
const app = path.join(root, 'app');
const report = path.join(app, 'outputs/order');
const selection = process.argv[2] || 'all';
const suites = ['whitebox', 'unit', 'api'];
if (![...suites, 'all'].includes(selection)) throw Error('Choose whitebox, unit, api or all');
fs.mkdirSync(report, { recursive: true });
for (const suite of suites) {
  if (selection !== 'all' && selection !== suite) continue;
  let args;
  if (suite === 'api') {
    args = [path.join(app, 'node_modules/firebase-tools/lib/bin/firebase.js'),
      'emulators:exec', '--config', 'tests/api/order/firebase.test.json',
      '--project', 'demo-teliet-huy-auto', '--only', 'auth,firestore',
      'node --test tests/api/order/api.test.cjs'];
  } else {
    // Inherit the team transformer and thresholds. Keep individual reports separate.
    const shared = require('./jest.config.cjs');
    const file = suite === 'unit' ? 'unit.test.cjs' : 'whitebox.test.js';
    const config = {
      ...shared, rootDir: root,
      testMatch: ['<rootDir>/tests/unit/order/' + file],
      collectCoverageFrom: (suite === 'unit' ? ['handlePlaceOrder','handleConfirm','handleCancel'] : ['handlePlaceOrder','handleConfirm']).map(name => 'app/outputs/order/handlers/' + name + '.js'),
      coverageDirectory: path.join(report, suite),
      coverageThreshold: {global: {...shared.coverageThreshold.global, branches: 80}},
    };
    args = [path.join(app, 'node_modules/jest/bin/jest.js'), '--config', JSON.stringify(config),
      '--runInBand', '--coverage', '--verbose', '--no-cache'];
  }
  console.log('\nTELIET / ' + suite);
  const result = spawnSync(process.execPath, args, {cwd:root, stdio:'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = 1;
}
