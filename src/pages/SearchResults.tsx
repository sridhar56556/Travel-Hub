import React, { useMemo, useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Plane,
  TrainFront,
  Bus,
  Ship,
  ArrowRight,
  User,
  Clock,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { cn } from "../lib/utils";

const TYPE_ICONS = {
  flight: Plane,
  train: TrainFront,
  bus: Bus,
  ship: Ship,
};

type SortOption = "Recommended" | "Cheapest" | "Fastest";

// Mock data generator
const generateMockResults = (
  type: string,
  from: string,
  to: string,
  date: string,
) => {
  const isIndianRoute = [from, to].some(
    (loc) =>
      loc.toLowerCase().includes("hyderabad") ||
      loc.toLowerCase().includes("mumbai") ||
      loc.toLowerCase().includes("delhi"),
  );

  let companies = {
    flight: ["SkyAir", "GlobalConnect", "Oceanic Airlines"],
    train: ["ExpressRail", "EuroTrack", "National Rail"],
    bus: ["Cityline Bus", "MegaTransit", "FlexBus"],
    ship: ["Seatour Ferries", "OceanLink", "Harbor Express"],
  }[type as keyof typeof TYPE_ICONS] || ["Generic Transport"];

  if (isIndianRoute) {
    companies = {
      flight: ["Air India", "IndiGo", "SpiceJet", "Vistara"],
      train: ["Indian Railways", "Vande Bharat Express", "Shatabdi Express"],
      bus: ["RedBus Travels", "Orange Travels", "Kallada Travels"],
      ship: ["Cordelia Cruises", "OceanLink India", "Harbor Express"],
    }[type as keyof typeof TYPE_ICONS] || ["Generic Transport"];
  }

  return Array.from({ length: 12 })
    .map((_, i) => {
      // Generate realistic times
      const startHour = 6 + Math.floor(Math.random() * 12);
      const startMinute = Math.floor(Math.random() * 4) * 15;
      const durationHours = 1 + Math.floor(Math.random() * 6);
      const durationMinutes = Math.floor(Math.random() * 4) * 15;
      const totalDurationMinutes = durationHours * 60 + durationMinutes;

      // Determine format
      const formatTime = (h: number, m: number) =>
        `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;

      let endHour = startHour + durationHours;
      let endMinute = startMinute + durationMinutes;
      if (endMinute >= 60) {
        endMinute -= 60;
        endHour += 1;
      }

      return {
        id: `${type}-${i}-${Math.random().toString(36).substring(7)}`,
        company: companies[Math.floor(Math.random() * companies.length)],
        departureTime: formatTime(startHour, startMinute),
        arrivalTime: formatTime(endHour % 24, endMinute),
        duration: `${durationHours}h ${durationMinutes > 0 ? durationMinutes + "m" : ""}`,
        durationMinutes: totalDurationMinutes,
        price: parseInt((Math.random() * 3000 + (type === "flight" ? 3000 : 800)).toFixed(0)),
        seatClass: Math.random() > 0.5 ? "Economy" : "Premium",
        score: Math.floor(Math.random() * 5) + 6, // 6 to 10
      };
    });
};

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState<SortOption>("Cheapest");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const type = searchParams.get("type") || "flight";
  const from = searchParams.get("from") || "Origin";
  const to = searchParams.get("to") || "Destination";
  const date = searchParams.get("date") || "2025-01-01";
  const passengers = searchParams.get("passengers") || "1";

  const Icon = TYPE_ICONS[type as keyof typeof TYPE_ICONS] || Plane;

  const results = useMemo(() => {
    const rawResults = generateMockResults(type, from, to, date);
    
    if (sortBy === "Cheapest") {
      return [...rawResults].sort((a, b) => a.price - b.price);
    } else if (sortBy === "Fastest") {
      return [...rawResults].sort((a, b) => a.durationMinutes - b.durationMinutes);
    } else {
      return [...rawResults].sort((a, b) => b.score - a.score);
    }
  }, [type, from, to, date, sortBy, refreshKey]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setRefreshKey(prev => prev + 1);
      setIsRefreshing(false);
    }, 1000);
  };

  const handleSelectTicket = (ticket: any) => {
    navigate("/seat-selection", {
      state: {
        ticket,
        searchParams: Object.fromEntries(searchParams.entries()),
      },
    });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar Filters */}
      <div className="w-full lg:w-64 shrink-0 space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4">Your Search</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">From</span>
              <span
                className="font-medium text-slate-900 truncate max-w-[120px]"
                title={from}
              >
                {from}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">To</span>
              <span
                className="font-medium text-slate-900 truncate max-w-[120px]"
                title={to}
              >
                {to}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Date</span>
              <span className="font-medium text-slate-900">{date}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500">Passengers</span>
              <span className="font-medium text-slate-900">{passengers}</span>
            </div>
          </div>
          <button
            onClick={() => navigate("/")}
            className="mt-6 w-full py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
          >
            Edit Search
          </button>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4">Sort By</h3>
          <div className="space-y-3">
            {(["Recommended", "Cheapest", "Fastest"] as SortOption[]).map((sort) => (
              <label
                key={sort}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <input
                  type="radio"
                  name="sort"
                  checked={sortBy === sort}
                  onChange={() => setSortBy(sort)}
                  className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-600 cursor-pointer"
                />
                <span className={cn(
                  "text-sm transition-colors",
                  sortBy === sort ? "text-blue-600 font-bold" : "text-slate-600 group-hover:text-slate-900"
                )}>
                  {sort}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Main Results */}
      <div className="flex-1">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">
            {results.length} {type === "bus" ? "buses" : `${type}s`} found
          </h2>
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-xl transition-all disabled:opacity-50"
          >
            <RefreshCw className={cn("w-4 h-4", isRefreshing && "animate-spin")} />
            <span className="text-sm font-medium">Refresh Listings</span>
          </button>
        </div>

        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {isRefreshing ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-20 flex flex-col items-center justify-center space-y-4"
              >
                <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-slate-500 font-medium">Searching for new transport options...</p>
              </motion.div>
            ) : (
              results.map((ticket, i) => (
                <motion.div
                  key={ticket.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="bg-white border text-left flex flex-col md:flex-row border-slate-100 p-6 rounded-3xl shadow-sm hover:shadow-md hover:border-blue-100 transition-all gap-6 items-center"
                >
                  {/* Company & Details */}
                  <div className="flex-1 w-full grid grid-cols-3 gap-4 items-center text-center sm:text-left">
                    <div className="col-span-1 flex flex-col gap-1">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        {ticket.company}
                      </span>
                      <div className="flex items-center gap-2 justify-center sm:justify-start">
                        <Icon className="w-5 h-5 text-slate-400" />
                        <span className="text-2xl font-semibold text-slate-900">
                          {ticket.departureTime}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-slate-500 truncate">
                        {from}
                      </span>
                    </div>

                    <div className="col-span-1 flex flex-col items-center justify-center">
                      <div className="text-xs font-medium text-slate-400 mb-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {ticket.duration}
                      </div>
                      <div className="w-full flex items-center relative">
                        <div className="w-2 h-2 rounded-full border-2 border-blue-200 bg-white z-10" />
                        <div className="flex-1 h-[2px] bg-blue-100 relative">
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                            <ArrowRight className="w-4 h-4 text-blue-300" />
                          </div>
                        </div>
                        <div className="w-2 h-2 rounded-full border-2 border-blue-200 bg-blue-500 z-10" />
                      </div>
                      <div className="text-[10px] uppercase font-bold text-slate-400 mt-2 bg-slate-100 px-2 py-0.5 rounded-sm">
                        Direct
                      </div>
                    </div>

                    <div className="col-span-1 flex flex-col gap-1 text-right">
                      <span className="text-xs font-bold text-transparent opacity-0 text-slate-400 uppercase tracking-wider">
                        Arrival
                      </span>
                      <div className="flex items-center gap-2 justify-end">
                        <span className="text-2xl font-semibold text-slate-900">
                          {ticket.arrivalTime}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-slate-500 truncate">
                        {to}
                      </span>
                    </div>
                  </div>

                  {/* Action Area */}
                  <div className="w-full md:w-auto md:min-w-[200px] flex md:flex-col items-center justify-between md:items-end md:justify-center border-t md:border-t-0 md:border-l border-slate-100 pt-6 md:pt-0 md:pl-6 gap-4">
                    <div className="flex flex-col items-start md:items-end gap-1">
                      <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        ₹{ticket.price}
                      </span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <User className="w-3 h-3" /> per passenger
                      </span>
                    </div>
                    <button
                      onClick={() => handleSelectTicket(ticket)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-xl transition-colors whitespace-nowrap shadow-lg shadow-blue-600/10"
                    >
                      Select Ticket
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
