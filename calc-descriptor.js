'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "uk-deposit-check",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "GB",
    "jurisdiction": "United Kingdom (England — MHCLG / GOV.UK)",
    "taxYear": 2026,
    "effectiveFrom": "2019-06-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-04-01",
    "authority": "HM Government (GOV.UK) — Tenant Fees Act 2019 & Housing Act 2004 (ss. 213–214)",
    "officialUrl": "https://www.gov.uk/government/collections/tenant-fees-act",
    "checkedAt": "2027-01-01",
    "timeZone": "Europe/London",
    "sources": [
      "GOV.UK — Tenant Fees Act 2019: 5-week tenancy deposit cap when annual rent is under £50,000, 6-week cap when annual rent is £50,000 or more, and 1-week holding deposit cap (weekly rent = annual rent / 52).",
      "GOV.UK — Tenancy Deposit Protection (Housing Act 2004 ss. 213–214): 30-day statutory deadline to protect an AST deposit in DPS, TDS, or MyDeposits and serve Prescribed Information; breach exposes landlord to a 1x–3x court penalty."
    ],
    "exclusions": [
      "Applies to England Assured Shorthold Tenancies (ASTs) under the Tenant Fees Act 2019 and Housing Act 2004; Scotland, Wales, and Northern Ireland operate separate statutory schemes.",
      "Does not adjudicate factual deposit deduction disputes, Section 21 notice validity defences beyond the statutory flag, or non-AST contractual tenancies above £100,000/yr."
    ],
    "assumptions": [
      "All GBP amounts are computed in exact integer pence (1 GBP = 100 pence) with HALF_UP rounding to 2 decimal places.",
      "Weekly rent is derived from unrounded (monthlyRentGbp * 12) / 52 before applying the 5-week, 6-week, or 1-week multiplier and rounding HALF_UP to the nearest penny."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "uk-deposit-check-2019-2026",
      "from": "2019-06-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "uk2026"
    }
  ],
  "format": {
    "currency": "GBP",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyRentGbp",
      "type": "money",
      "min": "1",
      "max": "100000000",
      "default": "1500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "depositPaidGbp",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "1500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "daysToProtect",
      "type": "integer",
      "min": "0",
      "max": "3650",
      "default": "14",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "standard1500",
      "kind": "official",
      "values": {
        "monthlyRentGbp": "1500.00",
        "depositPaidGbp": "1500.00",
        "daysToProtect": "14"
      }
    },
    {
      "id": "overCapLate",
      "kind": "official",
      "values": {
        "monthlyRentGbp": "1500.00",
        "depositPaidGbp": "2100.00",
        "daysToProtect": "45"
      }
    },
    {
      "id": "highRent6Wk",
      "kind": "official",
      "values": {
        "monthlyRentGbp": "5000.00",
        "depositPaidGbp": "6923.08",
        "daysToProtect": "20"
      }
    },
    {
      "id": "exactWeekly300",
      "kind": "official",
      "values": {
        "monthlyRentGbp": "1300.00",
        "depositPaidGbp": "1500.00",
        "daysToProtect": "31"
      }
    }
  ],
  "params": {
    "uk2026": {
      "monthsPerYear": "12",
      "weeksPerYear": "52",
      "highRentThresholdPence": "5000000",
      "capWeeksStandard": "5",
      "capWeeksHigh": "6",
      "holdingCapWeeks": "1",
      "protectionWindowDays": "30",
      "penaltyMinMultiplier": "1",
      "penaltyMaxMultiplier": "3"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "annualRentGbp",
      "op": "math.mul",
      "args": [
        "$in.monthlyRentGbp",
        "$p.monthsPerYear"
      ]
    },
    {
      "id": "isHighRentBand",
      "op": "logic.gte",
      "args": [
        "$n.annualRentGbp",
        "$p.highRentThresholdPence"
      ]
    },
    {
      "id": "capWeeksRaw",
      "op": "logic.if",
      "args": [
        "$n.isHighRentBand",
        "$p.capWeeksHigh",
        "$p.capWeeksStandard"
      ]
    },
    {
      "id": "capWeeks",
      "op": "math.add",
      "args": [
        "$n.zero",
        "$n.capWeeksRaw"
      ]
    },
    {
      "id": "maxDepositGbp",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualRentGbp",
        "$n.capWeeks",
        "$p.weeksPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxHoldingDepositGbp",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualRentGbp",
        "$p.holdingCapWeeks",
        "$p.weeksPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawExcessDeposit",
      "op": "math.sub",
      "args": [
        "$in.depositPaidGbp",
        "$n.maxDepositGbp"
      ]
    },
    {
      "id": "excessDepositGbp",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.rawExcessDeposit"
      ]
    },
    {
      "id": "isOverCap",
      "op": "logic.gt",
      "args": [
        "$n.excessDepositGbp",
        "$n.zero"
      ]
    },
    {
      "id": "protectionBreach",
      "op": "logic.gt",
      "args": [
        "$in.daysToProtect",
        "$p.protectionWindowDays"
      ]
    },
    {
      "id": "rawDaysLate",
      "op": "math.sub",
      "args": [
        "$in.daysToProtect",
        "$p.protectionWindowDays"
      ]
    },
    {
      "id": "daysLate",
      "op": "math.max",
      "args": [
        "$n.zero",
        "$n.rawDaysLate"
      ]
    },
    {
      "id": "rawPenaltyMin",
      "op": "math.mul",
      "args": [
        "$in.depositPaidGbp",
        "$p.penaltyMinMultiplier"
      ]
    },
    {
      "id": "rawPenaltyMax",
      "op": "math.mul",
      "args": [
        "$in.depositPaidGbp",
        "$p.penaltyMaxMultiplier"
      ]
    },
    {
      "id": "penaltyMinGbp",
      "op": "logic.if",
      "args": [
        "$n.protectionBreach",
        "$n.rawPenaltyMin",
        "$n.zero"
      ]
    },
    {
      "id": "penaltyMaxGbp",
      "op": "logic.if",
      "args": [
        "$n.protectionBreach",
        "$n.rawPenaltyMax",
        "$n.zero"
      ]
    },
    {
      "id": "isAnyBreach",
      "op": "logic.or",
      "args": [
        "$n.isOverCap",
        "$n.protectionBreach"
      ]
    }
  ],
  "outputs": [
    {
      "id": "maxDepositGbp",
      "ref": "$n.maxDepositGbp",
      "type": "money",
      "primary": true
    },
    {
      "id": "maxHoldingDepositGbp",
      "ref": "$n.maxHoldingDepositGbp",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualRentGbp",
      "ref": "$n.annualRentGbp",
      "type": "money",
      "primary": false
    },
    {
      "id": "capWeeks",
      "ref": "$n.capWeeks",
      "type": "integer",
      "primary": false
    },
    {
      "id": "excessDepositGbp",
      "ref": "$n.excessDepositGbp",
      "type": "money",
      "primary": false
    },
    {
      "id": "isOverCap",
      "ref": "$n.isOverCap",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isHighRentBand",
      "ref": "$n.isHighRentBand",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "protectionBreach",
      "ref": "$n.protectionBreach",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "daysLate",
      "ref": "$n.daysLate",
      "type": "integer",
      "primary": false
    },
    {
      "id": "penaltyMinGbp",
      "ref": "$n.penaltyMinGbp",
      "type": "money",
      "primary": false
    },
    {
      "id": "penaltyMaxGbp",
      "ref": "$n.penaltyMaxGbp",
      "type": "money",
      "primary": false
    },
    {
      "id": "isAnyBreach",
      "ref": "$n.isAnyBreach",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
