/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.ukDepositCheckCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('uk-deposit-check: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "uk-deposit-check-2019-2026",
    region: "GB",
    taxYear: 2026,
    effectiveFrom: "2019-06-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-04-01",
    authority: "HM Government (GOV.UK) — Tenant Fees Act 2019 & Housing Act 2004 (ss. 213–214)",
    officialUrl: "https://www.gov.uk/government/collections/tenant-fees-act",
    currency: "GBP",
    timeZone: "Europe/London"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'uk-deposit-check-state-v2',
    mirrorV2: 'uk-deposit-check-mirror-v2',
    optIn: 'uk-deposit-check-optin-v2',
    optInGen: 'uk-deposit-check-optingen-v2',
    lang: 'uk-deposit-check-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "monthlyRentGbp": "1500.00",
  "depositPaidGbp": "1500.00",
  "daysToProtect": "14"
});

  const PRESETS = Object.freeze({
  "standard1500": {
    "monthlyRentGbp": "1500.00",
    "depositPaidGbp": "1500.00",
    "daysToProtect": "14"
  },
  "overCapLate": {
    "monthlyRentGbp": "1500.00",
    "depositPaidGbp": "2100.00",
    "daysToProtect": "45"
  },
  "highRent6Wk": {
    "monthlyRentGbp": "5000.00",
    "depositPaidGbp": "6923.08",
    "daysToProtect": "20"
  },
  "exactWeekly300": {
    "monthlyRentGbp": "1300.00",
    "depositPaidGbp": "1500.00",
    "daysToProtect": "31"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeUkDepositCheck: evaluate,
    evaluateRuntimeWithDrafts
  });
});
