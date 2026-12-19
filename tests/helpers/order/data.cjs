const fs = require('node:fs');
const path = require('node:path');
const [header, row, ...others] = fs
  .readFileSync(path.join(__dirname, '../../data/order/rewards.csv'), 'utf8')
  .trim()
  .split(/\r?\n/);
const vals = row.split(',').map(Number);
if (
  header !== 'order,beforeDrips,beforeSpent,expectedDrips,expectedSpent' ||
  others.length ||
  vals.length !== 5 ||
  !vals.every(Number.isSafeInteger)
)
  throw Error('Invalid rewards.csv');
module.exports = Object.fromEntries(
  header.split(',').map((name, i) => [name, vals[i]]),
);
