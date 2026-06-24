import { Flight, Hotel, CarRental } from './types';

export const POPULAR_CITIES = [
  { name: 'Paris', code: 'PAR', country: 'France', img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=400&q=80' },
  { name: 'Tokyo', code: 'TYO', country: 'Japan', img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=400&q=80' },
  { name: 'London', code: 'LON', country: 'United Kingdom', img: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=400&q=80' },
  { name: 'New York', code: 'NYC', country: 'United States', img: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=400&q=80' },
  { name: 'Rome', code: 'ROM', country: 'Italy', img: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=400&q=80' },
  { name: 'Bali', code: 'DPS', country: 'Indonesia', img: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=400&q=80' },
  { name: 'Sydney', code: 'SYD', country: 'Australia', img: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=400&q=80' },
  { name: 'Cairo', code: 'CAI', country: 'Egypt', img: 'https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=400&q=80' },
  { name: 'Rio de Janeiro', code: 'RIO', country: 'Brazil', img: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=400&q=80' },
  { name: 'Honolulu', code: 'HNL', country: 'United States', img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80' }
];

export const MOCK_FLIGHTS: Flight[] = [
  // Paris
  { id: 'f1', airline: 'Air France', flightNumber: 'AF-104', fromCode: 'NYC', toCode: 'PAR', fromCity: 'New York', toCity: 'Paris', departureTime: '08:30 PM', arrivalTime: '10:00 AM', price: 680, duration: '7h 30m', stops: 0, logo: '✈️' },
  { id: 'f2', airline: 'Delta Air Lines', flightNumber: 'DL-242', fromCode: 'NYC', toCode: 'PAR', fromCity: 'New York', toCity: 'Paris', departureTime: '11:15 PM', arrivalTime: '12:45 PM', price: 740, duration: '7h 30m', stops: 0, logo: '✈️' },
  { id: 'f3', airline: 'Lufthansa', flightNumber: 'LH-401', fromCode: 'NYC', toCode: 'PAR', fromCity: 'New York', toCity: 'Paris', departureTime: '04:20 PM', arrivalTime: '08:50 AM', price: 590, duration: '10h 30m', stops: 1, logo: '✈️' },
  // Tokyo
  { id: 'f4', airline: 'Japan Airlines', flightNumber: 'JL-005', fromCode: 'NYC', toCode: 'TYO', fromCity: 'New York', toCity: 'Tokyo', departureTime: '01:30 PM', arrivalTime: '04:45 PM', price: 1250, duration: '14h 15m', stops: 0, logo: '✈️' },
  { id: 'f5', airline: 'ANA Cargo', flightNumber: 'NH-109', fromCode: 'NYC', toCode: 'TYO', fromCity: 'New York', toCity: 'Tokyo', departureTime: '10:20 AM', arrivalTime: '01:30 PM', price: 1180, duration: '14h 10m', stops: 0, logo: '✈️' },
  // London
  { id: 'f6', airline: 'British Airways', flightNumber: 'BA-178', fromCode: 'NYC', toCode: 'LON', fromCity: 'New York', toCity: 'London', departureTime: '10:00 AM', arrivalTime: '10:10 PM', price: 550, duration: '7h 10m', stops: 0, logo: '✈️' },
  { id: 'f7', airline: 'Virgin Atlantic', flightNumber: 'VS-004', fromCode: 'NYC', toCode: 'LON', fromCity: 'New York', toCity: 'London', departureTime: '06:30 PM', arrivalTime: '06:40 AM', price: 620, duration: '7h 10m', stops: 0, logo: '✈️' },
  // Rome
  { id: 'f8', airline: 'ITA Airways', flightNumber: 'AZ-609', fromCode: 'NYC', toCode: 'ROM', fromCity: 'New York', toCity: 'Rome', departureTime: '04:55 PM', arrivalTime: '07:15 AM', price: 790, duration: '8h 20m', stops: 0, logo: '✈️' },
  // Bali
  { id: 'f9', airline: 'Singapore Airlines', flightNumber: 'SQ-21', fromCode: 'NYC', toCode: 'DPS', fromCity: 'New York', toCity: 'Bali', departureTime: '09:00 AM', arrivalTime: '08:30 PM', price: 1450, duration: '23h 30m', stops: 1, logo: '✈️' },
  // Sydney
  { id: 'f10', airline: 'Qantas Airways', flightNumber: 'QF-12', fromCode: 'NYC', toCode: 'SYD', fromCity: 'New York', toCity: 'Sydney', departureTime: '06:00 PM', arrivalTime: '06:30 AM', price: 1600, duration: '22h 30m', stops: 1, logo: '✈️' }
];

export const MOCK_HOTELS: Hotel[] = [
  // Paris
  {
    id: 'h1',
    name: 'Le Bristol Paris - Oetker Collection',
    location: 'Champs-Élysées, Paris',
    pricePerNight: 850,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80',
    amenities: ['Free WiFi', 'Pool', 'Michelin Star Dining', 'Spa', 'Fitness Centre', 'AC'],
    description: 'A landmark of French art de vivre, located on the prestigious rue du Faubourg Saint-Honoré, famous for its historic architectural grandeur, 3-star Michelin cuisine, and gorgeous courtyard garden.',
    lat: 48.8718,
    lng: 2.3134
  },
  {
    id: 'h2',
    name: 'Hôtel Regina Louvre',
    location: '1st Arr., Paris',
    pricePerNight: 320,
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=600&q=80',
    amenities: ['Free WiFi', 'Bar', 'Room Service', 'AC', 'Family Rooms'],
    description: 'Overlooking the Louvre Museum and the Tuileries Gardens, Hôtel Regina Louvre offers an elegant traditional Parisian experience with authentic period furniture and premium room views.',
    lat: 48.8629,
    lng: 2.3323
  },
  {
    id: 'h3',
    name: 'Generator Hostel Paris',
    location: '10th Arr., Paris',
    pricePerNight: 75,
    rating: 4.1,
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80',
    amenities: ['Free WiFi', 'Rooftop Bar', 'Laundry', 'Cafe', 'Bicycle Rental'],
    description: 'A chic designer hostel featuring a vibrant rooftop terrace with views of Sacré-Cœur, social lounges, and affordable private and shared accommodations.',
    lat: 48.8786,
    lng: 2.3708
  },
  // Tokyo
  {
    id: 'h4',
    name: 'The Park Hyatt Tokyo',
    location: 'Shinjuku, Tokyo',
    pricePerNight: 690,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=80',
    amenities: ['Free WiFi', 'Indoor Pool', 'Sky Bar', 'AC', 'Spa', 'Valet Parking'],
    description: 'Perched high above Shinjuku, this luxurious hotel provides panoramic vistas of Tokyo and Mt. Fuji. Immortalized in film, it features legendary hospitality and world-class jazz lounges.',
    lat: 35.6852,
    lng: 139.6912
  },
  {
    id: 'h5',
    name: 'Shibuya Stream Hotel',
    location: 'Shibuya, Tokyo',
    pricePerNight: 280,
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=600&q=80',
    amenities: ['Free WiFi', 'Restaurant', 'AC', 'Fitness Centre', 'Laundry'],
    description: 'A stylish, industrial-modern lifestyle hub built directly in the heartbeat of Shibuya, perfect for exploring metropolitan trends, local food stalls, and the famous crossing.',
    lat: 35.6580,
    lng: 139.7016
  }
];

export const MOCK_CARS: CarRental[] = [
  { id: 'c1', provider: 'Hertz', model: 'Tesla Model 3', type: 'Luxury', pricePerDay: 85, image: '⚡️', transmission: 'Automatic', fuel: 'Electric', rating: 4.8, seats: 5 },
  { id: 'c2', provider: 'Enterprise', model: 'Toyota RAV4', type: 'SUV', pricePerDay: 65, image: '🚙', transmission: 'Automatic', fuel: 'Hybrid', rating: 4.6, seats: 5 },
  { id: 'c3', provider: 'Sixt', model: 'BMW 4 Series Convertible', type: 'Convertible', pricePerDay: 120, image: '🏎️', transmission: 'Automatic', fuel: 'Petrol', rating: 4.9, seats: 4 },
  { id: 'c4', provider: 'Avis', model: 'Hyundai i30', type: 'Economy', pricePerDay: 35, image: '🚗', transmission: 'Manual', fuel: 'Petrol', rating: 4.3, seats: 5 },
  { id: 'c5', provider: 'Alamo', model: 'Chevrolet Suburban', type: 'SUV', pricePerDay: 95, image: '🚐', transmission: 'Automatic', fuel: 'Diesel', rating: 4.5, seats: 8 }
];

export const MOCK_ALERT_PRESETS = [
  { id: 'a1', title: 'Optimal Buying Window', description: 'Our analytics suggest booking flights within the next 48 hours for maximum savings.', severity: 'good', type: 'flight', trend: 'down', changePercent: 12 },
  { id: 'a2', title: 'High Demand Peak', description: 'Hotel rooms are filling quickly. Rates have climbed 8% over the past 3 days.', severity: 'warning', type: 'hotel', trend: 'up', changePercent: 8 },
  { id: 'a3', title: 'Car Rental Stabilization', description: 'Compact rental rates are holding steady. We expect no major shifts this week.', severity: 'info', type: 'car', trend: 'stable', changePercent: 0 }
];
