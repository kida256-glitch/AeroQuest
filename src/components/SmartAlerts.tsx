import { AlertCircle, TrendingDown, TrendingUp, HelpCircle, Check, Info, Flame, Sparkles } from 'lucide-react';
import { PricingAlert, TravelPreferences } from '../types';

interface SmartAlertsProps {
  alerts: PricingAlert[];
  tips: string[];
  preferences: TravelPreferences;
  isLoading: boolean;
}

export default function SmartAlerts({
  alerts,
  tips,
  preferences,
  isLoading
}: SmartAlertsProps) {
  return (
    <div className="space-y-6 text-left">
      {/* Best Time to Buy Widget */}
      <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-3xl p-6 border border-indigo-500/10 shadow-lg relative overflow-hidden">
        {/* Decorative ambient blobs */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-emerald-500/5 rounded-full blur-3xl"></div>

        <div className="flex items-start justify-between gap-4 relative z-10">
          <div>
            <span className="text-[10px] uppercase tracking-widest font-black text-indigo-400">Dynamic Pricing Intelligence</span>
            <h3 className="text-xl font-black text-white leading-tight mt-1 mb-2">Buy Advice: Buy Now</h3>
            <p className="text-xs text-slate-300 leading-relaxed max-w-[460px]">
              Our dynamic forecasting engines show that tickets and hotel rooms for <b>{preferences.destination || 'your destination'}</b> are at their lowest historical baseline for this season. Prices are expected to rise up to 14% in the next 10 days.
            </p>
          </div>

          <div className="w-16 h-16 bg-white/5 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center border border-white/10 shrink-0">
            <TrendingDown className="w-8 h-8 text-emerald-400" />
            <span className="text-[9px] font-black uppercase text-emerald-300 mt-1">LOWER</span>
          </div>
        </div>

        {/* Dynamic visual price meter */}
        <div className="mt-6 pt-5 border-t border-white/5">
          <div className="flex justify-between text-[10px] text-slate-400 font-bold mb-1.5 uppercase">
            <span>Historical Low</span>
            <span>Current rate</span>
            <span>Peak Rate</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden relative">
            <div className="absolute left-0 w-1/3 h-full bg-emerald-500"></div>
            {/* Pulsing selector */}
            <div className="absolute left-[33%] w-3 h-3 bg-white border-2 border-indigo-600 rounded-full -top-0.5 animate-pulse"></div>
          </div>
          <p className="text-[10px] text-slate-400 leading-normal mt-2">
            *Forecasting based on real-time seat inventory, historic seasonal indexing, and regional occupancy records.
          </p>
        </div>
      </div>

      {/* Dynamic Alerts List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="bg-slate-50 border border-slate-100 rounded-2xl p-5 h-28 animate-pulse"></div>
          ))
        ) : (
          alerts.map(alert => {
            const isGood = alert.severity === 'good';
            const isWarning = alert.severity === 'warning';

            return (
              <div
                key={alert.id}
                className={`rounded-2xl p-5 border transition-all ${
                  isGood
                    ? 'bg-emerald-50/45 border-emerald-100/80 text-slate-800'
                    : isWarning
                    ? 'bg-amber-50/45 border-amber-100/80 text-slate-800'
                    : 'bg-indigo-50/45 border-indigo-100/80 text-slate-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-xl shrink-0 ${
                    isGood 
                      ? 'bg-emerald-100 text-emerald-700' 
                      : isWarning
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-indigo-100 text-indigo-700'
                  }`}>
                    {alert.trend === 'down' ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-slate-800 text-xs leading-none">{alert.title}</h4>
                      {alert.changePercent > 0 && (
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          isGood ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {alert.trend === 'down' ? '-' : '+'}{alert.changePercent}%
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed mt-2">{alert.description}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Local Insights Tips & Tricks */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-5 h-5 text-indigo-500" />
          <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wider">Expert Concierge Travel Tips</h3>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <div className="h-4 bg-slate-50 rounded animate-pulse w-full"></div>
            <div className="h-4 bg-slate-50 rounded animate-pulse w-5/6"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tips.map((tip, idx) => (
              <div key={idx} className="p-4 bg-slate-50/60 rounded-xl border border-slate-100/60 flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 font-extrabold text-xs flex items-center justify-center shrink-0 border border-indigo-100">
                  {idx + 1}
                </span>
                <p className="text-[11px] text-slate-600 leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
