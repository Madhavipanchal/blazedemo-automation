const { defineConfig } = require('@playwright/test');
require('dotenv').config();

module.exports = defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: {
    timeout: 5_000
  },
  retries: 1,
  reporter: [
    ['list'],
    ['allure-playwright', { resultsDir: 'allure-results' }]
  ],
  use: {
    baseURL: 'https://blazedemo.com',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  }
});
