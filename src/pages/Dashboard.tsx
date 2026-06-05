import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plane,
  TrainFront,
  Bus,
  Ship,
  MapPin,
  Calendar,
  Clock,
  CreditCard,
  ChevronRight,
  Wallet,
  XCircle,
  CheckCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth, Booking } from "../context/AuthContext";
import { cn } from "../lib/utils";

const TYPE_ICONS = {
  flight: Plane,
  train: TrainFront,
  bus: Bus,
  ship: Ship,
};

export default function Dashboard() {
  const { user, loading, cancelBooking, resetWallet } = useAuth();
  const userName = user ? user.name : "Guest";
  const bookings = user?.bookings || [];

  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelModal, setCancelModal] = useState<{ isOpen: boolean; booking: Booking | null }>({ isOpen: false, booking: null });
  const [cancelReason, setCancelReason] = useState("");
  const [refundSuccess, setRefundSuccess] = useState<{ amount: number } | null>(null);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading your profile...</p>
      </div>
    );
  }

  const handleCancelClick = (booking: Booking, e: React.MouseEvent) => {
    e.stopPropagation();
    setCancelModal({ isOpen: true, booking });
    setCancelReason("");
    setRefundSuccess(null);
  };

  const confirmCancel = async () => {
    if (!cancelModal.booking) return;
    const booking = cancelModal.booking;
    
    setCancellingId(booking.id);
    try {
      await cancelBooking(booking.id);
      setCancellingId(null);
      setRefundSuccess({ amount: booking.price });
    } catch (error) {
      console.error("Failed to cancel booking:", error);
      setCancellingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2">
            Welcome back, {userName} 👋
          </h1>
          <p className="text-slate-500 text-lg">
            Manage your bookings, wallet, and upcoming trips.
          </p>
        </div>
        <Link
          to="/"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors inline-block text-center"
        >
          Book a new ticket
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col: Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <h2 className="text-2xl font-semibold text-slate-900">
            Your Journeys
          </h2>

          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="bg-slate-50 rounded-3xl p-10 text-center border border-slate-100 flex flex-col items-center justify-center">
                <Plane className="w-12 h-12 text-slate-300 mb-4" />
                <h3 className="text-lg font-semibold text-slate-700 mb-2">No bookings yet</h3>
                <p className="text-slate-500 mb-6">Looks like you haven't planned any trips yet.</p>
                <Link to="/" className="text-blue-600 font-medium hover:underline">Start planning →</Link>
              </div>
            ) : (
              bookings.map((booking, i) => {
                const Icon = TYPE_ICONS[booking.type as keyof typeof TYPE_ICONS] || Plane;
                const isCancelled = booking.status === 'Cancelled';
                
                return (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={cn(
                      "bg-white rounded-3xl p-6 border shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-6 group transition-all",
                      isCancelled ? "border-slate-100 opacity-60 grayscale" : "border-slate-100 hover:border-blue-200 hover:shadow-md"
                    )}
                  >
                    <div
                      className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0",
                        booking.type === "flight" ? "bg-blue-50 text-blue-600" :
                        booking.type === "train" ? "bg-orange-50 text-orange-600" :
                        booking.type === "bus" ? "bg-green-50 text-green-600" :
                        "bg-cyan-50 text-cyan-600"
                      )}
                    >
                      <Icon className="w-7 h-7" />
                    </div>

                    <div className="flex-1 w-full space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          {booking.company}
                        </span>
                        <span className={cn(
                          "text-xs font-semibold px-2 py-1 rounded-md uppercase tracking-wider",
                          booking.status === 'Confirmed' ? "bg-green-50 text-green-700" :
                          booking.status === 'Cancelled' ? "bg-red-50 text-red-700" :
                          "bg-blue-50 text-blue-700"
                        )}>
                          {booking.status}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        {booking.from}
                        <span className="text-slate-300">→</span>
                        {booking.to}
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" /> {booking.date}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4" /> {booking.time}
                        </div>
                        <div className="flex items-center gap-1.5 font-mono text-xs">
                          Seats: {booking.seats.join(', ')}
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center justify-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-xs text-slate-500 font-medium">Total</div>
                        <div className="font-bold text-slate-900">₹{booking.price.toLocaleString('en-IN')}</div>
                      </div>
                      {!isCancelled && (
                        <button 
                          onClick={(e) => handleCancelClick(booking, e)}
                          disabled={cancellingId === booking.id}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50"
                        >
                          {cancellingId === booking.id ? (
                            <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          Cancel
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Col: Stats & Profile */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white rounded-3xl p-8 relative overflow-hidden">
            {/* Abstract background shape */}
            <div className="absolute -right-4 -bottom-4 p-8 opacity-10 pointer-events-none">
              <Wallet className="w-48 h-48" />
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-1">
                <p className="text-blue-200 font-medium text-sm flex items-center gap-2">
                  <Wallet className="w-4 h-4" /> OmniTravel Wallet
                </p>
                <button 
                  onClick={resetWallet}
                  className="text-[10px] uppercase font-bold text-blue-300 hover:text-white transition-colors bg-white/10 px-2 py-1 rounded"
                >
                  Reset
                </button>
              </div>
              <h3 className="text-4xl font-extrabold tracking-tight mt-2 mb-2">
                <span className="text-2xl font-medium text-slate-400 mr-1">₹</span>
                {(user?.walletBalance || 0).toLocaleString('en-IN')}
              </h3>
              <p className="text-sm text-slate-400 max-w-[200px]">
                Available balance. Use this for faster checkout.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-slate-400" />
              Saved Payment Methods
            </h3>

            <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-6 bg-slate-200 rounded flex items-center justify-center text-[10px] font-bold text-slate-500">
                  VISA
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-slate-900 pb-0.5">
                    •••• 4242
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Expires 12/28
                  </span>
                </div>
              </div>
              <button className="text-xs font-semibold text-blue-600 hover:underline">
                Edit
              </button>
            </div>

            <button className="w-full py-3 text-sm font-semibold rounded-xl text-slate-600 border border-slate-200 hover:bg-slate-50 border-dashed">
              + Add New Card
            </button>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      <AnimatePresence>
        {cancelModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                {!refundSuccess ? (
                  <>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Cancel Booking</h3>
                    <p className="text-sm text-slate-500 mb-6">
                      Are you sure you want to cancel your journey to {cancelModal.booking?.to}?
                    </p>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Reason for cancellation
                      </label>
                      <select
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-sm mb-3"
                      >
                         <option value="" disabled>Select a reason...</option>
                         <option value="change_of_plans">Change of plans</option>
                         <option value="health_issues">Health issues</option>
                         <option value="financial_reasons">Financial reasons</option>
                         <option value="weather_concerns">Weather concerns</option>
                         <option value="other">Other</option>
                      </select>
                      {cancelReason === 'other' && (
                        <textarea 
                          placeholder="Please specify"
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-sm resize-none h-24"
                        />
                      )}
                    </div>
                    
                    <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm mb-6 flex items-start gap-3">
                       <Wallet className="w-5 h-5 shrink-0 mt-0.5 text-blue-600" />
                       <div>
                         <span className="font-semibold block mb-1">Instant Refund</span>
                         ₹{cancelModal.booking?.price.toLocaleString('en-IN')} will be immediately refunded to your OmniTravel Wallet.
                       </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => setCancelModal({ isOpen: false, booking: null })}
                        className="flex-1 py-3 px-4 font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                      >
                        Keep Booking
                      </button>
                      <button
                        onClick={confirmCancel}
                        disabled={cancellingId !== null || !cancelReason}
                        className="flex-1 py-3 px-4 font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {cancellingId !== null && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                        Cancel & Refund
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6">
                     <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                       <CheckCircle className="w-8 h-8" />
                     </div>
                     <h3 className="text-xl font-bold text-slate-900 mb-2">Booking Cancelled</h3>
                     <p className="text-slate-500 mb-6">
                        Your booking has been cancelled successfully.
                     </p>
                     <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 inline-block text-left mb-8 w-full">
                        <div className="text-sm text-slate-500 mb-1">Refund Generated</div>
                        <div className="text-2xl font-bold tracking-tight text-slate-900 mb-2 flex items-center gap-2">
                          <Wallet className="w-6 h-6 text-green-600" />
                          +₹{refundSuccess.amount.toLocaleString('en-IN')}
                        </div>
                        <div className="text-xs text-slate-500 mt-2 p-2 bg-white rounded flex gap-2">
                           Amount has been added to your OmniTravel Wallet
                        </div>
                     </div>
                     <button
                        onClick={() => setCancelModal({ isOpen: false, booking: null })}
                        className="w-full py-3 px-4 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
                      >
                        Done
                      </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
