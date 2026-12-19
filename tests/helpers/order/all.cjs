const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
if (!process.env.npm_execpath) throw Error('Run via npm test');
fs.mkdirSync('reports', { recursive: true });
const results = {};
for (const name of ['whitebox', 'unit', 'api']) {
  const result = spawnSync(
    process.execPath,
    [process.env.npm_execpath, 'run', 'test:' + name],
    { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
  );
  const log = [result.stdout, result.stderr, result.error?.message]
    .filter(Boolean)
    .join('\n');
  fs.writeFileSync('reports/' + name + '.log', log);
  console.log(log);
  results[name] = result.status ?? 1;
}
console.table(results);
if (Object.values(results).some((code) => code !== 0)) process.exitCode = 1;
