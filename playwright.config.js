const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config();

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60000,
  expect: {
    timeout: 10000
  },
  retries: 1,
  workers: 1,
  use: {
    baseURL: process.env.BASE_URL || 'https://blazedemo.com',
    headless: process.env.HEADLESS !== 'false',
    actionTimeout: 15000,
    navigationTimeout: 30000,
    screenshot: 'off',
    trace: 'retain-on-failure',
    video: 'retain-on-failure'
  },
  reporter: [
    ['list'],
    ['allure-playwright', { detail: false }]
  ],
  projects: [
    {
      name: 'edge',
      use: {
        ...devices['Desktop Edge'],
        channel: 'msedge'
      }
    },
    {
      name: 'chrome',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome'
      }
    }
  ]
});
