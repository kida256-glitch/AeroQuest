import { useState } from 'react';
import { Search, Car, Calendar, SlidersHorizontal, CheckCircle2, Star, Fuel, Settings } from 'lucide-react';
import { CarRental, TravelPreferences } from '../types';
import { MOCK_CARS } from '../data';

interface CarRentalSearchProps {
  preferences: TravelPreferences;
  onUpdatePreferences: (prefs: Partial<TravelPreferences>) => void;
  onSelectCar: (car: CarRental, days: number, pickupDate: string) => void;
  selectedCarId: string | null;
}

export default function CarRentalSearch({
  preferences,
  onUpdatePreferences,
  onSelectCar,
  selectedCarId
}: CarRentalSearchProps) {
  const [days, setDays] = useState(3);
  const [pickupDate, setPickupDate] = useState(preferences.departDate || '2026-07-10');
  const [selectedType, setSelectedType] = useState<string>('All');

  const filteredCars = MOCK_CARS.filter(car => {
    if (selectedType === 'All') return true;
    return car.type === selectedType;
  });

  const carTypes = ['All', 'Economy', 'SUV', 'Luxury', 'Convertible'];

  return (
    <div className="space-y-6 text-left">
      {/* Search inputs */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative col-span-1">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Pick-Up Date</label>
            <div className="relative flex items-center">
              <Calendar className="absolute left-3 w-4 h-4 text-slate-400" />
              <input
                type="date"
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
              />
            </div>
          </div>

          <div className="relative col-span-1">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Rental Duration</label>
            <div className="relative flex items-center">
              <Car className="absolute left-3 w-4 h-4 text-slate-400" />
              <select
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
                value={days}
                onChange={(e) => setDays(parseInt(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 7, 10, 14].map(n => (
                  <option key={n} value={n}>{n} Day{n > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Filter buttons */}
          <div className="relative col-span-1">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Car Class</label>
            <div className="relative flex items-center">
              <SlidersHorizontal className="absolute left-3 w-4 h-4 text-slate-400" />
              <select
                className="w-full bg-slate-50 border border-slate-200/80 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-800 font-medium"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                {carTypes.map(t => (
                  <option key={t} value={t}>{t} Class</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Car List */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-800 px-1">
          Available Rental Vehicles
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCars.map(car => {
            const isSelected = selectedCarId === car.id;
            const total = car.pricePerDay * days;

            return (
              <div
                key={car.id}
                className={`bg-white rounded-3xl border p-5 transition-all duration-300 flex flex-col justify-between ${
                  isSelected
                    ? 'border-indigo-500 ring-2 ring-indigo-500/10 shadow-md'
                    : 'border-slate-100 hover:border-slate-200/80 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h4 className="font-bold text-slate-800 text-base leading-tight">{car.model}</h4>
                      <p className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">{car.provider} • {car.type}</p>
                    </div>

                    <div className="flex items-center gap-1 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-lg">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span className="text-xs font-bold text-slate-700">{car.rating}</span>
                    </div>
                  </div>

                  {/* Icon or image display for car */}
                  <div className="h-28 my-4 bg-slate-50 rounded-2xl flex items-center justify-center text-5xl select-none shadow-inner">
                    {car.image}
                  </div>

                  {/* Specifications */}
                  <div className="grid grid-cols-3 gap-2 border-t border-slate-50 pt-3.5 mb-4">
                    <div className="text-center p-1 bg-slate-50 rounded-lg">
                      <p className="text-[9px] text-slate-400 uppercase font-bold">Transmission</p>
                      <p className="text-[11px] font-bold text-slate-600 truncate">{car.transmission}</p>
                    </div>
                    <div className="text-center p-1 bg-slate-50 rounded-lg">
                      <p className="text-[9px] text-slate-400 uppercase font-bold">Fuel</p>
                      <p className="text-[11px] font-bold text-slate-600 truncate">{car.fuel}</p>
                    </div>
                    <div className="text-center p-1 bg-slate-50 rounded-lg">
                      <p className="text-[9px] text-slate-400 uppercase font-bold">Seats</p>
                      <p className="text-[11px] font-bold text-slate-600 truncate">{car.seats} Adult{car.seats > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2">
                  <div>
                    <p className="text-lg font-black text-slate-800">${car.pricePerDay}<span className="text-xs text-slate-400 font-normal">/day</span></p>
                    <p className="text-[10px] text-slate-400 font-semibold">Total: ${total} for {days} days</p>
                  </div>

                  <button
                    onClick={() => onSelectCar(car, days, pickupDate)}
                    className={`px-4.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/5'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Car Reserved</span>
                      </>
                    ) : (
                      <>
                        <span>Select Rental</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
