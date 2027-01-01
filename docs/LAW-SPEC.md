# LAW-SPEC: UK England Tenancy Deposit Cap & Protection Penalty (`uk-deposit-check`)

## 1. Metadata & Effective Window
- **App Slug**: `uk-deposit-check`
- **Jurisdiction**: United Kingdom (England — Ministry of Housing, Communities and Local Government / GOV.UK)
- **Statute / Scheme**: Tenant Fees Act 2019 (5-Week Cap < £50,000 Annual Rent, 6-Week Cap >= £50,000, 1-Week Holding Deposit) & Housing Act 2004 Sec. 213–214 (30-Day Protection & 1×–3× Penalty)
- **Active Law Window**: `2019-06-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: GBP (£); rounded half-up to 2 decimal places (`r2` / `HALF_UP`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | HM Government (GOV.UK) | Tenant Fees Act 2019 — Tenancy Deposit Caps (5 Weeks < £50,000 / 6 Weeks >= £50,000 / 1 Week Holding Deposit) | https://www.gov.uk/government/collections/tenant-fees-act |
| S2 | HM Government (GOV.UK) | Tenancy Deposit Protection — 30-Day Protection Rule & 1×–3× Compensation Penalty | https://www.gov.uk/tenancy-deposit-protection |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyRentGbp` | number | `> 0` (`0.01`..`1000000.00`) | `1500.00` | Monthly contractual rent in GBP (`annualRent = monthlyRentGbp * 12`). |
| `depositPaidGbp` | number | `>= 0` (`0.00`..`1000000.00`) | `1500.00` | Tenancy deposit amount paid or requested in GBP. |
| `daysToProtect` | integer | `>= 0` (`0`..`3650`) | `14` | Days between receipt of deposit and protection + Prescribed Information (`> 30` = breach). |

### 3.2 Core Statutory Constants (England, S1, S2)
1. **Weekly Rent**: `(monthlyRentGbp * 12) / 52`.
2. **Deposit Cap**: **`5 weeks`** if `annualRent < £50,000`; **`6 weeks`** if `annualRent >= £50,000` (and `< £100,000`).
3. **Holding Deposit Cap**: **`1 week`** (`annualRent / 52`).
4. **Protection Window & Penalty**: **`30 days`** deadline; failure triggers court award of **`1×` to `3×`** `depositPaidGbp`.

### 3.3 Exact Calculation Algorithm
```text
annualRent = monthlyRentGbp * 12
weeklyRent = annualRent / 52
capWeeks = (annualRent >= 50000) ? 6 : 5
maxDepositGbp = round2(weeklyRent * capWeeks)
maxHoldingDepositGbp = round2(weeklyRent)
excessDepositGbp = max(0, depositPaidGbp - maxDepositGbp)
isOverCap = (excessDepositGbp > 0)
protectionBreach = (daysToProtect > 30)
daysLate = max(0, daysToProtect - 30)
penaltyMinGbp = protectionBreach ? round2(depositPaidGbp * 1) : 0
penaltyMaxGbp = protectionBreach ? round2(depositPaidGbp * 3) : 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (£1,500/mo -> annual £18,000 < £50k -> 5-wk cap = £1,730.77)**: `monthlyRentGbp=1500, capWeeks=5, maxDepositGbp=1730.77` (S1).
2. **Case 2 (£5,000/mo -> annual £60,000 >= £50k -> 6-wk cap = £6,923.08)**: `monthlyRentGbp=5000, capWeeks=6, maxDepositGbp=6923.08` (S1).
3. **Case 3 (£1,300/mo -> annual £15,600, weekly £300 -> 5-wk cap £1,500.00, holding cap £300.00)**: `monthlyRentGbp=1300, maxDepositGbp=1500, maxHoldingDepositGbp=300` (S1).
4. **Case 4 (Unprotected £1,500 deposit -> 1× to 3× court penalty = £1,500 to £4,500)**: `depositPaidGbp=1500, daysToProtect=45, protectionBreach=true, penaltyMinGbp=1500, penaltyMaxGbp=4500` (S2).
5. **Case 5 (Protected on day 31 > 30 days -> statutory breach = true)**: `daysToProtect=31, protectionBreach=true` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified England Tenant Fees Act 2019 deposit caps (5/6 weeks, 1-wk holding) and Housing Act 2004 30-day / 1x-3x penalty rules across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (MED): app.js uses Math.floor (£1,730.76/£6,923.07 vs £1,730.77/£6,923.08 in Cases 1-2) and omits 1-week holding deposit cap (Case 3); Cases 4-5 match. | S1, S2 |
| 2027-01-01 | antigravity-upgrade | `verified-enacted-in-force` | Fixed HALF_UP penny rounding (£1,730.77 / £6,923.08), added 1-week holding deposit cap (£300.00 in Case 3), and upgraded to calculator-kit v1.2 (v1.1.0-shell) with 34 independent hand-calculated Oracles. | S1, S2 |
