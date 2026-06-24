import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Initialize Gemini API client safely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Preset coordinates for major global cities to ensure high-fidelity maps
const cityCoordinates: { [key: string]: { lat: number; lng: number } } = {
  paris: { lat: 48.8566, lng: 2.3522 },
  tokyo: { lat: 35.6762, lng: 139.6503 },
  london: { lat: 51.5074, lng: -0.1278 },
  newyork: { lat: 40.7128, lng: -74.0060 },
  rome: { lat: 41.9028, lng: 12.4964 },
  bali: { lat: -8.4095, lng: 115.1889 },
  sydney: { lat: -33.8688, lng: 151.2093 },
  cairo: { lat: 30.0444, lng: 31.2357 },
  riodejaneiro: { lat: -22.9068, lng: -43.1729 },
  honolulu: { lat: 21.3069, lng: -157.8583 }
};

function getCityCoords(destination: string) {
  const norm = destination.toLowerCase().replace(/[^a-z]/g, '');
  for (const city of Object.keys(cityCoordinates)) {
    if (norm.includes(city) || city.includes(norm)) {
      return cityCoordinates[city];
    }
  }
  // Default to a random but stable coordinate based on name seed
  let hash = 0;
  for (let i = 0; i < destination.length; i++) {
    hash = destination.charCodeAt(i) + ((hash << 5) - hash);
  }
  const lat = 20 + (Math.abs(hash % 40) - 20); // between 0 and 40
  const lng = (hash % 180); // between -180 and 180
  return { lat, lng };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries <= 0) {
      throw error;
    }
    const isTransient = 
      error.status === 503 || 
      error.statusCode === 503 ||
      error.status === 429 ||
      error.statusCode === 429 ||
      (error.message && (
        error.message.includes("503") || 
        error.message.includes("429") || 
        error.message.includes("high demand") || 
        error.message.includes("temporary") || 
        error.message.includes("UNAVAILABLE") ||
        error.message.includes("RESOURCE_EXHAUSTED")
      ));
    
    if (isTransient) {
      console.warn(`Transient Gemini API error detected: ${error.message || error}. Retrying in ${delay}ms... (${retries} retries left).`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

// Fallback recommendations if Gemini is not initialized or fails
function getMockRecommendations(destination: string, budget: string, style: string) {
  const coords = getCityCoords(destination);
  return {
    places: [
      {
        id: "p1",
        name: `Historic Landmark of ${destination}`,
        category: "sightseeing",
        description: `A breathtaking, historic site representing the true heritage of ${destination}. Perfect for sightseeing and photography.`,
        lat: coords.lat + 0.005,
        lng: coords.lng - 0.003,
        rating: 4.8
      },
      {
        id: "p2",
        name: `Central Street Gourmet`,
        category: "dining",
        description: `Highly rated local restaurant offering authentic culinary delights from the region. Popular with locals and travellers alike.`,
        lat: coords.lat - 0.004,
        lng: coords.lng + 0.006,
        rating: 4.6
      },
      {
        id: "p3",
        name: `${destination} Explorer Walk`,
        category: "activity",
        description: "An interactive, curated group activity to explore the hidden pathways, secret gardens, and culture of the local community.",
        lat: coords.lat + 0.002,
        lng: coords.lng + 0.002,
        rating: 4.7
      },
      {
        id: "p4",
        name: `Local Heritage Market`,
        category: "shopping",
        description: `Bustling and colorful marketplace with artisanal goods, unique souvenirs, and vibrant clothing stalls of ${destination}.`,
        lat: coords.lat - 0.002,
        lng: coords.lng - 0.005,
        rating: 4.5
      }
    ],
    alerts: [
      {
        id: "a1",
        title: "Flight Price Trend Drop",
        description: `Historical analysis shows flight prices to ${destination} are down 14% compared to last month. This is an optimal time to book.`,
        severity: "good",
        type: "flight",
        trend: "down",
        changePercent: 14
      },
      {
        id: "a2",
        title: "Weekend Hotel Surcharge Active",
        description: "Accommodation prices spike up to 18% on Fridays and Saturdays. Consider shifting dates to Mon-Thu for cost savings.",
        severity: "warning",
        type: "hotel",
        trend: "up",
        changePercent: 18
      },
      {
        id: "a3",
        title: "Compact Car Rental Savings",
        description: "Car rentals in this area are highly competitive. SUV prices are stable, but economy rates have fallen 8% today.",
        severity: "info",
        type: "car",
        trend: "down",
        changePercent: 8
      }
    ],
    tips: [
      `Pack comfortable walking shoes as ${destination} is highly pedestrian-friendly around historical quarters.`,
      `The local tap water is safe, but keeping a reusable insulated bottle is recommended for hot summer days.`,
      `A standard tipping rate of 10% is customary at local bistros and dining lounges.`
    ],
    coords
  };
}

// 1. Recommendations Endpoint with Gemini API (using Structured Schema)
app.post("/api/recommendations", async (req, res) => {
  const { destination, budget = "moderate", style = "culture", durationDays = 3 } = req.body;

  if (!destination) {
    return res.status(400).json({ error: "Destination is required" });
  }

  const coords = getCityCoords(destination);

  if (!ai) {
    // Return mock structured response with coordinates if Gemini API is not configured
    return res.json({
      ...getMockRecommendations(destination, budget, style),
      isDemo: true,
      warn: "Gemini API Key is missing. Operating in high-fidelity simulation mode."
    });
  }

  try {
    const prompt = `Provide 4 highly specific places to visit, 3 dynamic smart travel pricing alerts, and 3 actionable local travel tips for a trip to: "${destination}".
Trip Style: ${style}
Trip Budget Class: ${budget}
Duration: ${durationDays} days.
The city coordinates are lat: ${coords.lat}, lng: ${coords.lng}. Plot your suggested places to visit with realistic offsets (+/- 0.02 degrees) around this central coordinate to represent a realistic cluster on an interactive map.`;

    const response = await withRetry(() => ai!.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an elite AI Travel Concierge. Generate travel recommendations.
You must return a valid JSON object matching the requested schema.
The latitude and longitude for places MUST be realistic and clustered closely around the provided central coordinate.
Categories for places must be exactly 'sightseeing', 'dining', 'activity', or 'shopping'.
Severity for alerts must be 'good', 'warning', or 'info'.
Type for alerts must be 'flight', 'hotel', or 'car'.
Trend for alerts must be 'up', 'down', or 'stable'.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["places", "alerts", "tips"],
          properties: {
            places: {
              type: Type.ARRAY,
              description: "Four recommended attractions/dining/activities",
              items: {
                type: Type.OBJECT,
                required: ["name", "category", "description", "lat", "lng", "rating"],
                properties: {
                  name: { type: Type.STRING },
                  category: { type: Type.STRING, description: "Must be sightseeing, dining, activity, or shopping" },
                  description: { type: Type.STRING },
                  lat: { type: Type.NUMBER },
                  lng: { type: Type.NUMBER },
                  rating: { type: Type.NUMBER }
                }
              }
            },
            alerts: {
              type: Type.ARRAY,
              description: "Three pricing alerts (for flight, hotel, and car rental)",
              items: {
                type: Type.OBJECT,
                required: ["title", "description", "severity", "type", "trend", "changePercent"],
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  severity: { type: Type.STRING, description: "Must be good, warning, or info" },
                  type: { type: Type.STRING, description: "Must be flight, hotel, or car" },
                  trend: { type: Type.STRING, description: "Must be up, down, or stable" },
                  changePercent: { type: Type.INTEGER }
                }
              }
            },
            tips: {
              type: Type.ARRAY,
              description: "Three quick local insights or tips",
              items: { type: Type.STRING }
            }
          }
        }
      }
    }));

    const text = response.text || "{}";
    const data = JSON.parse(text);

    // Give each place a unique ID
    if (data.places) {
      data.places = data.places.map((p: any, idx: number) => ({
        ...p,
        id: `p-${idx}-${Date.now()}`
      }));
    }
    // Give each alert a unique ID
    if (data.alerts) {
      data.alerts = data.alerts.map((a: any, idx: number) => ({
        ...a,
        id: `a-${idx}-${Date.now()}`
      }));
    }

    res.json({
      ...data,
      coords,
      isDemo: false
    });
  } catch (error: any) {
    console.error("Gemini Recommendations Error:", error);
    // Graceful fallback to simulated high-fidelity data
    res.json({
      ...getMockRecommendations(destination, budget, style),
      isDemo: true,
      error: error.message
    });
  }
});

// 2. Generate Itinerary Endpoint with Gemini API
app.post("/api/generate-itinerary", async (req, res) => {
  const { destination, durationDays = 3, flight, hotel, car, style = "relaxation", budget = "moderate" } = req.body;

  if (!destination) {
    return res.status(400).json({ error: "Destination is required" });
  }

  const coords = getCityCoords(destination);

  const mockItineraryItems = [];
  for (let d = 1; d <= durationDays; d++) {
    mockItineraryItems.push(
      {
        id: `m-it-${d}-1`,
        day: d,
        time: "09:00 AM",
        title: d === 1 ? "Arrival & Welcome Briefing" : "Morning Explorer Activity",
        description: d === 1 
          ? `Arrive at the airport. Grab your transport and check-in to your beautiful room.` 
          : `Head out to discover the stunning sunrise vistas and scenic routes of ${destination}.`,
        category: d === 1 ? "flight" : "sightseeing",
        lat: coords.lat + 0.003,
        lng: coords.lng - 0.002
      },
      {
        id: `m-it-${d}-2`,
        day: d,
        time: "01:00 PM",
        title: "Traditional Lunch Feast",
        description: `Dine at a highly acclaimed regional bistro serving delicious local treats.`,
        category: "dining",
        lat: coords.lat - 0.002,
        lng: coords.lng + 0.004
      },
      {
        id: `m-it-${d}-3`,
        day: d,
        time: "04:00 PM",
        title: "Leisure Cultural Experience",
        description: `Stroll through old streets, visit craft shops, and absorb the authentic local scene of ${destination}.`,
        category: "activity",
        lat: coords.lat + 0.001,
        lng: coords.lng + 0.001
      }
    );
  }

  const mockTips = [
    "Arrive early to avoid crowd peaks at primary city sites.",
    "Utilize regional travel passes or transport bundles to save heavily.",
    "Locals appreciate simple greetings in their regional language!"
  ];

  if (!ai) {
    return res.json({
      destination,
      durationDays,
      items: mockItineraryItems,
      tips: mockTips,
      isDemo: true,
      warn: "Gemini API Key is missing. Operating in high-fidelity simulation mode."
    });
  }

  try {
    const flightText = flight ? `Flight booked: ${flight.airline} Flight ${flight.flightNumber} from ${flight.fromCity} to ${flight.toCity} ($${flight.price})` : "No flight booked yet";
    const hotelText = hotel ? `Hotel booked: ${hotel.hotel.name} ($${hotel.hotel.pricePerNight}/night) with room: ${hotel.roomName}` : "No hotel booked yet";
    const carText = car ? `Car rented: ${car.car.provider} - ${car.car.model} ($${car.car.pricePerDay}/day)` : "No car rented yet";

    const prompt = `Design a fully integrated, premium day-by-day travel itinerary for a ${durationDays}-day trip to "${destination}".
Travel details to integrate (please mention them in appropriate day, e.g. Flight on Day 1, Hotel check-in/stay, Car pick-up/use if specified):
- ${flightText}
- ${hotelText}
- ${carText}
Trip style: ${style}
Budget class: ${budget}
Generate exactly 3 structured events/activities per day (Morning, Afternoon, Evening) with correct day markers and times.
Central coordinates for plotting activities: lat: ${coords.lat}, lng: ${coords.lng}. Plot your coordinates with slight offsets around this central location so they render correctly on a map.`;

    const response = await withRetry(() => ai!.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an elite Travel Itinerary Planner.
Generate a structured travel itinerary in JSON.
You must return a valid JSON object matching the requested schema.
Each event must have realistic lat/lng coordinates near the city center.
Category must be exactly one of: 'flight', 'hotel', 'car', 'sightseeing', 'dining', 'activity'.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["destination", "durationDays", "items", "tips"],
          properties: {
            destination: { type: Type.STRING },
            durationDays: { type: Type.INTEGER },
            items: {
              type: Type.ARRAY,
              description: "List of chronologically ordered itinerary items across all days",
              items: {
                type: Type.OBJECT,
                required: ["day", "time", "title", "description", "category", "lat", "lng"],
                properties: {
                  day: { type: Type.INTEGER, description: "Day number (1, 2, 3...)" },
                  time: { type: Type.STRING, description: "E.g. '09:00 AM', '02:30 PM'" },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  category: { type: Type.STRING, description: "Must be flight, hotel, car, sightseeing, dining, or activity" },
                  lat: { type: Type.NUMBER },
                  lng: { type: Type.NUMBER }
                }
              }
            },
            tips: {
              type: Type.ARRAY,
              description: "Three premium curated travel advice or safety tips specific to this itinerary",
              items: { type: Type.STRING }
            }
          }
        }
      }
    }));

    const text = response.text || "{}";
    const data = JSON.parse(text);

    // Inject unique IDs for React key safety
    if (data.items) {
      data.items = data.items.map((item: any, idx: number) => ({
        ...item,
        id: `it-${idx}-${Date.now()}`
      }));
    }

    res.json({
      ...data,
      isDemo: false
    });
  } catch (error: any) {
    console.error("Gemini Itinerary Error:", error);
    res.json({
      destination,
      durationDays,
      items: mockItineraryItems,
      tips: mockTips,
      isDemo: true,
      error: error.message
    });
  }
});

// Serve frontend build files in production
if (process.env.NODE_ENV !== "production") {
  createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  }).then((vite) => {
    app.use(vite.middlewares);
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  });
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}
