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
    throw new Error('HomePage.open is not implemented yet.');
  }

  /** Selects a departure and destination and submits the flight search. */
  async searchFlights(from, to) {
    throw new Error('HomePage.searchFlights is not implemented yet.');
  }
}

module.exports = { HomePage };
