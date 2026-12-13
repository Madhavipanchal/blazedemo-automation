const { test } = require('@playwright/test');

async function log(level, message) {
  const entry = `[${new Date().toISOString()}] [${String(level).toUpperCase()}] ${message}`;
  console.log(entry);
  await test.info().attach('Log message', {
    body: entry,
    contentType: 'text/plain'
  });
}

module.exports = { log };
