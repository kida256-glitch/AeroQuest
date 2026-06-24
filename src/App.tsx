import { useState, useEffect } from 'react';
import { Plane, Building, Car, Calendar, Compass, AlertCircle, ShoppingCart, ShieldCheck, HelpCircle, MapPin, Sparkles, TrendingDown } from 'lucide-react';
import FlightSearch from './components/FlightSearch';
import AccommodationSearch from './components/AccommodationSearch';
import CarRentalSearch from './components/CarRentalSearch';
import InteractiveMap from './components/InteractiveMap';
import ItineraryBuilder from './components/ItineraryBuilder';
import PaymentSimulator from './components/PaymentSimulator';
import SmartAlerts from './components/SmartAlerts';
import { Cart, TravelPreferences, PlaceToVisit, PricingAlert, Itinerary, Flight, Hotel, CarRental } from './types';
import { MOCK_ALERT_PRESETS } from './data';

export default function App() {
  const [activeTab, setActiveTab] = useState<'flights' | 'lodging' | 'cars' | 'itinerary' | 'alerts' | 'checkout'>('flights');
  
  // App state
  const [preferences, setPreferences] = useState<TravelPreferences>({
    destination: 'Paris',
    fromCity: 'New York',
    departDate: '2026-07-10',
    returnDate: '2026-07-17',
    passengersCount: 1,
    budget: 'moderate',
    style: 'culture'
  });

  const [cart, setCart] = useState<Cart>({
    flight: null,
    hotel: null,
    car: null
  });

  // Dynamic recommendations and alerts from Gemini API
  const [places, setPlaces] = useState<PlaceToVisit[]>([]);
  const [alerts, setAlerts] = useState<PricingAlert[]>([]);
  const [tips, setTips] = useState<string[]>([]);
  const [centralCoords, setCentralCoords] = useState<{ lat: number; lng: number }>({ lat: 48.8566, lng: 2.3522 });
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);

  // Itinerary states
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [isLoadingItinerary, setIsLoadingItinerary] = useState(false);
  const [isCustomizingItinerary, setIsCustomizingItinerary] = useState(false);

  // Map focus triggers
  const [activePlaceId, setActivePlaceId] = useState<string | null>(null);

  // Payment states
  const [isPaid, setIsPaid] = useState(false);

  // Fetch recommendations whenever the destination, budget, or style changes
  useEffect(() => {
    let active = true;
    const fetchRecommendations = async () => {
      setIsLoadingRecommendations(true);
      setRecError(null);
      try {
        const response = await fetch('/api/recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            destination: preferences.destination,
            budget: preferences.budget,
            style: preferences.style,
            durationDays: 3
          })
        });
        const data = await response.json();
        if (!active) return;

        if (data.places) setPlaces(data.places);
        if (data.alerts) setAlerts(data.alerts);
        if (data.tips) setTips(data.tips);
        if (data.coords) setCentralCoords(data.coords);
        if (data.warn) console.warn(data.warn);
      } catch (err: any) {
        console.error("Failed fetching travel guides:", err);
        if (active) {
          setRecError("Operating in fallback simulation mode.");
        }
      } finally {
        if (active) {
          setIsLoadingRecommendations(false);
        }
      }
    };

    fetchRecommendations();
    return () => { active = false; };
  }, [preferences.destination, preferences.budget, preferences.style]);

  // Generate / update Day-by-Day Travel Calendar
  const handleGenerateItinerary = async (customInstruction?: string) => {
    if (customInstruction) {
      setIsCustomizingItinerary(true);
    } else {
      setIsLoadingItinerary(true);
    }

    try {
      const response = await fetch('/api/generate-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: preferences.destination,
          durationDays: 3,
          flight: cart.flight,
          hotel: cart.hotel,
          car: cart.car,
          style: preferences.style,
          budget: preferences.budget,
          customInstruction // Pass client-side adjustment requests
        })
      });
      const data = await response.json();
      setItinerary(data);
      setActiveTab('itinerary');
    } catch (err) {
      console.error("Failed generating itinerary:", err);
    } finally {
      setIsLoadingItinerary(false);
      setIsCustomizingItinerary(false);
    }
  };

  // Automatically trigger calendar compile when entering Itinerary tab if not yet created
  useEffect(() => {
    if (activeTab === 'itinerary' && !itinerary && !isLoadingItinerary) {
      handleGenerateItinerary();
    }
  }, [activeTab]);

  const handleUpdatePreferences = (prefs: Partial<TravelPreferences>) => {
    setPreferences(prev => {
      const updated = { ...prev, ...prefs };
      // Clear itinerary and payments when destination resets
      if (prefs.destination && prefs.destination !== prev.destination) {
        setItinerary(null);
        setIsPaid(false);
        setCart({ flight: null, hotel: null, car: null });
      }
      return updated;
    });
  };

  const handleSelectFlight = (
    flight: Flight,
    passengers: { name: string; age: number; seat: string }[],
    cabinClass: 'economy' | 'business' | 'first'
  ) => {
    setCart(prev => ({
      ...prev,
      flight: { flight, passengers, cabinClass }
    }));
    // Auto-advance tabs
    setActiveTab('lodging');
  };

  const handleSelectHotel = (
    hotel: Hotel,
    nights: number,
    roomName: string,
    checkIn: string
  ) => {
    setCart(prev => ({
      ...prev,
      hotel: { hotel, nights, roomName, checkIn }
    }));
    setActiveTab('cars');
  };

  const handleSelectCar = (
    car: CarRental,
    days: number,
    pickupDate: string
  ) => {
    setCart(prev => ({
      ...prev,
      car: { car, days, pickupDate }
    }));
    setActiveTab('alerts');
  };

  const handleSelectCoordinate = (lat: number, lng: number, placeId: string) => {
    setCentralCoords({ lat, lng });
    setActivePlaceId(placeId);
  };

  const handlePaymentSuccess = () => {
    setIsPaid(true);
    // Clear out active booking cart but keep reference for boarding pass
  };

  const handleResetTrip = () => {
    setCart({ flight: null, hotel: null, car: null });
    setItinerary(null);
    setIsPaid(false);
    setActiveTab('flights');
  };

  const cartItemsCount = (cart.flight ? 1 : 0) + (cart.hotel ? 1 : 0) + (cart.car ? 1 : 0);

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 font-sans antialiased pb-16">
      
      {/* Dynamic Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm/50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-indigo-600/25">
              ✈️
            </span>
            <div>
              <h1 className="font-black tracking-tight text-slate-900 text-sm leading-none uppercase">AeroQuest</h1>
              <p className="text-[10px] text-indigo-600 font-bold tracking-wider uppercase mt-1">Travel Planning System</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200/50">
            <button
              onClick={() => setActiveTab('flights')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'flights' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              <span>Flights</span>
            </button>
            <button
              onClick={() => setActiveTab('lodging')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'lodging' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              <Building className="w-3.5 h-3.5" />
              <span>Stay</span>
            </button>
            <button
              onClick={() => setActiveTab('cars')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'cars' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              <span>Car Rental</span>
            </button>
            <button
              onClick={() => setActiveTab('alerts')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'alerts' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              <TrendingDown className="w-3.5 h-3.5" />
              <span>Smart Alerts</span>
            </button>
            <button
              onClick={() => setActiveTab('itinerary')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'itinerary' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-950'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Itinerary</span>
            </button>
          </nav>

          {/* Checkout & Cart actions */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setActiveTab('checkout')}
              className={`relative px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'checkout'
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Checkout</span>
              {cartItemsCount > 0 && !isPaid && (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center animate-bounce border-2 border-white">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {isPaid && (
              <button
                onClick={handleResetTrip}
                className="px-3.5 py-2 rounded-xl text-xs font-extrabold text-indigo-600 hover:bg-indigo-50 border border-dashed border-indigo-200 cursor-pointer"
              >
                Plan New Trip
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Sub-tabs for small screen responsive drawer */}
      <div className="md:hidden bg-white border-b border-slate-100 px-4 py-2 flex gap-1.5 overflow-x-auto">
        <button
          onClick={() => setActiveTab('flights')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
            activeTab === 'flights' ? 'bg-indigo-50 text-indigo-700 font-extrabold' : 'text-slate-500'
          }`}
        >
          Flights
        </button>
        <button
          onClick={() => setActiveTab('lodging')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
            activeTab === 'lodging' ? 'bg-indigo-50 text-indigo-700 font-extrabold' : 'text-slate-500'
          }`}
        >
          Lodging
        </button>
        <button
          onClick={() => setActiveTab('cars')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
            activeTab === 'cars' ? 'bg-indigo-50 text-indigo-700 font-extrabold' : 'text-slate-500'
          }`}
        >
          Cars
        </button>
        <button
          onClick={() => setActiveTab('alerts')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
            activeTab === 'alerts' ? 'bg-indigo-50 text-indigo-700 font-extrabold' : 'text-slate-500'
          }`}
        >
          Alerts
        </button>
        <button
          onClick={() => setActiveTab('itinerary')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
            activeTab === 'itinerary' ? 'bg-indigo-50 text-indigo-700 font-extrabold' : 'text-slate-500'
          }`}
        >
          Itinerary
        </button>
      </div>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 pt-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Left Side Content (65%) */}
        <div className="xl:col-span-8 space-y-6">
          
          {/* Main Action Component */}
          {activeTab === 'flights' && (
            <FlightSearch
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
              onSelectFlight={handleSelectFlight}
              selectedFlightId={cart.flight?.flight.id || null}
            />
          )}

          {activeTab === 'lodging' && (
            <AccommodationSearch
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
              onSelectHotel={handleSelectHotel}
              selectedHotelId={cart.hotel?.hotel.id || null}
            />
          )}

          {activeTab === 'cars' && (
            <CarRentalSearch
              preferences={preferences}
              onUpdatePreferences={handleUpdatePreferences}
              onSelectCar={handleSelectCar}
              selectedCarId={cart.car?.car.id || null}
            />
          )}

          {activeTab === 'alerts' && (
            <SmartAlerts
              alerts={alerts}
              tips={tips}
              preferences={preferences}
              isLoading={isLoadingRecommendations}
            />
          )}

          {activeTab === 'itinerary' && (
            <ItineraryBuilder
              itinerary={itinerary}
              preferences={preferences}
              onCustomizeItinerary={(req) => handleGenerateItinerary(req)}
              isCustomizing={isCustomizingItinerary}
              onSelectCoordinate={handleSelectCoordinate}
            />
          )}

          {activeTab === 'checkout' && (
            <PaymentSimulator
              cart={cart}
              onPaymentSuccess={handlePaymentSuccess}
              isPaid={isPaid}
            />
          )}

        </div>

        {/* Right Side Visual Hub (35%) — Always features the interactive map and guide pins */}
        <div className="xl:col-span-4 space-y-5">
          
          {/* Map Heading */}
          <div className="bg-white rounded-3xl border border-slate-150 p-5 shadow-sm text-left">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5">
                <Compass className="w-5 h-5 text-indigo-600 animate-spin" style={{ animationDuration: '40s' }} />
                <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider">Dynamic Visual Hub</h3>
              </div>
              <span className="text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 border border-indigo-100/50 px-2.5 py-0.5 rounded-full">
                {preferences.destination}
              </span>
            </div>

            {/* Interactive map module */}
            <InteractiveMap
              destination={preferences.destination}
              centralCoords={centralCoords}
              places={places}
              selectedHotel={cart.hotel?.hotel || null}
              selectedFlight={cart.flight?.flight || null}
              itineraryItems={itinerary?.items || []}
              activePlaceId={activePlaceId}
              onSelectPlace={setActivePlaceId}
            />
          </div>

          {/* Recommended Sights/Dining quick links */}
          {places.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-150 p-5 shadow-sm text-left space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">Hotspots in {preferences.destination}</h4>
                <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded">AI Grounded</span>
              </div>

              <div className="space-y-2.5">
                {places.map(p => {
                  let emoji = '📍';
                  if (p.category === 'dining') emoji = '🍽️';
                  if (p.category === 'shopping') emoji = '🛍️';
                  if (p.category === 'activity') emoji = '🧗';
                  if (p.category === 'sightseeing') emoji = '🗼';

                  const isActive = activePlaceId === p.id;

                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelectCoordinate(p.lat, p.lng, p.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-all duration-300 flex items-start gap-2.5 cursor-pointer ${
                        isActive
                          ? 'border-indigo-500 bg-indigo-50/20 shadow-inner'
                          : 'border-slate-100 hover:border-slate-200/80 bg-slate-50/40 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-base shrink-0">{emoji}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 justify-between">
                          <h5 className="font-bold text-slate-800 text-xs truncate leading-none">{p.name}</h5>
                          <span className="text-[10px] text-amber-500 shrink-0 font-bold">★ {p.rating}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 capitalize font-bold mt-1 tracking-wider">{p.category}</p>
                        <p className="text-[10px] text-slate-500 mt-1 line-clamp-1 leading-normal">{p.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>

      </main>
    </div>
  );
}
