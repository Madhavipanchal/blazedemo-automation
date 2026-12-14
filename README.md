# BlazeDemo Flight Booking: QA Automation Assessment

Automated end-to-end test that books the cheapest Boston to London flight on https://blazedemo.com and validates the booking.

## Overview

The test searches flights, finds the cheapest one dynamically, purchases it, and validates the confirmation page. It follows the Page Object Model and produces an Allure report.

**Expected result on the current site: the test FAILS on purpose.** BlazeDemo shows values that do not match the selected flight (see [Findings about the demo site](#findings-about-the-demo-site)). The framework reports each mismatch as a separate failed check instead of hiding it. A green run would mean the site behaves correctly.

## Tech stack

- Playwright Test, JavaScript (CommonJS)
- Allure report (`allure-playwright`, `allure-commandline`)
- dotenv for environment settings

## Prerequisites

- Node.js 18 or higher and npm
- Java 11 or higher (required by Allure to generate the report)
- Microsoft Edge and Google Chrome installed (the tests use the installed browsers)
- Git

## Setup

```bash
git clone https://github.com/Madhavipanchal/blazedemo-automation.git
cd blazedemo-automation
npm install
```

Copy `.env.example` to `.env` and adjust the values:

| Variable | Purpose |
|---|---|
| `BASE_URL` | Site under test |
| `HEADLESS` | `false` shows the browser window, anything else runs headless |
| `CARD_NUMBER`, `CARD_MONTH`, `CARD_YEAR`, `NAME_ON_CARD` | Dummy payment details (see Sensitive data handling) |

`.env` is gitignored and never committed.

## Run

| Command | What it does |
|---|---|
| `npm test` | Runs on Edge and Chrome, one after the other |
| `npm run test:edge` | Microsoft Edge only |
| `npm run test:chrome` | Google Chrome only |
| `npx playwright test --headed` | Shows the browser window |
| `npx playwright test --retries=0` | Single attempt, cleaner report |

## Report

```bash
npm run report
```

This generates the Allure report and opens it in the browser. Delete old results before a fresh run (PowerShell):

```powershell
Remove-Item -Recurse -Force allure-results, allure-report, test-results, playwright-report -ErrorAction SilentlyContinue
```

What the report shows:

- Three page steps (Search flights, Purchase, Confirmation). Each check is a nested step, red on failure, and a page step is red if any of its checks failed.
- Tables: "Available flights", "Price comparison" and "Booking details".
- One screenshot per page that has a failure, taken at the first failure on that page and named `<Page-name>_<browser>_<date>_<time>.png`.
- One video per failed test and a Playwright trace (`retain-on-failure`).
- Console logs appear in the stdout section. Card numbers are always masked.
- The "Product defects" category is Allure's default label for failed assertions. It is not customised.

## Folder structure

```text
pages/          Page objects: locators and actions only, no assertions
fixtures/       Playwright fixture that provides the page objects and attaches the failure video
tests/          booking.spec.js: the scenario and all assertions
test-data/      bookingData.json: route and passenger data
utils/          Helpers: logger, price parser, card masking, env config, deferred check steps
```

## Scenario coverage

| Assessment validation | How it is checked |
|---|---|
| 1. At least one flight is available | Assertion on the number of flight rows |
| 2. Cheapest flight identified correctly | Prices are parsed to numbers, the cheapest is chosen by numeric comparison, then asserted against the minimum |
| 3. Booking ID is generated | Read from the page, must be non-empty and numeric. Never compared with a fixed value |
| 4. Amount matches the selected flight price | Confirmation amount must equal the flight price, or the flight price plus arbitrary fees and taxes (calculated at runtime) |

Additional checks:

- Confirmation URL contains `confirmation.php`
- Checkout total equals checkout price plus arbitrary fees and taxes
- Purchase page shows the selected airline and flight number
- Price on the purchase page matches the flight list price
- Card is shown masked and the full number is never displayed
- Displayed masked card matches the card entered

## Design decisions

**Page Object Model.** Locators and actions live in `pages/`. Assertions live only in the test.

**Dynamic data.** Flights are read from the table at runtime. The cheapest flight is chosen by comparing parsed numbers, because a text comparison would rank "$99" above "$472". The flight row is selected by flight number and price text, never by position, and the table is never sorted. Expected values are read from the pages or calculated, never hardcoded.

**Waiting.** No fixed sleeps. The framework relies on Playwright auto-waiting and web-first assertions.

**Deferred checks.** A normal assertion stops the test at the first failure. The site has several independent mismatches, so those checks run through `checkStep`, which records the failure, marks that step red and lets the test continue. At the end the test fails with one numbered summary of all failed checks. Real crashes, timeouts and the critical checks (URL, heading, Booking ID, card masking) still stop the test immediately.

**Sequential execution (`workers: 1`).** There is one end-to-end scenario, so parallel workers would add nothing. The flow is stateful, because each step depends on the previous page. BlazeDemo is a shared public demo site, and parallel sessions could slow it down and cause flaky failures. Parallelism can be enabled with `workers` once there are more independent tests.

**Retries (`retries: 1`).** The demo site is occasionally slow, so a failed test gets one more attempt. Traces, screenshots and the video are kept on failure, so retries do not hide real problems.

**Configuration.** Environment-specific settings (`BASE_URL`, `HEADLESS`) come from `.env`. Timeouts, retries, workers, browsers and reporters are framework decisions and stay in `playwright.config.js`.

**Sensitive data handling.** The demo site processes no real payments, so the card is a public test number. It is still treated as sensitive. Card details are read from `.env` (gitignored) and are not stored in `test-data/`. The test fails fast if any are missing, and the full card number is never logged or attached to the report, only a masked form. `.env.example` contains dummy values only. In a real project I would use the payment provider's sandbox cards and CI secrets.

## Browsers

The suite runs on Microsoft Edge and Google Chrome through two Playwright projects (`edge` and `chrome`). Both are Chromium-based, so this checks two browsers but not two rendering engines. Playwright's bundled Chromium, Firefox and WebKit would not launch on my managed Windows laptop (Windows Security blocked their executables and dependency checker), so they are not configured. Adding one means adding a project to `playwright.config.js`.

## Findings about the demo site

Observed on 14 Dec 2026. The values stayed the same across the flights I tried manually.

| Area | Expected | Actual |
|---|---|---|
| Checkout price vs flight list | 200.98 (selected flight) | 400.00 |
| Flight shown at checkout | Aer Lingus 9696 (selected) | United UA954 |
| Confirmation amount vs checkout total | 914.76 | 555.00 |
| Confirmation amount vs selected flight price (assignment validation 4) | 200.98, or 715.74 including arbitrary fees and taxes | 555.00 |
| Masked card shown | `xxxxxxxxxxxx3333` | `xxxxxxxxxxxx1111` |

Checkout itself is consistent (400.00 + 514.76 = 914.76), so that check passes.

## Assumptions

1. The assignment does not say whether "selected flight price" includes arbitrary fees and taxes, so the check accepts either the flight price or the flight price plus those fees.
2. The site appears to return fixed values, so failing checks are treated as findings about the site, not framework errors.
3. The site never shows the full card number, so the full number cannot be validated through the UI. The displayed masked card is compared with the masked form of the card entered.
4. Playwright traces, screenshots and videos can show the dummy card number typed into the form. This is acceptable for a public test number. With real or sandbox data I would disable them for the payment step.
5. All passenger and card data is synthetic. No real personal or payment data is used.

## Not implemented

- **Parallel execution.** One stateful scenario on a shared demo site (see Design decisions).
- **CI/CD (Jenkinsfile, GitHub Actions).** Not requested in the assessment. A pipeline would run `npm ci`, run the tests, generate the Allure report and publish it as an artifact, with card values supplied as CI secrets.
- **API or data-driven tests.** The assignment defines one scenario, so a multi-route loop would add complexity without extra coverage.
- **Custom Allure categories.** The default "Product defects" label is accurate here.
- **Firefox and WebKit.** See Browsers.

## Possible improvements

- CI pipeline with report publishing and secrets
- Network interception to prove the checks pass when the site returns consistent values
- Firefox and WebKit projects on a machine where they launch
- Custom Allure categories and environment info