const { test, expect } = require('../fixtures/pages');
const bookingData = require('../test-data/bookingData.json');
const { log } = require('../utils/logger');
const { getCardDetails } = require('../utils/testConfig');
const { maskCard } = require('../utils/maskCard');

test('books the cheapest Boston to London flight', async ({
  homePage,
  flightsPage,
  purchasePage,
  confirmationPage
}, testInfo) => {
  let cheapest;
  let priceSummary;
  let card;

  await test.step('Search flights page', async () => {
    await test.step('Search Boston to London', async () => {
      await homePage.open();
      await homePage.searchFlights(bookingData.route.from, bookingData.route.to);
    });

    await test.step('Results heading is visible', async () => {
      await expect(
        flightsPage.page.getByRole('heading', {
          name: `Flights from ${bookingData.route.from} to ${bookingData.route.to}:`,
          exact: true
        })
      ).toBeVisible();
    });

    const headers = await flightsPage.getColumnHeaders();
    const expectedHeaders = [
      'Choose',
      'Flight #',
      'Airline',
      `Departs: ${bookingData.route.from}`,
      `Arrives: ${bookingData.route.to}`,
      'Price'
    ];

    await test.step('Expected flight columns are shown', async () => {
      expect(headers).toEqual(expectedHeaders);
    });

    const flights = await flightsPage.getFlights();
    await test.step('At least one flight is available', async () => {
      expect(flights.length).toBeGreaterThan(0);
    });

    cheapest = flightsPage.findCheapest(flights);
    await test.step('Cheapest flight is identified', async () => {
      expect(cheapest).toBeDefined();
    });

    const lowestPrice = Math.min(...flights.map((flight) => flight.price));
    await test.step('Cheapest flight has the lowest price', async () => {
      expect(cheapest.price).toBe(lowestPrice);
    });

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

  await test.step('Purchase page', async () => {
    await test.step('Choose the cheapest flight', async () => {
      await flightsPage.chooseFlight(cheapest);
    });

    priceSummary = await purchasePage.getPriceSummary();
    const checkoutPriceMatchesList = priceSummary.price === cheapest.price;
    const priceConsistencyMessage =
      `Purchase page | Price: expected ${cheapest.price.toFixed(2)} (flight list), received ${priceSummary.price.toFixed(2)}`;

    await test.step('Price consistency: list vs checkout', async () => {
      expect.soft(
        priceSummary.price,
        priceConsistencyMessage
      ).toBe(cheapest.price);
      if (!checkoutPriceMatchesList) {
        testInfo.annotations.push({
          type: 'mismatch',
          description: priceConsistencyMessage
        });
      }
    });

    await test.step('Checkout total equals price plus arbitrary fees and taxes', async () => {
      expect(
        priceSummary.total,
        `Purchase page | Total: expected ${(priceSummary.price + priceSummary.arbitraryFeesAndTaxes).toFixed(2)} (checkout price + arbitrary fees and taxes), received ${priceSummary.total.toFixed(2)}`
      ).toBeCloseTo(
        priceSummary.price + priceSummary.arbitraryFeesAndTaxes,
        2
      );
    });

    await log(
      'info',
      `Price comparison | List ${cheapest.price.toFixed(2)} | Checkout ${priceSummary.price.toFixed(2)}`
    );
    await log(
      'info',
      `Purchase summary | Price ${priceSummary.price.toFixed(2)} | Arbitrary Fees and Taxes ${priceSummary.arbitraryFeesAndTaxes.toFixed(2)} | Total ${priceSummary.total.toFixed(2)}`
    );

    const purchaseFlightDetails = await purchasePage.getFlightDetails();
    const purchaseAirlineMatchesSelected =
      purchaseFlightDetails.airline === cheapest.airline;
    const airlineConsistencyMessage =
      `Purchase page | Airline: expected ${cheapest.airline}, received ${purchaseFlightDetails.airline}`;
    await test.step('Flight consistency: airline', async () => {
      expect.soft(
        purchaseFlightDetails.airline,
        airlineConsistencyMessage
      ).toBe(cheapest.airline);
      if (!purchaseAirlineMatchesSelected) {
        testInfo.annotations.push({
          type: 'mismatch',
          description: airlineConsistencyMessage
        });
      }
    });

    const purchaseFlightNumberMatchesSelected =
      purchaseFlightDetails.flightNumber === cheapest.flightNumber;
    const flightNumberConsistencyMessage =
      `Purchase page | Flight number: expected ${cheapest.flightNumber}, received ${purchaseFlightDetails.flightNumber}`;
    await test.step('Flight consistency: flight number', async () => {
      expect.soft(
        purchaseFlightDetails.flightNumber,
        flightNumberConsistencyMessage
      ).toBe(cheapest.flightNumber);
      if (!purchaseFlightNumberMatchesSelected) {
        testInfo.annotations.push({
          type: 'mismatch',
          description: flightNumberConsistencyMessage
        });
      }
    });

    await test.step('Enter passenger details and purchase flight', async () => {
      card = getCardDetails();
      await purchasePage.fillPassengerDetails(bookingData.passenger, card);
      await log('info', `Card number ${maskCard(card.CARD_NUMBER)}`);
      await purchasePage.purchase();
    });
  });

  await test.step('Confirmation page', async () => {
    await test.step('Confirmation heading is visible', async () => {
      await expect(confirmationPage.confirmationHeading).toBeVisible();
    });

    const bookingDetails = await confirmationPage.getBookingDetails();
    await test.step('Booking ID is present', async () => {
      expect(bookingDetails.bookingId).not.toBe('');
      await log('info', `Booking ID ${bookingDetails.bookingId}`);
    });

    const confirmationMatchesCheckout = bookingDetails.amount === priceSummary.total;
    const amountConsistencyMessage =
      `Confirmation page | Amount: expected ${priceSummary.total.toFixed(2)} (checkout total), received ${bookingDetails.amount.toFixed(2)}`;
    await test.step('Amount consistency: checkout vs confirmation', async () => {
      expect.soft(bookingDetails.amount, amountConsistencyMessage).toBe(priceSummary.total);
      if (!confirmationMatchesCheckout) {
        testInfo.annotations.push({
          type: 'mismatch',
          description: amountConsistencyMessage
        });
      }
    });

    const listPricePlusFees = Number(
      (cheapest.price + priceSummary.arbitraryFeesAndTaxes).toFixed(2)
    );
    const confirmationMatchesListPrice =
      bookingDetails.amount === cheapest.price
      || bookingDetails.amount === listPricePlusFees;
    const validation4Message =
      `Confirmation page | Amount: received ${bookingDetails.amount.toFixed(2)}, expected ${cheapest.price.toFixed(2)} (flight price) or ${listPricePlusFees.toFixed(2)} (flight price + arbitrary fees and taxes)`;
    await test.step('Validation 4: confirmation amount matches selected flight price or total', async () => {
      expect.soft(
        confirmationMatchesListPrice,
        validation4Message
      ).toBe(true);
      if (!confirmationMatchesListPrice) {
        testInfo.annotations.push({
          type: 'mismatch',
          description: validation4Message
        });
      }
    });

    await test.step('Confirmation card display is masked', async () => {
      expect(bookingDetails.cardNumber).toMatch(/^x+\d{4}$/i);
    });
    await test.step('Confirmation does not show the full card number', async () => {
      expect(bookingDetails.cardNumber).not.toContain(card.CARD_NUMBER);
    });

    await testInfo.attach('Price comparison', {
      body: [
        'Stage,Amount',
        `Flight list price,${cheapest.price.toFixed(2)}`,
        `Checkout price,${priceSummary.price.toFixed(2)}`,
        `Arbitrary Fees and Taxes,${priceSummary.arbitraryFeesAndTaxes.toFixed(2)}`,
        `Total,${priceSummary.total.toFixed(2)}`,
        `Confirmation amount,${bookingDetails.amount.toFixed(2)}`,
        `Flight list price + arbitrary fees and taxes,${listPricePlusFees.toFixed(2)}`
      ].join('\n'),
      contentType: 'text/csv'
    });

    const shownDigits = bookingDetails.cardNumber.slice(-4);
    const digitPosition = shownDigits === card.CARD_NUMBER.slice(-4)
      ? 'last'
      : shownDigits === card.CARD_NUMBER.slice(0, 4)
        ? 'first'
        : 'neither the first nor last';

    await test.step('Log confirmation details', async () => {
      await log(
        'info',
        `Confirmation | Amount ${bookingDetails.amount.toFixed(2)} | Status ${bookingDetails.status ?? 'not shown'} | Card ${bookingDetails.cardNumber}`
      );
      await log(
        'info',
        `The site shows ${shownDigits}, matching ${digitPosition} four digits of the configured card`
      );
    });
  });
});
