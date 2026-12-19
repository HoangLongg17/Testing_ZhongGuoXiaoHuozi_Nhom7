const fs = require('node:fs');

const path = require('node:path');
const ts = require('typescript');
const { spawnSync } = require('node:child_process');
const { manifest, read } = require('./source.cjs');
const base = path.resolve(__dirname, '../..');
const mode = process.argv[2];
if (!['whitebox', 'extra', 'unit'].includes(mode))
  throw Error('Choose whitebox, extra or unit');
const bindings = {
  handlePlaceOrder:
    'user, Alert, addDoc, collection, db, cart, selectedStore, method, time, appliedPromotion, totalPrice, finalPrice, serverTimestamp, clearCart, router, console',
  handleConfirm: 'user, updateDoc, doc, db, increment, setOrders',
};
if (mode === 'unit') bindings.handleCancel = 'updateDoc, doc, db, setOrders';
const dir = path.join(base, 'generated', mode);
fs.mkdirSync(dir, { recursive: true });
console.log(
  'TELIET | Huy | ' +
    mode +
    ' | Jest ' +
    require('jest/package.json').version +
    ' + Istanbul',
);
console.log(
  'Testing repository' + ' | extracted functions, mocked dependencies',
);
for (const [name, vars] of Object.entries(bindings)) {
  const meta = manifest.functions[name];
  const text = read(name);
  console.log(name + ' | ' + meta.file + ' lines ' + meta.lines.join('-'));
  const compiled = ts.transpileModule(text, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
    reportDiagnostics: true,
  });
  if (compiled.diagnostics?.length)
    throw Error(compiled.diagnostics.map((d) => d.messageText).join('\n'));
  // Dependency injection only. The wrapper adds no conditional branches.
  const moduleCode =
    'module.exports = function makeHandler({' +
    vars +
    '}) {\n' +
    compiled.outputText +
    '  return ' +
    name +
    ';\n};\n';
  fs.writeFileSync(path.join(dir, name + '.js'), moduleCode);
}
const result = spawnSync(
  process.execPath,
  [
    require.resolve('jest/bin/jest'),
    '--config',
    'helpers/order/jest.config.cjs',
    '--runInBand',
    '--coverage',
    '--verbose',
    '--no-cache',
    '--colors=false',
  ],
  { cwd: base, stdio: 'inherit', env: { ...process.env, TELIET_SUITE: mode } },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
