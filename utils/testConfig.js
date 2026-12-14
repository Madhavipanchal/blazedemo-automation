function getCardDetails() {
  const cardDetails = {
    CARD_NUMBER: process.env.CARD_NUMBER,
    CARD_MONTH: process.env.CARD_MONTH,
    CARD_YEAR: process.env.CARD_YEAR,
    NAME_ON_CARD: process.env.NAME_ON_CARD
  };

  for (const [name, value] of Object.entries(cardDetails)) {
    if (!value || value.trim() === '') {
      throw new Error(`Missing required environment variable: ${name}`);
    }
  }

  return cardDetails;
}

module.exports = { getCardDetails };
