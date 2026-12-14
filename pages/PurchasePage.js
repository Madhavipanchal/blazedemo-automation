const { parsePrice } = require('../utils/priceParser');

class PurchasePage {
  /** Creates the passenger-form locators. */
  constructor(page) {
    this.page = page;
    this.nameInput = page.locator('[name="inputName"]');
    this.addressInput = page.locator('[name="address"]');
    this.cityInput = page.locator('[name="city"]');
    this.stateInput = page.locator('[name="state"]');
    this.zipCodeInput = page.locator('[name="zipCode"]');
    this.cardTypeSelect = page.locator('[name="cardType"]');
    this.creditCardNumberInput = page.locator('[name="creditCardNumber"]');
    this.creditCardMonthInput = page.locator('[name="creditCardMonth"]');
    this.creditCardYearInput = page.locator('[name="creditCardYear"]');
    this.nameOnCardInput = page.locator('[name="nameOnCard"]');
    this.purchaseButton = page.getByRole('button', { name: 'Purchase Flight' });
    this.airlineSummary = page.locator('p').filter({ hasText: /^Airline:/ });
    this.flightNumberSummary = page.locator('p').filter({ hasText: /^Flight Number:/ });
  }

  /** Reads the airline and flight number displayed in the reservation summary. */
  async getFlightDetails() {
    const airlineText = await this.airlineSummary.innerText();
    const flightNumberText = await this.flightNumberSummary.innerText();

    return {
      airline: airlineText.replace(/^Airline:\s*/i, '').trim(),
      flightNumber: flightNumberText.replace(/^Flight Number:\s*/i, '').trim()
    };
  }

  /** Returns the page price, arbitrary fees and taxes, and total cost as numeric values. */
  async getPriceSummary() {
    const priceText = await this.page
      .locator('p')
      .filter({ hasText: /^Price:/ })
      .innerText();
    const arbitraryFeesAndTaxesText = await this.page
      .locator('p')
      .filter({ hasText: /^Arbitrary Fees and Taxes:/ })
      .innerText();
    const totalParagraph = this.page
      .locator('p')
      .filter({ hasText: /Total Cost:/ });

    const totalCount = await totalParagraph.count();
    const total = totalCount > 0
      ? parsePrice(await totalParagraph.locator('em').innerText())
      : null;

    return {
      price: parsePrice(priceText.replace(/^Price:\s*/i, '').trim()),
      arbitraryFeesAndTaxes: parsePrice(
        arbitraryFeesAndTaxesText.replace(/^Arbitrary Fees and Taxes:\s*/i, '').trim()
      ),
      total
    };
  }

  /** Fills the passenger and card fields using the supplied details. */
  async fillPassengerDetails(passenger, card) {
    await this.nameInput.fill(passenger.name);
    await this.addressInput.fill(passenger.address);
    await this.cityInput.fill(passenger.city);
    await this.stateInput.fill(passenger.state);
    await this.zipCodeInput.fill(passenger.zipCode);
    await this.cardTypeSelect.selectOption({ label: 'Visa' });
    await this.creditCardNumberInput.fill(card.CARD_NUMBER);
    await this.creditCardMonthInput.fill(card.CARD_MONTH);
    await this.creditCardYearInput.fill(card.CARD_YEAR);
    await this.nameOnCardInput.fill(card.NAME_ON_CARD);
  }

  /** Submits the flight purchase form. */
  async purchase() {
    await this.purchaseButton.click();
  }
}

module.exports = { PurchasePage };
