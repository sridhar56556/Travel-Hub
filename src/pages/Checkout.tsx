import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  CheckCircle,
  CreditCard,
  Lock,
  Plane,
  TrainFront,
  Bus,
  Ship,
  ShieldCheck,
  Smartphone,
  Wallet,
  Banknote,
  Landmark,
} from "lucide-react";
import { cn } from "../lib/utils";
import { useAuth, Booking } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

const TYPE_ICONS = {
  flight: Plane,
  train: TrainFront,
  bus: Bus,
  ship: Ship,
};

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading, addBooking, updateWallet } = useAuth();
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "upi" | "netbanking" | "wallet" | "cash">("card");
  const [errorMsg, setErrorMsg] = useState("");
  const [bookingId, setBookingId] = useState("");

  const { ticket, searchParams, selectedSeats } = location.state || {};

  React.useEffect(() => {
    if (!loading && !user) {
      navigate('/login', { state: { from: location.pathname + location.search, bookingState: location.state } });
    }
  }, [user, loading, navigate, location]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Verifying your identity...</p>
      </div>
    );
  }

  if (!user) return null;

  if (!ticket) {
    return (
      <div className="text-center py-20 flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold mb-4">No ticket selected</h2>
        <Link to="/" className="text-blue-600 font-medium hover:underline">
          Return to Search
        </Link>
      </div>
    );
  }

  const passengersCount = parseInt(searchParams?.passengers || "1");
  const basePrice = parseFloat(ticket.price) * passengersCount;
  const taxes = Math.round(basePrice * 0.18);
  const totalPrice = Math.round(basePrice + taxes);
  const Icon = TYPE_ICONS[searchParams?.type as keyof typeof TYPE_ICONS] || Plane;

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (paymentMethod === 'wallet' && user.walletBalance < totalPrice) {
        setErrorMsg("Insufficient wallet balance.");
        return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);
    const passengerData = Object.fromEntries(formData.entries());

    setErrorMsg("");
    setIsProcessing(true);

    // Simulate real-world payment API call
    console.log("Starting checkout process for method:", paymentMethod);
    
    // Artificial delay for realism
    await new Promise(resolve => setTimeout(resolve, 1200));

    try {
      // Deduct from wallet if that method is selected
      if (paymentMethod === 'wallet') {
        if (!user || (user.walletBalance || 0) < totalPrice) {
          setErrorMsg("Insufficient wallet balance.");
          setIsProcessing(false);
          return;
        }
        console.log("Deducting from wallet...");
        await updateWallet(-totalPrice);
      }

      // Create Booking
      const bookingData: Omit<Booking, 'id'> = {
        type: searchParams?.type || 'flight',
        from: searchParams?.from || '',
        to: searchParams?.to || '',
        date: searchParams?.date || '',
        time: ticket.departureTime,
        status: 'Confirmed',
        company: ticket.company,
        price: totalPrice,
        seats: selectedSeats || [],
      };
      
      console.log("Submitting booking data...");
      // Add a safety timeout for the Firestore call
      const bookingPromise = addBooking(bookingData);
      const timeoutPromise = new Promise<string>((_, reject) => 
        setTimeout(() => reject(new Error("Request timed out. Please check your internet connection.")), 15000)
      );

      const newId = await Promise.race([bookingPromise, timeoutPromise]);
      
      if (newId) {
        console.log("Booking successful!");
        setBookingId(newId);
        setIsSuccess(true);

        // Submit to Formspree
        try {
          const formspreeData = {
            ...passengerData,
            bookingId: newId,
            ...bookingData,
            paymentMethod,
            timestamp: new Date().toISOString(),
          };

          await fetch("https://formspree.io/f/mbdwqnob", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json"
            },
            body: JSON.stringify(formspreeData)
          });
          console.log("Details submitted to Formspree successfully.");
        } catch (fError) {
          console.error("Formspree submission failed:", fError);
        }

        // Submit to Supabase
        try {
          const supabaseData = {
            booking_id: newId,
            user_id: user.id,
            user_name: user.name,
            travel_type: searchParams?.type || 'flight',
            origin: searchParams?.from || '',
            destination: searchParams?.to || '',
            travel_date: searchParams?.date || '',
            departure_time: ticket.departureTime,
            status: 'Confirmed',
            company: ticket.company,
            total_price: totalPrice,
            seats: selectedSeats || [],
            payment_method: paymentMethod,
            passenger_details: passengerData, // Grouping all form fields here
            created_at: new Date().toISOString(),
          };

          const { error: supabaseError } = await supabase
            .from('bookings')
            .insert([supabaseData]);
          
          if (supabaseError) throw supabaseError;
          console.log("Details submitted to Supabase successfully.");
        } catch (sError) {
          console.error("Supabase submission failed:", sError);
        }
      } else {
        console.error("Booking failed: No ID returned");
        setErrorMsg("Failed to create booking record. Please try again.");
      }
    } catch (error: any) {
      console.error("Checkout error details:", error);
      setErrorMsg(error.message || "A payment error occurred. Please check your connection and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden"
        >
          {/* Header */}
          <div className="bg-green-500 p-8 text-center text-white">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 mix-blend-screen shadow-lg">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Booking Confirmed!</h1>
            <p className="opacity-90">Your ticket is ready. Have a great journey!</p>
          </div>

          <div className="p-8">
            <div className="flex justify-between items-center mb-8 pb-8 border-b border-dashed border-slate-200">
              <div>
                <p className="text-sm text-slate-500 uppercase tracking-widest font-bold mb-1">Booking ID</p>
                <p className="text-xl font-mono text-slate-900">{bookingId}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500 uppercase tracking-widest font-bold mb-1">Status</p>
                <span className="inline-block px-3 py-1 bg-green-100 text-green-700 font-bold rounded-md text-sm">
                  CONFIRMED
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between mb-8">
               <div className="flex-1">
                 <h2 className="text-4xl font-extrabold text-slate-900 mb-1">{searchParams?.from}</h2>
               </div>
               <div className="px-8 flex flex-col items-center flex-1">
                  <Icon className="w-8 h-8 text-blue-600 mb-2" />
                  <div className="w-full relative flex items-center">
                    <div className="w-full border-t-2 border-dashed border-slate-300"></div>
                  </div>
               </div>
               <div className="flex-1 text-right">
                 <h2 className="text-4xl font-extrabold text-slate-900 mb-1">{searchParams?.to}</h2>
               </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 bg-slate-50 p-6 rounded-2xl mb-8 border border-slate-100">
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Date</p>
                <p className="font-semibold text-slate-900">{searchParams?.date}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Departure</p>
                <p className="font-semibold text-slate-900">{ticket.departureTime}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Operator</p>
                <p className="font-semibold text-slate-900 truncate">{ticket.company}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Class</p>
                <p className="font-semibold text-slate-900">{ticket.seatClass}</p>
              </div>
            </div>

            {selectedSeats && selectedSeats.length > 0 && (
              <div className="mb-8">
                <p className="text-sm text-slate-500 font-bold mb-2">Reserved Seats</p>
                <div className="flex flex-wrap gap-2">
                  {selectedSeats.map((seat: string) => (
                    <div key={seat} className="bg-slate-900 text-white px-4 py-2 rounded-lg font-bold text-center">
                      {seat}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-100 mt-8">
              <button 
                onClick={() => window.print()}
                className="flex-1 bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-700 font-semibold py-4 rounded-xl transition-colors"
               >
                Download / Print Ticket
              </button>
              <button 
                onClick={() => navigate('/dashboard')}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl transition-colors"
               >
                View in Dashboard
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Checkout Form */}
      <div className="lg:col-span-2 space-y-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to seats
        </button>

        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Secure Checkout
          </h1>
          <p className="text-slate-500 flex items-center gap-2">
            <Lock className="w-4 h-4 text-green-600" />
            256-bit SSL encrypted & secure payment
          </p>
        </div>

        <form onSubmit={handleCheckout} className="space-y-8">
          {/* Passenger Detail */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm">
                1
              </span>
              Passenger Details
            </h2>

            <div className="space-y-8">
              {Array.from({ length: passengersCount }).map((_, idx) => (
                <div key={idx} className="relative pb-6 border-b border-slate-100 last:border-b-0 last:pb-0">
                  <h3 className="font-medium text-slate-900 mb-4 flex justify-between">
                    Passenger {idx + 1}
                    {selectedSeats && selectedSeats[idx] && (
                        <span className="text-sm font-normal text-slate-500 bg-slate-100 px-2 rounded-md">Seat {selectedSeats[idx]}</span>
                    )}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        name={`passenger_${idx + 1}_firstName`}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600"
                        placeholder="First Name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Last Name
                      </label>
                      <input
                        type="text"
                        name={`passenger_${idx + 1}_lastName`}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600"
                        placeholder="Last Name"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-4 mt-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Contact Email (for tickets)
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  defaultValue={user?.email || ""}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600"
                  placeholder="john.doe@example.com"
                />
              </div>
            </div>
          </div>

          {/* Payment Detail */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm">
                2
              </span>
              Payment Method
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
              {[
                { id: "upi", label: "UPI", icon: Smartphone },
                { id: "card", label: "Card", icon: CreditCard },
                { id: "netbanking", label: "Net Bank", icon: Landmark },
                { id: "wallet", label: "Wallet", icon: Wallet },
                { id: "cash", label: "Cash", icon: Banknote },
              ].map((method) => (
                <button
                  type="button"
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id as any)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-3 py-6 px-4 rounded-2xl border-2 transition-all duration-200",
                    paymentMethod === method.id
                      ? "border-blue-600 bg-blue-50/50 text-blue-700 shadow-sm scale-[1.02]"
                      : "border-slate-100 bg-white text-slate-400 hover:border-slate-200 hover:bg-slate-50",
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                    paymentMethod === method.id ? "bg-blue-100/50 text-blue-600" : "bg-slate-50 text-slate-400"
                  )}>
                    <method.icon className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-semibold whitespace-nowrap">{method.label}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {paymentMethod === "card" && (
                <motion.div
                  key="card"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-6 overflow-hidden"
                >
                  <div className="space-y-2">
                    <label className="block text-sm font-bold text-slate-800 tracking-tight">
                      Card Number
                    </label>
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center">
                        <CreditCard className="w-5 h-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                      </div>
                      <input
                        type="text"
                        required
                        pattern="\d*"
                        maxLength={16}
                        className="w-full pl-14 pr-4 py-4 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 font-mono tracking-[0.2em] text-lg transition-all"
                        placeholder="0000 0000 0000 0000"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-slate-800 tracking-tight">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="MM/YY"
                        maxLength={5}
                        className="w-full px-4 py-4 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 font-mono text-lg transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-bold text-slate-800 tracking-tight">
                        CVC
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="123"
                        maxLength={4}
                        className="w-full px-4 py-4 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 font-mono text-lg transition-all"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {paymentMethod === "upi" && (
                <motion.div
                  key="upi"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl text-center space-y-4">
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo-vector.svg"
                      alt="UPI"
                      className="h-6 mx-auto mb-4"
                    />
                    <label className="block text-sm font-medium text-slate-700">
                      Enter UPI ID
                    </label>
                    <input
                      type="text"
                      name="upiId"
                      required
                      placeholder="username@upi"
                      className="w-full md:w-2/3 mx-auto px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/50 focus:border-blue-600 text-center"
                    />
                    <p className="text-xs text-slate-500">
                      A payment request will be sent to your UPI app.
                    </p>
                  </div>
                </motion.div>
              )}

              {paymentMethod === "netbanking" && (
                <motion.div
                  key="netbanking"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="space-y-4">
                    <label className="block text-sm font-medium text-slate-700">
                      Popular Banks
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                        <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50">
                            <input type="radio" name="bank" required className="text-blue-600 focus:ring-blue-600" />
                            <div className="w-10 h-10 bg-white border border-slate-100 rounded flex items-center justify-center overflow-hidden shrink-0 p-1">
                              <img src="https://upload.wikimedia.org/wikipedia/commons/1/12/ICICI_Bank_Logo.svg" alt="ICICI" className="w-full h-full object-contain" />
                            </div>
                            <span className="font-medium text-slate-700 text-sm">ICICI Bank</span>
                        </label>
                        <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50">
                            <input type="radio" name="bank" required className="text-blue-600 focus:ring-blue-600" />
                            <div className="w-10 h-10 bg-white border border-slate-100 rounded flex items-center justify-center overflow-hidden shrink-0 p-1">
                               <img src="https://upload.wikimedia.org/wikipedia/commons/c/cc/SBI-logo.svg" alt="SBI" className="w-full h-full object-contain" />
                            </div>
                            <span className="font-medium text-slate-700 text-sm">State Bank of India</span>
                        </label>
                        <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50">
                            <input type="radio" name="bank" required className="text-blue-600 focus:ring-blue-600" />
                            <div className="w-10 h-10 bg-white border border-slate-100 rounded flex items-center justify-center overflow-hidden shrink-0 p-1">
                                <img src="https://upload.wikimedia.org/wikipedia/commons/2/28/HDFC_Bank_Logo.svg" alt="HDFC" className="w-full h-full object-contain" />
                            </div>
                            <span className="font-medium text-slate-700 text-sm">HDFC Bank</span>
                        </label>
                        <label className="flex items-center gap-3 p-4 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50">
                            <input type="radio" name="bank" required className="text-blue-600 focus:ring-blue-600" />
                            <div className="w-10 h-10 bg-[#8a1538] shrink-0 rounded flex items-center justify-center text-white font-extrabold text-[10px]">
                                AXIS
                            </div>
                            <span className="font-medium text-slate-700 text-sm">Axis Bank</span>
                        </label>
                    </div>
                  </div>
                </motion.div>
              )}

              {paymentMethod === "wallet" && (
                <motion.div
                  key="wallet"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col items-center justify-center text-center">
                    <Wallet className="w-10 h-10 text-slate-400 mb-4" />
                    <h3 className="text-slae-700 font-medium mb-1">OmniTravel Wallet</h3>
                    <p className="text-3xl font-extrabold text-slate-900 mb-2">₹{(user?.walletBalance || 0).toLocaleString('en-IN')}</p>
                    <p className="text-sm text-slate-500">Available Balance</p>
                    {user && user.walletBalance < totalPrice && (
                        <p className="mt-4 text-sm font-medium text-red-600 bg-red-50 py-2 px-4 rounded-lg">
                            Insufficient balance. Please select another payment method.
                        </p>
                    )}
                  </div>
                </motion.div>
              )}

              {paymentMethod === "cash" && (
                <motion.div
                  key="cash"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="p-6 bg-green-50/50 border border-green-100 rounded-2xl text-center flex flex-col items-center justify-center">
                    <Banknote className="w-10 h-10 text-green-600 mb-4" />
                    <h3 className="font-semibold text-slate-900 mb-2">Pay via Cash at Counter</h3>
                    <p className="text-slate-600 text-sm">
                        Reserves your seats immediately. Please complete payment within 24 hours at any authorized OmniTravel counter or kiosk.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {errorMsg && (
              <div className="mt-6 text-sm font-medium text-red-600 bg-red-50 p-4 rounded-xl text-center">
                {errorMsg}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
                Processing Booking...
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5 text-green-400" />
                Pay ₹{totalPrice.toLocaleString('en-IN')} Securely
              </>
            )}
          </button>
        </form>
      </div>

      {/* Order Summary Sidebar */}
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 sticky top-24">
          <h3 className="text-xl font-bold text-slate-900 mb-6">
            Booking Summary
          </h3>

          <div className="flex items-start gap-4 pb-6 border-b border-slate-100">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1 w-full overflow-hidden">
              <h4 className="font-semibold text-slate-900 truncate">
                {searchParams?.from}{" "}
                <span className="text-slate-400 mx-1">to</span>{" "}
                {searchParams?.to}
              </h4>
              <p className="text-sm text-slate-500 mt-1">
                {searchParams?.date} • {ticket.departureTime}
              </p>
              <p className="text-xs font-bold text-slate-400 uppercase mt-2">
                {ticket.company} • {ticket.seatClass}
              </p>
            </div>
          </div>

          {selectedSeats && selectedSeats.length > 0 && (
            <div className="py-6 border-b border-slate-100">
              <h4 className="text-sm font-medium text-slate-500 mb-3">Selected Seats</h4>
              <div className="flex flex-wrap gap-2">
                {selectedSeats.map((seat: string) => (
                  <span key={seat} className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded text-xs font-bold">
                    {seat}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="py-6 border-b border-slate-100 space-y-4">
            <div className="flex justify-between items-center text-slate-600">
              <span>Ticket ({passengersCount}x)</span>
              <span className="font-medium text-slate-900">
                ₹{basePrice.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Taxes & Fees</span>
              <span className="font-medium text-slate-900">
                ₹{taxes.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="pt-6 flex justify-between items-center">
            <span className="text-lg font-bold text-slate-900">
              Total Price
            </span>
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              ₹{totalPrice.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
