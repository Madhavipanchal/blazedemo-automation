# Project: BlazeDemo QA Automation Assessment

## Goal
Automate booking the cheapest Boston -> London flight on https://blazedemo.com
and verify the booking. Stack: Playwright, JavaScript (CommonJS), Allure.

## Rules (from the assessment)
- Page Object Model: locators and actions in pages/, assertions only in tests/.
- No hardcoded waits or sleeps. Use Playwright auto-waiting or explicit waitFor.
- Cheapest flight must be identified dynamically. Prices are parsed to numbers.
- Every validation in the scenario must be a real expect() assertion:
  1. At least one flight is available
  2. Cheapest flight identified correctly
  3. Booking ID is generated
  4. Amount matches the selected flight price

- Use dummy card data only (4111111111111111). Never real data.
- No commented-out code or dead code. Clear, consistent naming.
- Log key steps via utils/logger.js and use test.step for the Allure report.
- playwright.config.js reads environment-specific settings (BASE_URL, HEADLESS, BROWSER_CHANNEL) from .env via dotenv. Never hardcode them or remove dotenv.
- Card data (CARD_NUMBER, CARD_MONTH, CARD_YEAR, NAME_ON_CARD) comes from .env, never from test-data/. Fail fast with a clear error if any is missing. Never log, attach to Allure or print the full card number; only the masked form from utils/maskCard.js.
- .env is never committed. .env.example holds only dummy values (public test card 4111111122223333) with comments.

## Working style
- Do one step at a time and wait for my review before continuing.
- After each change, explain what the code does and why, in simple terms.
  I must be able to defend every line in an interview.
- If unsure about a locator or site behaviour, say so. Do not guess.
  I verify locators with `npx playwright codegen https://blazedemo.com`.
- Suggest a short commit message after each logical step.

## Commands
- npm test        run tests
- npm run report  generate and open the Allure report

## Environment configuration

playwright.config.js reads environment-specific settings (BASE_URL, HEADLESS, BROWSER_CHANNEL) from .env via dotenv.
Never hardcode them or remove dotenv.