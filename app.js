"use strict";

const { airports, search } = PawfareFlights;
const byId = id => document.getElementById(id);
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#' + name + '"/></svg>';
const form = byId("search-form");
const departure = byId("depart");
const returnDate = byId("return");
const origin = byId("origin");
const destination = byId("destination");
const pet = byId("pet");
const hero = byId("hero");
const popular = byId("popular");
const results = byId("results");
const flightList = byId("flight-list");
const sort = byId("sort");
const error = byId("search-error");
const dialog = byId("dialog");
const dialogContent = byId("dialog-content");
const storageKey = "pawfare-demo-trips-v1";
const dateFormatter = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });

let query;
let flights = [];
let trips = [];

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(saved)) trips = saved;
} catch {
  // This session can still hold bookings when browser storage is unavailable.
}

const options = Object.entries(airports).map(([code, { city }]) =>
  '<option value="' + code + '">' + city + " (" + code + ")</option>").join("");
origin.innerHTML = options;
destination.innerHTML = options;
origin.value = "SFO";
destination.value = "LAX";

function localDate(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function formatDate(value) {
  return dateFormatter.format(new Date(value + "T12:00:00"));
}

function formatTime(minutes) {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const hour = Math.floor(normalized / 60);
  const minute = String(normalized % 60).padStart(2, "0");
  return (hour % 12 || 12) + ":" + minute + (hour < 12 ? " AM" : " PM");
}

function formatFare(fare) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: fare.currency, minimumFractionDigits: fare.cents % 100 ? 2 : 0
  }).format(fare.cents / 100);
}

function syncReturnDate() {
  returnDate.min = departure.value || departure.min;
  if (!returnDate.value || returnDate.value < returnDate.min) {
    returnDate.value = returnDate.min;
  }
}

function applyTripType() {
  const isRoundTrip = form.elements.tripType.value === "round-trip";
  byId("return-field").hidden = !isRoundTrip;
  byId("search-fields").classList.toggle("round", isRoundTrip);
  returnDate.disabled = !isRoundTrip;
  returnDate.required = isRoundTrip;
  syncReturnDate();
}

departure.min = localDate(0);
departure.value = localDate(14);
returnDate.value = localDate(21);
applyTripType();
departure.addEventListener("change", syncReturnDate);
form.elements.tripType.forEach(input => input.addEventListener("change", applyTripType));

form.addEventListener("input", () => {
  error.hidden = true;
});

byId("swap").addEventListener("click", () => {
  [origin.value, destination.value] = [destination.value, origin.value];
  error.hidden = true;
});

function times(leg, from, to) {
  return `<div class="flight-times">
    <span>${formatTime(leg.departure)}<small class="meta">${from}</small></span>
    <span class="flight-line">${icon("plane")}</span>
    <span>${formatTime(leg.arrival)}<small class="meta">${to}</small></span>
  </div>`;
}

function renderFlights() {
  const ordered = [...flights];
  if (sort.value === "price") {
    ordered.sort((a, b) => (a.fare?.cents ?? Number.MAX_SAFE_INTEGER) - (b.fare?.cents ?? Number.MAX_SAFE_INTEGER));
  }

  flightList.innerHTML = ordered.map(flight => {
    const { airline, code, number, fare, outbound, inbound } = flight;
    const amount = fare ? formatFare(fare) : "Price unavailable";
    return `<article class="flight-card" aria-label="${airline} ${code}${number}">
      <div class="flight-airline">
        <span class="airline-mark ${code}" aria-hidden="true">${code}</span>
        <div><span class="airline-name">${airline}</span><small class="meta">${code}${number} · Nonstop</small></div>
      </div>
      <div>${times(outbound, query.origin, query.destination)}
        ${inbound ? '<div class="return-times">' + times(inbound, query.destination, query.origin) + "</div>" : ""}
      </div>
      <span class="flight-pet">${icon("paw")} Pet in cabin</span>
      <div class="flight-actions">
        <div class="flight-total">
          <strong class="${fare ? "" : "missing-price"}">${amount}</strong>
          ${fare ? '<span class="meta">Traveler + pet</span>' : ""}
        </div>
        <button type="button" class="primary" data-flight="${code}" aria-label="Select ${airline}" ${fare ? "" : "disabled"}>Select</button>
      </div>
    </article>`;
  }).join("");
}

function showSearch() {
  if (origin.value === destination.value) {
    error.textContent = "Choose a different arrival airport.";
    error.hidden = false;
    destination.focus();
    return;
  }

  error.hidden = true;
  query = {
    origin: origin.value, destination: destination.value, depart: departure.value,
    returnDate: returnDate.disabled ? "" : returnDate.value, pet: pet.value
  };
  flights = search(query);
  const destinationCity = airports[query.destination].city;
  const originCity = airports[query.origin].city;
  byId("results-title").textContent = originCity + " to " + destinationCity;
  const dateRange = formatDate(query.depart) + (query.returnDate ? " – " + formatDate(query.returnDate) : "");
  byId("results-summary").textContent = flights.length + " flights · " + dateRange + " · 1 traveler + 1 " + query.pet;
  renderFlights();

  hero.hidden = popular.hidden = true;
  results.hidden = false;
  document.body.classList.add("is-results");
  byId("results-title").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  showSearch();
});
sort.addEventListener("change", renderFlights);

document.querySelectorAll("[data-route]").forEach(button => {
  button.addEventListener("click", () => {
    [origin.value, destination.value] = button.dataset.route.split(",");
    form.requestSubmit();
  });
});

byId("back-home").addEventListener("click", () => {
  results.hidden = true;
  hero.hidden = popular.hidden = false;
  document.body.classList.remove("is-results");
  if (new URLSearchParams(location.search).get("search") === "1") {
    const cleanUrl = new URL(location.href);
    cleanUrl.searchParams.delete("search");
    try { history.replaceState(null, "", cleanUrl); } catch { /* Local files may restrict history edits. */ }
  }
  form.querySelector('[type="submit"]').focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" });
});

function openDialog(markup) {
  dialogContent.innerHTML = markup;
  if (!dialog.open) dialog.showModal();
}

function showTrips() {
  openDialog('<h2 id="dialog-title">My trips</h2>');
  if (!trips.length) {
    dialogContent.insertAdjacentHTML("beforeend", "<p>Your demo bookings will appear here.</p>");
    return;
  }

  for (const trip of trips) {
    const entry = document.createElement("div");
    entry.className = "booking-detail";
    const title = document.createElement("strong");
    title.textContent = trip.route;
    const details = document.createElement("p");
    details.textContent = trip.details + " · " + trip.reference;
    entry.append(title, details);
    dialogContent.append(entry);
  }
}

function showGuide() {
  openDialog(`<h2 id="dialog-title">Pet travel guide</h2>
    <p>Get ready to fly with your dog or cat.</p>
    <ul><li>Check carrier dimensions and pet eligibility directly with your airline.</li>
    <li>Confirm pet space and any required paperwork before you travel.</li>
    <li>Let your pet get comfortable in its carrier before departure.</li></ul>
    <p>Pawfare shows fictional itineraries for this demo.</p>`);
}

document.querySelectorAll("[data-dialog]").forEach(button => {
  button.addEventListener("click", button.dataset.dialog === "guide" ? showGuide : showTrips);
});

flightList.addEventListener("click", event => {
  const button = event.target.closest("button[data-flight]");
  if (!button) return;
  const flight = flights.find(option => option.code === button.dataset.flight);
  if (!flight?.fare) return;

  const route = query.origin + " → " + query.destination + (query.returnDate ? " → " + query.origin : "");
  const dates = formatDate(query.depart) + (query.returnDate ? " – " + formatDate(query.returnDate) : "");
  const details = flight.airline + " · " + dates;
  openDialog(`<h2 id="dialog-title">Review your trip</h2>
    <div class="booking-detail"><strong>${route}</strong><p>${details}</p>
      <p>1 traveler + 1 ${query.pet}</p><p>Total <strong>${formatFare(flight.fare)}</strong></p></div>
    <p>This is a simulated booking.</p>
    <button class="primary" type="button" id="confirm-booking">Confirm demo booking</button>`);

  byId("confirm-booking").addEventListener("click", () => {
    const trip = { route, details, reference: "PAW-" + String(Date.now()).slice(-6) };
    trips.unshift(trip);
    try { localStorage.setItem(storageKey, JSON.stringify(trips)); } catch { /* Keep the booking for this session. */ }
    openDialog(`<span class="confirmed-mark">${icon("check")}</span><h2 id="dialog-title" tabindex="-1">Demo trip booked</h2>
      <p>${route} · Booking reference <strong>${trip.reference}</strong></p>
      <button type="button" class="primary" id="view-trips">View my trips</button>`);
    byId("dialog-title").focus();
    byId("view-trips").addEventListener("click", showTrips);
  }, { once: true });
});

if (new URLSearchParams(location.search).get("search") === "1") form.requestSubmit();
