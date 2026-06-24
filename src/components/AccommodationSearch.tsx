import { useState } from 'react';
import { Search, MapPin, Star, Sparkles, Building, BedDouble, Shield, ArrowRight, CheckCircle2, Calendar } from 'lucide-react';
import { Hotel, TravelPreferences } from '../types';
import { MOCK_HOTELS } from '../data';

interface AccommodationSearchProps {
  preferences: TravelPreferences;
  onUpdatePreferences: (prefs: Partial<TravelPreferences>) => void;
  onSelectHotel: (hotel: Hotel, nights: number, roomName: string, checkIn: string) => void;
  selectedHotelId: string | null;
}

export default function AccommodationSearch({
  preferences,
  onUpdatePreferences,
  onSelectHotel,
  selectedHotelId
}: AccommodationSearchProps) {
  const [nights, setNights] = useState(preferences.returnDate && preferences.departDate ? Math.max(1, Math.round((new Date(preferences.returnDate).getTime() - new Date(preferences.departDate).getTime()) / (1000 * 60 * 60 * 24))) : 3);
  const [checkIn, setCheckIn] = useState(preferences.departDate || '2026-07-10');
  const [expandedHotelId, setExpandedHotelId] = useState<string | null>(null);

  const filteredHotels = MOCK_HOTELS.filter(h =>
    h.location.toLowerCase().includes(preferences.destination.toLowerCase()) ||
    h.name.toLowerCase().includes(preferences.destination.toLowerCase())
  );

  // High-fidelity rooms preset
  const roomTypes = [
    { name: 'Standard Comfort Room', priceFactor: 1.0, beds: '1 King Bed', capacity: 2 },
    { name: 'Superior Balcony Suite', priceFactor: 1.4, beds: '1 King Bed & 1 Sofa Bed', capacity: 3 },
    { name: 'Executive Premium Penthouse', priceFactor: 2.1, beds: '2 King Beds', capacity: 4 }
  ];

  const handleBookRoom = (hotel: Hotel, roomName: string, priceFactor: number) => {
    onSelectHotel(hotel, nights, roomName, checkIn);
    setExpandedHotelId(null);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Search Header Panel */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Stay Destination</label>
            <div className="relative flex items-center">
              <MapPin className="absolute left-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search hotels..."
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
                value={preferences.destination}
                onChange={(e) => onUpdatePreferences({ destination: e.target.value })}
              />
            </div>
          </div>

          <div className="relative">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Check-In Date</label>
            <div className="relative flex items-center">
              <Calendar className="absolute left-3 w-4 h-4 text-slate-400" />
              <input
                type="date"
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
                value={checkIn}
                onChange={(e) => {
                  setCheckIn(e.target.value);
                  onUpdatePreferences({ departDate: e.target.value });
                }}
              />
            </div>
          </div>

          <div className="relative">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Duration of Stay</label>
            <div className="relative flex items-center">
              <Building className="absolute left-3 w-4 h-4 text-slate-400" />
              <select
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
                value={nights}
                onChange={(e) => setNights(parseInt(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 7, 10, 14].map(n => (
                  <option key={n} value={n}>{n} Night{n > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Hotel Results */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-800 px-1">
          Stay & Lodging options in {preferences.destination || 'Selected Destination'}
        </h3>

        {filteredHotels.length === 0 ? (
          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-8 text-center space-y-2">
            <Building className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-slate-600 font-semibold text-sm">No accommodation matches for "{preferences.destination}"</p>
            <p className="text-xs text-slate-400">Try searching for global capitals such as "Paris" or "Tokyo".</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredHotels.map(hotel => {
              const isSelected = selectedHotelId === hotel.id;
              const isExpanded = expandedHotelId === hotel.id;

              return (
                <div
                  key={hotel.id}
                  className={`bg-white rounded-3xl border overflow-hidden transition-all duration-300 ${
                    isSelected
                      ? 'border-indigo-500 ring-2 ring-indigo-500/10 shadow-md'
                      : 'border-slate-100 hover:border-slate-200/80 shadow-sm'
                  }`}
                >
                  <div className="flex flex-col md:flex-row">
                    {/* Hotel Hero Image */}
                    <div className="relative w-full md:w-[240px] h-[180px] shrink-0 overflow-hidden bg-slate-100">
                      <img
                        referrerPolicy="no-referrer"
                        src={hotel.image}
                        alt={hotel.name}
                        className="w-full h-full object-cover transform transition duration-500 hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 font-bold">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <span>{hotel.rating} Rating</span>
                      </div>
                    </div>

                    {/* Hotel description info */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h4 className="font-bold text-slate-800 text-base leading-tight">{hotel.name}</h4>
                          <span className="text-xl font-black text-indigo-600 shrink-0">${hotel.pricePerNight}<span className="text-xs text-slate-400 font-normal">/nt</span></span>
                        </div>
                        <p className="text-xs text-slate-400 font-semibold flex items-center gap-1 mb-2.5">
                          <MapPin className="w-3.5 h-3.5" />
                          {hotel.location}
                        </p>
                        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{hotel.description}</p>
                      </div>

                      {/* Amenities & Select trigger */}
                      <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3.5 border-t border-slate-50">
                        <div className="flex flex-wrap gap-1">
                          {hotel.amenities.slice(0, 3).map(am => (
                            <span key={am} className="text-[10px] bg-slate-50 text-slate-600 px-2.5 py-1 rounded-lg border border-slate-100 font-semibold">
                              {am}
                            </span>
                          ))}
                          {hotel.amenities.length > 3 && (
                            <span className="text-[10px] text-slate-400 font-semibold px-1.5 py-1">+{hotel.amenities.length - 3} more</span>
                          )}
                        </div>

                        <button
                          onClick={() => setExpandedHotelId(isExpanded ? null : hotel.id)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              : isExpanded
                              ? 'bg-slate-100 text-slate-700'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/5'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Lodging Reserved</span>
                            </>
                          ) : (
                            <>
                              <span>{isExpanded ? 'Hide Suites' : 'View Suites'}</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Room Config Section (if expanded) */}
                  {isExpanded && (
                    <div className="bg-slate-50 border-t border-slate-100 p-5 space-y-3 text-left">
                      <h5 className="text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-2">Available Room Configurations ({nights} Nights)</h5>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {roomTypes.map(room => {
                          const roomPrice = Math.round(hotel.pricePerNight * room.priceFactor);
                          const total = roomPrice * nights;
                          return (
                            <div key={room.name} className="bg-white rounded-xl border border-slate-150 p-4 shadow-inner flex flex-col justify-between">
                              <div>
                                <h6 className="font-bold text-slate-800 text-xs mb-1">{room.name}</h6>
                                <p className="text-[11px] text-slate-400 flex items-center gap-1 mb-2">
                                  <BedDouble className="w-3.5 h-3.5" />
                                  {room.beds}
                                </p>
                              </div>
                              <div className="mt-4 border-t border-slate-50 pt-3">
                                <div className="flex items-baseline justify-between mb-3">
                                  <div>
                                    <p className="text-xs font-bold text-slate-700">${roomPrice}<span className="text-[10px] text-slate-400 font-normal">/nt</span></p>
                                    <p className="text-[10px] text-slate-400 font-medium">Total: ${total}</p>
                                  </div>
                                  <span className="text-[10px] text-slate-400 font-bold bg-slate-50 border border-slate-100 px-1.5 py-0.5 rounded">
                                    Up to {room.capacity} guests
                                  </span>
                                </div>
                                <button
                                  onClick={() => handleBookRoom(hotel, room.name, room.priceFactor)}
                                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition-all cursor-pointer"
                                >
                                  Reserve Stay
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Simple Calendar helper since we want Calendar imported from lucide-react or custom
import { Calendar as CalendarIcon } from 'lucide-react';
