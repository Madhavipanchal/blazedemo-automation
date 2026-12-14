const { test, expect } = require('../fixtures/pages');
const allure = require('allure-js-commons');
const bookingData = require('../test-data/bookingData.json');
const { log } = require('../utils/logger');
const { getCardDetails } = require('../utils/testConfig');
const { maskCard } = require('../utils/maskCard');
const {
  checkStep,
  pageStep,
  getFailedChecks,
  setCurrentPage,
  getCurrentPage,
  hasScreenshotForPage,
  captureFailureScreenshot
} = require('../utils/checkStep');

test('books the cheapest Boston to London flight', async ({
  homePage,
  flightsPage,
  purchasePage,
  confirmationPage
}, testInfo) => {
  await allure.parameter(
    'browser',
    testInfo.project.name
  );

  let cheapest;
  let priceSummary;
  let card;

  await pageStep('Search flights page', async () => {
    setCurrentPage('Search flights page', homePage.page);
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

  await pageStep('Purchase page', async () => {
    setCurrentPage('Purchase page', purchasePage.page);
    await test.step('Choose the cheapest flight', async () => {
      await flightsPage.chooseFlight(cheapest);
    });

    priceSummary = await purchasePage.getPriceSummary();
    const priceConsistencyMessage =
      `Purchase page | Price: expected ${cheapest.price.toFixed(2)} (flight list), received ${priceSummary.price.toFixed(2)}`;

    await checkStep(
      'Purchase page',
      'Price consistency: list vs checkout',
      purchasePage.page,
      async () => {
        expect(
          priceSummary.price,
          priceConsistencyMessage
        ).toBe(cheapest.price);
      },
      [purchasePage.creditCardNumberInput]
    );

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
    const airlineConsistencyMessage =
      `Purchase page | Airline: expected ${cheapest.airline}, received ${purchaseFlightDetails.airline}`;
    await checkStep(
      'Purchase page',
      'Flight consistency: airline',
      purchasePage.page,
      async () => {
        expect(
          purchaseFlightDetails.airline,
          airlineConsistencyMessage
        ).toBe(cheapest.airline);
      },
      [purchasePage.creditCardNumberInput]
    );

    const flightNumberConsistencyMessage =
      `Purchase page | Flight number: expected ${cheapest.flightNumber}, received ${purchaseFlightDetails.flightNumber}`;
    await checkStep(
      'Purchase page',
      'Flight consistency: flight number',
      purchasePage.page,
      async () => {
        expect(
          purchaseFlightDetails.flightNumber,
          flightNumberConsistencyMessage
        ).toBe(cheapest.flightNumber);
      },
      [purchasePage.creditCardNumberInput]
    );

    await test.step('Enter passenger details and purchase flight', async () => {
      card = getCardDetails();
      await purchasePage.creditCardNumberInput.evaluate((input) => {
        input.style.setProperty('color', 'transparent', 'important');
        input.style.setProperty('-webkit-text-fill-color', 'transparent', 'important');
        input.style.setProperty('caret-color', 'transparent', 'important');
      });
      await purchasePage.fillPassengerDetails(bookingData.passenger, card);
      await log('info', `Card number ${maskCard(card.CARD_NUMBER)}`);
      await purchasePage.purchase();
    });
  });

  await pageStep('Confirmation page', async () => {
    setCurrentPage('Confirmation page', confirmationPage.page);
    await test.step('Confirmation URL is correct', async () => {
      await expect(
        confirmationPage.page,
        `Confirmation page | URL: expected to contain confirmation.php, received ${confirmationPage.page.url()}`
      ).toHaveURL(/confirmation\.php/);
    });

    await test.step('Confirmation heading is visible', async () => {
      await expect(confirmationPage.confirmationHeading).toBeVisible();
    });

    const bookingDetails = await confirmationPage.getBookingDetails();
    await test.step('Booking ID is non-empty and numeric', async () => {
      expect(bookingDetails.bookingId).not.toBe('');
      expect(bookingDetails.bookingId).toMatch(/^\d+$/);
      await log('info', `Booking ID ${bookingDetails.bookingId}`);
    });

    const amountConsistencyMessage =
      `Confirmation page | Amount: expected ${priceSummary.total.toFixed(2)} (checkout total), received ${bookingDetails.amount.toFixed(2)}`;
    await checkStep(
      'Confirmation page',
      'Amount consistency: checkout vs confirmation',
      confirmationPage.page,
      async () => {
        expect(bookingDetails.amount, amountConsistencyMessage).toBe(priceSummary.total);
      },
      [purchasePage.creditCardNumberInput]
    );

    const listPricePlusFees = Number(
      (cheapest.price + priceSummary.arbitraryFeesAndTaxes).toFixed(2)
    );
    const confirmationMatchesListPrice =
      bookingDetails.amount === cheapest.price
      || bookingDetails.amount === listPricePlusFees;
    const validation4Message =
      `Confirmation page | Amount: expected ${cheapest.price.toFixed(2)} (flight price) or ${listPricePlusFees.toFixed(2)} (flight price + arbitrary fees and taxes), received ${bookingDetails.amount.toFixed(2)}`;
    await checkStep(
      'Confirmation page',
      'Amount matches selected flight price (assignment validation 4)',
      confirmationPage.page,
      async () => {
        expect(
          confirmationMatchesListPrice,
          validation4Message
        ).toBe(true);
      },
      [purchasePage.creditCardNumberInput]
    );

    await test.step('Confirmation card display is masked', async () => {
      expect(bookingDetails.cardNumber).toMatch(/^x+\d{4}$/i);
    });
    await test.step('Confirmation does not show the full card number', async () => {
      expect(bookingDetails.cardNumber).not.toContain(card.CARD_NUMBER);
    });

    const expectedMaskedCard =
      `${'x'.repeat(card.CARD_NUMBER.length - 4)}${card.CARD_NUMBER.slice(-4)}`;
    await checkStep(
      'Confirmation page',
      'Card number: displayed masked card matches the entered card',
      confirmationPage.page,
      async () => {
        expect(
          bookingDetails.cardNumber,
          `Confirmation page | Card number: expected ${expectedMaskedCard}, received ${bookingDetails.cardNumber}`
        ).toBe(expectedMaskedCard);
      },
      [purchasePage.creditCardNumberInput]
    );

    await testInfo.attach('Booking details', {
      body: [
        'Field,Value',
        `Booking ID,${bookingDetails.bookingId}`,
        `Amount,${bookingDetails.amount.toFixed(2)}`,
        `Card Number,${bookingDetails.cardNumber}`
      ].join('\n'),
      contentType: 'text/csv'
    });

    await test.step('Log confirmation details', async () => {
      await log(
        'info',
        `Confirmation | Amount ${bookingDetails.amount.toFixed(2)} | Status ${bookingDetails.status ?? 'not shown'} | Card ${bookingDetails.cardNumber}`
      );
    });
  });

  const failedChecks = getFailedChecks();
  if (failedChecks.length > 0) {
    const failedCheckSummary = failedChecks
      .map((failure, index) => `${index + 1}. ${failure.name}\n${failure.message}`)
      .join('\n------------------------------------------------------------\n\n');
    throw new Error(`Deferred checks failed:\n${failedCheckSummary}`);
  }
});

test.afterEach(async ({ purchasePage }, testInfo) => {
  if (testInfo.status === testInfo.expectedStatus) {
    return;
  }

  const currentPage = getCurrentPage();
  if (!currentPage || hasScreenshotForPage(currentPage.name)) {
    return;
  }

  await captureFailureScreenshot(
    currentPage.name,
    currentPage.page,
    [purchasePage.creditCardNumberInput],
    true
  );
});
