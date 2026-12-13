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
  }

  /** Fills the form using the supplied passenger details. */
  async fillPassengerDetails(passenger) {
    throw new Error('PurchasePage.fillPassengerDetails is not implemented yet.');
  }

  /** Submits the flight purchase form. */
  async purchase() {
    throw new Error('PurchasePage.purchase is not implemented yet.');
  }
}

module.exports = { PurchasePage };
