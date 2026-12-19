const fs = require('node:fs');
const path = require('node:path');

const ts = require('typescript');
const { root, manifest, read } = require('./source.cjs');
const sourceFiles = ['app/checkout.tsx', 'app/(tabs)/activity.tsx'];
function extract(file, name) {
  const full = path.join(root, file);
  const sf = ts.createSourceFile(
    full,
    read(name),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const matches = [];
  function walk(n) {
    if (
      ts.isVariableDeclaration(n) &&
      ts.isIdentifier(n.name) &&
      n.name.text === name &&
      n.initializer &&
      ts.isArrowFunction(n.initializer)
    )
      matches.push(n);
    ts.forEachChild(n, walk);
  }
  walk(sf);
  if (matches.length !== 1)
    throw Error(
      `Expected exactly one ${name} in ${file}; found ${matches.length}`,
    );
  return matches[0].initializer.getText(sf);
}
const specs = [
  [
    'makePlace',
    sourceFiles[0],
    'handlePlaceOrder',
    'user, Alert, addDoc, collection, db, cart, selectedStore, method, time, appliedPromotion, totalPrice, finalPrice, serverTimestamp, clearCart, router, console',
  ],
  [
    'makeConfirm',
    sourceFiles[1],
    'handleConfirm',
    'user, updateDoc, doc, db, increment, setOrders',
  ],
  [
    'makeCancel',
    sourceFiles[1],
    'handleCancel',
    'updateDoc, doc, db, setOrders',
  ],
];
const source = specs
  .map(
    ([factory, file, name, bindings]) =>
      `export function ${factory}(env: any) { const {${bindings}}=env; return ${extract(file, name)}; }`,
  )
  .join('\n');
const js = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.CommonJS,
  },
  reportDiagnostics: true,
});
const errors = js.diagnostics.filter(
  (x) => x.category === ts.DiagnosticCategory.Error,
);
if (errors.length)
  throw Error(
    ts.formatDiagnosticsWithColorAndContext(errors, {
      getCurrentDirectory: () => root,
      getCanonicalFileName: (x) => x,
      getNewLine: () => '\n',
    }),
  );
const dir = path.resolve(__dirname, '../../generated', process.pid.toString());
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, 'generated-handlers.cjs');
fs.writeFileSync(file, js.outputText);
module.exports = require(file);
