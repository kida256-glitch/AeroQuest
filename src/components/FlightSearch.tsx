import { useState } from 'react';
import { Search, Plane, Calendar, User, ArrowRight, CheckCircle2, AlertCircle, MapPin } from 'lucide-react';
import { Flight, TravelPreferences } from '../types';
import { MOCK_FLIGHTS, POPULAR_CITIES } from '../data';

interface FlightSearchProps {
  preferences: TravelPreferences;
  onUpdatePreferences: (prefs: Partial<TravelPreferences>) => void;
  onSelectFlight: (flight: Flight, passengers: { name: string; age: number; seat: string }[], cabinClass: 'economy' | 'business' | 'first') => void;
  selectedFlightId: string | null;
}

export default function FlightSearch({
  preferences,
  onUpdatePreferences,
  onSelectFlight,
  selectedFlightId
}: FlightSearchProps) {
  const [cabinClass, setCabinClass] = useState<'economy' | 'business' | 'first'>('economy');
  const [showSeatSelector, setShowSeatSelector] = useState(false);
  const [activeFlight, setActiveFlight] = useState<Flight | null>(null);

  // Seat layout: 10 rows, A-F seats
  const rows = Array.from({ length: 10 }, (_, i) => i + 1);
  const seats = ['A', 'B', 'C', 'D', 'E', 'F'];

  const [passengerDetails, setPassengerDetails] = useState<{ name: string; age: number; seat: string }[]>(
    Array.from({ length: preferences.passengersCount }, () => ({ name: '', age: 30, seat: '' }))
  );
  const [activePassengerIndex, setActivePassengerIndex] = useState(0);

  // Track booked seats for simulator
  const [bookedSeats] = useState<string[]>(['1A', '2C', '4F', '7B', '9E', '10A']);

  const handleSeatClick = (seatCode: string) => {
    if (bookedSeats.includes(seatCode)) return;

    // Check if another passenger already chose this seat
    const alreadyChosen = passengerDetails.some((p, idx) => idx !== activePassengerIndex && p.seat === seatCode);
    if (alreadyChosen) return;

    const updated = [...passengerDetails];
    updated[activePassengerIndex].seat = seatCode;
    setPassengerDetails(updated);

    // Auto-advance to next passenger without seat or select
    if (activePassengerIndex < preferences.passengersCount - 1) {
      setActivePassengerIndex(activePassengerIndex + 1);
    }
  };

  const handleNameChange = (index: number, name: string) => {
    const updated = [...passengerDetails];
    updated[index].name = name;
    setPassengerDetails(updated);
  };

  const handleAgeChange = (index: number, age: number) => {
    const updated = [...passengerDetails];
    updated[index].age = age;
    setPassengerDetails(updated);
  };

  const handleSearchClick = (city: string) => {
    onUpdatePreferences({ destination: city });
  };

  const handleBookFlightInit = (flight: Flight) => {
    setActiveFlight(flight);
    // Reset passenger list based on preferences
    setPassengerDetails(
      Array.from({ length: preferences.passengersCount }, (_, idx) => ({
        name: passengerDetails[idx]?.name || '',
        age: passengerDetails[idx]?.age || 30,
        seat: passengerDetails[idx]?.seat || ''
      }))
    );
    setActivePassengerIndex(0);
    setShowSeatSelector(true);
  };

  const handleConfirmBooking = () => {
    if (!activeFlight) return;

    // Validation: make sure all names are filled and seats chosen
    const incomplete = passengerDetails.some(p => !p.name.trim() || !p.seat);
    if (incomplete) {
      alert("Please specify passenger names and choose seats for all passengers before proceeding.");
      return;
    }

    onSelectFlight(activeFlight, passengerDetails, cabinClass);
    setShowSeatSelector(false);
  };

  const filteredFlights = MOCK_FLIGHTS.filter(f => {
    const destMatch = f.toCity.toLowerCase().includes(preferences.destination.toLowerCase()) ||
                      f.toCode.toLowerCase().includes(preferences.destination.toLowerCase());
    return destMatch;
  });

  return (
    <div className="space-y-6 text-left">
      {/* Search Input Panels */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Departure City</label>
            <div className="relative flex items-center">
              <Plane className="absolute left-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
                value={preferences.fromCity}
                onChange={(e) => onUpdatePreferences({ fromCity: e.target.value })}
              />
            </div>
          </div>

          <div className="relative">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Destination City</label>
            <div className="relative flex items-center">
              <MapPin className="absolute left-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search destination..."
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
                value={preferences.destination}
                onChange={(e) => onUpdatePreferences({ destination: e.target.value })}
              />
            </div>
          </div>

          <div className="relative">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Depart Date</label>
            <div className="relative flex items-center">
              <Calendar className="absolute left-3 w-4 h-4 text-slate-400" />
              <input
                type="date"
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
                value={preferences.departDate}
                onChange={(e) => onUpdatePreferences({ departDate: e.target.value })}
              />
            </div>
          </div>

          <div className="relative">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Passengers</label>
            <div className="relative flex items-center">
              <User className="absolute left-3 w-4 h-4 text-slate-400" />
              <select
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
                value={preferences.passengersCount}
                onChange={(e) => onUpdatePreferences({ passengersCount: parseInt(e.target.value) })}
              >
                {[1, 2, 3, 4, 5].map(n => (
                  <option key={n} value={n}>{n} Passenger{n > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Popular Destinations Quick-Toggles */}
        <div className="pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-400 font-semibold mb-2">Popular destinations:</p>
          <div className="flex flex-wrap gap-2">
            {POPULAR_CITIES.slice(0, 5).map(city => (
              <button
                key={city.name}
                onClick={() => handleSearchClick(city.name)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                  preferences.destination.toLowerCase() === city.name.toLowerCase()
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {city.name} ({city.code})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Results or Seating Config Section */}
      {!showSeatSelector ? (
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-800 px-1">
            Available Flights to {preferences.destination || 'Selected Destination'}
          </h3>

          {filteredFlights.length === 0 ? (
            <div className="bg-slate-50 border border-slate-150 rounded-2xl p-8 text-center space-y-2">
              <Plane className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-slate-600 font-semibold text-sm">No direct flights found for "{preferences.destination}"</p>
              <p className="text-xs text-slate-400">Try searching for other popular hubs like "Paris", "Tokyo" or "London".</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFlights.map(flight => {
                const isSelected = selectedFlightId === flight.id;
                return (
                  <div
                    key={flight.id}
                    className={`bg-white rounded-2xl border p-5 transition-all relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4 ${
                      isSelected
                        ? 'border-indigo-500 ring-2 ring-indigo-500/10 shadow'
                        : 'border-slate-100 hover:border-slate-200 shadow-sm'
                    }`}
                  >
                    {/* Airline & Logo */}
                    <div className="flex items-center gap-3.5 w-full md:w-auto">
                      <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-2xl shadow-inner shrink-0">
                        {flight.logo}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 text-sm leading-snug">{flight.airline}</h4>
                        <p className="text-xs text-slate-400 font-mono font-medium">{flight.flightNumber}</p>
                      </div>
                    </div>

                    {/* Flight Times & Codes */}
                    <div className="flex items-center justify-center gap-6 w-full md:w-auto text-center md:text-left">
                      <div>
                        <p className="font-extrabold text-slate-800 text-base leading-none mb-1">{flight.departureTime}</p>
                        <p className="text-xs text-slate-400 font-bold tracking-wider">{flight.fromCode}</p>
                      </div>
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{flight.duration}</span>
                        <div className="w-16 h-[2px] bg-slate-200 relative flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 absolute"></div>
                        </div>
                        <span className="text-[9px] text-indigo-600 font-semibold">{flight.stops === 0 ? 'Nonstop' : `${flight.stops} Stop`}</span>
                      </div>
                      <div>
                        <p className="font-extrabold text-slate-800 text-base leading-none mb-1">{flight.arrivalTime}</p>
                        <p className="text-xs text-slate-400 font-bold tracking-wider">{flight.toCode}</p>
                      </div>
                    </div>

                    {/* Pricing and Action */}
                    <div className="flex items-center justify-between md:justify-end gap-5 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                      <div className="text-left md:text-right">
                        <p className="text-[9px] uppercase font-extrabold text-slate-400 tracking-wider">Per Traveler</p>
                        <p className="text-xl font-black text-slate-800">${flight.price}</p>
                      </div>

                      <button
                        onClick={() => handleBookFlightInit(flight)}
                        className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10'
                        }`}
                      >
                        {isSelected ? <CheckCircle2 className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                        {isSelected ? 'Flight Selected' : 'Configure & Book'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Seating Selector with Seat Grid & Passenger info inputs */
        <div className="bg-white rounded-3xl border border-slate-150 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSeatSelector(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 text-xs"
              >
                ← Back
              </button>
              <div>
                <h3 className="font-bold text-slate-800">Customize Ticket & Seating</h3>
                <p className="text-xs text-slate-400">Flight {activeFlight?.flightNumber} to {activeFlight?.toCity}</p>
              </div>
            </div>

            <div className="flex gap-2">
              {(['economy', 'business', 'first'] as const).map(cls => (
                <button
                  key={cls}
                  onClick={() => setCabinClass(cls)}
                  className={`text-xs px-3 py-1.5 rounded-lg border capitalize font-semibold transition-all ${
                    cabinClass === cls
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Passenger Forms */}
            <div className="space-y-4">
              <h4 className="font-bold text-sm text-slate-700 mb-2">Passenger Information</h4>
              {passengerDetails.map((passenger, idx) => (
                <div
                  key={idx}
                  onClick={() => setActivePassengerIndex(idx)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    activePassengerIndex === idx
                      ? 'border-indigo-500 bg-indigo-50/20 shadow-sm'
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold text-indigo-600">Passenger #{idx + 1}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      passenger.seat ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {passenger.seat ? `Seat ${passenger.seat}` : 'Select Seat'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Full Name</label>
                      <input
                        type="text"
                        placeholder="E.g. John Doe"
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        value={passenger.name}
                        onChange={(e) => handleNameChange(idx, e.target.value)}
                        onClick={(e) => e.stopPropagation()} // Prevent focus shifting
                      />
                    </div>
                    <div>
                      <label className="text-[9px] uppercase font-bold text-slate-400 block mb-1">Age</label>
                      <input
                        type="number"
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        value={passenger.age}
                        onChange={(e) => handleAgeChange(idx, parseInt(e.target.value) || 0)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Airplane Seat Layout */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 text-center">
              <h4 className="font-bold text-sm text-slate-700 mb-4">Interactive Seating Chart</h4>
              <p className="text-[11px] text-slate-400 mb-4">Click to assign seat for Passenger #{activePassengerIndex + 1}</p>

              {/* Cockpit representation */}
              <div className="w-24 h-8 bg-slate-200 border border-slate-300 rounded-t-full mx-auto mb-6 flex items-center justify-center">
                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">Cockpit</span>
              </div>

              {/* Rows */}
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                {rows.map(row => (
                  <div key={row} className="flex items-center justify-center gap-1.5">
                    <span className="w-5 text-[10px] text-slate-400 font-bold font-mono text-right mr-1">{row}</span>
                    {seats.map((seat, sIdx) => {
                      const code = `${row}${seat}`;
                      const isBooked = bookedSeats.includes(code);
                      const isSelectedBySelf = passengerDetails.some(p => p.seat === code);
                      const isSelectedByActivePassenger = passengerDetails[activePassengerIndex]?.seat === code;

                      return (
                        <div key={seat} className="flex items-center">
                          {/* Aisle separator after 3 columns */}
                          {sIdx === 3 && <div className="w-4"></div>}
                          
                          <button
                            disabled={isBooked}
                            onClick={() => handleSeatClick(code)}
                            className={`w-7 h-7 rounded text-[9px] font-bold font-mono transition-all flex items-center justify-center border cursor-pointer ${
                              isSelectedByActivePassenger
                                ? 'bg-indigo-600 border-indigo-600 text-white scale-110 shadow'
                                : isSelectedBySelf
                                ? 'bg-indigo-100 border-indigo-200 text-indigo-700'
                                : isBooked
                                ? 'bg-slate-200 border-slate-200 text-slate-400 cursor-not-allowed'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-400 hover:text-indigo-600'
                            }`}
                          >
                            {seat}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Seating legend */}
              <div className="flex items-center justify-center gap-4 mt-6 text-[10px] text-slate-500 border-t border-slate-200/60 pt-4">
                <div className="flex items-center gap-1">
                  <div className="w-3.5 h-3.5 bg-white border border-slate-200 rounded"></div>
                  <span>Available</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3.5 h-3.5 bg-indigo-600 rounded"></div>
                  <span>Selected</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3.5 h-3.5 bg-slate-200 rounded"></div>
                  <span>Occupied</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              onClick={() => setShowSeatSelector(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmBooking}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center gap-1"
            >
              Confirm Seats & Book
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
