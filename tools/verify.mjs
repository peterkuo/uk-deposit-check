import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v004');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="GB"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msCapVal"/);
  assert.match(html, /id="msHoldingVal"/);
  assert.match(html, /id="msPenaltyVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Bilingual en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(zhKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T2-MEDIUM statutory regression guards: HALF_UP penny rounding (£1,730.77 / £6,923.08), 1-week holding deposit cap (£300.00), & 30-day 1x-3x penalty', () => {
  // Case 1: £1,500/mo -> 5-wk cap = £1,730.77 (NOT Math.floor £1,730.76)
  const c1 = calc.computeUkDepositCheck({ monthlyRentGbp: '1500.00', depositPaidGbp: '1500.00', daysToProtect: '14' }, { evaluationDate: '2026-06-01' });
  assert.equal(c1.ok, true);
  assert.equal(c1.capWeeks, 5);
  assert.equal(c1.maxDepositGbp, 173077, '£1,500/mo 5-week cap must HALF_UP round to £1,730.77');
  assert.equal(c1.maxHoldingDepositGbp, 34615, '£1,500/mo 1-week holding deposit cap must be £346.15');

  // Case 2: £5,000/mo -> 6-wk cap = £6,923.08 (NOT Math.floor £6,923.07)
  const c2 = calc.computeUkDepositCheck({ monthlyRentGbp: '5000.00', depositPaidGbp: '6923.08', daysToProtect: '20' }, { evaluationDate: '2026-06-01' });
  assert.equal(c2.ok, true);
  assert.equal(c2.capWeeks, 6);
  assert.equal(c2.maxDepositGbp, 692308, '£5,000/mo 6-week cap must HALF_UP round to £6,923.08');
  assert.equal(c2.excessDepositGbp, 0);

  // Case 3: £1,300/mo -> exact £300/wk -> 5-wk cap £1,500.00 & 1-wk holding cap £300.00
  const c3 = calc.computeUkDepositCheck({ monthlyRentGbp: '1300.00', depositPaidGbp: '1500.00', daysToProtect: '14' }, { evaluationDate: '2026-06-01' });
  assert.equal(c3.ok, true);
  assert.equal(c3.maxDepositGbp, 150000);
  assert.equal(c3.maxHoldingDepositGbp, 30000);

  // Case 4 & 5: Day 45 and Day 31 trigger 1x-3x penalty; Day 30 does not
  const c4 = calc.computeUkDepositCheck({ monthlyRentGbp: '1500.00', depositPaidGbp: '1500.00', daysToProtect: '45' }, { evaluationDate: '2026-06-01' });
  assert.equal(c4.protectionBreach, true);
  assert.equal(c4.penaltyMinGbp, 150000);
  assert.equal(c4.penaltyMaxGbp, 450000);

  const c30 = calc.computeUkDepositCheck({ monthlyRentGbp: '1500.00', depositPaidGbp: '1500.00', daysToProtect: '30' }, { evaluationDate: '2026-06-01' });
  assert.equal(c30.protectionBreach, false);
  assert.equal(c30.penaltyMinGbp, 0);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeUkDepositCheck AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeUkDepositCheck(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects zero/negative rent, grouped/3-decimal GBP, non-integer days, malformed dates, and out-of-window dates', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, monthlyRentGbp: '0.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyRentGbp: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyRentGbp: '1,500.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyRentGbp: '1500.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, depositPaidGbp: '-0.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, depositPaidGbp: '2,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, depositPaidGbp: '1000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, daysToProtect: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, daysToProtect: '14.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, daysToProtect: '3651' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2019-05-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeUkDepositCheck(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('uk-deposit-check', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/uk-deposit-check/');
  assert.equal(shell.getCleanShareUrl('uk-deposit-check', { protocol: 'https:', origin: 'https://example.test', pathname: '/uk-deposit-check/' }), 'https://example.test/uk-deposit-check/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, monthlyRentGbp: '0.00' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeUkDepositCheck(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
