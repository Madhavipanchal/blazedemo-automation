function maskCard(cardNumber) {
  if (typeof cardNumber !== 'string' || !/^\d+$/.test(cardNumber)) {
    throw new Error('Card number must be a string containing digits only.');
  }

  const visibleDigits = cardNumber.slice(-4);
  return `${'*'.repeat(cardNumber.length - visibleDigits.length)}${visibleDigits}`;
}

module.exports = { maskCard };
