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
- Test data lives in test-data/, not in tests or page objects.
- Use dummy card data only (4111111111111111). Never real data.
- No commented-out code or dead code. Clear, consistent naming.
- Log key steps via utils/logger.js and use test.step for the Allure report.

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