const fs = require('fs');
eval(fs.readFileSync(require('path').join(__dirname, 'calc.js'), 'utf8'));
const assert = require('assert');
const base = { limitMiB: 2048, heapMode: 'pct', heapPct: 75, xmxMiB: 1536, gcPct: 5, metaspaceMiB: 160, codeCacheMiB: 64, threads: 200, xssKiB: 1024, directCapMiB: null, directUseMiB: 64, otherMiB: 96, marginPct: 10 };

// 2 GiB, 75%: heap 1536, gc 76.8, meta 160, code 64, stacks 200, direct 64, other 96 = 2196.8 -> over
let r = ohjvmCalc(base);
assert.strictEqual(r.heap, 1536);
assert.ok(Math.abs(r.total - 2196.8) < 1e-9, r.total);
assert.strictEqual(r.status, 'over');
// worst case swaps the 64 MiB expected direct use for the ~heap-sized default cap
assert.ok(Math.abs(r.worstTotal - (2196.8 - 64 + 1536)) < 1e-9);
// rec: nonheap 584; budget 2048*0.9-584 = 1259.2; /1.05 = 1199.2 -> 1199; pct floor(58.5) = 58
assert.strictEqual(r.recHeap, 1199);
assert.strictEqual(r.recPct, 58);
assert.strictEqual(r.recDirect, 64);

// applying the recommendation must fit within the margin
r = ohjvmCalc({ ...base, heapPct: 58, directCapMiB: 64 });
assert.strictEqual(r.status, 'ok', JSON.stringify(r));
assert.ok(r.headroomPct >= 10);
assert.strictEqual(r.worstTotal, r.total);

// explicit Xmx mode and tight state
r = ohjvmCalc({ ...base, heapMode: 'xmx', xmxMiB: 1300, directCapMiB: 100 });
assert.strictEqual(r.heap, 1300);
assert.strictEqual(r.status, 'tight', r.headroomPct);

// too small container
r = ohjvmCalc({ ...base, limitMiB: 512 });
assert.ok(r.tooSmall);

// recDirect rounds up to 32
assert.strictEqual(ohjvmCalc({ ...base, directCapMiB: 100 }).recDirect, 128);
console.log('all calc tests passed');
