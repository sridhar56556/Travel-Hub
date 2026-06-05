import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Check, Armchair } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

// We'll generate a generic seat map based on type.
// For flights: ABC DEF
// For trains/bus: AB CD
const generateSeats = (type: string) => {
  const rows = type === 'flight' ? 10 : 8;
  const cols = type === 'flight' ? ['A', 'B', 'C', 'D', 'E', 'F'] : ['A', 'B', 'C', 'D'];
  const seats = [];

  for (let r = 1; r <= rows; r++) {
    for (let c of cols) {
      const isBooked = Math.random() > 0.7; // 30% already booked
      seats.push({
        id: `${r}${c}`,
        row: r,
        col: c,
        isBooked,
      });
    }
  }
  return { seats, cols };
};

export default function SeatSelection() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { ticket, searchParams } = location.state || {};

  useEffect(() => {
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

  if (!ticket || !searchParams) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">No Booking Data Found</h2>
        <p className="text-slate-600 mb-8">Please start your search again.</p>
        <Link to="/" className="text-blue-600 font-semibold hover:underline">Return Home</Link>
      </div>
    );
  }

  const passengersCount = parseInt(searchParams.passengers || '1');
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [{ seats, cols }, setSeatMap] = useState(() => generateSeats(searchParams.type));

  const handleSeatClick = (seatId: string, isBooked: boolean) => {
    if (isBooked) return;

    setSelectedSeats(prev => {
      if (prev.includes(seatId)) {
        return prev.filter(id => id !== seatId);
      }
      if (prev.length >= passengersCount) {
        return [...prev.slice(1), seatId];
      }
      return [...prev, seatId];
    });
  };

  const handleContinue = () => {
    if (selectedSeats.length !== passengersCount) return;
    navigate('/checkout', {
      state: {
        ticket,
        searchParams,
        selectedSeats
      }
    });
  };

  // Group seats by row
  const rows = Array.from(new Set(seats.map(s => s.row)));

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-slate-200 pb-6">
        <button 
          onClick={() => navigate(-1)} 
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Select your seats</h1>
          <p className="text-slate-500 font-medium mt-1">
            {searchParams.from} to {searchParams.to} • {passengersCount} Passenger{passengersCount > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-12">
        {/* Seat Map */}
        <div className="flex-1 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
          <div className="min-w-max mx-auto space-y-4">
            
            <div className="flex justify-center gap-8 mb-8 text-sm font-medium">
              <div className="flex items-center gap-2 text-slate-600">
                <div className="w-4 h-4 rounded-t-lg rounded-b-sm border-2 border-slate-300 bg-white relative overflow-hidden">
                  <div className="absolute bottom-0 w-full h-1 bg-slate-100" />
                </div> Available
              </div>
              <div className="flex items-center gap-2 text-blue-700">
                <div className="w-4 h-4 rounded-t-lg rounded-b-sm bg-blue-600 text-white flex items-center justify-center relative overflow-hidden ring-1 ring-blue-600 ring-offset-1">
                  <Check className="w-2.5 h-2.5 z-10" />
                  <div className="absolute bottom-0 w-full h-1 bg-blue-700" />
                </div> Selected
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <div className="w-4 h-4 rounded-t-lg rounded-b-sm bg-slate-200 border-2 border-slate-300 text-slate-400 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute bottom-0 w-full h-1 bg-slate-300" />
                </div> Booked
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              {rows.map(row => (
                <div key={row} className="flex gap-4">
                  {/* We render a vertical layout for the vehicle */}
                </div>
              ))}
            </div>

            <div className="flex flex-col items-center gap-3 w-max mx-auto bg-slate-100 p-8 pt-12 rounded-[3.5rem] border-8 border-slate-200 relative shadow-inner overflow-hidden">
              {/* Cockpit / Driver Area */}
              <div className="absolute top-0 left-0 right-0 h-16 bg-slate-200/50 flex justify-center items-center border-b-4 border-slate-100">
                 {searchParams.type === 'flight' ? (
                   <div className="w-24 h-6 border-b-8 border-x-4 border-b-slate-300 border-x-transparent transform top-2 rounded-t-full brightness-90"></div>
                 ) : (
                   <div className="w-16 h-8 bg-slate-300 rounded-b-xl opacity-50"></div>
                 )}
              </div>

              {rows.map(row => (
                <div key={row} className="flex items-center gap-6 z-10">
                  {/* Left block */}
                  <div className="flex gap-2">
                    {cols.slice(0, cols.length / 2).map(col => {
                      const seat = seats.find(s => s.row === row && s.col === col);
                      if (!seat) return null;
                      const isSelected = selectedSeats.includes(seat.id);
                      return (
                        <button
                          key={seat.id}
                          onClick={() => handleSeatClick(seat.id, seat.isBooked)}
                          disabled={seat.isBooked}
                          title={seat.isBooked ? `Seat ${seat.id} (Booked)` : `Seat ${seat.id} (Available)`}
                          className={cn(
                            "w-12 h-12 rounded-t-xl rounded-b-md flex flex-col items-center justify-center text-[10px] font-bold transition-all relative overflow-hidden ring-offset-2",
                            seat.isBooked 
                              ? "bg-slate-200 border-2 border-slate-300 text-slate-400 cursor-not-allowed shadow-none"
                              : isSelected
                                ? "bg-blue-600 text-white shadow-xl shadow-blue-600/30 ring-2 ring-blue-600 scale-110 z-20"
                                : "bg-white border-2 border-slate-300 text-slate-700 hover:border-blue-400 hover:text-blue-600 shadow-sm"
                          )}
                        >
                          {isSelected ? (
                            <Check className="w-5 h-5 absolute z-10 text-white drop-shadow-md" />
                          ) : seat.isBooked ? (
                            <Armchair className="w-5 h-5 absolute z-10 text-slate-400 opacity-50" />
                          ) : null}
                          {/* Inner seat cushion visual */}
                          <div className={cn(
                            "absolute bottom-0 w-full h-3",
                            seat.isBooked ? "bg-slate-300" : isSelected ? "bg-blue-700" : "bg-slate-100"
                          )} />
                          <span className={cn("z-10", isSelected || seat.isBooked ? "opacity-0" : "opacity-100")}>{seat.id}</span>
                        </button>
                      );
                    })}
                  </div>
                  
                  {/* Aisle */}
                  <div className="w-6 h-full flex flex-col items-center justify-center text-slate-400 font-mono text-[11px] font-bold">
                    {row}
                  </div>

                  {/* Right block */}
                  <div className="flex gap-2">
                    {cols.slice(cols.length / 2).map(col => {
                      const seat = seats.find(s => s.row === row && s.col === col);
                      if (!seat) return null;
                      const isSelected = selectedSeats.includes(seat.id);
                      return (
                        <button
                          key={seat.id}
                          onClick={() => handleSeatClick(seat.id, seat.isBooked)}
                          disabled={seat.isBooked}
                          title={seat.isBooked ? `Seat ${seat.id} (Booked)` : `Seat ${seat.id} (Available)`}
                          className={cn(
                            "w-12 h-12 rounded-t-xl rounded-b-md flex flex-col items-center justify-center text-[10px] font-bold transition-all relative overflow-hidden ring-offset-2",
                            seat.isBooked 
                              ? "bg-slate-200 border-2 border-slate-300 text-slate-400 cursor-not-allowed shadow-none"
                              : isSelected
                                ? "bg-blue-600 text-white shadow-xl shadow-blue-600/30 ring-2 ring-blue-600 scale-110 z-20"
                                : "bg-white border-2 border-slate-300 text-slate-700 hover:border-blue-400 hover:text-blue-600 shadow-sm"
                          )}
                        >
                          {isSelected ? (
                            <Check className="w-5 h-5 absolute z-10 text-white drop-shadow-md" />
                          ) : seat.isBooked ? (
                            <Armchair className="w-5 h-5 absolute z-10 text-slate-400 opacity-50" />
                          ) : null}
                          {/* Inner seat cushion visual */}
                          <div className={cn(
                            "absolute bottom-0 w-full h-3",
                            seat.isBooked ? "bg-slate-300" : isSelected ? "bg-blue-700" : "bg-slate-100"
                          )} />
                          <span className={cn("z-10", isSelected || seat.isBooked ? "opacity-0" : "opacity-100")}>{seat.id}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>

        {/* Info Sidebar */}
        <div className="md:w-[320px] space-y-6">
          <div className="bg-slate-900 rounded-3xl p-6 text-white sticky top-24">
            <h3 className="text-lg font-semibold mb-4">Selection Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center text-slate-300">
                <span>Passengers</span>
                <span className="font-medium text-white">{passengersCount}</span>
              </div>
              <div className="flex justify-between items-center text-slate-300">
                <span>Seats Selected</span>
                <span className="font-medium text-white">{selectedSeats.length} / {passengersCount}</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-700/50 min-h-[3rem]">
                {selectedSeats.length === 0 && <span className="text-slate-500 text-sm italic">No seats selected yet</span>}
                {selectedSeats.map(id => (
                  <span key={id} className="bg-green-500/20 text-green-400 px-2.5 py-1 rounded-md text-sm font-bold border border-green-500/30">
                    {id}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={handleContinue}
              disabled={selectedSeats.length !== passengersCount}
              className="mt-8 w-full bg-blue-500 hover:bg-blue-400 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed"
            >
              Continue to Payment
            </button>
            {selectedSeats.length !== passengersCount && (
              <p className="text-center text-xs text-slate-400 mt-4">
                Please select {passengersCount - selectedSeats.length} more seat{passengersCount - selectedSeats.length > 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
