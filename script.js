const API_BASE = "/api";
let authToken = null;
let currentRole = null;
let currentUser = null;

async function apiFetch(url, options = {}) {
  const headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  try {
    const res = await fetch(`${API_BASE}${url}`, Object.assign({}, options, { headers }));
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Something went wrong. Please try again.");
    return data;
  } catch (err) {
    if (err.name === "TypeError") {
      throw new Error("Unable to connect to the server. Please make sure the app is running on http://localhost:3000.");
    }
    throw err;
  }
}

async function signup() {
  const role = document.getElementById("role").value;
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();

  if (role === "admin") {
    alert("Admin account is fixed. Please use admin login only.");
    return;
  }
  if (!username || !password) {
    alert("Enter username and password to create account.");
    return;
  }

  try {
    const res = await apiFetch("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ username, password })
    });
    alert(res.message || "Account created successfully.");
  } catch (err) {
    alert(err.message);
  }
}

async function login() {
  const roleInput = document.getElementById("role");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const role = roleInput ? roleInput.value : "user";
  const username = usernameInput ? usernameInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value.trim() : "";

  if (!username || !password) {
    alert("Please enter username and password.");
    return;
  }

  try {
  const data = await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password })
  });

  if (!data || data.success === false) {
    alert(data?.message || "Invalid credentials");
    return;
  }

  authToken = data.token || null;
  currentRole = data.role || "user";
  currentUser = data.username || username;

  showDashboard();

} catch (err) {
  alert(err.message);
}
}

document.addEventListener("DOMContentLoaded", () => {
  const passwordInput = document.getElementById("password");
  if (passwordInput) {
    passwordInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") login();
    });
  }
});

window.login = login;
window.signup = signup;
window.logout = logout;
window.generatePlan = generatePlan;
window.saveAdminPreferences = saveAdminPreferences;

function logout() {
  authToken = null;
  currentRole = null;
  currentUser = null;
  document.getElementById("dashboard").classList.add("hidden");
  document.getElementById("login").style.display = "block";
  document.getElementById("result").innerHTML = "";
}

async function populateAdminPreferences() {
  try {
    const prefs = await apiFetch("/admin/preferences");
    document.getElementById("prefHotelMultiplier").value = prefs.hotelMultiplier;
    document.getElementById("prefFoodPerPerson").value = prefs.foodPerPerson;
    document.getElementById("prefActivityPerDay").value = prefs.activityPerDay;
    document.getElementById("prefHiddenSpotFocus").value = prefs.hiddenSpotFocus;
    document.getElementById("prefTransportPriority").value = prefs.transportPriority;
  } catch (err) {
    alert(err.message);
  }
}

async function saveAdminPreferences() {
  const payload = {
    hotelMultiplier: parseInt(document.getElementById("prefHotelMultiplier").value, 10) || 1800,
    foodPerPerson: parseInt(document.getElementById("prefFoodPerPerson").value, 10) || 700,
    activityPerDay: parseInt(document.getElementById("prefActivityPerDay").value, 10) || 900,
    hiddenSpotFocus: document.getElementById("prefHiddenSpotFocus").value.trim() || "Medium",
    transportPriority: document.getElementById("prefTransportPriority").value.trim() || "Comfort"
  };
  try {
    const res = await apiFetch("/admin/preferences", {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    alert(res.message || "Preferences saved.");
  } catch (err) {
    alert(err.message);
  }
}

function showDashboard() {
  const loginSection = document.getElementById("login");
  const dashboardSection = document.getElementById("dashboard");
  document.querySelector(".top-bar h1").innerHTML =
`✈️ Welcome ${currentUser || "Traveler"} — Plan Your Trip`;
  loginSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");

  loginSection.style.display = "none";
  dashboardSection.style.display = "block";

  const adminPanel = document.getElementById("adminPanel");

  if (currentRole === "admin") {
    adminPanel.classList.remove("hidden");
    populateAdminPreferences();
  } else {
    adminPanel.classList.add("hidden");
  }
}

async function generatePlan() {
  const payload = {
    from: document.getElementById("from").value.trim(),
    destination: document.getElementById("destination").value.trim(),
    budget: parseInt(document.getElementById("budget").value, 10),
    nights: parseInt(document.getElementById("nights").value, 10),
    adults: parseInt(document.getElementById("adults").value, 10) || 0,
    children: parseInt(document.getElementById("children").value, 10) || 0,
    rooms: parseInt(document.getElementById("rooms").value, 10) || 1,
    interests: document.getElementById("interests").value.trim(),
    travelType: document.getElementById("travelType").value,
    compare: document.getElementById("compare").value
  };

  if (!payload.from || !payload.destination || !payload.budget || !payload.nights || payload.adults < 1) {
    alert("Please fill current location, destination, budget, nights, and at least 1 adult.");
    return;
  }

  try {
    const data = await apiFetch("/plans/generate", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    const itineraryHtml = data.itinerary
      .map(
        (item) => `
      <div class="timeline-item">
        <div class="timeline-content">
          <h4>Day ${item.day}</h4>
          <p>Top spot: <b>${item.topSpot}</b> - <a href="${item.topSpotMapLink}" target="_blank" rel="noopener noreferrer">Open map</a></p>
          <p>Hidden spot: <b>${item.hiddenSpot}</b> (${data.hiddenSpotFocus} focus) - <a href="${item.hiddenSpotMapLink}" target="_blank" rel="noopener noreferrer">Open map</a></p>
        </div>
      </div>`
      )
      .join("");

    const transportHtml = data.transport.map((item) => `<li>${item}</li>`).join("");
    const hotelHtml = data.hotels
      .map(
        (item) =>
          `<li>${item.name} - <a href="${item.mapLink}" target="_blank" rel="noopener noreferrer">View on map</a></li>`
      )
      .join("");
    const activityHtml = data.activities.map((item) => `<li>${item}</li>`).join("");
    const compareRows = data.comparison
      .map(
        (row) => `<tr>
          <td>${row.destination}</td>
          <td>${row.locationType}</td>
          <td>${row.viewType}</td>
          <td>${row.bestTimeToVisit}</td>
          <td>${row.tripStyle}</td>
          <td>${row.crowdLevel}</td>
          <td>${row.highlights}</td>
          <td>${row.score}</td>
          <td>${row.review}</td>
        </tr>`
      )
      .join("");
      const flightCost = Math.round(data.totalCost * 0.40);
      const hotelCost = Math.round(data.totalCost * 0.35);
      const foodCost = Math.round(data.totalCost * 0.15);
      const activityCost = Math.round(data.totalCost * 0.10);

      const budgetUsed = ((data.totalCost / payload.budget) * 100).toFixed(1);
      const weatherData = {
        "Goa": "🌤️ 32°C, Partly Cloudy",
        "Jaipur": "☀️ 36°C, Sunny",
        "Manali": "🌦️ 18°C, Cool and Cloudy",
        "Kashmir": "🌤️ 20°C, Pleasant",
        "Kerala": "🌧️ 29°C, Humid with Showers",
        "Andaman": "🌦️ 30°C, Tropical Weather",
        "Udaipur": "☀️ 35°C, Clear Sky",
        "Munnar": "🌤️ 22°C, Misty and Pleasant",
        "Ladakh": "☀️ 15°C, Dry and Sunny",
        "Darjeeling": "🌦️ 19°C, Foggy",
      
        "Bali": "☀️ 29°C, Sunny",
        "Phuket": "🌦️ 31°C, Tropical Showers",
        "Dubai": "☀️ 38°C, Clear Sky",
        "Singapore": "🌦️ 30°C, Humid",
        "Paris": "🌧️ 22°C, Light Rain",
        "Rome": "☀️ 28°C, Sunny",
        "Zurich": "🌤️ 21°C, Pleasant",
        "Tokyo": "🌤️ 26°C, Pleasant",
        "Maldives": "☀️ 31°C, Beach Weather",
        "Istanbul": "🌤️ 27°C, Mild and Clear"
      };
      const destination = payload.destination.split(",")[0];

      const weather =
      weatherData[destination] || "☀️ Weather information unavailable";
      document.getElementById("result").innerHTML = `
      <h2>Complete Travel Plan (${data.travelType})</h2>
      <h3>🌤 Weather Information</h3>
      <p>${weather}</p>
      <p><b>User:</b> ${data.user} | <b>Route:</b> ${data.route}</p>
      <p><b>Family:</b> ${data.adults} adults, ${data.children} children | <b>Rooms:</b> ${data.rooms} | <b>Nights:</b> ${data.nights}</p>
      <p><b>Estimated Total Cost:</b> ₹${Number(data.totalCost).toLocaleString("en-IN")}</p>

      <h3>💰 Budget Analysis</h3>

      <ul>
      <li>✈ Flights: ₹${flightCost.toLocaleString("en-IN")}</li>
      <li>🏨 Hotels: ₹${hotelCost.toLocaleString("en-IN")}</li>
      <li>🍽 Food: ₹${foodCost.toLocaleString("en-IN")}</li>
      <li>🎭 Activities: ₹${activityCost.toLocaleString("en-IN")}</li>
      </ul>

<p><b>Budget Used:</b> ${budgetUsed}%</p>
      ${data.overBudgetBy > 0 ? `<p class="alert">⚠ Overspending Alert: Plan exceeds budget by ₹${Number(data.overBudgetBy).toLocaleString("en-IN")}.</p>` : `<p class="ok">✅ Budget Check: Plan is within your budget.</p>`}
      <p><b>Interests Considered:</b> ${data.interests.join(", ")}</p>

      <h3>🚕 Transportation Suggestions</h3>
      <ul>${transportHtml}</ul>

      <h3>🏨 Hotels Near Destination</h3>
      <ul>${hotelHtml}</ul>

      <h3>🎭 Activities (Cultural / Sports)</h3>
      <ul>${activityHtml}</ul>

      <h3>📅 Top Itinerary + Hidden Spots</h3>
      <div class="timeline">${itineraryHtml}</div>

      <h3>🗺 Route Map</h3>
      <div class="map-wrap">
        <iframe
          title="route-map"
          src="${data.routeMapEmbed}"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
      <p><a href="${data.routeMapLink}" target="_blank" rel="noopener noreferrer">Open full route in Google Maps</a></p>
      <button onclick="window.print()">
      📄 Download / Print Trip Plan
      </button>
      <h3>🌍 Destination Comparison (Preferences + Reviews)</h3>
      <table class="compare-table">
        <thead>
          <tr>
            <th>Destination</th>
            <th>Location Type</th>
            <th>View Type</th>
            <th>Best Time</th>
            <th>Trip Style</th>
            <th>Crowd</th>
            <th>Highlights</th>
            <th>Match Score</th>
            <th>Review Rating</th>
          </tr>
        </thead>
        <tbody>${compareRows}</tbody>
      </table>
    `;
  } catch (err) {
    alert(err.message);
  }
}
