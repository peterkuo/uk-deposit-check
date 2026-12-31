'use strict';

// Pure statutory audit engine (Tenant Fees Act 2019 & Housing Act 2004, England).
// Exported in Node for unit testing while remaining standalone in browser/offline HTML.
const GBP = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const STORAGE_KEY = 'uk-deposit-check.state.v1';
const SCHEMA_VERSION = 1;
const ANNUAL_THRESHOLD_PENCE = 5000000; // £50,000.00 in pence
const MS_PER_DAY = 86400000;

function toPence(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

function formatPence(pence) {
  if (!Number.isFinite(pence)) return '—';
  return GBP.format(pence / 100);
}

function parseIsoDateUtc(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const ts = Date.UTC(y, m - 1, d);
  const check = new Date(ts);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
  return ts;
}

function formatUkDate(ts) {
  if (!Number.isFinite(ts)) return '—';
  const d = new Date(ts);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(d.getUTCDate()).padStart(2, '0')} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function addUtcDays(ts, days) {
  return ts + days * MS_PER_DAY;
}

function calculateDepositCap(rentInput, rentPeriod, depositInput) {
  const rentPence = rentInput !== '' && rentInput !== null && rentInput !== undefined ? toPence(rentInput) : null;
  const depositPence = depositInput !== '' && depositInput !== null && depositInput !== undefined ? toPence(depositInput) : null;

  if (rentPence === null || rentPence <= 0) {
    return {
      hasRent: false,
      depositPence,
      annualPence: null,
      capWeeks: null,
      capPence: null,
      hasFraction: false,
      overCap: false,
      excessPence: 0
    };
  }

  const annualPence = rentPeriod === 'weekly' ? rentPence * 52 : rentPence * 12;
  const capWeeks = annualPence >= ANNUAL_THRESHOLD_PENCE ? 6 : 5;
  // Exact Schedule 1 ceiling in pence: floor(annualPence * capWeeks / 52)
  const numerator = annualPence * capWeeks;
  const capPence = Math.floor(numerator / 52);
  const hasFraction = numerator % 52 !== 0;

  let overCap = false;
  let excessPence = 0;
  if (depositPence !== null && depositPence > 0) {
    overCap = depositPence * 52 > numerator;
    excessPence = overCap ? Math.max(0, depositPence - capPence) : 0;
  }

  return {
    hasRent: true,
    rentPence,
    rentPeriod,
    depositPence,
    annualPence,
    capWeeks,
    capPence,
    hasFraction,
    overCap,
    excessPence
  };
}

function calculateProtection(paidDateIso, protectionStatus, protectedDateIso, scheme, prescribedServed, todayIso) {
  const paidTs = parseIsoDateUtc(paidDateIso);
  const protectedTs = parseIsoDateUtc(protectedDateIso);
  const todayTs = parseIsoDateUtc(todayIso) ?? Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());

  if (paidTs === null) {
    return {
      hasPaidDate: false,
      deadlineTs: null,
      daysElapsed: null,
      daysLate: 0,
      lateProtection: false,
      unprotectedAfterDeadline: false,
      missingPi: protectionStatus === 'protected' && prescribedServed === 'no',
      protectionBreach: false,
      needsCheck: protectionStatus === 'unsure' || (protectionStatus === 'protected' && prescribedServed === 'unsure')
    };
  }

  // Housing Act 2004 s.213: "within the period of 30 days beginning with the date on which the deposit is received"
  // Day 1 = receipt date, so Day 30 = receipt date + 29 calendar days.
  const deadlineTs = addUtcDays(paidTs, 29);
  const daysElapsed = Math.floor((todayTs - paidTs) / MS_PER_DAY) + 1;
  const daysRemaining = Math.floor((deadlineTs - todayTs) / MS_PER_DAY);

  let protectedDayNumber = null;
  let daysLate = 0;
  let lateProtection = false;
  let unprotectedAfterDeadline = false;
  let missingPi = false;

  if (protectionStatus === 'protected') {
    if (protectedTs !== null) {
      protectedDayNumber = Math.floor((protectedTs - paidTs) / MS_PER_DAY) + 1;
      if (protectedTs > deadlineTs) {
        lateProtection = true;
        daysLate = Math.floor((protectedTs - deadlineTs) / MS_PER_DAY);
      }
    }
    if (prescribedServed === 'no') {
      missingPi = true;
    }
  } else if (protectionStatus === 'unprotected') {
    if (todayTs > deadlineTs) {
      unprotectedAfterDeadline = true;
      daysLate = Math.floor((todayTs - deadlineTs) / MS_PER_DAY);
    }
  } else {
    // Unsure status: if deadline has already passed, tenant should urgently verify protection
    if (todayTs > deadlineTs) {
      daysLate = Math.floor((todayTs - deadlineTs) / MS_PER_DAY);
    }
  }

  const protectionBreach = lateProtection || unprotectedAfterDeadline || missingPi;
  const needsCheck = !protectionBreach && (
    protectionStatus === 'unsure' ||
    (protectionStatus === 'unprotected' && todayTs <= deadlineTs) ||
    (protectionStatus === 'protected' && (protectedTs === null || prescribedServed === 'unsure' || !scheme))
  );

  return {
    hasPaidDate: true,
    paidTs,
    deadlineTs,
    daysElapsed,
    daysRemaining,
    protectedTs,
    protectedDayNumber,
    daysLate,
    lateProtection,
    unprotectedAfterDeadline,
    missingPi,
    protectionBreach,
    needsCheck,
    scheme: scheme || '',
    protectionStatus,
    prescribedServed
  };
}

function evaluateAudit(state, todayIso) {
  const cap = calculateDepositCap(state.rentAmount, state.rentPeriod, state.depositAmount);
  const prot = calculateProtection(
    state.paidDate,
    state.protectionStatus,
    state.protectedDate,
    state.scheme,
    state.prescribedServed,
    todayIso
  );

  const hasDeposit = cap.depositPence !== null && cap.depositPence > 0;
  const hasAny = cap.hasRent || hasDeposit || prot.hasPaidDate;

  const findings = [];
  if (cap.overCap) {
    findings.push(
      `Deposit exceeds the ${cap.capWeeks}-week statutory cap (${formatPence(cap.capPence)}) by ${formatPence(cap.excessPence)}. The excess is a prohibited payment under the Tenant Fees Act 2019.`
    );
  } else if (cap.hasRent && hasDeposit) {
    findings.push(
      `Deposit (${formatPence(cap.depositPence)}) is within the ${cap.capWeeks}-week statutory cap of ${formatPence(cap.capPence)}.`
    );
  }

  if (prot.lateProtection) {
    findings.push(
      `Protected on Day ${prot.protectedDayNumber} (${formatUkDate(prot.protectedTs)}), which is ${prot.daysLate} day${prot.daysLate === 1 ? '' : 's'} after the 30-day deadline (${formatUkDate(prot.deadlineTs)}).`
    );
  } else if (prot.unprotectedAfterDeadline) {
    findings.push(
      `30-day statutory deadline (${formatUkDate(prot.deadlineTs)}) passed ${prot.daysLate} day${prot.daysLate === 1 ? '' : 's'} ago without protection.`
    );
  } else if (prot.hasPaidDate && prot.protectionStatus === 'unprotected') {
    findings.push(
      `Not yet protected — statutory Day 30 deadline is ${formatUkDate(prot.deadlineTs)} (${Math.max(0, prot.daysRemaining)} day${prot.daysRemaining === 1 ? '' : 's'} remaining).`
    );
  } else if (prot.hasPaidDate && prot.protectionStatus === 'protected' && prot.protectedTs !== null) {
    findings.push(
      `Protected on Day ${prot.protectedDayNumber} (${formatUkDate(prot.protectedTs)}), within the 30-day deadline (${formatUkDate(prot.deadlineTs)}).`
    );
  } else if (prot.hasPaidDate && prot.protectionStatus === 'unsure') {
    findings.push(
      prot.daysLate > 0
        ? `30-day deadline (${formatUkDate(prot.deadlineTs)}) has passed — request written proof of protection and Prescribed Information.`
        : `30-day statutory deadline is ${formatUkDate(prot.deadlineTs)} — confirm scheme certificate and Prescribed Information.`
    );
  }

  if (prot.missingPi) {
    findings.push(
      'Prescribed Information was not served within 30 days — a statutory breach under Housing Act 2004 s.213(6) even if the money was protected on time.'
    );
  } else if (prot.protectionStatus === 'protected' && prot.prescribedServed === 'unsure') {
    findings.push(
      'Prescribed Information status is unconfirmed — check your tenancy emails or paperwork for the scheme certificate and terms.'
    );
  }

  if (cap.overCap || prot.protectionBreach) {
    findings.push(
      'A valid Section 21 notice generally cannot be served while an unlawful excess deposit or a deposit protection breach remains unremedied.'
    );
  }

  let tone = 'neutral';
  let badge = 'Ready';
  let headline = 'Enter rent, deposit, or payment date';
  let lead = 'Your figures stay strictly in this browser. Select a sample above to preview an audit immediately.';

  if (hasAny) {
    if (cap.overCap && prot.protectionBreach) {
      tone = 'breach';
      badge = 'Multiple breaches';
      headline = 'Excess deposit & 30-day protection breach';
      lead = `Prohibited excess of ${formatPence(cap.excessPence)} plus non-compliance with Housing Act 2004 deposit protection rules.`;
    } else if (cap.overCap) {
      tone = 'breach';
      badge = 'Cap breach';
      headline = `Deposit exceeds ${cap.capWeeks}-week legal cap`;
      lead = `Excess of ${formatPence(cap.excessPence)} is a prohibited payment under the Tenant Fees Act 2019 and must be refunded.`;
    } else if (prot.protectionBreach) {
      tone = 'breach';
      badge = 'Protection breach';
      headline = '30-day statutory protection rule missed';
      lead = 'Under Housing Act 2004 s.214, a court can order return/protection of the deposit plus 1× to 3× compensation.';
    } else if (prot.needsCheck || (cap.hasRent && !hasDeposit) || (!cap.hasRent && hasDeposit)) {
      tone = 'warn';
      badge = 'Check needed';
      headline = 'Confirmation needed to complete audit';
      lead = 'Some figures or protection details are unconfirmed — use the enquiry letter to request written verification.';
    } else {
      tone = 'pass';
      badge = 'Compliant';
      headline = 'Within cap & 30-day rules met';
      lead = 'Based on the figures entered, the deposit meets the statutory cap and 30-day protection rules.';
    }
  }

  return { cap, prot, hasAny, hasDeposit, tone, badge, headline, lead, findings };
}

function buildEnquiryLetter(state, audit, todayIso) {
  const tenant = (state.tenantName || '').trim() || '[Your Full Name]';
  const landlord = (state.landlordName || '').trim() || '[Landlord / Letting Agent Name]';
  const property = (state.propertyAddress || '').trim() || '[Rental Property Address]';
  const dateLabel = formatUkDate(parseIsoDateUtc(todayIso) ?? Date.now());
  const { cap, prot } = audit;

  const lines = [
    `Date: ${dateLabel}`,
    `To: ${landlord}`,
    `Property: ${property}`,
    ''
  ];

  const hasCapIssue = cap.overCap;
  const hasProtIssue = prot.protectionBreach;
  const hasUnsureProt = prot.hasPaidDate && prot.protectionStatus !== 'protected';

  let subject = 'Subject: Tenancy Deposit Verification Request';
  if (hasCapIssue && (hasProtIssue || hasUnsureProt)) {
    subject = 'Subject: Formal Notice — Excess Tenancy Deposit Refund & Deposit Protection Enquiry';
  } else if (hasCapIssue) {
    subject = 'Subject: Formal Request for Refund of Prohibited Excess Tenancy Deposit (Tenant Fees Act 2019)';
  } else if (hasProtIssue) {
    subject = 'Subject: Formal Notice — Late / Missing Tenancy Deposit Protection (Housing Act 2004)';
  } else if (hasUnsureProt || (prot.protectionStatus === 'protected' && prot.prescribedServed !== 'yes')) {
    subject = 'Subject: Request for Tenancy Deposit Scheme Reference & Prescribed Information';
  }

  lines.push(subject, '', `Dear ${landlord},`, '');
  lines.push(`I am writing regarding the tenancy deposit for ${property}.`, '');

  if (hasCapIssue) {
    const periodWord = cap.rentPeriod === 'weekly' ? 'weekly' : 'monthly';
    lines.push(
      `1. Statutory Deposit Cap (Tenant Fees Act 2019, Schedule 1)`,
      `Based on the ${periodWord} rent of ${formatPence(cap.rentPence)} (annual rent of ${formatPence(cap.annualPence)}), the legal maximum tenancy deposit is capped at ${cap.capWeeks} weeks' rent (${formatPence(cap.capPence)}).`,
      `As ${formatPence(cap.depositPence)} was paid/requested, there is an excess of ${formatPence(cap.excessPence)}, which constitutes a prohibited payment under the Tenant Fees Act 2019.`,
      `Please refund the excess sum of ${formatPence(cap.excessPence)} within 14 days and confirm in writing once processed.`,
      ''
    );
  }

  if (hasProtIssue || hasUnsureProt || (prot.protectionStatus === 'protected' && prot.prescribedServed !== 'yes')) {
    const itemNum = hasCapIssue ? '2' : '1';
    lines.push(`${itemNum}. Tenancy Deposit Protection & Prescribed Information (Housing Act 2004, ss. 213–214)`);
    if (prot.hasPaidDate) {
      lines.push(
        `The deposit${audit.hasDeposit ? ` of ${formatPence(cap.depositPence)}` : ''} was received on ${formatUkDate(prot.paidTs)}, giving a 30-day statutory deadline of ${formatUkDate(prot.deadlineTs)}.`
      );
    }
    if (prot.lateProtection) {
      lines.push(
        `According to my records, the deposit was protected on ${formatUkDate(prot.protectedTs)} (Day ${prot.protectedDayNumber}, ${prot.daysLate} day${prot.daysLate === 1 ? '' : 's'} after the statutory deadline).`
      );
    } else if (prot.unprotectedAfterDeadline) {
      lines.push(
        `The 30-day statutory deadline has passed and I have not received confirmation that the deposit is protected in a government-approved scheme (DPS, TDS, or MyDeposits).`
      );
    } else if (prot.missingPi) {
      lines.push(
        `Although the deposit has been registered, the statutory Prescribed Information has not been served within the 30-day window.`
      );
    } else {
      lines.push(
        `Please confirm in writing which government-approved scheme (DPS, TDS, or MyDeposits) holds the deposit, provide the deposit protection reference/certificate, and supply the Prescribed Information.`
      );
    }
    if (hasProtIssue) {
      lines.push(
        `Under section 214 of the Housing Act 2004, failure to comply within 30 days entitles a tenant to apply to the County Court for return or protection of the deposit plus statutory compensation of 1× to 3× the deposit amount${audit.hasDeposit ? ` (${formatPence(cap.depositPence)} to ${formatPence(cap.depositPence * 3)})` : ''}.`
      );
    }
    lines.push(
      'Please reply within 14 days with your proposals to resolve this matter without formal proceedings.',
      ''
    );
  } else if (!hasCapIssue) {
    lines.push(
      `Please confirm our tenancy deposit record for our files, including the scheme name${prot.scheme ? ` (${prot.scheme})` : ''}, deposit protection reference number, and confirmation that the Prescribed Information has been served.`,
      ''
    );
  }

  lines.push('Yours faithfully,', '', tenant);
  return lines.join('\n');
}

function defaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    rentAmount: '',
    rentPeriod: 'monthly',
    depositAmount: '',
    paidDate: '',
    protectionStatus: 'unsure',
    protectedDate: '',
    scheme: '',
    prescribedServed: 'unsure',
    tenantName: '',
    landlordName: '',
    propertyAddress: ''
  };
}

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastText = el('toastText');
  const toastUndo = el('toastUndo');
  let toastTimer = 0;
  let undoSnapshot = null;

  function showToast(message, durationMs = 1800, undoHandler = null) {
    if (!toast || !toastText) return;
    clearTimeout(toastTimer);
    toastText.textContent = String(message ?? '');
    if (undoHandler && toastUndo) {
      toastUndo.hidden = false;
      toast.classList.add('has-undo');
      toastUndo.onclick = () => {
        clearTimeout(toastTimer);
        hideToast();
        undoHandler();
      };
    } else if (toastUndo) {
      toastUndo.hidden = true;
      toast.classList.remove('has-undo');
      toastUndo.onclick = null;
    }
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(hideToast, durationMs);
  }

  function hideToast() {
    if (!toast) return;
    toast.classList.remove('show', 'has-undo');
    if (toastUndo) {
      toastUndo.hidden = true;
      toastUndo.onclick = null;
    }
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }

  function showFatalFallback() {
    const banner = el('fatalFallback');
    if (banner) banner.hidden = false;
  }

  window.addEventListener('error', showFatalFallback);
  window.addEventListener('unhandledrejection', showFatalFallback);

  const verNode = el('version');
  if (verNode) {
    verNode.textContent = '';
    const rel = document.createTextNode((typeof RELEASE === 'string' ? RELEASE : 'v001') + ' · Beta ');
    const authorSpan = document.createElement('span');
    authorSpan.textContent = 'by TaiOne';
    verNode.append(rel, authorSpan);
  }

  function translate() {
    const code = 'en';
    const t = messages[code];
    document.documentElement.lang = code;
    document.documentElement.dir = 'ltr';
    el('help')?.setAttribute('aria-label', t.help);
    el('close')?.setAttribute('aria-label', t.close);
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (t[key]) node.textContent = t[key];
    }
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'uk-deposit-check', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
  }

  function loadState() {
    const base = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      if (typeof parsed.rentAmount === 'string') base.rentAmount = parsed.rentAmount;
      if (parsed.rentPeriod === 'monthly' || parsed.rentPeriod === 'weekly') base.rentPeriod = parsed.rentPeriod;
      if (typeof parsed.depositAmount === 'string') base.depositAmount = parsed.depositAmount;
      if (typeof parsed.paidDate === 'string') base.paidDate = parsed.paidDate;
      if (['protected', 'unprotected', 'unsure'].includes(parsed.protectionStatus)) base.protectionStatus = parsed.protectionStatus;
      if (typeof parsed.protectedDate === 'string') base.protectedDate = parsed.protectedDate;
      if (['', 'DPS', 'TDS', 'MyDeposits'].includes(parsed.scheme)) base.scheme = parsed.scheme;
      if (['yes', 'no', 'unsure'].includes(parsed.prescribedServed)) base.prescribedServed = parsed.prescribedServed;
      if (typeof parsed.tenantName === 'string') base.tenantName = parsed.tenantName;
      if (typeof parsed.landlordName === 'string') base.landlordName = parsed.landlordName;
      if (typeof parsed.propertyAddress === 'string') base.propertyAddress = parsed.propertyAddress;
    } catch {}
    return base;
  }

  function saveState(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...next, schemaVersion: SCHEMA_VERSION }));
    } catch {}
  }

  let state = loadState();

  function todayIsoLocal() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function isoOffsetDays(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  window.hasUserInput = () => Boolean(
    state.rentAmount || state.depositAmount || state.paidDate ||
    state.tenantName || state.landlordName || state.propertyAddress
  );

  function syncInputsFromState() {
    el('rentAmount').value = state.rentAmount;
    el('depositAmount').value = state.depositAmount;
    el('paidDate').value = state.paidDate;
    el('protectedDate').value = state.protectedDate;
    el('scheme').value = state.scheme;
    el('tenantName').value = state.tenantName;
    el('landlordName').value = state.landlordName;
    el('propertyAddress').value = state.propertyAddress;

    el('periodMonthly').setAttribute('aria-pressed', String(state.rentPeriod === 'monthly'));
    el('periodWeekly').setAttribute('aria-pressed', String(state.rentPeriod === 'weekly'));

    el('statusProtected').setAttribute('aria-pressed', String(state.protectionStatus === 'protected'));
    el('statusUnprotected').setAttribute('aria-pressed', String(state.protectionStatus === 'unprotected'));
    el('statusUnsure').setAttribute('aria-pressed', String(state.protectionStatus === 'unsure'));

    el('piYes').setAttribute('aria-pressed', String(state.prescribedServed === 'yes'));
    el('piNo').setAttribute('aria-pressed', String(state.prescribedServed === 'no'));
    el('piUnsure').setAttribute('aria-pressed', String(state.prescribedServed === 'unsure'));

    el('protectionDetails').hidden = state.protectionStatus !== 'protected';
  }

  function render() {
    const todayIso = todayIsoLocal();
    const audit = evaluateAudit(state, todayIso);
    const { cap, prot } = audit;

    el('annualRentOut').textContent = cap.hasRent ? formatPence(cap.annualPence) : '—';
    el('capTierOut').textContent = cap.hasRent ? `${cap.capWeeks} weeks` : '—';
    el('capAmountOut').textContent = cap.hasRent ? formatPence(cap.capPence) : '—';
    if (!cap.hasRent || !audit.hasDeposit) {
      el('capDiffOut').textContent = '—';
    } else if (cap.overCap) {
      el('capDiffOut').textContent = `+${formatPence(cap.excessPence)} over`;
    } else {
      el('capDiffOut').textContent = 'Within cap';
    }

    el('deadlineOut').textContent = prot.hasPaidDate ? formatUkDate(prot.deadlineTs) : '—';
    if (!prot.hasPaidDate) {
      el('timingOut').textContent = '—';
    } else if (prot.protectionStatus === 'protected' && prot.protectedTs !== null) {
      el('timingOut').textContent = prot.lateProtection
        ? `Day ${prot.protectedDayNumber} (${prot.daysLate}d late)`
        : `Day ${prot.protectedDayNumber} (on time)`;
    } else if (prot.protectionStatus === 'protected') {
      el('timingOut').textContent = 'Enter protected date';
    } else if (prot.daysLate > 0) {
      el('timingOut').textContent = `${prot.daysLate}d past deadline`;
    } else {
      el('timingOut').textContent = `${Math.max(0, prot.daysRemaining)}d remaining`;
    }

    const banner = el('verdictBanner');
    banner.dataset.tone = audit.tone;
    el('verdictBadge').textContent = audit.badge;
    el('verdictHeadline').textContent = audit.headline;
    el('verdictLead').textContent = audit.lead;

    el('metricCap').textContent = cap.hasRent ? formatPence(cap.capPence) : '—';
    el('metricCapNote').textContent = cap.hasRent
      ? `${cap.capWeeks} wks · ${formatPence(cap.annualPence)}/yr${cap.hasFraction ? ' (floored to 1p)' : ''}`
      : '5 wks < £50k/yr · 6 wks ≥ £50k/yr';

    if (cap.hasRent && audit.hasDeposit) {
      el('metricExcess').textContent = cap.overCap ? formatPence(cap.excessPence) : '£0.00';
      el('metricExcessNote').textContent = cap.overCap ? 'Prohibited payment (refund due)' : 'Compliant with Schedule 1';
    } else {
      el('metricExcess').textContent = '—';
      el('metricExcessNote').textContent = 'Rounded down to nearest penny';
    }

    el('metricDeadline').textContent = prot.hasPaidDate ? formatUkDate(prot.deadlineTs) : '—';
    el('metricDeadlineNote').textContent = prot.hasPaidDate
      ? '30 days from receipt (Day 1 = paid date)'
      : 'Day 1 = receipt date (s.213)';

    if (prot.protectionBreach && audit.hasDeposit) {
      el('metricPenalty').textContent = `${formatPence(cap.depositPence)}–${formatPence(cap.depositPence * 3)}`;
      el('metricPenaltyNote').textContent = '1× to 3× deposit (Housing Act s.214)';
    } else if (prot.protectionBreach) {
      el('metricPenalty').textContent = '1×–3× deposit';
      el('metricPenaltyNote').textContent = 'Enter deposit to calculate £ range';
    } else if (prot.needsCheck && prot.hasPaidDate) {
      el('metricPenalty').textContent = 'Pending check';
      el('metricPenaltyNote').textContent = '1×–3× applies if deadline missed';
    } else if (prot.hasPaidDate && prot.protectionStatus === 'protected') {
      el('metricPenalty').textContent = 'Not triggered';
      el('metricPenaltyNote').textContent = 'Protection & PI within 30 days';
    } else {
      el('metricPenalty').textContent = '—';
      el('metricPenaltyNote').textContent = '1× to 3× deposit if rules missed';
    }

    const list = el('findingsList');
    list.replaceChildren();
    for (const item of audit.findings) {
      const li = document.createElement('li');
      li.textContent = item;
      list.append(li);
    }

    let focusLabel = 'Verification draft';
    if (cap.overCap && prot.protectionBreach) focusLabel = 'Excess refund + s.214 breach';
    else if (cap.overCap) focusLabel = 'Excess refund request';
    else if (prot.protectionBreach) focusLabel = '30-day breach notice';
    el('letterFocus').textContent = focusLabel;
    el('letterPreview').value = buildEnquiryLetter(state, audit, todayIso);
  }

  function updateField(patch) {
    state = { ...state, ...patch };
    saveState(state);
    syncInputsFromState();
    render();
  }

  el('rentAmount').oninput = e => updateField({ rentAmount: e.target.value });
  el('depositAmount').oninput = e => updateField({ depositAmount: e.target.value });
  el('paidDate').oninput = e => updateField({ paidDate: e.target.value });
  el('protectedDate').oninput = e => updateField({ protectedDate: e.target.value });
  el('scheme').onchange = e => updateField({ scheme: e.target.value });
  el('tenantName').oninput = e => updateField({ tenantName: e.target.value });
  el('landlordName').oninput = e => updateField({ landlordName: e.target.value });
  el('propertyAddress').oninput = e => updateField({ propertyAddress: e.target.value });

  el('periodMonthly').onclick = () => updateField({ rentPeriod: 'monthly' });
  el('periodWeekly').onclick = () => updateField({ rentPeriod: 'weekly' });

  el('statusProtected').onclick = () => updateField({ protectionStatus: 'protected' });
  el('statusUnprotected').onclick = () => updateField({ protectionStatus: 'unprotected' });
  el('statusUnsure').onclick = () => updateField({ protectionStatus: 'unsure' });

  el('piYes').onclick = () => updateField({ prescribedServed: 'yes' });
  el('piNo').onclick = () => updateField({ prescribedServed: 'no' });
  el('piUnsure').onclick = () => updateField({ prescribedServed: 'unsure' });

  el('presetBreach').onclick = () => {
    updateField({
      rentAmount: '1500',
      rentPeriod: 'monthly',
      depositAmount: '2100',
      paidDate: isoOffsetDays(-45),
      protectionStatus: 'protected',
      protectedDate: isoOffsetDays(-6),
      scheme: 'DPS',
      prescribedServed: 'no'
    });
    showToast('Loaded over-cap & late sample');
  };

  el('presetSixWeek').onclick = () => {
    updateField({
      rentAmount: '4500',
      rentPeriod: 'monthly',
      depositAmount: '6000',
      paidDate: isoOffsetDays(-12),
      protectionStatus: 'unsure',
      protectedDate: '',
      scheme: '',
      prescribedServed: 'unsure'
    });
    showToast('Loaded £50k+ (6-week) sample');
  };

  el('presetCompliant').onclick = () => {
    updateField({
      rentAmount: '1400',
      rentPeriod: 'monthly',
      depositAmount: '1600',
      paidDate: isoOffsetDays(-20),
      protectionStatus: 'protected',
      protectedDate: isoOffsetDays(-14),
      scheme: 'TDS',
      prescribedServed: 'yes'
    });
    showToast('Loaded compliant sample');
  };

  el('clearAll').onclick = () => {
    undoSnapshot = { ...state };
    state = defaultState();
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    syncInputsFromState();
    render();
    showToast('Cleared all inputs', 4500, () => {
      if (!undoSnapshot) return;
      state = undoSnapshot;
      undoSnapshot = null;
      saveState(state);
      syncInputsFromState();
      render();
      showToast('Restored inputs');
    });
  };

  el('copyLetter').onclick = async () => {
    const text = el('letterPreview').value;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        showToast('Enquiry letter copied');
        return;
      }
    } catch {}
    const box = el('letterPreview');
    box.focus();
    box.select();
    try {
      document.execCommand('copy');
      showToast('Enquiry letter copied');
    } catch {
      showToast('Select and copy the letter text');
    }
  };

  el('shareAudit').onclick = async () => {
    const audit = evaluateAudit(state, todayIsoLocal());
    const { cap, prot } = audit;
    const summaryLines = [
      'UK Deposit Cap Auditor (GB / England)',
      `Verdict: ${audit.headline}`,
      cap.hasRent ? `Legal cap: ${formatPence(cap.capPence)} (${cap.capWeeks} weeks on ${formatPence(cap.annualPence)}/yr)` : null,
      cap.overCap ? `Over-cap prohibited excess: ${formatPence(cap.excessPence)}` : null,
      prot.hasPaidDate ? `30-day protection deadline: ${formatUkDate(prot.deadlineTs)}` : null,
      'Check your deposit locally: https://peterkuo.github.io/uk-deposit-check/'
    ].filter(Boolean).join('\n');

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'UK Deposit Cap Auditor', text: summaryLines });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryLines);
        showToast('Audit summary copied');
        return;
      }
    } catch {}
    showToast('Unable to share on this browser');
  };

  el('recoverReset').onclick = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    state = defaultState();
    syncInputsFromState();
    render();
    const banner = el('fatalFallback');
    if (banner) banner.hidden = true;
  };

  el('help').onclick = () => dialog.showModal();
  document.addEventListener('keydown', e => {
    if (e.key === '?' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) && !dialog.open) {
      e.preventDefault();
      dialog.showModal();
    }
  });

  translate();
  syncInputsFromState();
  render();
}

if (typeof module !== 'undefined') {
  module.exports = {
    calculateDepositCap,
    calculateProtection,
    evaluateAudit,
    buildEnquiryLetter,
    parseIsoDateUtc,
    formatUkDate,
    formatPence
  };
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
