function parsePrice(priceText) {
  if (typeof priceText !== 'string') {
    throw new TypeError('Price must be provided as a string.');
  }

  const normalizedPrice = priceText.trim().replace(/[$,\s]/g, '');
  const price = Number(normalizedPrice);

  if (!normalizedPrice || !Number.isFinite(price)) {
    throw new TypeError(`Invalid price: ${priceText}`);
  }

  return price;
}

module.exports = { parsePrice };
