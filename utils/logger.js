function log(level, message) {
  const entry = `[${new Date().toISOString()}] [${String(level).toUpperCase()}] ${message}`;
  console.log(entry);
}

module.exports = { log };
