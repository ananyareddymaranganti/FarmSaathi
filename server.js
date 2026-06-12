const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const users = [{ username: "admin", password: "BonVoyage@2026", role: "admin" }];

const adminPreferences = {
  hotelMultiplier: 1800,
  foodPerPerson: 700,
  activityPerDay: 900,
  hiddenSpotFocus: "Medium",
  transportPriority: "Comfort"
};

const destinations = [
  { id: 1, name: "Goa, India", type: "Beach" },
  { id: 2, name: "Jaipur, India", type: "Heritage" },
  { id: 3, name: "Manali, India", type: "Mountain" }
];

const hotels = [
  { id: 1, name: "Bon Voyage Central Stay", city: "Goa, India" },
  { id: 2, name: "Bon Voyage Heritage Inn", city: "Jaipur, India" },
  { id: 3, name: "Bon Voyage Hill View", city: "Manali, India" }
];

function pickTopAttractions(destination, interests, travelType) {
  const base = [
    `${destination} old town walk`,
    `${destination} central viewpoint`,
    `${destination} local market`,
    `${destination} museum district`,
    `${destination} hidden cafe street`,
    `${destination} lake sunset point`
  ];

  if (travelType === "Adventure") base.push(`${destination} trekking trail`, `${destination} adventure sports hub`);
  if (travelType === "Culture" || interests.includes("culture")) base.push(`${destination} heritage temple circuit`);
  if (interests.includes("sports")) base.push(`${destination} stadium and sports complex`);

  return base;
}

function transportSuggestions(from, destination, travelType, transportPriority) {
  const options = [
    `Flight from ${from} to ${destination} - fastest option`,
    `Train to ${destination} - balanced comfort and price`,
    `Bus/Cab combo - economical and flexible local travel`
  ];

  if (travelType === "Luxury" || String(transportPriority).toLowerCase() === "comfort") {
    options.unshift(`Private airport transfer and premium cab in ${destination}`);
  }
  if (String(transportPriority).toLowerCase() === "cheap") {
    options.push(`Public transport day-pass in ${destination}`);
  }

  return options;
}

function buildComparisonDetails(place) {
  const key = String(place).toLowerCase();
  const detail = {
    locationType: "City",
    viewType: "Urban + Culture",
    bestTimeToVisit: "October to March",
    crowdLevel: "Moderate",
    tripStyle: "Balanced",
    highlights: "food streets, landmarks, shopping"
  };

  if (key.includes("goa") || key.includes("andaman") || key.includes("phuket") || key.includes("bali") || key.includes("maldives")) {
    detail.locationType = "Coastal";
    detail.viewType = "Beach + Sunset";
    detail.bestTimeToVisit = "November to February";
    detail.crowdLevel = "High in peak season";
    detail.tripStyle = "Relaxation + Water Sports";
    detail.highlights = "beaches, nightlife, water activities";
  } else if (key.includes("manali") || key.includes("ladakh") || key.includes("kashmir") || key.includes("darjeeling")) {
    detail.locationType = "Mountain";
    detail.viewType = "Snow + Valley";
    detail.bestTimeToVisit = "April to June, September to November";
    detail.crowdLevel = "Moderate to high";
    detail.tripStyle = "Adventure + Scenic";
    detail.highlights = "viewpoints, trekking, mountain roads";
  } else if (key.includes("jaipur") || key.includes("udaipur") || key.includes("agra") || key.includes("rome") || key.includes("istanbul")) {
    detail.locationType = "Heritage";
    detail.viewType = "Architecture + History";
    detail.bestTimeToVisit = "October to March";
    detail.crowdLevel = "High";
    detail.tripStyle = "Culture + History";
    detail.highlights = "forts, museums, heritage walks";
  }

  return detail;
}

function handleLogin(req, res) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ success: false, message: "Username and password are required" });
    }

    const user = users.find((item) => item.username === username && item.password === password);
    if (!user) {
      return res.status(200).json({ success: false, message: "Invalid credentials" });
    }

    return res.status(200).json({ success: true, role: user.role, username: user.username });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Login failed" });
  }
}

function handleRegister(req, res) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ success: false, message: "Username and password are required" });
    }

    const existingUser = users.find((item) => item.username === username);
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    users.push({ username, password, role: "user" });
    return res.status(200).json({ success: true, message: "Account created successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Registration failed" });
  }
}

app.post("/api/login", handleLogin);
app.post("/api/register", handleRegister);

app.get("/api/destinations", (_req, res) => {
  try {
    return res.status(200).json({ success: true, destinations });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load destinations" });
  }
});

app.get("/api/hotels", (_req, res) => {
  try {
    return res.status(200).json({ success: true, hotels });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load hotels" });
  }
});

app.post("/api/budget", (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ success: false, message: "Budget payload is required" });
    }

    return res.status(200).json({ success: true, message: "Budget saved successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to save budget" });
  }
});

app.get("/api/map", (_req, res) => {
  try {
    return res.status(200).json({
      success: true,
      mapUrl: "https://maps.google.com/",
      message: "Map placeholder loaded"
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load map" });
  }
});

app.post("/api/auth/login", handleLogin);
app.post("/api/auth/signup", handleRegister);

app.get("/api/admin/preferences", (_req, res) => {
  try {
    return res.status(200).json(adminPreferences);
  } catch (error) {
    return res.status(500).json({ message: "Unable to load preferences" });
  }
});

app.put("/api/admin/preferences", (req, res) => {
  try {
    Object.assign(adminPreferences, req.body || {});
    return res.status(200).json({ message: "Preferences saved" });
  } catch (error) {
    return res.status(500).json({ message: "Unable to save preferences" });
  }
});

app.post("/api/plans/generate", (req, res) => {
  try {
    const {
      from,
      destination,
      budget,
      nights,
      adults,
      children = 0,
      rooms = 1,
      interests = "",
      travelType = "Budget",
      compare = ""
    } = req.body || {};

    if (!from || !destination || !budget || !nights || !adults) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const interestsList = String(interests)
      .toLowerCase()
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const compareList = String(compare)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const totalPeople = Number(adults) + Number(children || 0);
    const transportCost = Math.max(2500, totalPeople * 1800);
    const hotelCost = Number(nights) * Number(rooms || 1) * Number(adminPreferences.hotelMultiplier);
    const foodCost = Number(nights) * totalPeople * Number(adminPreferences.foodPerPerson);
    const activityCost = Number(nights) * Number(adminPreferences.activityPerDay);
    const totalCost = transportCost + hotelCost + foodCost + activityCost;

    const topSpots = pickTopAttractions(destination, interestsList, travelType);
    const hiddenSpots = [
      `${destination} hidden sunrise point`,
      `${destination} local artisan lane`,
      `${destination} uncrowded heritage corner`
    ];

    const itinerary = [];
    for (let day = 1; day <= Number(nights); day += 1) {
      const topSpot = topSpots[(day - 1) % topSpots.length];
      const hiddenSpot = hiddenSpots[(day - 1) % hiddenSpots.length];
      itinerary.push({
        day,
        topSpot,
        hiddenSpot,
        topSpotMapLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(topSpot)}`,
        hiddenSpotMapLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hiddenSpot)}`
      });
    }

    const comparison = (compareList.length ? compareList : [destination]).map((place) => {
      const detail = buildComparisonDetails(place);
      return {
        destination: place,
        score: `${70 + (place.length % 20)}/100`,
        review: `${(4 + ((place.length % 8) / 10)).toFixed(1)}/5`,
        ...detail
      };
    });

    const hotelList = hotels.slice(0, 3).map((item, index) => {
      const hotelName = `${destination} ${travelType === "Luxury" ? "Premium" : "Smart Stay"} ${index + 1}`;
      return {
        name: hotelName,
        mapLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotelName)}`
      };
    });

    return res.status(200).json({
      user: "admin",
      route: `${from} → ${destination}`,
      adults: Number(adults),
      children: Number(children || 0),
      rooms: Number(rooms || 1),
      nights: Number(nights),
      totalCost,
      budget: Number(budget),
      overBudgetBy: Math.max(0, totalCost - Number(budget)),
      interests: interestsList.length ? interestsList : ["general sightseeing"],
      transport: transportSuggestions(from, destination, travelType, adminPreferences.transportPriority),
      hotels: hotelList,
      activities: [
        "Cultural: heritage walk, local food tasting, traditional performance",
        "Sports: trekking, water sports, cycling trail"
      ],
      itinerary,
      routeMapEmbed: `https://maps.google.com/maps?q=${encodeURIComponent(`${from} to ${destination}`)}&t=&z=7&ie=UTF8&iwloc=&output=embed`,
      routeMapLink: `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(destination)}`,
      comparison,
      hiddenSpotFocus: adminPreferences.hiddenSpotFocus,
      travelType
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to generate plan" });
  }
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Bon Voyage server running at http://localhost:${PORT}`);
});
