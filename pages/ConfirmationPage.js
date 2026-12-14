const { parsePrice } = require('../utils/priceParser');

class ConfirmationPage {
  /** Creates locators for the confirmation heading and details table. */
  constructor(page) {
    this.page = page;
    this.confirmationHeading = page.getByRole('heading', {
      name: 'Thank you for your purchase today!',
      exact: true
    });
    this.bookingDetailsTable = page.locator('table');
    this.detailRows = this.bookingDetailsTable.locator('tr');
  }

  /** Reads the booking ID, amount, masked card text, and optional status. */
  async getBookingDetails() {
    const readValue = async (label) => {
      const row = this.detailRows.filter({
        has: this.page.getByRole('cell', { name: label, exact: true })
      });
      return (await row.locator('td').nth(1).innerText()).trim();
    };

    const statusRow = this.detailRows.filter({
      has: this.page.getByRole('cell', { name: 'Status', exact: true })
    });
    const status = (await statusRow.count()) > 0
      ? await statusRow.locator('td').nth(1).innerText().then((text) => text.trim())
      : null;

    return {
      bookingId: await readValue('Id'),
      amount: parsePrice(await readValue('Amount')),
      cardNumber: await readValue('Card Number'),
      status
    };
  }
}

module.exports = { ConfirmationPage };
