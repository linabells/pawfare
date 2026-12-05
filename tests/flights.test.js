"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { airports, search } = require("../flights.js");

test("United's native fare is normalized to $238 for SFO to LAX", () => {
  const united = search({ origin: "SFO", destination: "LAX" }).find(flight => flight.code === "UA");
  assert.deepEqual(united.fare, { cents: 23800, currency: "USD" });
});

test("Delta and Alaska retain their existing fares", () => {
  const flights = search({ origin: "SFO", destination: "LAX" });
  assert.deepEqual(flights.find(flight => flight.code === "DL").fare, { cents: 24900, currency: "USD" });
  assert.deepEqual(flights.find(flight => flight.code === "AS").fare, { cents: 22600, currency: "USD" });
});

test("United includes the distance charge on LAX to ORD", () => {
  const united = search({ origin: "LAX", destination: "ORD" }).find(flight => flight.code === "UA");
  assert.deepEqual(united.fare, { cents: 29400, currency: "USD" });
});

test("every supported route has fares for all carriers, doubled for round trips", () => {
  for (const origin of Object.keys(airports)) {
    for (const destination of Object.keys(airports)) {
      if (origin === destination) continue;
      const oneWay = search({ origin, destination });
      const roundTrip = search({ origin, destination, returnDate: "2027-01-21" });
      assert.deepEqual(oneWay.map(flight => flight.code), ["UA", "DL", "AS"]);
      assert.equal(roundTrip.length, oneWay.length);
      for (const flight of oneWay) {
        const label = `${origin} to ${destination} on ${flight.code}`;
        assert.ok(flight.fare, label);
        assert.ok(Number.isSafeInteger(flight.fare.cents) && flight.fare.cents > 0, label);
        assert.equal(flight.fare.currency, "USD", label);
        const returning = roundTrip.find(option => option.code === flight.code);
        assert.deepEqual(returning.fare, { cents: flight.fare.cents * 2, currency: "USD" }, label);
        assert.equal(flight.inbound, null, label);
        assert.ok(returning.inbound, label);
      }
    }
  }
});

test("invalid and identical airports still return no flights", () => {
  assert.deepEqual(search({ origin: "SFO", destination: "SFO" }), []);
  assert.deepEqual(search({ origin: "XXX", destination: "LAX" }), []);
  assert.deepEqual(search({ origin: "SFO", destination: "XXX" }), []);
});
