class ConfirmationPage {
  /** Creates a locator for the confirmation details table. */
  constructor(page) {
    this.page = page;
    this.bookingDetailsTable = page.locator('table');
  }

  /** Reads the booking ID, amount, and card number from the confirmation. */
  async getBookingDetails() {
    throw new Error('ConfirmationPage.getBookingDetails is not implemented yet.');
  }
}

module.exports = { ConfirmationPage };
