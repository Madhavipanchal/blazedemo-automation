const fs = require('node:fs');
const path = require('node:path');
const { test: base, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { FlightsPage } = require('../pages/FlightsPage');
const { PurchasePage } = require('../pages/PurchasePage');
const { ConfirmationPage } = require('../pages/ConfirmationPage');
const { formatLocalTimestamp, sanitizeFileName } = require('../utils/checkStep');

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
  },
  failureEvidence: [async ({}, use, testInfo) => {
    const attachments = testInfo.attachments;
    const originalPush = attachments.push;
    attachments.push = (...newAttachments) => {
      const renamedAttachments = newAttachments.map((attachment) => {
        if (
          attachment.name !== 'video'
          || attachment.contentType !== 'video/webm'
          || testInfo.status === testInfo.expectedStatus
          || typeof attachment.path !== 'string'
          || !fs.existsSync(attachment.path)
        ) {
          return attachment;
        }

        const projectName = sanitizeFileName(testInfo.project.name);
        const fileName = `${sanitizeFileName(testInfo.title)}_${projectName}_${formatLocalTimestamp()}.webm`;
        const renamedPath = path.join(path.dirname(attachment.path), fileName);
        fs.renameSync(attachment.path, renamedPath);
        return { ...attachment, name: fileName, path: renamedPath };
      });

      return originalPush(
        ...renamedAttachments.filter((attachment) => attachment.name !== 'trace')
      );
    };

    await use();
  }, { auto: true }]
});

module.exports = { test, expect };
