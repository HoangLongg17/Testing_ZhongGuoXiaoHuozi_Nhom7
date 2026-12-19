// Read the actual TSX handlers from the team repository on each run.
// Wrappers supply dependencies only. Istanbul measures the generated handler files.
const fs = require('node:fs');
const path = require('node:path');
const ts = require('../../app/node_modules/typescript');
const app = path.resolve(__dirname, '../../app');
const out = path.join(app, 'outputs/order/handlers');
const specs = {
  handlePlaceOrder: ['checkout.tsx', 'user, Alert, addDoc, collection, db, cart, selectedStore, method, time, appliedPromotion, totalPrice, finalPrice, serverTimestamp, clearCart, router, console, submitting = { current: false }, setPlacing = () => {}'],
  handleConfirm: ['(tabs)/activity.tsx', 'user, runTransaction, doc, db, increment, setOrders'],
  handleCancel: ['(tabs)/activity.tsx', 'user, runTransaction, doc, db, setOrders'],
};
function handler(name) {
  const [relative, bindings] = specs[name];
  const file = path.join(app, 'app', relative);
  const tree = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const matches = [];
  function visit(node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) &&
        node.name.text === name && node.initializer && ts.isArrowFunction(node.initializer)) {
      matches.push(node);
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  if (matches.length !== 1) throw Error('Expected one ' + name + ' in ' + relative);
  const wrapped = 'module.exports = function makeHandler({' + bindings + '}) {\n' +
    'const ' + matches[0].getText(tree) + ';\nreturn ' + name + ';\n};\n';
  const code = ts.transpileModule(wrapped, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    reportDiagnostics: true,
  });
  if (code.diagnostics?.length) throw Error(code.diagnostics.map(d => d.messageText).join('\n'));
  fs.mkdirSync(out, { recursive: true });
  const target = path.join(out, name + '.js');
  fs.writeFileSync(target, code.outputText);
  return require(target);
}
module.exports = handler;
