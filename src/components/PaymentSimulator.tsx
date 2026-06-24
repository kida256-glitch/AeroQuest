import { useState, useEffect } from 'react';
import { CreditCard, CheckCircle2, Shield, Loader2, ArrowRight, Printer, Share2, Clipboard, Ticket, Building, Car, Sparkles, Send } from 'lucide-react';
import { Cart } from '../types';

interface PaymentSimulatorProps {
  cart: Cart;
  onPaymentSuccess: () => void;
  isPaid: boolean;
}

export default function PaymentSimulator({
  cart,
  onPaymentSuccess,
  isPaid
}: PaymentSimulatorProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);

  const steps = [
    'Encrypting card credentials...',
    'Authorizing line of credit with bank...',
    'Reserving airline seat inventory and lock codes...',
    'Finalizing local accommodation vouchers...',
    'Generating secure QR tickets...'
  ];

  const handleCardNumberChange = (value: string) => {
    // Format card number with spaces every 4 characters
    const clean = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = clean.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      setCardNumber(parts.join(' '));
    } else {
      setCardNumber(clean);
    }
  };

  const handleExpiryChange = (value: string) => {
    // Format expiry as MM/YY
    const clean = value.replace(/[^0-9]/g, '');
    if (clean.length >= 2) {
      setExpiry(`${clean.slice(0, 2)}/${clean.slice(2, 4)}`);
    } else {
      setExpiry(clean);
    }
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let itemsCount = 0;

    if (cart.flight) {
      subtotal += cart.flight.flight.price * cart.flight.passengers.length;
      itemsCount++;
    }
    if (cart.hotel) {
      // Find room price factor or use base price
      subtotal += cart.hotel.hotel.pricePerNight * cart.hotel.nights;
      itemsCount++;
    }
    if (cart.car) {
      subtotal += cart.car.car.pricePerDay * cart.car.days;
      itemsCount++;
    }

    const tax = Math.round(subtotal * 0.08); // 8% tax
    const processingFee = itemsCount > 0 ? 12 : 0;
    const total = subtotal + tax + processingFee;

    return { subtotal, tax, processingFee, total };
  };

  const { subtotal, tax, processingFee, total } = calculateTotals();

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardName || !expiry || !cvv) {
      alert("Please complete all credit card fields before proceeding.");
      return;
    }

    setIsProcessing(true);
    setProcessingStep(0);
  };

  // Run the multi-step real-time animation processor
  useEffect(() => {
    if (!isProcessing) return;

    const interval = setInterval(() => {
      setProcessingStep(prev => {
        if (prev >= steps.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            setIsProcessing(false);
            onPaymentSuccess();
          }, 800);
          return prev;
        }
        return prev + 1;
      });
    }, 1400);

    return () => clearInterval(interval);
  }, [isProcessing]);

  if (subtotal === 0 && !isPaid) {
    return (
      <div className="bg-slate-50 border border-slate-150 rounded-2xl p-10 text-center space-y-4 text-slate-500 text-left">
        <div className="w-14 h-14 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-2xl mx-auto">
          💳
        </div>
        <div className="max-w-md mx-auto space-y-1.5">
          <h4 className="font-extrabold text-slate-800 text-base">Checkout is Empty</h4>
          <p className="text-xs text-slate-400">
            Configure and select flights, hotel rooms, or car rentals inside the tabs above to populate your checkout basket!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto text-left">
      {!isPaid && !isProcessing ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Order Summary & Booking details */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-extrabold uppercase text-slate-400 tracking-wider">Review Selected Bookings</h3>
            
            <div className="space-y-3">
              {/* Flight Section */}
              {cart.flight && (
                <div className="bg-white rounded-2xl border border-slate-100 p-4.5 shadow-sm flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-lg shrink-0">
                    ✈️
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-slate-800 text-xs truncate">Flight: {cart.flight.flight.airline}</h4>
                      <span className="text-xs font-bold text-slate-700 font-mono">${cart.flight.flight.price * cart.flight.passengers.length}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {cart.flight.flight.fromCity} ({cart.flight.flight.fromCode}) to {cart.flight.flight.toCity} ({cart.flight.flight.toCode})
                    </p>
                    <p className="text-[11px] text-indigo-600 font-semibold mt-1">
                      {cart.flight.passengers.length} Passenger{cart.flight.passengers.length > 1 ? 's' : ''} • Cabin: {cart.flight.cabinClass}
                    </p>
                    {/* List seat codes */}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {cart.flight.passengers.map((p, idx) => (
                        <span key={idx} className="text-[9px] bg-indigo-50 border border-indigo-100/60 font-bold px-1.5 py-0.5 rounded text-indigo-700">
                          {p.name || 'Passenger'}: {p.seat}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Hotel Section */}
              {cart.hotel && (
                <div className="bg-white rounded-2xl border border-slate-100 p-4.5 shadow-sm flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-lg shrink-0">
                    🏨
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-slate-800 text-xs truncate">{cart.hotel.hotel.name}</h4>
                      <span className="text-xs font-bold text-slate-700 font-mono">${cart.hotel.hotel.pricePerNight * cart.hotel.nights}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{cart.hotel.hotel.location}</p>
                    <p className="text-[11px] text-rose-600 font-semibold mt-1">
                      Room: {cart.hotel.roomName} • {cart.hotel.nights} Night{cart.hotel.nights > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              )}

              {/* Car Section */}
              {cart.car && (
                <div className="bg-white rounded-2xl border border-slate-100 p-4.5 shadow-sm flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-lg shrink-0">
                    🚙
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-slate-800 text-xs truncate">{cart.car.car.provider} - {cart.car.car.model}</h4>
                      <span className="text-xs font-bold text-slate-700 font-mono">${cart.car.car.pricePerDay * cart.car.days}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{cart.car.car.type} • {cart.car.car.transmission}</p>
                    <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                      Rental duration: {cart.car.days} Day{cart.car.days > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Total invoice table */}
            <div className="bg-slate-50 border border-slate-150 rounded-2xl p-5 space-y-3 mt-4">
              <div className="flex justify-between text-xs text-slate-500 font-medium">
                <span>Subtotal</span>
                <span className="font-bold">${subtotal}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 font-medium">
                <span>Airport Taxes & Govt Fees</span>
                <span className="font-bold">${tax}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 font-medium pb-2 border-b border-slate-200">
                <span>Secure Ticket Booking Fee</span>
                <span className="font-bold">${processingFee}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-800 font-black pt-1">
                <span>Total Payment</span>
                <span className="text-lg text-indigo-600 font-black">${total}</span>
              </div>
            </div>
          </div>

          {/* Secure Credit Card Gateway details */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-150 p-5 shadow-sm self-start">
            <div className="flex items-center gap-1.5 mb-4 border-b border-slate-100 pb-3">
              <Shield className="w-4 h-4 text-emerald-600" />
              <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">Secure Card Payment</h3>
            </div>

            <form onSubmit={handlePaymentSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Cardholder Name</label>
                <input
                  type="text"
                  placeholder="E.g. JOHN DOE"
                  className="w-full bg-slate-50 border border-slate-200/85 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/10 text-slate-800 font-bold uppercase placeholder-slate-400"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Card Number</label>
                <div className="relative flex items-center">
                  <CreditCard className="absolute left-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="4000 1234 5678 9010"
                    maxLength={19}
                    className="w-full bg-slate-50 border border-slate-200/85 rounded-xl py-2 pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/10 text-slate-800 font-mono font-bold placeholder-slate-400"
                    value={cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Expiration</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    maxLength={5}
                    className="w-full bg-slate-50 border border-slate-200/85 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/10 text-slate-800 font-mono font-bold placeholder-slate-400"
                    value={expiry}
                    onChange={(e) => handleExpiryChange(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Security CVV</label>
                  <input
                    type="password"
                    placeholder="***"
                    maxLength={3}
                    className="w-full bg-slate-50 border border-slate-200/85 rounded-xl py-2 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/10 text-slate-800 font-mono font-bold placeholder-slate-400"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, ''))}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1 cursor-pointer transition-all"
              >
                <span>Authorize & Pay ${total}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Visual safety markers */}
            <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 font-bold uppercase mt-4 bg-slate-50/50 py-2 rounded-xl border border-slate-100">
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              <span>PCI-DSS Secured 256-bit AES Encryption</span>
            </div>
          </div>
        </div>
      ) : isProcessing ? (
        /* Real-time Loading Animation step */
        <div className="bg-white border border-slate-150 rounded-3xl p-10 max-w-lg mx-auto text-center space-y-6 shadow-sm">
          <div className="relative w-16 h-16 mx-auto">
            <Loader2 className="w-16 h-16 text-indigo-600 animate-spin absolute top-0" />
            <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-xl absolute top-2 left-2 shadow-inner">
              🔒
            </div>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-extrabold text-slate-800 text-base">Processing Secure Purchase</h3>
            <p className="text-xs text-slate-400">Please do not refresh the page or exit this session.</p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-left">
            <div className="space-y-2.5">
              {steps.map((step, idx) => {
                const isActive = processingStep === idx;
                const isDone = processingStep > idx;

                return (
                  <div key={idx} className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[10px] ${
                      isDone 
                        ? 'bg-emerald-500 text-white' 
                        : isActive
                        ? 'bg-indigo-600 text-white animate-pulse'
                        : 'bg-slate-200 text-slate-400'
                    }`}>
                      {isDone ? '✓' : idx + 1}
                    </div>
                    <span className={`text-[11px] font-bold ${
                      isActive 
                        ? 'text-indigo-600 font-bold' 
                        : isDone
                        ? 'text-slate-600'
                        : 'text-slate-400'
                    }`}>
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Final Printable Vouchers / Air Boarding Passes */
        <div className="space-y-6">
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            <div>
              <h4 className="font-extrabold text-emerald-800 text-sm">Purchase Authorized Successfully!</h4>
              <p className="text-xs text-emerald-600 mt-0.5">Your official electronic tickets and travel vouchers are compiled below.</p>
            </div>
          </div>

          <div className="space-y-5">
            {/* 1. FLIGHT BOARDING PASSES */}
            {cart.flight && cart.flight.passengers.map((passenger, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-md relative flex flex-col md:flex-row">
                
                {/* Boarding pass main segment */}
                <div className="p-6 flex-1 text-left relative">
                  {/* Background branding detail */}
                  <div className="absolute top-5 right-5 text-slate-100 font-black text-6xl select-none pointer-events-none tracking-widest uppercase">BOARDING</div>
                  
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 relative z-10">
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                      {cart.flight?.flight.airline} • Boarding Pass
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">GATE 14B • ZONE 2</span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Passenger</p>
                      <p className="text-xs font-extrabold text-slate-800 uppercase">{passenger.name || 'John Doe'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Cabin Class</p>
                      <p className="text-xs font-extrabold text-slate-800 capitalize">{cart.flight?.cabinClass}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Seat Assignment</p>
                      <p className="text-xs font-extrabold text-indigo-600 font-mono">{passenger.seat}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Flight Number</p>
                      <p className="text-xs font-extrabold text-slate-800 font-mono">{cart.flight?.flight.flightNumber}</p>
                    </div>
                  </div>

                  {/* Locations & time block */}
                  <div className="mt-5 pt-4 border-t border-dashed border-slate-200 flex justify-between items-center relative z-10">
                    <div className="text-left">
                      <p className="text-xl font-black text-slate-800 mb-0.5">{cart.flight?.flight.fromCode}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">{cart.flight?.flight.fromCity}</p>
                    </div>
                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{cart.flight?.flight.duration}</span>
                      <div className="w-14 h-[2px] bg-slate-200 relative flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 absolute"></div>
                      </div>
                      <span className="text-[10px] text-indigo-600 font-bold">{cart.flight?.flight.departureTime}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-black text-slate-800 mb-0.5">{cart.flight?.flight.toCode}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">{cart.flight?.flight.toCity}</p>
                    </div>
                  </div>
                </div>

                {/* Ticket stub / barcode segment */}
                <div className="bg-slate-50 border-t md:border-t-0 md:border-l border-dashed border-slate-200 p-6 w-full md:w-[200px] flex flex-col justify-between items-center shrink-0">
                  <div className="text-center w-full">
                    <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Electronic Ticket</p>
                    <p className="text-xs font-mono font-bold text-slate-700 uppercase">ETKT-{Math.floor(100000 + Math.random() * 900000)}</p>
                  </div>

                  {/* Simulated visual barcode */}
                  <div className="my-4 bg-white p-2.5 rounded-xl border border-slate-200 w-full flex flex-col gap-1 items-center justify-center">
                    <div className="flex gap-0.5 h-12 w-full items-stretch">
                      {[1, 3, 1, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 1, 2, 1, 4, 1, 2, 1].map((w, bIdx) => (
                        <div
                          key={bIdx}
                          style={{ flexGrow: w }}
                          className={`h-full ${bIdx % 2 === 0 ? 'bg-slate-800' : 'bg-transparent'}`}
                        />
                      ))}
                    </div>
                    <span className="text-[8px] font-mono text-slate-400 tracking-widest font-bold">ETKT-QRCODE-SECURE</span>
                  </div>

                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Gate Closes 20m Prior</p>
                </div>

              </div>
            ))}

            {/* 2. HOTEL LODGING VOUCHER */}
            {cart.hotel && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-md text-left flex flex-col md:flex-row justify-between gap-6 relative">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-rose-50 rounded-xl text-rose-500">
                      <Building className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] text-rose-600 font-black uppercase tracking-wider">Accommodation Voucher</span>
                      <h4 className="font-extrabold text-slate-800 text-sm leading-tight mt-0.5">{cart.hotel.hotel.name}</h4>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t border-slate-50 pt-3">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Check-In Code</p>
                      <p className="text-xs font-bold text-slate-800 font-mono uppercase">CONF-{Math.floor(100000 + Math.random() * 900000)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Reserved Room</p>
                      <p className="text-xs font-bold text-slate-800">{cart.hotel.roomName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Length of Stay</p>
                      <p className="text-xs font-bold text-slate-800">{cart.hotel.nights} Night{cart.hotel.nights > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                </div>

                {/* Voucher address check in details */}
                <div className="bg-slate-50/80 rounded-2xl border border-slate-100 p-4.5 w-full md:w-[240px] text-xs self-center">
                  <p className="font-bold text-slate-800 mb-1">Check-in Instructions:</p>
                  <p className="text-slate-500 leading-normal mb-2.5">
                    Present your passport and booking code at the front desk of <b>{cart.hotel.hotel.name}</b> upon arrival.
                  </p>
                  <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full">Fully Prepaid</span>
                </div>
              </div>
            )}

            {/* 3. CAR RENTAL RESERVATION */}
            {cart.car && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-md text-left flex flex-col md:flex-row justify-between gap-6 relative">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-50 rounded-xl text-emerald-50">
                      <Car className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-600 font-black uppercase tracking-wider">Car Rental Confirmation</span>
                      <h4 className="font-extrabold text-slate-800 text-sm leading-tight mt-0.5">{cart.car.car.provider} - {cart.car.car.model}</h4>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t border-slate-50 pt-3">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Rental Booking ID</p>
                      <p className="text-xs font-bold text-slate-800 font-mono uppercase">RENT-{Math.floor(100000 + Math.random() * 900000)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Vehicle Class</p>
                      <p className="text-xs font-bold text-slate-800">{cart.car.car.type} ({cart.car.car.transmission})</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Rental Duration</p>
                      <p className="text-xs font-bold text-slate-800">{cart.car.days} Day{cart.car.days > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                </div>

                {/* Rental pick up stub */}
                <div className="bg-slate-50/80 rounded-2xl border border-slate-100 p-4.5 w-full md:w-[240px] text-xs self-center">
                  <p className="font-bold text-slate-800 mb-1">Pick-Up Instructions:</p>
                  <p className="text-slate-500 leading-normal mb-2.5">
                    Collect keys at the airport terminal desk of <b>{cart.car.car.provider}</b>. A valid driver's license is required.
                  </p>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">Prepaid Reservation</span>
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3.5 pt-4">
            <button
              onClick={() => window.print()}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print All Vouchers</span>
            </button>
            <button
              onClick={() => alert("Travel itinerary and ticket details shared with email.")}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/5 transition-all"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Travel Dossier</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
