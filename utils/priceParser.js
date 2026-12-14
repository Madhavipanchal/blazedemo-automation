function parsePrice(priceText) {
  if (typeof priceText !== 'string') {
    throw new TypeError('Price must be provided as a string.');
  }

  const trimmedPrice = priceText.trim();
  if (!trimmedPrice) {
    throw new TypeError('Invalid price: empty value');
  }

  const withoutCommas = trimmedPrice.replace(/,/g, '');
  const match = withoutCommas.match(/^\$?\s*(\d+(?:\.\d+)?)\s*(?:USD)?$/i);

  if (!match) {
    throw new TypeError(`Invalid price: ${priceText}`);
  }

  const price = Number(match[1]);
  if (!Number.isFinite(price)) {
    throw new TypeError(`Invalid price: ${priceText}`);
  }

  return price;
}

module.exports = { parsePrice };
