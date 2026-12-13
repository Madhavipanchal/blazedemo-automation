const { test: base, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { FlightsPage } = require('../pages/FlightsPage');
const { PurchasePage } = require('../pages/PurchasePage');
const { ConfirmationPage } = require('../pages/ConfirmationPage');

const test = base.extend({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  flightsPage: async ({ page }, use) => {
    await use(new FlightsPage(page));
  },
  purchasePage: async ({ page }, use) => {
    await use(new PurchasePage(page));
  },
  confirmationPage: async ({ page }, use) => {
    await use(new ConfirmationPage(page));
  }
});

module.exports = { test, expect };
