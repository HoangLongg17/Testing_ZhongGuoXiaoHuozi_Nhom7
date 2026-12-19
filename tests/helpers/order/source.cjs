const ts = require('typescript');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const baseline = require('./baseline.json');
const root = path.resolve(__dirname, '../../../app');
const manifest = { functions: {} };
const texts = {};
for (const [name, meta] of Object.entries(baseline.functions)) {
  const full = path.join(root, meta.file);
  if (!fs.existsSync(full))
    throw Error(
      'Missing ' +
        full +
        '. Run inside Testing_ZhongGuoXiaoHuozi_Nhom7 with the app/ directory.',
    );
  const src = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  const sf = ts.createSourceFile(
    full,
    src,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const hits = [];
  function walk(n) {
    if (
      ts.isVariableDeclaration(n) &&
      ts.isIdentifier(n.name) &&
      n.name.text === name &&
      n.initializer &&
      ts.isArrowFunction(n.initializer)
    )
      hits.push(n);
    ts.forEachChild(n, walk);
  }
  walk(sf);
  if (hits.length !== 1) throw Error('Expected one ' + name + ' in ' + full);
  const n = hits[0];
  const text = 'const ' + n.getText(sf) + ';\n';
  const hash = createHash('sha256').update(text).digest('hex');
  const lines = [n.getStart(sf), n.end].map(
    (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1,
  );
  const file = 'app/' + meta.file;
  manifest.functions[name] = { file, lines };
  texts[name] = text;
  console.log(
    file,
    name,
    hash,
    hash === meta.sha256
      ? 'matches Coffee ' + baseline.ref.slice(0, 7)
      : 'CHANGED vs Coffee baseline, testing current source',
  );
}
module.exports = { root, manifest, read: (name) => texts[name] };
