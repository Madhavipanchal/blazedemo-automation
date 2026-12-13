# BlazeDemo QA Automation

## Overview

Initial skeleton for a Playwright assessment that will book the cheapest flight from Boston to London and verify the booking.

## Tech stack

- JavaScript (CommonJS)
- Playwright Test
- Allure

## Prerequisites

- Node.js and npm
- Java, required by Allure Commandline

## Setup

```bash
npm install
npx playwright install
```

## Run

```bash
npm test
```

## Report

```bash
npm run report
```

## Folder structure

```text
pages/          Page object classes and locators
fixtures/       Playwright fixtures for page objects
tests/          Test scenario skeleton
test-data/      Route and synthetic passenger/card data
utils/          Price parsing and logging helpers
```

## Assumptions

- The site is the public BlazeDemo sample at https://blazedemo.com.
- Passenger details are synthetic, and the card number is the required dummy value.
- Home, flight-results, and purchase-form locators were checked against the live site. Confirmation extraction is intentionally unimplemented and its layout has not been verified.
- All passenger and card data is synthetic and provided for the demo site. No real personal or payment data is used. .env is gitignored.

## Design decisions

- Page objects own locators and will own browser actions; assertions belong in tests.
- The test contains only Allure step placeholders until the scenario logic is added.
- Price parsing is isolated in a utility so flight prices can be compared numerically.
- Logger calls are expected during a test so messages can be attached through Playwright's test context.
