const { test, expect } = require('../fixtures/pages');
const bookingData = require('../test-data/bookingData.json');
const { log } = require('../utils/logger');

test('books the cheapest Boston to London flight', async ({ homePage, flightsPage }, testInfo) => {
  await test.step('Search flights', async () => {
    await homePage.open();
    await homePage.searchFlights(bookingData.route.from, bookingData.route.to);

    await expect(
      flightsPage.page.getByRole('heading', {
        name: `Flights from ${bookingData.route.from} to ${bookingData.route.to}:`,
        exact: true
      })
    ).toBeVisible();
  });

  await test.step('Analyse flights', async () => {
    const headers = await flightsPage.getColumnHeaders();
    const expectedHeaders = [
      'Choose',
      'Flight #',
      'Airline',
      `Departs: ${bookingData.route.from}`,
      `Arrives: ${bookingData.route.to}`,
      'Price'
    ];

    expect(headers).toEqual(expectedHeaders);

    const flights = await flightsPage.getFlights();
    expect(flights.length).toBeGreaterThan(0);

    const cheapest = flightsPage.findCheapest(flights);
    expect(cheapest).toBeDefined();

    const lowestPrice = Math.min(...flights.map((flight) => flight.price));
    expect(cheapest.price).toBe(lowestPrice);

    for (const flight of flights) {
      await log(
        'info',
        `Flight ${flight.flightNumber} | ${flight.airline} | Departs ${flight.departs} | Arrives ${flight.arrives} | ${flight.priceText}`
      );
    }

    const csvRows = [
      'Flight Number,Airline,Departs,Arrives,Price',
      ...flights.map((flight) =>
        [
          flight.flightNumber,
          flight.airline,
          flight.departs,
          flight.arrives,
          flight.priceText
        ].join(',')
      )
    ];

    await testInfo.attach('Available flights', {
      body: csvRows.join('\n'),
      contentType: 'text/csv'
    });

    await log(
      'info',
      `Cheapest flight: Flight ${cheapest.flightNumber} | ${cheapest.airline} | Departs ${cheapest.departs} | Arrives ${cheapest.arrives} | ${cheapest.priceText}`
    );
  });
});
