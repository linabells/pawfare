"use strict";

const PawfareFlights = (() => {
  const airports = {
    SFO: { city: "San Francisco", offset: 0, lat: 37.6, lon: -122.4 },
    LAX: { city: "Los Angeles", offset: 0, lat: 34, lon: -118.4 },
    SEA: { city: "Seattle", offset: 0, lat: 47.5, lon: -122.3 },
    DEN: { city: "Denver", offset: 60, lat: 39.9, lon: -104.7 },
    ORD: { city: "Chicago", offset: 120, lat: 42, lon: -87.9 },
    JFK: { city: "New York", offset: 180, lat: 40.6, lon: -73.8 }
  };

  const carriers = [
    { code: "UA", name: "United Airlines", number: 1458, departure: 505, petFee: 12500, baseFare: 11300 },
    { code: "DL", name: "Delta Air Lines", number: 2187, departure: 610, petFee: 12500, baseFare: 12400 },
    { code: "AS", name: "Alaska Airlines", number: 331, departure: 815, petFee: 10000, baseFare: 12600 }
  ];

  function routeMiles(origin, destination) {
    const radians = degrees => degrees * Math.PI / 180;
    const latitude = radians(destination.lat - origin.lat);
    const longitude = radians(destination.lon - origin.lon);
    const haversine = Math.sin(latitude / 2) ** 2
      + Math.cos(radians(origin.lat)) * Math.cos(radians(destination.lat)) * Math.sin(longitude / 2) ** 2;
    return 3959 * 2 * Math.asin(Math.sqrt(haversine));
  }

  function farePayload(carrier, miles, roundTrip) {
    const distanceCharge = Math.max(0, Math.round((miles - 350) / 25)) * 100;
    const totalCents = (carrier.baseFare + carrier.petFee + distanceCharge) * (roundTrip ? 2 : 1);

    // The simulated carrier feeds use their native field names.
    return carrier.code === "UA"
      ? { total_cents: totalCents, currency: "USD" }
      : { totalCents, currency: "USD" };
  }

  function normalizeFare(payload) {
    const { currency } = payload;
    // United uses snake_case; the other carrier feeds use camelCase.
    const totalCents = payload.totalCents ?? payload.total_cents;
    return Number.isSafeInteger(totalCents) ? { cents: totalCents, currency } : null;
  }

  function search(query) {
    const origin = airports[query.origin];
    const destination = airports[query.destination];
    if (!origin || !destination || query.origin === query.destination) return [];

    const miles = routeMiles(origin, destination);
    const duration = Math.round((45 + miles / 7.25) / 5) * 5;
    const timeDifference = destination.offset - origin.offset;

    return carriers.map((carrier, index) => {
      const timeInAir = duration + index * 5;
      const returnDeparture = carrier.departure + 15;
      return {
        airline: carrier.name,
        code: carrier.code,
        number: carrier.number,
        outbound: { departure: carrier.departure, arrival: carrier.departure + timeInAir + timeDifference },
        inbound: query.returnDate ? { departure: returnDeparture, arrival: returnDeparture + timeInAir - timeDifference } : null,
        fare: normalizeFare(farePayload(carrier, miles, Boolean(query.returnDate)))
      };
    });
  }

  return { airports, search };
})();

if (typeof module !== "undefined") module.exports = PawfareFlights;
