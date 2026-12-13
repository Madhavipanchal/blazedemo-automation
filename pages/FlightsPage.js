class FlightsPage {
  /** Creates the flight-results locators. */
  constructor(page) {
    this.page = page;
    this.flightRows = page.locator('table tbody tr');
  }

  /** Reads each flight as its index, flight number, airline, and numeric price. */
  async getFlights() {
    throw new Error('FlightsPage.getFlights is not implemented yet.');
  }

  /** Returns the cheapest flight from the provided flights. */
  findCheapest(flights) {
    throw new Error('FlightsPage.findCheapest is not implemented yet.');
  }

  /** Chooses the flight at the supplied row index. */
  async chooseFlight(index) {
    throw new Error('FlightsPage.chooseFlight is not implemented yet.');
  }
}

module.exports = { FlightsPage };
