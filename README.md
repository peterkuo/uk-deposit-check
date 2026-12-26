# UK Deposit Cap Auditor

Live site: <https://peterkuo.github.io/uk-deposit-check/> · [Public Directory](https://peterkuo.github.io/webApps/)

An offline-first statutory checker for residential tenancy deposits in **England (GB)**. Verify the **5-week / 6-week deposit cap** under the **Tenant Fees Act 2019**, check the **30-day deposit protection and Prescribed Information deadline** across **DPS**, **TDS**, and **MyDeposits** under the **Housing Act 2004**, and draft a formal landlord/agent enquiry letter completely locally in your browser.

> **Disclaimer:** Local calculation only — indicative reference under the Tenant Fees Act 2019 (Schedule 1) & Housing Act 2004 (ss. 213–214) for England, not formal legal advice.

## Key features

- **Deposit cap formula (Tenant Fees Act 2019, Schedule 1):** Calculates annual rent (`monthly × 12` or `weekly × 52`), selects the 5-week (`< £50,000/yr`) or 6-week (`≥ £50,000/yr`) tier, computes `annual ÷ 52 × weeks` floored to the nearest penny, and flags any prohibited excess payment.
- **30-day statutory protection check (Housing Act 2004, ss. 213–214):** Calculates Day 30 beginning with the receipt date (`paid date + 29 calendar days`), checks late or missing protection across DPS / TDS / MyDeposits, checks Prescribed Information status, notes Section 21 restrictions, and shows the statutory `1× to 3×` deposit compensation range.
- **Tailored enquiry letter:** Automatically adapts to excess refund requests, missed 30-day protection / Prescribed Information breaches, or written verification requests, ready to copy in one tap.
- **100% local & offline:** All calculations, dates, and optional names/addresses stay in `localStorage` in your browser. Works offline and as a standalone single-file HTML download (`Ctrl+S` / `⌘S` or `? → Download offline HTML`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/uk-deposit-check/`. The request uses a fixed title and a random cache buster, and excludes URL parameters, fragments, user inputs, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy; use **? → Check for updates and install** to upgrade it. To keep a fixed copy, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML**.

For iPhone and iPad, use Safari's Share menu → **Add to Home Screen**. For Android phones and tablets, open Chrome's menu → **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
