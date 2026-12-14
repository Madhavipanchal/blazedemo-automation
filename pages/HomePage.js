class HomePage {
  /** Creates the home-page locators. */
  constructor(page) {
    this.page = page;
    this.fromPortSelect = page.locator('[name="fromPort"]');
    this.toPortSelect = page.locator('[name="toPort"]');
    this.findFlightsButton = page.getByRole('button', { name: 'Find Flights' });
  }

  /** Opens the BlazeDemo home page. */
  async open() {
    await this.page.goto('/');
  }

  /** Selects a departure and destination and submits the flight search. */
  async searchFlights(from, to) {
    await this.fromPortSelect.selectOption(from);
    await this.toPortSelect.selectOption(to);
    await this.findFlightsButton.click();
  }
}

module.exports = { HomePage };
