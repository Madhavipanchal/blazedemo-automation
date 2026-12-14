const { test } = require('@playwright/test');

const stateByTest = new WeakMap();

class DeferredChecksError extends Error {
  constructor(failures) {
    super(failures
      .map((failure, index) => `${index + 1}. ${failure.name}: ${failure.message}`)
      .join('\n'));
    this.name = 'DeferredChecksError';
  }
}

function getCurrentTestState() {
  const testInfo = test.info();
  let state = stateByTest.get(testInfo);

  if (!state) {
    state = {
      failedChecks: [],
      screenshotPages: new Set(),
      currentPage: null
    };
    stateByTest.set(testInfo, state);
  }

  return state;
}

function formatLocalTimestamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
}

function sanitizeFileName(value) {
  return value
    .replace(/\s+/g, '-')
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '-');
}

function setCurrentPage(pageName, page) {
  getCurrentTestState().currentPage = { name: pageName, page };
}

function getCurrentPage() {
  return getCurrentTestState().currentPage;
}

function hasScreenshotForPage(pageName) {
  return getCurrentTestState().screenshotPages.has(pageName);
}

async function captureFailureScreenshot(pageName, page, maskLocators, unexpected = false) {
  const state = getCurrentTestState();
  if (state.screenshotPages.has(pageName)) {
    return;
  }

  const pageFileName = sanitizeFileName(pageName);
  const projectName = sanitizeFileName(test.info().project.name);
  const failureSuffix = unexpected ? '-unexpected-failure' : '';
  const fileName = `${pageFileName}${failureSuffix}_${projectName}_${formatLocalTimestamp()}.png`;
  const screenshot = await page.screenshot({ mask: maskLocators });

  await test.info().attach(fileName, {
    body: screenshot,
    contentType: 'image/png'
  });
  state.screenshotPages.add(pageName);
}

async function checkStep(pageName, name, page, assertionFn, maskLocators = []) {
  const state = getCurrentTestState();
  state.currentPage = { name: pageName, page };

  try {
    await test.step(name, assertionFn);
  } catch (error) {
    const failure = {
      pageName,
      name,
      message: error instanceof Error ? error.message : String(error)
    };
    state.failedChecks.push(failure);

    try {
      await captureFailureScreenshot(pageName, page, maskLocators);
    } catch (screenshotError) {
      const message = screenshotError instanceof Error
        ? screenshotError.message
        : String(screenshotError);
      failure.message += `\nScreenshot capture failed: ${message}`;
    }
  }
}

async function pageStep(name, fn) {
  try {
    await test.step(name, async () => {
      await fn();
      const failures = getFailedChecks(name);
      if (failures.length > 0) {
        throw new DeferredChecksError(failures);
      }
    });
  } catch (error) {
    if (!(error instanceof DeferredChecksError)) {
      throw error;
    }
  }
}

function getFailedChecks(pageName) {
  const failures = getCurrentTestState().failedChecks;
  return pageName
    ? failures.filter((failure) => failure.pageName === pageName)
    : failures;
}

module.exports = {
  checkStep,
  pageStep,
  getFailedChecks,
  getCurrentPage,
  hasScreenshotForPage,
  captureFailureScreenshot,
  setCurrentPage,
  formatLocalTimestamp,
  sanitizeFileName
};
