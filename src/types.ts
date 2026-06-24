export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  fromCode: string;
  toCode: string;
  fromCity: string;
  toCity: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  duration: string;
  stops: number;
  logo: string;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  pricePerNight: number;
  rating: number;
  image: string;
  amenities: string[];
  description: string;
  lat: number;
  lng: number;
}

export interface CarRental {
  id: string;
  provider: string;
  model: string;
  type: 'Economy' | 'SUV' | 'Luxury' | 'Convertible';
  pricePerDay: number;
  image: string;
  transmission: 'Automatic' | 'Manual';
  fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  rating: number;
  seats: number;
}

export interface PlaceToVisit {
  id: string;
  name: string;
  category: 'sightseeing' | 'dining' | 'activity' | 'shopping';
  description: string;
  lat: number;
  lng: number;
  rating: number;
}

export interface PricingAlert {
  id: string;
  title: string;
  description: string;
  severity: 'good' | 'warning' | 'info';
  type: 'flight' | 'hotel' | 'car';
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
}

export interface ItineraryItem {
  id: string;
  day: number;
  time: string;
  title: string;
  description: string;
  category: 'flight' | 'hotel' | 'car' | 'sightseeing' | 'dining' | 'activity';
  lat?: number;
  lng?: number;
}

export interface Itinerary {
  destination: string;
  durationDays: number;
  items: ItineraryItem[];
  tips: string[];
}

export interface Cart {
  flight: {
    flight: Flight;
    passengers: { name: string; age: number; seat: string }[];
    cabinClass: 'economy' | 'business' | 'first';
  } | null;
  hotel: {
    hotel: Hotel;
    nights: number;
    roomName: string;
    checkIn: string;
  } | null;
  car: {
    car: CarRental;
    days: number;
    pickupDate: string;
  } | null;
}

export interface TravelPreferences {
  destination: string;
  fromCity: string;
  departDate: string;
  returnDate: string;
  passengersCount: number;
  budget: 'budget' | 'moderate' | 'luxury';
  style: 'adventure' | 'relaxation' | 'family' | 'culture' | 'foodie';
}
