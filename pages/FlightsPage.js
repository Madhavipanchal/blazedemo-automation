const { parsePrice } = require('../utils/priceParser');

class FlightsPage {
  /** Creates the flight-results locators. */
  constructor(page) {
    this.page = page;
    this.flightRows = page.locator('table tbody tr');
    this.columnHeaders = page.locator('table thead tr th');
  }

  /** Returns the text of every flight-results column header. */
  async getColumnHeaders() {
    return this.columnHeaders.allTextContents();
  }

  /** Reads every flight row using header names to find the required columns. */
  async getFlights() {
    const headers = await this.getColumnHeaders();
    const columnIndexes = {};

    for (let index = 0; index < headers.length; index += 1) {
      const header = headers[index].trim();
      columnIndexes[header] = index;
    }

    const departsHeader = headers.find((header) =>
      header.trim().startsWith('Departs:')
    );
    const arrivesHeader = headers.find((header) =>
      header.trim().startsWith('Arrives:')
    );
    const rowCount = await this.flightRows.count();
    const flights = [];

    for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
      const row = this.flightRows.nth(rowIndex);
      const cells = await row.locator('td').allTextContents();
      const priceText = cells[columnIndexes.Price].trim();

      flights.push({
        flightNumber: cells[columnIndexes['Flight #']].trim(),
        airline: cells[columnIndexes.Airline].trim(),
        departs: cells[columnIndexes[departsHeader.trim()]].trim(),
        arrives: cells[columnIndexes[arrivesHeader.trim()]].trim(),
        priceText,
        price: parsePrice(priceText)
      });
    }

    return flights;
  }

  /** Returns the cheapest flight from the provided flights. */
  findCheapest(flights) {
    if (flights.length === 0) {
      return undefined;
    }

    let cheapest = flights[0];

    for (const flight of flights.slice(1)) {
      if (flight.price < cheapest.price) {
        cheapest = flight;
      }
    }

    return cheapest;
  }

  /** Chooses the row whose flight number and price text match the supplied flight. */
  async chooseFlight(flight) {
    const matchingRow = this.flightRows
      .filter({ hasText: String(flight.flightNumber) })
      .filter({ hasText: flight.priceText });

    await matchingRow.getByRole('button', { name: 'Choose This Flight' }).click();
  }
}

module.exports = { FlightsPage };
