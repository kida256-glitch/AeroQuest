import { useState } from 'react';
import { Compass, Sparkles, MapPin, Calendar, Clock, RotateCcw, AlertTriangle, Send } from 'lucide-react';
import { Itinerary, TravelPreferences } from '../types';

interface ItineraryBuilderProps {
  itinerary: Itinerary | null;
  preferences: TravelPreferences;
  onCustomizeItinerary: (requestText: string) => void;
  isCustomizing: boolean;
  onSelectCoordinate: (lat: number, lng: number, placeId: string) => void;
}

export default function ItineraryBuilder({
  itinerary,
  preferences,
  onCustomizeItinerary,
  isCustomizing,
  onSelectCoordinate
}: ItineraryBuilderProps) {
  const [customRequest, setCustomRequest] = useState('');
  const [selectedDay, setSelectedDay] = useState(1);

  const handleSubmitCustomization = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customRequest.trim() || isCustomizing) return;
    onCustomizeItinerary(customRequest);
    setCustomRequest('');
  };

  if (!itinerary) {
    return (
      <div className="bg-slate-50 border border-slate-150 rounded-2xl p-10 text-center space-y-4 text-slate-500 text-left">
        <div className="w-14 h-14 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-2xl mx-auto">
          🗓️
        </div>
        <div className="max-w-md mx-auto space-y-1.5">
          <h4 className="font-extrabold text-slate-800 text-base">Generate Your Travel Calendar</h4>
          <p className="text-xs text-slate-400">
            Select a Flight, Hotel stay, and Car rental inside the other tabs, then click the generator to create an AI-powered day-by-day calendar customized exactly to your selected bookings!
          </p>
        </div>
      </div>
    );
  }

  // Filter items by current selected day
  const dailyItems = itinerary.items.filter(item => item.day === selectedDay);

  // Group items by time blocks safely
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
      
      {/* Day Selector & Daily Timeline Cards */}
      <div className="lg:col-span-2 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-extrabold text-slate-800 uppercase tracking-wider">
            Travel Schedule
          </h3>

          {/* Quick Day Badges */}
          <div className="flex gap-1.5">
            {Array.from({ length: itinerary.durationDays }).map((_, idx) => {
              const dNum = idx + 1;
              return (
                <button
                  key={dNum}
                  onClick={() => setSelectedDay(dNum)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedDay === dNum
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-50 hover:bg-slate-100 border border-slate-200/50 text-slate-600'
                  }`}
                >
                  Day {dNum}
                </button>
              );
            })}
          </div>
        </div>

        {/* List Timeline Events */}
        {dailyItems.length === 0 ? (
          <p className="text-xs text-slate-400">No scheduled activities for Day {selectedDay}.</p>
        ) : (
          <div className="space-y-4 relative pl-3 border-l-2 border-slate-100">
            {dailyItems.map(item => {
              // Icon representation by category
              let emoji = '📍';
              if (item.category === 'flight') emoji = '✈️';
              if (item.category === 'hotel') emoji = '🏨';
              if (item.category === 'car') emoji = '🚙';
              if (item.category === 'dining') emoji = '🍽️';
              if (item.category === 'activity') emoji = '🧗';

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (item.lat && item.lng) {
                      onSelectCoordinate(item.lat, item.lng, item.id);
                    }
                  }}
                  className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition-all relative cursor-pointer group hover:border-indigo-200"
                >
                  {/* Category dot on the timeline line */}
                  <div className="absolute -left-[18px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-indigo-500 border-2 border-white ring-4 ring-indigo-50/50 group-hover:scale-125 transition-transform"></div>

                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{emoji}</span>
                      <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{item.time}</span>
                      </div>
                    </div>

                    {item.lat && item.lng && (
                      <span className="text-[9px] uppercase tracking-wider font-extrabold text-indigo-500 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                        <MapPin className="w-2.5 h-2.5" /> Show on Map
                      </span>
                    )}
                  </div>

                  <h4 className="font-extrabold text-slate-800 text-sm leading-snug group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* AI Assistant customization column */}
      <div className="space-y-4">
        {/* Travel Tips block */}
        <div className="bg-gradient-to-br from-indigo-50/40 to-slate-50 rounded-2xl p-5 border border-indigo-100/40">
          <div className="flex items-center gap-1.5 mb-3.5">
            <Sparkles className="w-4 h-4 text-indigo-500 fill-indigo-100" />
            <h4 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">Concierge Advice</h4>
          </div>
          <ul className="space-y-3">
            {itinerary.tips.map((tip, idx) => (
              <li key={idx} className="flex gap-2.5 items-start">
                <span className="text-[10px] bg-indigo-100 text-indigo-700 font-extrabold w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5">{idx + 1}</span>
                <p className="text-[11px] text-slate-600 leading-relaxed">{tip}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* AI Customization input form */}
        <div className="bg-white rounded-2xl border border-slate-150 p-5 shadow-sm text-left">
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <h4 className="font-bold text-xs uppercase text-slate-400 tracking-wider">Modify with Gemini AI</h4>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
            Type any modification you desire (e.g. "Add more street food options to Day 1" or "Make Day 2 more relaxation focused"). Gemini will update your travel schedule.
          </p>

          <form onSubmit={handleSubmitCustomization} className="space-y-3">
            <textarea
              rows={3}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 leading-relaxed font-medium"
              placeholder="E.g. Change afternoon of Day 2 to visit local art museums..."
              value={customRequest}
              onChange={(e) => setCustomRequest(e.target.value)}
              disabled={isCustomizing}
            />

            <button
              type="submit"
              disabled={isCustomizing || !customRequest.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs py-2.5 rounded-xl shadow-md shadow-indigo-600/5 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isCustomizing ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                  <span>Customizing Calendar...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Request AI Adjustments</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}
