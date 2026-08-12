/* ============================================================
   CAR RENTAL MANAGEMENT SYSTEM — script.js
   Sections: 1) Data  2) Rendering  3) Search & Filter
             4) Booking Form + Validation  5) Booking History (localStorage)
             6) Theme Toggle  7) Mobile Nav  8) Scroll Reveal
   ============================================================ */

/* ---------- 1) DUMMY CAR DATA ---------- */
const cars = [
  { id: 1, name: "Honda Civic",      type: "Sedan",     price: 7500,  fuel: "Petrol", seats: 5, available: true,  color: "#FF7A30" },
  { id: 2, name: "Toyota Corolla",   type: "Sedan",     price: 6800,  fuel: "Petrol", seats: 5, available: true,  color: "#1B9C85" },
  { id: 3, name: "Toyota Fortuner",  type: "SUV",       price: 14500, fuel: "Diesel", seats: 7, available: true,  color: "#1B2340" },
  { id: 4, name: "Suzuki Cultus",    type: "Hatchback", price: 4200,  fuel: "Petrol", seats: 5, available: true,  color: "#FFB100" },
  { id: 5, name: "Honda BR-V",       type: "SUV",       price: 9800,  fuel: "Petrol", seats: 7, available: false, color: "#565C6B" },
  { id: 6, name: "Mercedes C-Class", type: "Luxury",     price: 22000, fuel: "Petrol", seats: 5, available: true,  color: "#8A6D3B" },
  { id: 7, name: "Suzuki Alto",      type: "Hatchback", price: 3500,  fuel: "Petrol", seats: 4, available: true,  color: "#D64545" },
  { id: 8, name: "Ford Mustang",     type: "Sports",    price: 19500, fuel: "Petrol", seats: 4, available: false, color: "#1B2340" },
];

/* ---------- small SVG car icon, tinted per listing ---------- */
function carIcon(color) {
  return `
  <svg viewBox="0 0 64 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 22 L8 10 Q10 6 16 6 H40 Q46 6 49 11 L56 22" stroke="${color}" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
    <rect x="4" y="18" width="56" height="9" rx="4" fill="${color}" opacity="0.15" stroke="${color}" stroke-width="2.5"/>
    <path d="M15 10 L18 18 H37 L40 10" stroke="${color}" stroke-width="2" fill="none"/>
    <circle cx="16" cy="27" r="4.5" fill="var(--surface)" stroke="${color}" stroke-width="2.5"/>
    <circle cx="48" cy="27" r="4.5" fill="var(--surface)" stroke="${color}" stroke-width="2.5"/>
  </svg>`;
}

/* ---------- 2) RENDER CAR CARDS ---------- */
const fleetGrid = document.getElementById("fleetGrid");
const noResults = document.getElementById("noResults");
const carSelect = document.getElementById("carSelect");

function renderCars(list) {
  fleetGrid.innerHTML = "";
  noResults.hidden = list.length !== 0;

  list.forEach(car => {
    const card = document.createElement("div");
    card.className = "car-card";
    card.innerHTML = `
      <div class="car-media" style="background:${car.color}14">
        ${carIcon(car.color)}
        <span class="car-badge ${car.available ? "badge-available" : "badge-unavailable"}">
          ${car.available ? "Available" : "Booked out"}
        </span>
      </div>
      <div class="car-body">
        <div class="car-top">
          <span class="car-name">${car.name}</span>
        </div>
        <p class="car-type">${car.type}</p>
        <div class="car-specs">
          <span>⛽ ${car.fuel}</span>
          <span>👤 ${car.seats} seats</span>
        </div>
        <div class="car-footer">
          <div class="car-price"><b>Rs ${car.price.toLocaleString()}</b><span> /day</span></div>
          <button class="car-book-btn" data-id="${car.id}" ${car.available ? "" : "disabled"}>
            ${car.available ? "Select" : "Unavailable"}
          </button>
        </div>
      </div>`;
    fleetGrid.appendChild(card);
  });

  // "Select" scrolls to booking form and pre-selects the car
  document.querySelectorAll(".car-book-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      carSelect.value = btn.dataset.id;
      document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function populateCarSelect() {
  carSelect.innerHTML = `<option value="">Select a car…</option>` +
    cars.filter(c => c.available)
        .map(c => `<option value="${c.id}">${c.name} — Rs ${c.price.toLocaleString()}/day</option>`)
        .join("");
}

/* ---------- 3) SEARCH & FILTER ---------- */
const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const priceFilter = document.getElementById("priceFilter");

function matchesPrice(price, bucket) {
  if (bucket === "all") return true;
  if (bucket === "low") return price < 6000;
  if (bucket === "mid") return price >= 6000 && price <= 10000;
  if (bucket === "high") return price > 10000;
}

function applyFilters() {
  const term = searchInput.value.trim().toLowerCase();
  const type = typeFilter.value;
  const priceBucket = priceFilter.value;

  const filtered = cars.filter(car =>
    car.name.toLowerCase().includes(term) &&
    (type === "all" || car.type === type) &&
    matchesPrice(car.price, priceBucket)
  );
  renderCars(filtered);
}

searchInput.addEventListener("input", applyFilters);
typeFilter.addEventListener("change", applyFilters);
priceFilter.addEventListener("change", applyFilters);

/* ---------- 4) BOOKING FORM VALIDATION ---------- */
const bookingForm = document.getElementById("bookingForm");
const formSuccess = document.getElementById("formSuccess");

function setError(fieldId, message) {
  const field = document.getElementById(fieldId);
  const errorEl = document.getElementById("err-" + fieldId);
  field.closest(".form-field").classList.toggle("invalid", !!message);
  errorEl.textContent = message || "";
}

function validateForm(data) {
  let valid = true;

  if (!data.fullName.trim() || data.fullName.trim().length < 3) {
    setError("fullName", "Enter your full name (min 3 characters).");
    valid = false;
  } else setError("fullName", "");

  const phoneRegex = /^03\d{9}$/;
  if (!phoneRegex.test(data.phone.trim())) {
    setError("phone", "Enter a valid number, e.g. 03001234567.");
    valid = false;
  } else setError("phone", "");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.email.trim())) {
    setError("email", "Enter a valid email address.");
    valid = false;
  } else setError("email", "");

  if (!data.pickupDate) {
    setError("pickupDate", "Pickup date is required.");
    valid = false;
  } else setError("pickupDate", "");

  if (!data.returnDate) {
    setError("returnDate", "Return date is required.");
    valid = false;
  } else if (data.pickupDate && data.returnDate <= data.pickupDate) {
    setError("returnDate", "Return date must be after pickup date.");
    valid = false;
  } else setError("returnDate", "");

  if (!data.carSelect) {
    setError("carSelect", "Please choose a car.");
    valid = false;
  } else setError("carSelect", "");

  return valid;
}

bookingForm.addEventListener("submit", e => {
  e.preventDefault();
  const data = {
    fullName: document.getElementById("fullName").value,
    phone: document.getElementById("phone").value,
    email: document.getElementById("email").value,
    pickupDate: document.getElementById("pickupDate").value,
    returnDate: document.getElementById("returnDate").value,
    carSelect: document.getElementById("carSelect").value,
  };

  if (!validateForm(data)) {
    formSuccess.hidden = true;
    return;
  }

  const chosenCar = cars.find(c => c.id === Number(data.carSelect));
  saveBooking({ ...data, carName: chosenCar.name });

  formSuccess.hidden = false;
  bookingForm.reset();
  setTimeout(() => (formSuccess.hidden = true), 4000);
});

/* ---------- 5) BOOKING HISTORY (LocalStorage — bonus feature) ---------- */
const historySection = document.getElementById("history");
const historyList = document.getElementById("historyList");

function saveBooking(booking) {
  const bookings = JSON.parse(localStorage.getItem("roadway_bookings") || "[]");
  bookings.unshift(booking);
  localStorage.setItem("roadway_bookings", JSON.stringify(bookings.slice(0, 5)));
  renderHistory();
}

function renderHistory() {
  const bookings = JSON.parse(localStorage.getItem("roadway_bookings") || "[]");
  if (bookings.length === 0) {
    historySection.hidden = true;
    return;
  }
  historySection.hidden = false;
  historyList.innerHTML = bookings.map(b => `
    <div class="history-item">
      <strong>${b.carName}</strong>
      <span>${b.fullName} · ${b.pickupDate} → ${b.returnDate}</span>
    </div>`).join("");
}

/* ---------- 6) DARK MODE TOGGLE ---------- */
const themeToggle = document.getElementById("themeToggle");
const root = document.documentElement;

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  localStorage.setItem("roadway_theme", theme);
}
themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});
applyTheme(localStorage.getItem("roadway_theme") || "light");

/* ---------- 7) MOBILE NAV ---------- */
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");
hamburger.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach(a =>
  a.addEventListener("click", () => navLinks.classList.remove("open"))
);

/* ---------- 8) SCROLL REVEAL ---------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in-view");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

/* ---------- INIT ---------- */
renderCars(cars);
populateCarSelect();
renderHistory();