// 계산 검증: node check.js  (index.html의 <script id="calc"> 블록만 떼어 실행)
const fs = require('fs'), assert = require('assert');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const code = html.match(/<script id="calc">([\s\S]*?)<\/script>/)[1];
const { calc, typeOf, dday } = new Function(code + '; return { calc, typeOf, dday };')();

const LOW = true, HIGH = false;
const cases = [
  ['5,500 이하 / 저축 400 / IRP 0', LOW, 400, 0, { room: 500, extraCredit: 82.5 }],
  ['5,500 초과 / 저축 700 / IRP 100', HIGH, 700, 100, { recognized: 700, room: 200, extraCredit: 26.4, savingsFull: true }],
  ['5,500 이하 / 저축 600 / IRP 300', LOW, 600, 300, { room: 0, maxed: true }],
  ['5,500 이하 / 저축 0 / IRP 1,000', LOW, 0, 1000, { recognized: 900, room: 0, maxed: true }],
  ['5,500 이하 / 저축 1,000 / IRP 0', LOW, 1000, 0, { recognized: 600, room: 300, extraCredit: 49.5, savingsFull: true }],
  ['5,500 이하 / 저축 400 / IRP 300', LOW, 400, 300, { recognized: 700, room: 200, savingsFull: false }],
  ['전부 0', LOW, 0, 0, { recognized: 0, room: 900, maxed: false, pct: 0 }],
];
for (const [name, low, savings, irp, want] of cases) {
  const r = calc({ low, savings, irp });
  for (const k in want) assert.strictEqual(r[k], want[k], `${name}: ${k} = ${r[k]}, 기대값 ${want[k]}`);
  console.log(`OK  ${name.padEnd(28)} 공제대상 ${r.recognized} / 추가가능 ${r.room} / 추가 세액공제 약 ${r.extraCredit} / 계좌 ${r.savingsFull ? 'IRP' : '연금저축·IRP'}${r.maxed ? ' / 한도 달성' : ''}`);
}

const T = [[70, 0, 'bear'], [69, 1, 'goose'], [70, 2, 'squirrel'], [0, 3, 'bee'], [null, 3, 'bear']];
for (const [g, c, k] of T) assert.strictEqual(typeOf(g, c).key, k, `typeOf(${g},${c})`);
assert.ok(typeOf(null, 0).unknown);
console.log('OK  유형 분류 (70%는 보장형, 모르겠어요는 곰형)');

const D = [[Date.UTC(2026, 11, 5, 3), 26], [Date.UTC(2026, 11, 30, 15), 0], [Date.UTC(2026, 11, 31, 14, 59), 0], [Date.UTC(2026, 11, 31, 15), -1]];
for (const [ms, want] of D) assert.strictEqual(dday(ms), want, new Date(ms).toISOString());
console.log('OK  D-day 한국 시간 기준 (UTC 12/30 15:00 = KST 12/31 → D-DAY, UTC 12/31 15:00 = KST 1/1 → 마감)');
